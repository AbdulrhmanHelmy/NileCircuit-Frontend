# FRONTEND ARCHITECTURE

Root owns document direction and providers. Route modules validate locale before rendering. API parsing stays outside React to make malformed responses independently testable.

## Customer boundary

customer-page resolves private routes. Access, Dashboard and Checkout consume the shared shop context and localized messages. contract.ts defines operation input schemas. bridge.server.ts owns Spring orchestration and vault.server.ts owns cookie and persistence. See [sequences](DATA_FLOW.md).
