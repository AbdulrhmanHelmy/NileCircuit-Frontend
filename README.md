# NileCircuit-Frontend

Arabic-first Egyptian electronics shopping demonstration for academic evaluation. Browse in Arabic or English. No payment, delivery or purchase commitments are made.

![Arabic storefront with the sample catalog](docs/design/screens/ar-1440.webp)

## Run locally

Use Node 24 and the pnpm version in package.json. Run **pnpm install --frozen-lockfile**, then **pnpm dev**. The default server reads the public catalog. Start at /ar or /en.

To explore an isolated catalog in PowerShell run `$env:NC_DEMO="1"` followed by `pnpm dev` in the same shell. On Linux or macOS use `NC_DEMO=1 pnpm dev`. Stop the server and remove the variable to resume real reads. Catalog screenshots show fictional records.

## Verification

Run pnpm format, pnpm lint, pnpm check, pnpm test, pnpm build and pnpm e2e. Chrome must be installed. Playwright starts its own dev server. Use pnpm start after building to check production SSR. Set SITE_ORIGIN to the trusted public origin for absolute SEO links.

[Phase report](docs/phases/PHASE_02.md) · [Route map](docs/design/ROUTE_MAP.md) · [Test evidence](docs/testing/TEST_REPORT.md) · [Demo manifest](docs/data/DEMO_DATASET.md) · [Backend](docs/integration/API_CONTRACTS.md)

[Phase 3](docs/phases/PHASE_03.md) · [Customer screenshots](docs/design/commerce/README.md) · [Isolated setup](docs/deployment/ENVIRONMENT_VARIABLES.md) · [Security](docs/security/SECURITY_MODEL.md)

Provision a separate session database for customer access. The fixture preview is browse-only. Checkout and simulated payment require the isolated Spring lab.
