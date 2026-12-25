# CI CD

Push and pull request events run the read-only Foundation job. Browser checks depend on the built server and installed Chrome. Deployment is separate.

## Phase 2

Playwright starts a separate fixture server on a loopback port after the production build. The workflow uses installed stable Chrome. Only the browser step opts into demo data.
