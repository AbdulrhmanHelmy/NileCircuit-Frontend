# ADR 002 · Public discovery loaders

Accepted. Resolve the locale, route and URL parameters before rendering. A server-only adapter owns network access and schema validation. The React Router loader passes serializable records to the shell. Dialogs and gallery selection stay component-local. Recently viewed records are browser-local snapshots.

```mermaid
flowchart LR
  URL --> Loader
  Loader --> Editorial
  Loader --> Catalog
  Catalog -->|explicit dev flag| Manifest
  Catalog -->|public GET| Cache
  Cache --> Spring
  Spring --> Zod
  Zod --> HTML
  Manifest --> HTML
  Editorial --> HTML
  HTML --> Hydration
```

A public read may be shared for 45 seconds in one process. Concurrent equivalent reads reuse a promise. A failure evicts the promise. The map clears at 100 keys and the fetch deadline is 15 seconds. Never place authenticated reads or user-specific prices in this cache. There is no automatic substitution or retry storm. Use the localized retry control after cold starts.
