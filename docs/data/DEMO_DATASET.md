# Local fixture catalog

The bilingual manifest in app/catalog/demo.server.ts constructs eight groups of four fictional products. IDs, ASCII slugs, SKUs, EGP prices and stock are deterministic. Every seventh item is unavailable. Use NC_DEMO=1 only with the development server. Demo SSR shows a label and noindex. The demo sitemap contains no product URLs.

The 64 WebP assets in fixtures/photos pair a main view with a cropped detail for each product. Two original AI-generated 4×4 isolated packshot sheets were divided with Sharp using scripts/crop.mjs. Each row joins two categories. The second sheet supplies variants three and four. Detail views are crops of the same rendering. They do not establish additional specifications. The headphones and controller banners are original AI-generated promotional graphics. The public group thumbnails are editorial images. Raw generations stay outside Git. Running the crop script with new sheets replaces the artwork and its controller crop needs the separate banner restored.

The Vite middleware serves the fixture directory only under the explicit development flag. The production build removes the branch. API errors are surfaced independently.
