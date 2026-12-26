# Phase 4 verification

## Results by boundary

| Run                       | Observed result                                     | Boundary                                                                                                                   |
| ------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Vitest                    | 40 passed in five files                             | Includes schema, projection, identity and request tests. Eight policy tests stub the session/API boundary                  |
| Playwright CI suite       | 12 passed in 57.7 seconds                           | Installed Chrome against the isolated storefront fixture. Distinct from the populated commerce tests                       |
| Customer integration      | 16 stages passed                                    | Spring Boot, MySQL, Flyway V1–V4, session schema, mail sink and frontend. See below                                        |
| Administrator integration | Full script and a separate gallery pass completed   | Chrome and APIRequestContext against Spring. Read coverage is independent of fixture tests                                 |
| Gallery                   | 19 captures per locale                              | [38 Arabic and English files](../design/admin/README.md). Browser, server headers, visual spot checks and route assertions |
| Manifest                  | 120 distinct SKUs, 240 unique WebP digests          | [Manifest](../../data/demo/manifest.json)                                                                                  |
| Import                    | 250 address matches before replay and 250 afterward | [Per-state verification](../../data/demo/lab-result.json). Zero duplicate orders and zero repeated product inserts         |
| Build                     | SSR and client compiled with lazy reporting         | Admin route 23.59 kB raw, 9.19 kB gzip. Separate report chunk 433.01 kB raw, 125.58 kB gzip                                |
| Dependency review         | No known advisories                                 | pnpm audit. Check at release again                                                                                         |
| External systems          | Local lab only for changes                          | No production database write, external asset change, hosted payment or real email delivery                                 |

## Lab records

The isolated backend ran MySQL Community 8.4.10, two schemas and production Spring code under the dev profile. The test jar was built from backend revision recorded in the [capability matrix](../integration/ADMIN_CAPABILITIES.md). The frontend lab imported 8 categories, 120 catalog products, 15 coupons and 50 verified synthetic customers via the API. The Spring development fixture contributed an additional two books and one group. The first catalog verification counted 122 products. The gallery also shows Spring bootstrap records. Later tests added disposable orders, accounts and coupons. Counts here refer to the requested cohort except where marked as schema totals.

| Planned order outcome | Count | Payment observed through Spring                            |
| --------------------- | ----: | ---------------------------------------------------------- |
| Canceled              |    25 | Failed without a selected method                           |
| New                   |    75 | 25 unselected pending, 25 cash pending, 25 paid simulation |
| Processing            |    25 | Paid simulation                                            |
| Shipped               |    25 | Paid simulation                                            |
| Delivered             |    75 | Paid simulation                                            |
| Returned              |    25 | Refunded simulation                                        |

The importer finished all 50 customer batches despite rate limiting. A restart read the 250 matching addresses, verified the resulting SKU and state for each, matched all 50 accounts and all 15 planned coupons and produced zero extra planned orders. A separate API read of all 250 payments counted 150 paid test records and 25 refunded test records. A payment in a pending or failed state contributes no collection. All 120 product reconciliations agreed across 432 stock movements. At the post-regression sample there were 1,428 audit rows and 901 outbox rows across the lab, including regression traffic, with zero DEAD rows. Absolute audit counts can change after the next login. No external sale happened.

## Browser and server checks

The expanded regression used scripts/verify-lab.mjs --expanded. Chrome ran CSRF and guest gating, registration, verification, forgotten password and reset, login with an unsafe return destination, profile and saved addresses, wishlist synchronization, cart edits, stock denial, mobile checkout with a coupon, simulated confirmation and refund, concurrent checkout and a cash cancellation, history, notification read state, concurrent refresh and revocation, cross-account denial and logout replay. A local TLS proxy allowed Firefox and WebKit to restore the secure session and navigate account and order history before signing out. Those engines did not run the full checkout.

The isolated admin script checked customer rejection on GET and direct mutations, 401 for an anonymous command, foreign Origin rejection, invalid operation shape, invalid negative stock, Spring conflict for referenced category deletion, product and category create/edit/delete, stock readback, activation and reactivation of the development customer, coupon create/update and page two, low stock, order reconciliation, invalid state transition, retry conflict for an ineligible outbox event, blocked upload, COD lifecycle, collection, delivery, explicit cash refund and return. The 820px tablet probe opened the product editor, rejected negative stock through browser validation and navigated to an Arabic order detail. Its two buyer contexts were separate from the anonymous context. The server returned 403 for a customer accessing /en/admin and a customer attempting a direct product deletion. Unauthenticated direct writes returned 401. The gallery assertions checked no-store, noindex, localized rendering and header menu navigation. No browser errors were recorded on completion.

The initial registration test caught a missing local mail listener. After the loopback sink was started, the existing account was verified through resend. A MySQL cold-connection authentication failure after restart was resolved by providing the trusted local public key to the lab driver. Hostile origins, role injection, image size and media type, privilege checks, date conversion and unrecognized commands are covered by Vitest. The Cloudinary request builder has a mock contract test. A direct request to the real local image command returned 403 with external writes disabled. A retry of an ineligible notification returned 409. No success claim is made for a DEAD retry, external image upload or removal, SMTP delivery or hosted payment processing.

## Lighthouse 13.9.1

Local mobile runs against populated Spring data with headless Chrome. A single run per page, default simulation. Reported values are lab observations rather than a guarantee for hosted infrastructure. Each row has a successful HTTP audit. The authenticated pages used an isolated session in development. Development transformation and HMR are included in their performance cost. No saved browser profile or Lighthouse report containing authentication headers is checked in.

| URL                         | Server                          | Performance | Accessibility | Best practices | SEO |     LCP |    CLS |
| --------------------------- | ------------------------------- | ----------: | ------------: | -------------: | --: | ------: | -----: |
| /en                         | Production SSR build            |          97 |           100 |            100 | 100 | 2051 ms | 0.0012 |
| /en/products                | Production SSR build            |         100 |           100 |            100 | 100 |  832 ms | 0.0080 |
| /en/product/pulse-phone-100 | Production SSR build            |         100 |           100 |            100 | 100 |  907 ms | 0.0023 |
| /en/admin                   | Authenticated local development |          67 |           100 |            100 |  50 | 1104 ms | 0.0026 |
| /ar/admin/products          | Authenticated local development |          80 |           100 |            100 |  54 | 1247 ms | 0.0025 |

Admin indexing is deliberately blocked by headers and HTML. The SEO category is recorded for completeness. Only the public screens are intended to be searchable. SSR included canonical and Arabic, English and default alternates. The sitemap index linked both product partitions. The second partition contained actual backend product URLs. Anonymous administration returned 401 and the unknown slug returned 404. The report chunk loads on administrative reporting routes only.

Use the final main commit and its workflow for hosted quality evidence. The integration lab runs separately from CI because it requires disposable MySQL, the Spring jar, local verification mail and owner-managed credentials.

## Previous baseline

## Phase 2 local verification

Windows, Node 26 and installed Chrome. Playwright starts Vite with the fixture flag. Production SSR was independently requested with the flag set against the live empty service. The built server returned 200 for both locales, products, category overview, search, about and sitemap. Missing product and unknown Arabic path returned 404. Canonical, alternate links, description and breadcrumb data were present before JavaScript. The English search was noindex. No sample title was returned in production.

Lighthouse 13.9.1 mobile lab run on the local production /en homepage with an empty catalog measured performance 95, accessibility 100, best practices 100 and SEO 100. LCP was 1.9 s and CLS 0.001. Network dependency depth remained a finding. This single local run preceded the final routing adjustments. This historical baseline covered only the empty catalog.

[Desktop Arabic](../design/screens/ar-1440.webp) · [Mobile English](../design/screens/en-390.webp) · [Full matrix](../design/screens)

Vitest passed eight tests across two files. Chrome passed eight cases, including the keyboard quick-view retest after adding hydration synchronization. At 390px and 1440px, eight page captures each passed the viewport overflow assertion. ESLint, formatting, strict TypeScript and the SSR production build are local gates. Hosted checks are tracked on GitHub.

### Phase 3

23 Vitest checks in three files passed. The contract and rotation tests use simulated responses. All 12 Playwright checks passed in Chrome with the isolated demo catalog. Formatting, lint, strict types and SSR build are separate gates. The dependency audit returned zero known findings after pinning the affected transitive Ajv range.

The 16-stage local suite used Spring revision 7cccc1092f5b2f5d67e7108ab899543e460b20c0, Flyway through V4, MySQL 8.4, 32 fictional products and a loopback mail sink. Chrome exercised the full flow including LAB10, TEST payment, cancellation with simulated refund, COD pending and cancellation. Concurrent submissions yielded one accepted order and one conflict. A second account received 403 reading the first order. Three simultaneous reads survived rotation. Replaying the old refresh revoked the family. A logged-out cookie could not restore access. Firefox and WebKit exercised Arabic account restoration, English history and sign-out using a transferred local Secure cookie through a localhost TLS proxy. Registration and purchase were Chrome-only. External SMTP delivery, hosted authenticated sessions and real payment settlement were outside scope.

Production SSR with populated Spring returned canonical and alternate links for home, listing, category and Arabic product detail. The sitemap excluded private routes. Twelve signed-in shells had private cache and indexing controls with no test email in HTML. Mobile width checks found no horizontal overflow at 375px. A production build against loopback denied checkout, COD, TEST selection and TEST confirmation with 403.

#### Lighthouse mobile 13.9.1

Single local built-server measurements before the final cart revision adjustment. The Phase 2 empty catalog numbers above are historical. These are lab measurements.

| Path         | Data         | Performance | Accessibility | Best practices | SEO | LCP    | CLS    |
| ------------ | ------------ | ----------- | ------------- | -------------- | --- | ------ | ------ |
| /en          | 32 products  | 97          | 100           | 100            | 100 | 2.04 s | 0.0012 |
| /en/products | 32 products  | 99          | 100           | 100            | 100 | 0.92 s | 0.0017 |
| /ar/login    | private form | 100         | 100           | 100            | 63  | 0.77 s | 0.0604 |

The login crawlability finding follows intentional noindex. Dependency depth and back-forward cache eligibility remain findings.

## Evidence index

[Case matrix](PHASE_4_CASES.md) · [Payment and order observations](../../data/demo/lab-result.json) · [Owner dry run](../../data/demo/public-check.json) · [Captures](../design/admin/README.md). The 38 final Phase 4 WebP images occupy 1,240,648 bytes. The browser integration ran against the private lab separately from the 12 conventional CI checks.
