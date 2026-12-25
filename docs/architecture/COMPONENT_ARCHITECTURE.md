# COMPONENT ARCHITECTURE

Store composes a semantic navigation landmark and native Button. Pass accessible names as children. Consumers control expansion and the corresponding region ID.

## Phase 2

Browse owns navigation, editorial composition and route metadata. Gallery, Products, Recent and Listing live in app/catalog/Discovery.tsx. Dialog state belongs to the closest trigger. Catalog reads run on the server.
