# STATE MANAGEMENT

A per-root QueryClient caches public categories. Zustand holds only menu visibility. Keep account state out of module scope because SSR processes serve multiple users.

## Phase 2

The Phase 1 query provider remains available. Discovery uses URL state, loader responses, a menu store and native dialogs. The recent list keeps the current item plus four others per locale and catalog mode. Clear local storage to erase history.

## Customer state

TanStack Query stores private results in memory. The summary supplies user, favourites, cart revision and unread count. Mutations trigger fresh reads. Identity changes clear private queries. The dialog, form values and review step belong to the view. Spring owns quantities, stock, totals and payment status.
