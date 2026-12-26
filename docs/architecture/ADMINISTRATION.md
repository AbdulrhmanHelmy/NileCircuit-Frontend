# Administration request paths

The locale wildcard resolves an explicit set of sections. The route is separate from the storefront shell. The server reads data and returns a private SSR view. A POST to /admin-action parses a command and returns a success flag. The client revalidates data after success. The existing customer POST endpoint owns login, logout and recovery. Recharts is a lazy import used by the report component.

## Access

```mermaid
sequenceDiagram
    Browser->>Router: GET /ar/admin/orders or same-origin command
    Router->>Vault: Lock opaque cookie handle
    Vault->>Spring: Refresh only on expiry or one 401
    Router->>Spring: GET user with current access token
    alt Active verified ADMIN
        Router->>Spring: Validated read or write
        Spring-->>Router: Typed data or conflict
    else Valid customer
        Router-->>Browser: Private 403
    end
    Router->>Vault: Release connection lock
    Router-->>Browser: No-store view or action result
```

## Product creation

```mermaid
sequenceDiagram
    Admin->>UI: Pick category and enter product fields
    UI->>Gateway: POST products command
    Gateway->>Spring: POST product/admin
    Spring->>MySQL: Validate category and persist product with initial movement
    Spring-->>UI: Success through gateway
    UI->>Gateway: Reload catalog
    opt Approved external image write
        UI->>Gateway: File and product ID
        Gateway->>Spring: Multipart image
        Spring->>Cloudinary: Authorized media operation
    end
```

## Stock adjustment

```mermaid
flowchart LR
    A[Read stock and category] --> B[Edit product]
    B --> C[Validate full product request]
    C --> D[Spring locks product]
    D --> E[Movement for stock delta]
    E --> F[Reconcile stock and ledger]
    D --> G[Display reference or validation error]
```

Reopen the product before editing while other writers are active. The API takes a full replacement without an expected version. Spring serializes the write, but it cannot detect every stale form.

## Fulfillment

```mermaid
flowchart LR
    A[NEW] --> B[PROCESSING]
    B -->|Tracking required| C[SHIPPED]
    C -->|Paid| D[DELIVERED]
    C -->|COD in lab| E[Collect cash]
    E --> D
    D -->|Refund confirmed in lab| F[RETURNED]
    F --> G[Reconcile stock and payment]
```

The server is the final authority on method, order ownership and allowed state. The order page reads the audit records Spring associates with ORDER. Missing timestamps are never inferred. Customer cancellation remains in customer commerce.

## Import

```mermaid
flowchart TD
    A[Generate public and private manifests] --> B[Validate hashes and stable keys]
    B --> C[Read-only public comparison]
    B --> D[Validate loopback database, API and mail sink]
    D --> E[Categories then products]
    E --> F[Optional lab customers and coupons]
    F --> G[Cart and idempotent checkout]
    G --> H[Spring payments and fulfillment]
    H --> I[Verify each address, SKU and state]
    I --> J[Aggregate evidence without credentials]
```

### Review boundaries

The server composes a small set of fixed endpoints. It can read public data under administrator authorization without converting public pages into private responses. No loader prefetches the customer dashboard into a public document. Optimistic stock and money changes are avoided. The dashboard uses a fresh report on navigation with no polling. Charts split payment methods and currencies, with daily values available as text. The primary admin filters are URL state. Drafts, confirmations, preview URLs and pending flags remain scoped to the current workspace.
