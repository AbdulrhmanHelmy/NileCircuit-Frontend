# TEST CASES

Check button type, currency and invalid items. On 375px Arabic and 1280px English verify direction, open the menu, dismiss with Escape and switch language.

## Phase 2

Check missing slugs, SSR metadata, query sorting, availability, no results, keyboard dialogs and mobile filter state. Set the demo flag only on the Vite process. Verify an empty production response remains empty during failures.

## Phase 3

Use scripts/verify-lab.mjs for registration, manual verification, recovery, invalid and valid credentials, private SSR, profile and addresses, synchronized wishlist and basket, coupon, checkout races, simulated payments, cancellation, notifications and cross-user rejection. scripts/session-lab.mjs forces access expiry under concurrent reads, checks rotation and verifies family replay rejection. tests/e2e/customer.spec.ts checks anonymous and demo boundaries. See [results](TEST_REPORT.md).

## Phase 4

[Case matrix](PHASE_4_CASES.md) covers identity, command handling, CRUD, fulfillment and seeding. Compare [lab counts and measurement scope](TEST_REPORT.md) with [the browser gallery](../design/admin/README.md). Header and role denial tests use direct requests so a hidden UI action alone cannot satisfy them.
