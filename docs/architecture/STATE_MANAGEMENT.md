# STATE MANAGEMENT

A per-root QueryClient caches public categories. Zustand holds only menu visibility. Keep account state out of module scope because SSR processes serve multiple users.

## Phase 2

The Phase 1 query provider remains available. Discovery uses URL state, loader responses, a menu store and native dialogs. The recent list keeps the current item plus four others per locale and catalog mode. Clear local storage to erase history.

## Customer state

TanStack Query stores private results in memory. The summary supplies user, favourites, cart revision and unread count. Mutations trigger fresh reads. Identity changes clear private queries. The dialog, form values and review step belong to the view. Spring owns quantities, stock, totals and payment status.

## Console state

Route loaders own paginated snapshots. Identifiers, selected page and interval are addressable. The command handler has a duplicate-submit guard, a pending indicator and a private status message. A successful edit redirects to the list or revalidates current data. A failed edit leaves inputs in place. Preview object URLs are released on replacement and unmount. The browser stores no serialized API credentials. Authorization comes from Spring after session lookup and never from the public React state. [Server decision](ADR/007-admin-authority.md).
