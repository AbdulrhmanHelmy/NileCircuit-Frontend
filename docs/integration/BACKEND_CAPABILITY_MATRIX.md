# BACKEND CAPABILITY MATRIX

Reviewed SpringBootEcommerceAPI 7cccc1092f5b2f5d67e7108ab899543e460b20c0 including controllers, security matchers, records and integration guide. Only health and categories were probed live.

| Area     | Source support                                                                                  | Constraint                                                   |
| -------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Catalog  | Public search, slug, category, image upload and inventory                                       | Single name field. No translation or separate brand resource |
| Customer | Verification, recovery, profile, addresses, favourites, notifications                           | Free text address, no governorate list                       |
| Commerce | Authenticated cart, coupon quote, checkout, cancellation, tracking number, COD and test payment | No guest cart, carrier feed or live card gateway identified  |
| Admin    | Commerce reports, customer activation, coupon management, audit, outbox                         | No general settings, campaign or CMS endpoints identified    |
| Content  | No guides, reviews, related products or contact submission routes found                         | Editorial content requires frontend ownership                |

Public reads returned HTTP 200 on 25 December 2026. Both actuator health subpaths readiness and liveness returned UP. Categories with size=1 returned zero total elements. Browser CORS from Vercel remains unverified.

## Phase 2

Read-only catalog operations are covered in API_CONTRACTS.md. No dedicated promotions, public merchandising order, arrival date, translated product record or review endpoint was identified. Names and descriptions remain verbatim. A future adapter can select language fields with fallback to the supplied original.
Phase 2 added public product, category and search probes. See API_CONTRACTS.md for the responses.

## Phase 3 verification

Local Spring exercised registration through recovery, profile and address operations, authenticated favourites and cart, quote, order creation, cancellation, simulated refund, payment and notifications. Security links to password recovery. Free-form shipping, single-currency review and backend order status bound the UI. External mail, real payments and carrier events were outside the lab.

## Phase 4 controller audit

[Endpoint, request, response and role matrix](ADMIN_CAPABILITIES.md) supersedes the earlier administration deferrals. [Operation allowlist and results](API_CONTRACTS.md) describes the frontend facade. [Limits](PHASE_4_LIMITS.md) records service constraints, lab-specific financial permissions and unsupported management features. The original Spring repository was inspected read-only.
