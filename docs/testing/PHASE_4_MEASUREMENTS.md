# Commerce lab evidence

The tables in [the test report](TEST_REPORT.md) summarize actual HTTP calls. The fixture scripts are independent of the disposable Spring tests.

## Measurement protocol

Use a local Chrome desktop install, the project's Playwright package and a populated lab. Build the application with the lab API as its compile-time public base, then start the production SSR entry locally. Keep demo, payment simulation and hosted environment markers off in that preview. Use a separate development server and local test administrator for authenticated administration. Run Lighthouse with default simulated mobile throttling and a fresh headless profile on the home, products and first generated product page. Use an isolated cookie jar for the private pages. Never export extra headers, screenshots of sign-in inputs or raw authenticated traces. Compare only page and aggregate metrics. The initial baseline and individual lab results are separate measurements.

To check private routes, use Chromium in scripts/admin-lab.mjs. Check the HTTP status and noindex and cache headers on the actual server document. Browser document bodies must be free of access and refresh credentials. Capture the public routes with the server still connected to Spring. Confirm that the public homepage does not request the administration report bundle. Read the SSR source with client scripts disabled, look for a real product slug on the populated page and a canonical and language variants. Count URLs on each shard and check that there is no private route.

## Repeatability notes

The public dev and lab flags are distinct. Run pnpm e2e with its own fixture web server. An early development run found the backend limiter pausing after approximately nine accounts. The serial importer waited rather than disabling the limiter. A registration without the loopback sink demonstrated why a verified late restart needs the resend command. Canceling an address mutation and logging in from another context validated ownership and session behavior before continuing seeding. The full second pass emitted a zero-write catalog checkpoint.

Lighthouse accessibility is an automated scan of the sampled states. Native validation, menu toggling, focus, browser confirmation and screenshot direction remain separate checks. Manual assistive-technology testing and provider-specific performance checks remain open.
