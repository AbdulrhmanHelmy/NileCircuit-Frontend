# STATE MANAGEMENT

A per-root QueryClient caches public categories. Zustand holds only menu visibility. Keep account state out of module scope because SSR processes serve multiple users.

## Phase 2

The Phase 1 query provider remains available. Discovery uses URL state, loader responses, a menu store and native dialogs. The recent list keeps the current item plus four others per locale and catalog mode. Clear local storage to erase history.
