# Rendering

All locale routes use request-time rendering. This avoids freezing an empty catalog or a transient outage into a static deploy. The Vercel preset emits an SSR function. The locale redirect varies by cookie. Discovery shares one route module. Category and product records are included in initial HTML.
