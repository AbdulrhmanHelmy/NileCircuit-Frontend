# FRONTEND ARCHITECTURE

Root owns document direction and providers. Route modules validate locale before rendering. API parsing stays outside React to make malformed responses independently testable.

## Customer boundary

customer-page resolves private routes. Access, Dashboard and Checkout consume the shared shop context and localized messages. contract.ts defines operation input schemas. bridge.server.ts owns Spring orchestration and vault.server.ts owns cookie and persistence. See [sequences](DATA_FLOW.md).

## Phase 4

[Administration sequences](ADMINISTRATION.md) describe the isolated console. React Router resolves localized private loads, checks identity through the encrypted session and scopes the component to that URL. The server-only command map parses input and supplies Spring paths. Report.tsx loads separately on the overview or commerce report. The session bridge remains the only code adding a bearer token. Dashboard CSS stays in the route chunk. [Decision 007](ADR/007-admin-authority.md) explains the read cost.
