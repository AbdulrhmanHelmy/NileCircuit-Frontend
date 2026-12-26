# COMPONENT ARCHITECTURE

Store composes a semantic navigation landmark and native Button. Pass accessible names as children. Consumers control expansion and the corresponding region ID.

## Phase 2

Browse owns navigation, editorial composition and route metadata. Gallery, Products, Recent and Listing live in app/catalog/Discovery.tsx. Dialog state belongs to the closest trigger. Catalog reads run on the server.

## Administration

The admin workspace composes navigation, record forms, paged grids and the report boundary. Command validation, authorization and target construction live in app/admin/access.server.ts. Read [the diagrams](ADMINISTRATION.md) with the [role matrix](../integration/ADMIN_CAPABILITIES.md). The commerce chart module stays on its own async chunk so the storefront has no chart dependency at startup.
