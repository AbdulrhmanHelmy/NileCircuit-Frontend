# ENVIRONMENT VARIABLES

VITE_API_BASE_URL is public and ends in /api without a trailing slash. Copy .env.example for local overrides. Rebuild after changing it.

## Phase 2

SITE_ORIGIN defines the public canonical origin. NC_DEMO is a local process flag for the development server. Production ignores it. Keep preview flags out of hosted settings.
In production configure SITE_ORIGIN with the public HTTPS origin. The Vite API base remains public. Never put tokens in either setting.
