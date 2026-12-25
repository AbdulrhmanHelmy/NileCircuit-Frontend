# STATE MANAGEMENT

A per-root QueryClient caches public categories. Zustand holds only menu visibility. Keep account state out of module scope because SSR processes serve multiple users.
