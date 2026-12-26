# Hosting checklist for the owner

This document prepares the browser server for a later deployment. All checks here are pending in the hosted account. Owner review remains required for allocation and rollout.

- [ ] Confirm that code review accepts a server environment for SSR, data requests and POST /customer and /admin-action.
- [ ] Obtain approval for a dedicated session writer. Provision an independent staging schema with no access to commerce records. Verify the [session procedure](SESSION_DATABASE.md).
- [ ] Qualify the data provider for TLS, CRUD isolation, named locks, connection affinity, cold starts, concurrency, regional latency and writer failover. Check the [resource estimates](CAPACITY.md).
- [ ] Put the public HTTPS browser origin in SITE_ORIGIN without any route. Use the existing production API base only for an approved public release. Keep session database URL, trusted CA and encryption key in server-only secret storage.
- [ ] Prevent caching of private HTML and React Router data requests. Preserve the original request host and protocol through the trusted proxy. Require matched browser origin and same-origin requests on JSON and multipart commands. Test Arabic and English through the actual HTTPS domain.
- [ ] Disable all lab and demo flags and remove bootstrap variables from the hosted environment. Leave NC_CLOUD_WRITES unset. Managed media, hosted payment writes and simulated checkout are separate authorization decisions.
- [ ] Recheck role revocation, registration, verification, delivery and logout before inviting any user. Require the same session to lock, save and release through one writer connection. Test private SSR and cookie expiry with no shared cache. Monitor aggregate errors and queue capacity without persistent payloads.
- [ ] Obtain separate catalog and storage approvals before considering the [owner import plan](../data/PRODUCTION_IMPORT.md).

## Failure handling

If configuration is incomplete return a private 503. A rejected origin or non-admin role gives 403. An absent session gives 401. Do not disable origin checking to make a proxy route work. Review ingress limits and the actual browser origin, then fix the deployment configuration. Keep diagnostics scrubbed. Stop rollout if lock affinity or TLS cannot be guaranteed.
