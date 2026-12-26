# Repeatable Spring import

## Plan or validate without credentials

Use the pinned package manager and run from the frontend root. Start with the checked-in studio images. These commands generate files only.

```sh
node scripts/seed.mjs --assets
node scripts/studio.mjs
node scripts/seed.mjs --assets
```

The middle command is optional and rebuilds local models. Run it only with the pinned Sharp version. The generator validates product and commerce plans before applying anything. With --assets it opens each WebP, checks format, records length and SHA-256 and requires 240 unique output digests. Compare generated files with Git when validating changes. The default invocation makes no HTTP request. The optional --read-public switch permits only bounded GET requests to public categories and products. It rejects --apply, refuses redirects, records counts and stops on a conflicting slug, name or SKU. See [the production plan](PRODUCTION_IMPORT.md).

## Disposable lab

Use a new, dedicated instance for a new cohort. Keep all environment overrides outside the repository. Never point any part of this setup at a hosted API or SMTP server.

1. Run MySQL 8.4 on numeric loopback port 3349. Provision ecommerce_nc4_test for disposable Flyway migrations. Create a separate nc_sessions schema and apply [session.sql](../../scripts/session.sql) there. Use separate credentials. Pin the loopback writer. Set ECOMMERCE_DB_URL exactly to the loopback URI asserted in scripts/seed.mjs. Use it only on the disposable lab. The local database remains isolated.
2. Export NC_LAB=1, NC_DEMO=0, SITE_ORIGIN=http://localhost:5203 and VITE_API_BASE_URL=http://127.0.0.1:8194/api. Set ECOMMERCE_SEED_ENABLED=true and ECOMMERCE_SEED_DATABASE_NAME=ecommerce_nc4_test. Generate distinct disposable seed passwords in the lab secret store, with at least 16 characters. Supply ECOMMERCE_SEED_ADMIN_PASSWORD and ECOMMERCE_SEED_CUSTOMER_PASSWORD only to Spring and the isolated command runners. Use a separate random JWT signing key. Keep seed credentials out of the Vite process. Use the Spring example configuration, dev profile, server.address 127.0.0.1, port 8194, local datasource user and an inert media configuration. Check the process settings directly. An environment assertion in a separate importer cannot establish how another process was started.
3. Start node scripts/lab-mail.mjs on loopback. Configure ECOMMERCE_MAIL_HOST=127.0.0.1 and ECOMMERCE_MAIL_PORT=2529. Disable SMTP auth and STARTTLS only on this isolated sink. The reader on 2530 returns the next verification message once per address. Disable external delivery and scheduled third-party processing. Wait for Spring migrations V1 through V4. Spring's dev bootstrap creates two accounts, one category and two sample books.
4. Configure the session pool and server origin as described in [environment variables](../deployment/ENVIRONMENT_VARIABLES.md). Start pnpm dev --port 5203 --strictPort with the isolated frontend variables. Confirm the API and mail ports respond before providing the importer with lab credentials.
5. Run node scripts/seed.mjs --apply for catalog only. On the same dedicated lab, run node scripts/seed.mjs --apply --transactions for the full exercise. A real run waits on the backend limiter. Use one writer. It creates categories first, then products, coupons and accounts. Mail verification precedes a customer login and five carts. Each order uses its own stable address and idempotency key. Spring owns inventory, audit, promotions and payment ledger changes. The simulator records events when the script runs.
6. Repeat the full command. Compare [the result](../../data/demo/lab-result.json). Run the administrator integration before the expanded customer regression. For gallery-only capture run node scripts/admin-lab.mjs --gallery. Store the output logs outside Git. Stop lab services after verification and retire the test credentials.

## Recovery

The importer uses paginated Spring reads for checkpoints. It matches category name, product SKU, coupon code, customer email and order address. It checks the product's immutable fields and category association. It preserves actual stock after transactions. A conflict on an existing identifier or changed price stops the run. Review drift using admin screens without bulk overwrite. Expired access requires a new process and a new login. HTTP 429 pauses for a minute with a bounded attempt count. An interrupted registration can request a fresh verification message. Missing or expired mail fails closed.

After checkout, query order history before a retry. The importer reuses the checkout key and reads current state. A cart containing a different SKU stops progress. Payment selection, confirmation and transitions are resumed from the last supported state. Only use this against a fresh, owned lab and run the generator once at a time. An order outside its intended path requires manual investigation. The verification phase checks exactly one result per planned address, the expected order state and the first snapshot SKU, plus the seeded identities. Review sampled payments and reconciliation separately. This is sequential recovery, not a lock shared by competing importers. No Flyway repair, reset, SQL commerce writes or schema drop is part of the tool.

## Earlier fixture process

## Future import

Phase 2 performs zero writes. For an authorized pilot export both localized manifest variants, join by SKU, reconcile category IDs by name and check slugs before creating one record. Map to supported fields only. Convert WebP to an accepted upload format and record returned image IDs. Recheck for duplicates before retry. No import script runs in this phase.

## Exact lab process

For the disposable MySQL process only use the loopback development connection below. The URI contains no credentials. Keep the supplied lab user and password outside the URI. The session writer is a separate account. Spring bootstrap adds two sample books. A review expecting 120 planned products should compare the 120 known SKUs rather than the global count.

jdbc:mysql://127.0.0.1:3349/ecommerce_nc4_test?allowPublicKeyRetrieval=true&useSSL=false

The Phase 3 lab and the expanded catalog share no session schema. Never start two mail capture processes on the same port. Enable the Spring test payment mode only in the disposable lab. Keep the local MySQL authentication key pin on the server. The lab checks expect the dev bootstrap and its two original books. Use matching local Spring and frontend environments. Do not configure a tunnel, relay authenticated requests or replace the loopback target.

## Explicit local scripts

The development Spring jar was configured with the example properties through Spring additional configuration, the dev profile, server address loopback, and mail delivery exclusively to the local capture. The verification group requires fictional accounts to have verified and active flags. After the full seed run use node scripts/admin-lab.mjs for CRUD and fulfillment mutations. The catalog-only command is rejected on non-lab targets before authentication. A new operator must review external configuration and confirm the target is the disposable dev profile. Per-record progress is read from committed Spring resources. The checked-in lab summary excludes unrelated test records.
