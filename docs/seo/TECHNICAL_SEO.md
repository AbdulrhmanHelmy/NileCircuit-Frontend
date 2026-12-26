# Discovery indexing

Set SITE_ORIGIN to the production HTTPS origin. Both locale documents carry canonical, alternate ar/en/x-default, Open Graph, description and BreadcrumbList metadata. Slugs take precedence over numeric IDs for canonical detail pages. Product names follow the original service language. Search, query combinations, errors and demo documents use noindex. No ratings, offers or commercial JSON-LD are emitted.

/sitemap.xml emits public base pages and real categories and products from the first 100 groups and 32 home records. Expand enumeration before a larger catalog launch. A failed catalog read returns 503. Demo mode emits an empty URL set.

## Administration isolation and multiple product pages

The role-protected workspace uses a separate private header set on the loader, document, error and action response. The public sitemap uses 100-item API pages and switches to an index for multiple pages. Counts are bounded to Spring's page ceiling. Cache the index and shards for at most one minute. A validation failure returns a non-indexable error. The full-catalog test returned the second product shard with actual names in both locales. No administrator or customer data appears in this output.
