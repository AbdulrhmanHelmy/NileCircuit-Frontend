# NileCircuit 2.0 visual review

Public screens use the populated API in a local production build. Protected screens carry a yellow local-fixture label. They show the real UI components with synthetic data. The preview harness and its data are excluded from the build and commit.

| Screen         | English desktop                                                                    | Arabic mobile                                                              |
| -------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Home           | [Before](../screenshots/after7-1280.jpg) · [After](desktop/live/en-home.webp)      | [Before](../screenshots/after6-390.jpg) · [After](phone/live/ar-home.webp) |
| Catalog        | [Collection](desktop/live/en-products.webp)                                        | [Filters](phone/live/ar-filters.webp)                                      |
| Search         | [Suggestions](desktop/live/en-overlay.webp)                                        | [Results](phone/live/ar-search.webp)                                       |
| Product        | [Quick view](desktop/live/en-quick.webp) · [Gallery](desktop/live/en-gallery.webp) | [Detail](phone/live/ar-product.webp) · [Zoom](phone/live/ar-viewer.webp)   |
| Authentication | [Sign in](desktop/live/en-login.webp)                                              | [Registration](phone/live/ar-register.webp)                                |

## Local fixtures

| Screen         | English desktop                                                          | Arabic mobile                                                 |
| -------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------- |
| Basket         | [Drawer](desktop/local-fixture/en-fixture-drawer.webp)                   | [Cart](phone/local-fixture/ar-fixture-cart.webp)              |
| Checkout       | [Delivery](desktop/local-fixture/en-fixture-checkout.webp)               | [Delivery](phone/local-fixture/ar-fixture-checkout.webp)      |
| Account        | [Overview](desktop/local-fixture/en-fixture-account.webp)                | [Wishlist](phone/local-fixture/ar-fixture-wishlist.webp)      |
| Orders         | [Order details](desktop/local-fixture/en-fixture-account-orders-12.webp) | [History](phone/local-fixture/ar-fixture-account-orders.webp) |
| Administration | [Overview](desktop/local-fixture/en-fixture-overview.webp)               | [Reports](phone/local-fixture/ar-fixture-reports.webp)        |
| Operations     | [Products](desktop/local-fixture/en-fixture-products.webp)               | [Orders](phone/local-fixture/ar-fixture-orders.webp)          |

[Desktop captures](desktop/) · [Phone captures](phone/)

## Recordings

[Storefront in English](motion/shop-en.webm) · [Arabic phone](motion/shop-ar.webm) · [Local basket](motion/basket-local.webm) · [Local operations](motion/operations-local.webm)

The public recordings use the production build. Local basket feedback uses an intercepted browser response. Local operations demonstrate sorting, density, reports and order filtering. No authenticated server mutation was verified.
