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

## Phase 4

| Requirement                                 | Frontend and data                                    | Evidence                                                                                 |
| ------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| ADM-01 authorization and isolation          | app/admin/access.server.ts, session bridge and vault | A01–03, tests/admin-boundary.test.ts, direct customer rejection                          |
| ADM-02 catalog editing, media and inventory | Locale workspace and strict commands                 | A06–07, studio digests and stock reconciliations                                         |
| ADM-03 reporting and fulfillment            | app/admin/Report.tsx and orders workspace            | A04–05, real order transitions, gross, refunded and net buckets                          |
| ADM-04 customer and promotion access        | Customer projection and coupon commands              | A08, permission matrix and conflict tests                                                |
| ADM-05 events                               | Audit and notification pages                         | A09, ineligible retry failure                                                            |
| ADM-06 RTL, layout and private SEO          | Route-only CSS, charts, private headers              | A10 and [38 screenshots](../design/admin/README.md)                                      |
| DATA-04 deterministic workflow              | scripts/seed.mjs, scripts/studio.mjs, data/demo      | D01–03 and [verified import result](../../data/demo/lab-result.json)                     |
| DEP-04 hosting readiness                    | Pooled MySQL writer with encrypted sessions          | Local replay and isolation checks, [owner checklist](../deployment/PHASE_4_READINESS.md) |
| SEO-04 storefront preservation              | API pagination, SSR metadata and sitemap index       | C01–02 and [measured results](../testing/TEST_REPORT.md)                                 |

The [test definitions](../testing/PHASE_4_CASES.md) explain which results are live, local, simulated, mocked and pending. No subsequent phase is authorized here.
