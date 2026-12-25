# Versioned operations under /api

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

## Phase 2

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

## Customer API

POST /customer expects {op,input}, a same-origin JSON request with X-NC-Action set to 1. The [schemas](../../app/commerce/contract.ts) constrain IDs, quantity, contact fields and password byte limits. The [server adapter](../../app/commerce/bridge.server.ts) unwraps the Spring data envelope. Paths below follow /api/v1/.

- POST auth/login, auth/register, auth/verify, auth/verification/resend, auth/password/forgot, auth/password/reset, auth/refresh and auth/logout.
- user GET/PUT and user/addresses GET/POST with PUT/DELETE by ID.
- GET favourite and cart. POST favourite/add and favourite/remove, cart, cart/update, cart/remove and cart/clear. GET coupon/validate uses server subtotal.
- POST orders/checkout with Idempotency-Key. GET orders and orders/{id}, PUT orders/{id}/cancel. GET payment/{id}. Lab POST payment/cod, payment/test and payment/test/confirm use orderId.
- GET notifications, notifications/unread-count and PUT notifications/{id}/read.
