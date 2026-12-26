# API contracts

[Phase 4 capability matrix](ADMIN_CAPABILITIES.md) · [Prior storefront documentation](../architecture/FRONTEND_ARCHITECTURE.md)

The public catalog uses the API prefix VITE_API_BASE_URL and Spring version /v1. All admin commands use the private session bridge. A JSON command has exactly an operation and its input. Product images use the separate multipart parser. No command accepts a method, URL, actor or role.

| Command                       | Accepted input                      | Notes                                                                                |
| ----------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------ |
| products, categories, coupons | body plus optional existing id      | Without an ID the server creates a resource. With an ID it performs the matching PUT |
| deleteProduct, deleteCategory | id                                  | Numeric identifier only. Spring owns referential conflicts                           |
| active                        | id, active boolean                  | Only changes a customer's activation state                                           |
| transition                    | id, status, optional trackingNumber | Tracking mandatory for shipping. Spring rejects a disallowed predecessor             |
| collect                       | id                                  | Lab-only COD                                                                         |
| returnOrder                   | id, cashRefundConfirmed boolean     | Lab only. Cash refunds require an explicit acknowledgement                           |
| retry                         | id                                  | Spring requires a dead-letter status                                                 |
| upload                        | id and image as multipart           | A JPEG or PNG plus product ID. The gateway constructs the filename                   |
| removeImage                   | id, imageId                         | Both IDs must be positive                                                            |

Use app/admin/access.server.ts as the executable schema. Required fields, numeric bounds, date syntax and supported enum values are validated before issuing a privileged request. Forms provide localized status explanations and handle collisions without assuming a successful write. Each entrypoint rechecks role using GET /user under the caller's encrypted session. Valid mutations return only a positive acknowledgement. No second bearer token is returned to the browser.

Authoritative Spring controllers under version 1 are listed below. Retain this inventory when checking changes to the backend.

## Earlier application contracts

## Versioned operations under /api

- `PUT, DELETE /v1/user/addresses/{id}`
- `GET, PUT /v1/user`
- `PUT, DELETE /v1/product/admin/{id}`
- `PUT /v1/orders/{id}/update`
- `PUT /v1/orders/{id}/cancel`
- `PUT /v1/orders/admin/{id}/status`
- `PUT /v1/orders/admin/{id}/return`
- `PUT /v1/notifications/{id}/read`
- `PUT, DELETE /v1/categories/admin/{id}`
- `PUT /v1/admin/customers/{id}/active`
- `GET, PUT /v1/admin/coupon/{id}`
- `GET, POST /v1/user/addresses`
- `POST /v1/product/admin/img/{id}`
- `POST /v1/product/admin/images/cleanup`
- `POST /v1/product/admin`
- `POST /v1/payment/test/confirm`
- `POST /v1/payment/test`
- `POST /v1/payment/cod`
- `POST /v1/payment/admin/cod/collect`
- `POST /v1/orders/checkout`
- `POST /v1/favourite/remove`
- `POST /v1/favourite/add`
- `POST /v1/categories/admin`
- `POST /v1/cart/update`
- `POST /v1/cart/remove`
- `POST /v1/cart/clear`
- `GET, POST /v1/cart`
- `POST /v1/auth/verify`
- `POST /v1/auth/verification/resend`
- `POST /v1/auth/register`
- `POST /v1/auth/refresh`
- `POST /v1/auth/password/reset`
- `POST /v1/auth/password/forgot`
- `POST /v1/auth/logout`
- `POST /v1/auth/login`
- `POST /v1/admin/notifications/{id}/retry`
- `GET, POST /v1/admin/coupon`
- `GET /v1/product/{id}`
- `GET /v1/product/slug/{slug}`
- `GET /v1/product/search`
- `GET /v1/product/category`
- `GET /v1/product/admin/inventory/{id}/reconcile`
- `GET /v1/product/admin/inventory/{id}/movements`
- `GET /v1/product/admin/inventory/low-stock`
- `GET /v1/product`
- `GET /v1/payment/{orderId}`
- `GET /v1/payment/admin/{orderId}/reconcile`
- `GET, DELETE /v1/orders/{id}`
- `GET /v1/orders/all`
- `GET /v1/orders`
- `GET /v1/notifications/unread-count`
- `GET /v1/notifications`
- `GET, DELETE /v1/favourite`
- `GET /v1/coupon/validate`
- `GET /v1/categories/{id}/products`
- `GET /v1/categories/{id}`
- `GET /v1/categories/search`
- `GET /v1/categories`
- `GET /v1/admin/reports/commerce`
- `GET /v1/admin/notifications`
- `GET /v1/admin/customers`
- `GET /v1/admin/coupon/code`
- `GET /v1/admin/audit`
- `DELETE /v1/product/admin/img/{id}/{imgId}`
- `DELETE /v1/admin/verification/tokens/expired`
- `DELETE /v1/admin/sessions/expired`

### Phase 2

Base https://springbootecommerceapi.rimbra.live/api/v1. Read the data envelope. Category pages carry items and totalPages. Category products wrap the page under products. Product responses carry id, name, description, price, currency, stock, isAvailable, category, images, sku and slug. Image URLs can be null.

| GET                                  | Usage                                            |
| ------------------------------------ | ------------------------------------------------ |
| categories?size=100                  | First category page and group resolution         |
| categories/{id}                      | Category lookup outside the cached list          |
| categories/{id}/products             | Unfiltered category page                         |
| product                              | Default listing                                  |
| product/search                       | Home, related, text search and filtered listings |
| product/{id} and product/slug/{slug} | Numeric ID or business slug                      |

The search operation accepts term up to 100 characters, positive category ID, available boolean and sort from id, price, price-desc, name. Page is zero-based up to 10000. Size is 1–100. UI pages use eight records. A missing record returns 404, bad parameters 400, and transport or malformed payload failures 503. Search by exact category name uses categories/search?name= and product/category?categoryName= in the API inventory. The UI uses IDs to avoid ambiguity.

Live GET probes returned 200 for categories, product, filtered product/search and product/category. Missing category ID 1, its products, category name Audio, product ID 1 and sample slug returned 404. The live catalog could not validate populated responses.

### Customer API

POST /customer expects {op,input}, a same-origin JSON request with X-NC-Action set to 1. The [schemas](../../app/commerce/contract.ts) constrain IDs, quantity, contact fields and password byte limits. The [server adapter](../../app/commerce/bridge.server.ts) unwraps the Spring data envelope. Paths below follow /api/v1/.

- POST auth/login, auth/register, auth/verify, auth/verification/resend, auth/password/forgot, auth/password/reset, auth/refresh and auth/logout.
- user GET/PUT and user/addresses GET/POST with PUT/DELETE by ID.
- GET favourite and cart. POST favourite/add and favourite/remove, cart, cart/update, cart/remove and cart/clear. GET coupon/validate uses server subtotal.
- POST orders/checkout with Idempotency-Key. GET orders and orders/{id}, PUT orders/{id}/cancel. GET payment/{id}. Lab POST payment/cod, payment/test and payment/test/confirm use orderId.
- GET notifications, notifications/unread-count and PUT notifications/{id}/read.

## Spring controller inventory

The read-only snapshot below is extracted from the local Spring controller annotations. A controller may contain customer or operational methods which the console does not expose. Use [the allowlist matrix](ADMIN_CAPABILITIES.md) for exposed functionality. Bases are versioned with /v1. Admin feature constraints apply even where a catalog operation permits anonymous access in Spring.

| Spring controller | Controller suffixes with HTTP methods |
| ----------------- | ------------------------------------- |

| AuditController | GET /v1/admin/audit/ |
| AdminController | GET /v1/admin/customers · PUT /v1/admin/customers/{id}/active · DELETE /v1/admin/verification/tokens/expired · DELETE /v1/admin/sessions/expired |
| AuthController | POST /v1/auth/login · POST /v1/auth/register · POST /v1/auth/verify · POST /v1/auth/verification/resend · POST /v1/auth/password/forgot · POST /v1/auth/password/reset · POST /v1/auth/refresh · POST /v1/auth/logout |
| CartController | GET /v1/cart/ · POST /v1/cart/ · POST /v1/cart/remove · POST /v1/cart/update · POST /v1/cart/clear |
| CategoryController | POST /v1/categories/admin · PUT /v1/categories/admin/{id} · DELETE /v1/categories/admin/{id} · GET /v1/categories/ · GET /v1/categories/{id} · GET /v1/categories/search · GET /v1/categories/{id}/products |
| ProductController | GET /v1/product/ · GET /v1/product/search · GET /v1/product/slug/{slug} · GET /v1/product/admin/inventory/{id}/movements · GET /v1/product/admin/inventory/{id}/reconcile · POST /v1/product/admin/images/cleanup · GET /v1/product/admin/inventory/low-stock · GET /v1/product/category · GET /v1/product/{id} · POST /v1/product/admin · PUT /v1/product/admin/{id} · DELETE /v1/product/admin/{id} · POST /v1/product/admin/img/{id} · DELETE /v1/product/admin/img/{id}/{imgId} |
| NotificationAdminController | GET /v1/admin/notifications/ · POST /v1/admin/notifications/{id}/retry |
| NotificationController | GET /v1/notifications/ · GET /v1/notifications/unread-count · PUT /v1/notifications/{id}/read |
| OrderController | POST /v1/orders/checkout · GET /v1/orders/all · GET /v1/orders/ · PUT /v1/orders/admin/{id}/status · PUT /v1/orders/admin/{id}/return · GET /v1/orders/{id} · PUT /v1/orders/{id}/cancel · PUT /v1/orders/{id}/update · DELETE /v1/orders/{id} |
| PaymentController | GET /v1/payment/{orderId} · POST /v1/payment/test/confirm · POST /v1/payment/cod · POST /v1/payment/admin/cod/collect · GET /v1/payment/admin/{orderId}/reconcile · POST /v1/payment/test |
| CouponController | POST /v1/admin/coupon/ · GET /v1/admin/coupon/ · PUT /v1/admin/coupon/{id} · GET /v1/admin/coupon/{id} · GET /v1/admin/coupon/code |
| CouponQuoteController | GET /v1/coupon/validate |
| ReportingController | GET /v1/admin/reports/commerce |
| UserController | PUT /v1/user/ · GET /v1/user/addresses · POST /v1/user/addresses · PUT /v1/user/addresses/{id} · DELETE /v1/user/addresses/{id} · GET /v1/user/ |
| WishlistController | GET /v1/favourite/ · POST /v1/favourite/add · POST /v1/favourite/remove · DELETE /v1/favourite/ |
