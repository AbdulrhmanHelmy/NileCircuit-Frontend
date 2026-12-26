# Phase 4 · Administration, commerce reporting and lab data

The console uses Arabic and English Spring-backed workspaces. Open /ar/login or /en/login, sign in as a verified administrator, then open Administration from the account page. The server checks an active, verified Spring ADMIN on every read and command. The customer storefront and administration share the existing session vault.

## Delivery map

- [Route guide](../design/ROUTE_MAP.md) · [Arabic and English captures](../design/admin/README.md)
- [Administration architecture and diagrams](../architecture/ADMINISTRATION.md) · [Server trust decision](../architecture/ADR/007-admin-authority.md)
- [Controller and authorization matrix](../integration/ADMIN_CAPABILITIES.md) · [Security model](../security/SECURITY_MODEL.md)
- [Original assets](../../data/demo/manifest.json) · [Lab import](../data/DATA_SEEDING.md) · [Verified records](../../data/demo/lab-result.json)
- [Import decision](../architecture/ADR/008-demo-import.md) · [Public comparison](../../data/demo/public-check.json) · [Owner approval procedure](../data/PRODUCTION_IMPORT.md)
- [Verification and measurements](../testing/TEST_REPORT.md) · [Requirements](../requirements/REQUIREMENTS_TRACEABILITY.md)
- [Session provisioning](../deployment/SESSION_DATABASE.md) · [Hosting evaluation](../deployment/CAPACITY.md)

## How to review

1. Check the inventory warning on the overview. Open the affected product, review category, availability and stock, then inspect its movement ledger. The server reports a conflict when a product remains referenced.
2. Open order 6 in a fresh expanded lab. Inspect line item snapshots, the payment, order reconciliation and resource history. Use the status form to apply only the next transition. The real laboratory checks create a separate order for the collection and return test.
3. Open commerce reporting in Arabic. Compare the table of daily amounts and the payment bars. Read TEST rows as simulated. The reporting window includes both dates chosen in the UI.
4. Open the account and customer pages in separate browser contexts. A verified customer receives a private 403 on an admin URL. Signing in through the common login with an administrator account grants access after a fresh role check.
5. Review the commerce lab as a disposable example. The generated catalog and private records are independent of the earlier 32-item fixture preview. The production dry run is catalog-only.

## Review pack

Read the [asset policy](../data/PROVENANCE_POLICY.md), [controller limits](../integration/PHASE_4_LIMITS.md), [environment gates](../deployment/PHASE_4_READINESS.md) and [authorization checks](../testing/PHASE_4_CASES.md).

## Remaining gates

No external image operation was authorized. The Spring lab uses placeholder media configuration. Manual uploads remain gated. The retry test exercised a conflict without a dead-letter delivery. The hosted database and serverless session path require owner-side qualification before release. Phase 5 remains outside this delivery.
