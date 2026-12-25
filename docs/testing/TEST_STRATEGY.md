# TEST STRATEGY

Isolate invalid payloads with a stubbed fetch. Exercise the built server with Chrome for layout and navigation. Keep live checks read-only.

## Phase 3

Run pnpm test for input, session and transport simulations. Run pnpm e2e against the fixture catalog for SSR and browser regressions. The separately provisioned [integration lab](../deployment/ENVIRONMENT_VARIABLES.md) uses real Spring, Flyway, MySQL, a local mail receiver and synthetic accounts. Hosted CI covers the first two layers.
