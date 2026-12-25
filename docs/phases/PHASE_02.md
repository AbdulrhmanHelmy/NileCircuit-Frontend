# Phase 2 · Public storefront and discovery

The public catalog uses server loaders. The explicit local demo option provides a repeatable presentation with real navigation through the same components.

## Browse

Start at /ar or /en, choose an audio category and open a product. Select a detail crop, zoom with Enter, dismiss with Escape and switch language. Search through the header, sort by price, filter by stock and revisit the URL. Try a nonexistent slug to exercise HTTP 404.

## Evidence and boundaries

See [test results](../testing/TEST_REPORT.md), [screen captures](../design/screens), [contracts](../integration/API_CONTRACTS.md) and [SSR decision](../architecture/ADR/002-catalog.md). Eight groups, 32 products and 64 local images are available in preview. Mobile navigation uses a disclosure and filters use a native modal. The live service returned empty collections. No backend writes, transactions, deployment or account work occurred.

New arrivals uses fixture insertion sequence in demo. The public API has no arrival timestamp or descending creation sort, so live copy describes additional catalog entries. Featured rows use a deterministic spread across the first 32 records. Search suggestions cover names already on the page. Related items share the same category. No discount, review, dedicated offer or campaign feed is available.
