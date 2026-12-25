# Phase 2 local verification

Windows, Node 26 and installed Chrome. Playwright starts Vite with the fixture flag. Production SSR was independently requested with the flag set against the live empty service. The built server returned 200 for both locales, products, category overview, search, about and sitemap. Missing product and unknown Arabic path returned 404. Canonical, alternate links, description and breadcrumb data were present before JavaScript. The English search was noindex. No sample title was returned in production.

Lighthouse 13.9.1 mobile lab run on the local production /en homepage with an empty catalog measured performance 95, accessibility 100, best practices 100 and SEO 100. LCP was 1.9 s and CLS 0.001. Network dependency depth remained a finding. This single local run preceded the final routing adjustments. This historical baseline covered only the empty catalog.

[Desktop Arabic](../design/screens/ar-1440.webp) · [Mobile English](../design/screens/en-390.webp) · [Full matrix](../design/screens)

Vitest passed eight tests across two files. Chrome passed eight cases, including the keyboard quick-view retest after adding hydration synchronization. At 390px and 1440px, eight page captures each passed the viewport overflow assertion. ESLint, formatting, strict TypeScript and the SSR production build are local gates. Hosted checks are tracked on GitHub.

## Phase 3

23 Vitest checks in three files passed. The contract and rotation tests use simulated responses. All 12 Playwright checks passed in Chrome with the isolated demo catalog. Formatting, lint, strict types and SSR build are separate gates. The dependency audit returned zero known findings after pinning the affected transitive Ajv range.

The 16-stage local suite used Spring revision 7cccc1092f5b2f5d67e7108ab899543e460b20c0, Flyway through V4, MySQL 8.4, 32 fictional products and a loopback mail sink. Chrome exercised the full flow including LAB10, TEST payment, cancellation with simulated refund, COD pending and cancellation. Concurrent submissions yielded one accepted order and one conflict. A second account received 403 reading the first order. Three simultaneous reads survived rotation. Replaying the old refresh revoked the family. A logged-out cookie could not restore access. Firefox and WebKit exercised Arabic account restoration, English history and sign-out using a transferred local Secure cookie through a localhost TLS proxy. Registration and purchase were Chrome-only. External SMTP delivery, hosted authenticated sessions and real payment settlement were outside scope.

Production SSR with populated Spring returned canonical and alternate links for home, listing, category and Arabic product detail. The sitemap excluded private routes. Twelve signed-in shells had private cache and indexing controls with no test email in HTML. Mobile width checks found no horizontal overflow at 375px. A production build against loopback denied checkout, COD, TEST selection and TEST confirmation with 403.

### Lighthouse mobile 13.9.1

Single local built-server measurements before the final cart revision adjustment. The Phase 2 empty catalog numbers above are historical. These are lab measurements.

| Path         | Data         | Performance | Accessibility | Best practices | SEO | LCP    | CLS    |
| ------------ | ------------ | ----------- | ------------- | -------------- | --- | ------ | ------ |
| /en          | 32 products  | 97          | 100           | 100            | 100 | 2.04 s | 0.0012 |
| /en/products | 32 products  | 99          | 100           | 100            | 100 | 0.92 s | 0.0017 |
| /ar/login    | private form | 100         | 100           | 100            | 63  | 0.77 s | 0.0604 |

The login crawlability finding follows intentional noindex. Dependency depth and back-forward cache eligibility remain findings.
