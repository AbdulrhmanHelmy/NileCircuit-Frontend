# FRONTEND ARCHITECTURE

Root owns document direction and providers. Route modules validate locale before rendering. API parsing stays outside React to make malformed responses independently testable.
