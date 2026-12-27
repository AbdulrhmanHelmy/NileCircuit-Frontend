# NileCircuit redesign verification

Local changes start at ef2422b. Release remains blocked by isolated authenticated workflow verification.

## Live catalog

The public API exposed eight categories, 120 distinct product IDs and 240 decodable illustration URLs. The Arabic hosted storefront returned an error during baseline review. A later read contained real SSR catalog content. The [audit](CURRENT_EXPERIENCE_AUDIT.md) covers timing and the limits of the evidence. The original Vercel failure remains unattributed. The local production build rendered eight homepage items in both locales.

## Visual evidence

- [Arabic before](screenshots/before6-390.jpg) and [Arabic after](screenshots/ar-390-final.webp)
- [English before](screenshots/before7-1280.jpg) and [English after](screenshots/en-1440-final.webp)
- [Arabic category links](screenshots/ar-1440-categories-final.webp) and [English mobile category links](screenshots/en-390-categories-final.webp)
- [Full image audit sheet](screenshots/catalog-audit.jpg) and [old and new category art](screenshots/category-comparison.webp)
- [Storefront browsing video](browsing.webm), [visual review](VISUAL_REVIEW.md) and [public route captures](screenshots/)
- [Performance measurements](PERFORMANCE_REPORT.md) and [accessibility checks](ACCESSIBILITY_REPORT.md)

## Delivered scope

Home composition, category artwork, category labels, shelf ordering, scroll effects, alternate views, search suggestions, collection and detail styling, quick view, cart feedback, authentication artwork and shared account and admin styles changed. The category labels use the real API names. The 240 product views remain unchanged. The prior importer, production scripts, secrets and private notes are excluded.

## Release constraints

The isolated test database was copied to a temporary directory. Automatic approval review blocked launching the mail, Spring and dev-server stack with the local environment profile. No authenticated customer, checkout, administrator, inventory, mail or notification end-to-end results are available. Workspace style edits have no signed-in visual proof. Product-specific new renders, complete authenticated interaction and motion evidence, manual assistive technology checks and the full before/after route matrix remain incomplete. Public login, registration and password recovery were viewed without submitting production data.

The repository build, unit tests, static checks and browser evidence are local. Hosted GitHub Actions, a Vercel rollout and post-deploy rendering are unverified. The branch must stay local until release gates pass.

## Automated checks

The production build, strict TypeScript, ESLint, code formatting, production dependency audit, 41 Vitest cases and 14 Chrome fixture cases passed. The last production build also passed the narrower Chromium, Firefox and WebKit homepage smoke checks in both languages at 390 and 1440 CSS pixels. Each browser rendered eight products and dismissed typed suggestions with Escape. Responsive fixture checks cover all nine requested widths.
