# Public catalog approval runbook

The [public comparison](../../data/demo/public-check.json) used unauthenticated GET requests only. The service returned zero categories and zero products. The [catalog plan](../../data/demo/public-plan.json) identifies 8 new categories, 120 new products and two proposed local WebP files per SKU. The plan found zero catalog collisions at the time of the check. It made zero hosted writes. A fresh comparison is required before any future import.

## Approval procedure

1. Review the exact records in products.json and categories.json and compare SHA-256 hashes with manifest.json. Verify names, translations, price, stock and the distinction between illustrations and supplier photos. Review the JPEG or PNG conversion policy. The committed WebP files cannot be passed to Spring's JPEG and PNG reader as-is.
2. Run node scripts/seed.mjs --assets --read-public and compare public-check.json with the release snapshot. Stop on a collision or truncated page. Exclude the lab-only files for accounts, test transactions and promotions.
3. The owner should record the approved frontend commit, target, exact SKU list, quantities, language, allowed storage account and maximum cloud bytes, time window and rollback owner. Separate permission is required for cloud actions. The current importer has no remote write mode.
4. A future approved operator can create the named categories first using the controller matrix, then create products using the per-record request schema. Remove lab metadata fields ar and assets. Resolve IDs from the returned responses. Use a restricted, separately authorized account and preserve IDs and the Spring request ID in an operator-only journal. Never copy lab credentials, emails, history or analytics.
5. After approved media conversion and quota checks, upload one validated image at a time through Spring's multipart endpoint. Record the returned product and image IDs. Stop on conflict, unavailable stock reconciliation or partial uploads. Inspect existing assets before resuming an ambiguous upload. Do not retry an asset blindly. Check English and Arabic SSR, public asset URLs, sitemap counts, low-stock state and response latency. Do not activate commerce or charge anyone.
6. On error pause. Reconcile the journal against the public and restricted reads. Deactivate only a newly introduced product after obtaining approval. Revert a single confirmed change only after checking references and Spring history. Escalate database restoration, cloud cleanup or irreversible deletion to the owner. Never perform blanket cleanup.

A populated remote preview, production Cloudinary behavior, external delivery, Enzonic writer privileges and Vercel session locking remain open. No live catalog mutation is part of Phase 4.
