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
