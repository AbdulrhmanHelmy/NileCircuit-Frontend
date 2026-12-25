# Phase 2 local verification

Windows, Node 26 and installed Chrome. Playwright starts Vite with the fixture flag. Production SSR was independently requested with the flag set against the live empty service. The built server returned 200 for both locales, products, category overview, search, about and sitemap. Missing product and unknown Arabic path returned 404. Canonical, alternate links, description and breadcrumb data were present before JavaScript. The English search was noindex. No sample title was returned in production.

Lighthouse 13.9.1 mobile lab run on the local production /en homepage with an empty catalog measured performance 95, accessibility 100, best practices 100 and SEO 100. LCP was 1.9 s and CLS 0.001. Network dependency depth remained a finding. This single local run preceded the final routing adjustments. No deployed, populated-catalog or field measurements are available.

[Desktop Arabic](../design/screens/ar-1440.webp) · [Mobile English](../design/screens/en-390.webp) · [Full matrix](../design/screens)

Vitest passed eight tests across two files. Chrome passed eight cases, including the keyboard quick-view retest after adding hydration synchronization. At 390px and 1440px, eight page captures each passed the viewport overflow assertion. ESLint, formatting, strict TypeScript and the SSR production build are local gates. Hosted checks are tracked on GitHub.
