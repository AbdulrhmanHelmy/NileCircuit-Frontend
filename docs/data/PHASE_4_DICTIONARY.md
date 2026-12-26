# Commerce demonstration dictionary

The manifest describes a fictional Egyptian electronics shop. The single backend name and description are English. Keep the Arabic description in the repository under ar beside its English counterpart. No imaginary translation property is sent to Spring. The stock service owns quantities after checkout. Assets are local WebP paths. Use server-assigned IDs after import.

| File in data/demo                      | Identity                                                  | Fields and semantics                                                                                                                                                   |
| -------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| categories.json                        | Unique group name                                         | Name, description. The association is supplied in categoryDto                                                                                                          |
| products.json                          | NC4 SKU and stable lower-case slug                        | Unique name, description, Arabic description, EGP price, stock, availability, category reference and two local views                                                   |
| coupons.json                           | ASCII code                                                | Fixed amount or percentage, value, future date, minimum order value and usage cap. The count is maintained by Spring                                                   |
| customers.json                         | Fictional address under example.invalid                   | A display name and email. Passwords are runtime-only. The schema supplies 50 identities, each responsible for five orders                                              |
| orders.json                            | Unique checkout key and unique fictional delivery address | Zero-based customer index, product SKU, lab telephone number and stage. Identifiers are resolved from the backend. The script never fabricates a transaction timestamp |
| manifest.json                          | Unique relative WebP path                                 | Original model source, file lengths and SHA-256 digests                                                                                                                |
| public-plan.json and public-check.json | Category, SKU and slug                                    | Candidate public records and bounded read-only comparison with no production credentials                                                                               |
| lab-result.json                        | Verified order addresses                                  | Final counts grouped by Spring status, duplicate and resume evidence. No passwords, tokens or real addresses                                                           |

## Stage distribution

Every ten generated rows follow the same sequence of outcomes. The order generator creates a cart with one line, applies the customer's cohort coupon and submits checkout. It then follows the requested stage. Stock after the workflow reflects actual checkout, cancellation and return operations.

| Stage   | Workflow                                            |
| ------- | --------------------------------------------------- |
| 0       | Cancel before collecting payment                    |
| 1       | Leave the new order pending                         |
| 2       | Select cash and wait                                |
| 3       | Confirm a simulated payment and leave the order new |
| 4       | Confirm and process                                 |
| 5       | Process and ship with a tracking reference          |
| 6, 7, 8 | Deliver following the paid sequence                 |
| 9       | Return a delivered order and apply the test refund  |

The price and inventory distributions are deterministic. Use the manifest as the specification and the API for current stock. 25 rows per stage yield 250 orders. A separate lab exercise records cash collection, delivery and refund to test the remaining branch. Scheduled events depend on the current clock. No fictitious sales history was backdated.

## Exact distribution

| Group                 | Products |
| --------------------- | -------: |
| Mobiles & Accessories |       15 |
| Laptops & Computers   |       15 |
| Audio & Headphones    |       15 |
| Gaming                |       15 |
| Wearables             |       15 |
| Monitors & Displays   |       15 |
| Power & Charging      |       15 |
| Smart Home            |       15 |

The fictional cohort includes 8 unavailable products and 16 starting low-stock products. All amounts are EGP. The price range is 679 to 37,749 EGP. The original 32 products in the offline browser fixture remain available in that mode. The new expanded data arrives through Spring.
