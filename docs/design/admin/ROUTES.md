# Workspace navigation

Prefix each path with /en or /ar. Open the public login in the chosen language and enter the dashboard through the account view. The same URL can be opened directly by an active verified administrator. An anonymous visit returns a sign-in page with status 401 and a safe same-origin return path. The console supports keyboard navigation through native links, buttons and labels. Escape a form by using its Back link and confirming discarded edits. Destructive changes require confirmation and duplicate submission guards.

| Feature     | Routes                                                          | Interaction                                                                                                              |
| ----------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Overview    | /admin and /admin/reports                                       | Day range, daily financial breakdown, status and top products. Overview also samples latest order IDs and links warnings |
| Catalog     | /admin/products, /admin/products/new, /admin/products/:id       | Search and sort, availability, identifiers, full stock edit, group selection, guarded image controls                     |
| Category    | /admin/categories, /admin/categories/new, /admin/categories/:id | Flat name and description, associated count, protected deletion                                                          |
| Inventory   | /admin/inventory, /admin/inventory/:id                          | Low stock threshold, ledger movements, reconciliation. Open any product editor to reach its history                      |
| Fulfillment | /admin/orders, /admin/orders/:id                                | Items, delivery data, status, tracking, payment, private reconciliation and order audit                                  |
| Users       | /admin/customers, /admin/customers/:id?page=n                   | Keep the same zero-based page when following a detail link. Account actions require confirmation                         |
| Promotion   | /admin/coupons, /admin/coupons/new, /admin/coupons/:id          | Fixed and percentage forms, expiry and usage                                                                             |
| Operational | /admin/audit, /admin/notifications                              | Audit page, outbox status, attempts and dead-letter retry                                                                |
| Action      | POST /admin-action                                              | Server-only command. GET returns 405                                                                                     |

List filters preserve real page boundaries. Search this page affects loaded values only. Product sorting and term search issue GET requests to Spring. The console uses private route data, plain labels and a navigation progress display. Narrow layouts change to a collapsible menu. Wide tables scroll inside the workspace. The browser can display mixed-direction product identifiers. The ID labels in commerce reports link to product detail.
