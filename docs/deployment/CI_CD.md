# CI CD

Push and pull request events run the read-only Foundation job. Browser checks depend on the built server and installed Chrome. Deployment is separate.

## Phase 2

Playwright starts a separate fixture server on a loopback port after the production build. The workflow uses installed stable Chrome. Only the browser step opts into demo data.

## Phase 3

Customer commerce uses a read-only job on Node 24 with immutable checkout, setup-node and pnpm setup revisions. The frozen install precedes formatting, lint, strict types, Vitest, SSR build and Chrome. Run the database lab separately on loopback.

## Phase 4

The hosted verification job runs install with a frozen lockfile, format, lint, type checking, unit tests, the SSR build and Playwright. It has read access to the repository. Spring imports, private credentials, cloud operations and deployment remain outside CI. Inspect the exact pushed SHA on the [Actions page](https://github.com/AbdulrhmanHelmy/NileCircuit-Frontend/actions).
