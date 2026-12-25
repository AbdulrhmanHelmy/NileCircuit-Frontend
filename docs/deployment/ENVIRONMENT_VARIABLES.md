# ENVIRONMENT VARIABLES

VITE_API_BASE_URL is public and ends in /api without a trailing slash. Copy .env.example for local overrides. Rebuild after changing it.

## Phase 2

SITE_ORIGIN defines the public canonical origin. NC_DEMO is a local process flag for the development server. Production ignores it. Keep preview flags out of hosted settings.
In production configure SITE_ORIGIN with the public HTTPS origin. The Vite API base remains public. Never put tokens in either setting.

## Server configuration

Set SITE_ORIGIN to the exact browser origin. Apply scripts/session.sql to a dedicated MySQL schema. Set NC_SESSION_DB to a mysql:// URI with percent-encoded credentials for a dedicated CRUD user. Supply NC_DB_CA as PEM for remote TLS. NC_SESSION_KEY must decode from Base64 to 32 cryptographically random bytes. Use the same key across replicas. Keep all four settings server-only. Restrict access to one writer with session affinity for named locks.

## Disposable test run

1. Bind MySQL 8.4 to 127.0.0.1 port 3348. Create empty nc_lab and nc_sessions schemas and local nc_lab user with fresh credentials. Grant migration privileges only on the disposable databases. Apply scripts/session.sql to nc_sessions. Export NC_LAB=1, NC_DEMO=0, NC_LAB_PASSWORD for the seed user and the server settings above using nc_sessions on numeric loopback.
2. Start node scripts/lab-mail.mjs. Run the Spring jar with Java 21 and its example properties. Override server.address to 127.0.0.1 and port to 8194. Point the datasource at nc_lab, generate a disposable JWT key and supply dummy cloud settings. Disable seeding and scheduled workers. Set Spring mail to 127.0.0.1 port 2529 with SMTP auth and STARTTLS disabled only on loopback. Wait for Flyway through V4.
3. Run node scripts/lab-catalog.mjs once. Set VITE_API_BASE_URL=http://127.0.0.1:8194/api and SITE_ORIGIN=http://localhost:5203. Start pnpm dev --port 5203. Run node scripts/verify-lab.mjs in a separate shell with those same settings. The local message reader uses port 2530. Set NC_LOCAL_TLS to an HTTPS localhost reverse proxy for browser engines requiring TLS to restore Secure cookies. Install Playwright Firefox and WebKit and local Chrome before running.
4. Stop the proxy, browser server, Spring, mail sink and database. Discard disposable schemas and keys. The runner intentionally expires a local encrypted session and replays an old credential. Use a fresh isolated instance for each independent suite.
