# REQUIREMENTS TRACEABILITY

F1 and F3 map to layout.spec.ts. F2 maps to api.ts and the malformed envelope case in base.test.tsx. Live valid empty data was checked separately.

## Phase 2

P2.1 Home and language navigation → layout.spec.ts. P2.2 Search, filtering, pagination and no results → discovery.spec.ts. P2.3 SSR item, invalid slug and alternate metadata → request assertions. P2.4 Isolation, cache and failure handling → catalog.test.ts. P2.5 Keyboard and responsive coverage → discovery screenshots, filter drawer and modal tests.

## Phase 3

| Requirement                 | Implementation               | Evidence                                                                           |
| --------------------------- | ---------------------------- | ---------------------------------------------------------------------------------- |
| P3 identity and isolation   | Access, bridge, vault        | commerce.test.ts, customer.spec.ts, lab 1–4 and 12–16                              |
| P3 customer records         | Dashboard                    | lab 5, 11 and 13                                                                   |
| P3 shopping                 | client, Discovery            | lab 6–7                                                                            |
| P3 order integrity          | Checkout and server revision | lab 8–11                                                                           |
| P3 bilingual private routes | customer-page and messages   | [gallery](../design/commerce/README.md), [measurements](../testing/TEST_REPORT.md) |
