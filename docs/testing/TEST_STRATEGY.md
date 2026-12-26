# TEST STRATEGY

Isolate invalid payloads with a stubbed fetch. Exercise the built server with Chrome for layout and navigation. Keep live checks read-only.

## Phase 3

Run pnpm test for input, session and transport simulations. Run pnpm e2e against the fixture catalog for SSR and browser regressions. The separately provisioned [integration lab](../deployment/ENVIRONMENT_VARIABLES.md) uses real Spring, Flyway, MySQL, a local mail receiver and synthetic accounts. Hosted CI covers the first two layers.

## Phase 4

Keep the 12 browser fixture checks deterministic for hosted CI. Run the resource-heavy isolated Spring tests separately with a new lab schema, localized admin server and local mail reader. Use a nonprivileged context for direct action denials. Exercise the authenticated gateway through node scripts/admin-lab.mjs, then run node scripts/verify-lab.mjs --expanded for the wider catalog. The gallery-only flag avoids repeated integration records. [Test cases](PHASE_4_CASES.md) and [measurements](PHASE_4_MEASUREMENTS.md) describe the failure states, server headers, rotation cases and browser boundaries.
