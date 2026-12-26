# Data flow

Public URLs feed SSR loaders. Follow [authentication sequences](../integration/AUTHENTICATION.md) for identity changes.

```mermaid
sequenceDiagram
 Browser->>BFF: Add or change quantity
 BFF->>Spring: Mutate authenticated cart
 BFF->>Vault: Advance revision
 Browser->>BFF: Refresh summary
 BFF->>Spring: Read user, cart, favourites and unread count
 BFF-->>Browser: Authoritative lines and revision
```

```mermaid
sequenceDiagram
 Browser->>BFF: Submit reviewed revision and address
 BFF->>Spring: Read cart and check digest
 BFF->>Vault: Persist fingerprint and idempotency key
 BFF->>Spring: POST orders/checkout with key
 Spring-->>BFF: Order
 BFF->>Vault: Record ID and change revision
 BFF->>Spring: Reread order
 Browser->>BFF: Reload history and cart
```

```mermaid
sequenceDiagram
 Browser->>BFF: Select COD or TEST in lab
 BFF->>Spring: Verify NEW order and select method
 BFF->>Spring: Read payment
 opt Explicit test confirmation
 Browser->>BFF: Confirm simulation
 BFF->>Spring: Check NEW order and pending TEST payment
 BFF->>Spring: POST payment/test/confirm
 BFF->>Spring: Read resulting payment
 end
 BFF-->>Browser: Backend payment status
```

A lost checkout response keeps the same key for an identical retry within the session. Inspect history before starting a different order. The payment preference in the URL cannot establish payment status.

## Phase 4 administration boundary

A locale loader or command opens the sealed session and checks GET /user. A role denial ends the callback. Approved operations use fixed paths and forward only validated fields. Server responses carry private headers. The same controller base is used by the isolated importer. See the [five diagrams](ADMINISTRATION.md) and [lab workflow](../data/DATA_SEEDING.md).
