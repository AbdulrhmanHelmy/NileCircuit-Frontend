# Customer authentication

The React Router server brokers Spring credentials. The browser sends JSON to POST /customer. Spring alone checks passwords, roles, verified email and resource ownership. Registration accepts a username up to 100 characters and a 12–72 character password. Verification and reset use codes copied from the message. Email delivery outside the lab requires a configured backend mail service.

```mermaid
sequenceDiagram
 Browser->>BFF: Login with exact Origin and action header
 BFF->>Spring: POST auth/login
 Spring-->>BFF: Access, refresh, lifetime
 BFF->>Vault: Retire old session and seal new credentials
 BFF-->>Browser: Set opaque cookie and return ok
```

```mermaid
sequenceDiagram
 Browser->>BFF: Concurrent private requests
 BFF->>Vault: Acquire handle lock and reread
 BFF->>Vault: Reserve refresh by clearing credentials
 BFF->>Spring: POST auth/refresh
 Spring-->>BFF: Rotated pair
 BFF->>Vault: Replace pair before releasing lock
 BFF->>Spring: Resume operation
 BFF-->>Browser: Resource or session failure
```

```mermaid
sequenceDiagram
 Browser->>BFF: Register
 BFF->>Spring: POST auth/register
 Spring->>Mailbox: Verification message
 Mailbox-->>Browser: Customer copies code
 Browser->>BFF: Submit code
 BFF->>Spring: POST auth/verify
 BFF-->>Browser: Login available
```

```mermaid
sequenceDiagram
 Browser->>BFF: Logout
 BFF->>Spring: POST auth/logout under lock
 BFF->>Vault: Remove session even on upstream failure
 BFF-->>Browser: Expire cookie
 Browser->>Browser: Clear private queries and signal tabs
```

A transport failure can prevent upstream logout. An interrupted refresh can require fresh login. See the [security model](../security/SECURITY_MODEL.md).

## Administration

Login, signup and profile use the original customer endpoints. The sign-in form accepts a validated locale-local next path. GET /user provides the active, verified and role information. The admin navigation renders from a summary flag but every privileged request repeats the Spring identity check. Spring issues the only credentials. The UI has no additional password field or independent admin token store. [Role matrix](ADMIN_CAPABILITIES.md).
