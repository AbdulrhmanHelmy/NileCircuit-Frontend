Desktop and mobile demo baseline in screenshots. The deployed Arabic root returned a data error. Eight public category pages reported 15 products each. Coupon totals require privileged access. Browse combines discovery and detail routes. Customer and admin wildcard routes share separate shells. Small category thumbnails and competing header rows dilute product focus. Protected screens require isolated sessions.

## Live reads and failure analysis

The deployed Arabic page initially showed the shared load boundary. During the follow-up, /ar took 15.6 seconds on one request. A later response took 1.6 seconds and included Pulse Phone 100 in the server-rendered HTML. The live API returned eight categories and 120 unique products with 240 distinct image URLs. All images decoded.

The old reader waited for categories before requesting the homepage, applied a 15-second per-fetch timeout and collapsed transport, upstream status and invalid payloads into an indistinguishable 503. A 200 status can accompany a rendered error boundary, so verify actual product text. Without the original hosting logs, the exact failed step is unresolved.

Home reads now run concurrently for default queries. One retry covers a transport failure or 502/503/504 within a shared 24-second request budget per read. Logs report resource family, response status or failure class without search text. Invalid payloads fail closed. A rejected request can evict only its own cache record. Error responses preserve the existing boundary and production never enables development fixtures.
