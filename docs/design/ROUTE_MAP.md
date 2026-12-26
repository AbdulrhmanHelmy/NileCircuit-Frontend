# Route map

The root selects /ar or /en via the locale cookie. Prefix each path below with either locale.

- /products, /search, /categories and /categories/3
- /product/nova-s9 or a numeric identifier
- /about, /faq, /contact, /shipping, /returns, /privacy, /terms and /guides

Use term, category, available, sort and page in listing URLs. Demo examples require the development flag. Missing records and unknown paths return 404. Contact links to GitHub for technical issues.

## Phase 3

Prefix paths with /ar or /en. Guest pages are /login, /register, /verify-email, /forgot-password and /reset-password. Protected paths are /account, /account/profile, /account/security, /account/addresses, /account/notifications, /account/orders, /account/orders/{id}, /wishlist, /cart, /checkout, /checkout/success and /checkout/failure. The drawer opens from the header. The server reserves /customer for actions. Private routes stay outside the sitemap.

## Phase 4

[Console routes](admin/ROUTES.md) use both language prefixes, including the order, customer, category, promotion and inventory detail pages. Payments share an order ID. Media uses the product editor. The same authenticated administration pages are private in HTML and data responses. GET /admin-action is method-restricted. Private URLs do not appear in the sitemap.

### Dashboard aliases

The bare locale dashboard is the primary entrypoint. A direct language switch changes only the locale prefix. The actual segment set is overview, reports, products, categories, inventory, orders, customers, coupons, audit, notifications. /admin-action requires same-site command POST. No privileged proxy is advertised in the index.
