# REQUIREMENTS TRACEABILITY

F1 and F3 map to layout.spec.ts. F2 maps to api.ts and the malformed envelope case in base.test.tsx. Live valid empty data was checked separately.

## Phase 2

P2.1 Home and language navigation → layout.spec.ts. P2.2 Search, filtering, pagination and no results → discovery.spec.ts. P2.3 SSR item, invalid slug and alternate metadata → request assertions. P2.4 Isolation, cache and failure handling → catalog.test.ts. P2.5 Keyboard and responsive coverage → discovery screenshots, filter drawer and modal tests.
