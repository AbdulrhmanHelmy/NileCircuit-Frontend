# ADR 009 · External image changes require a separate approval

Accepted. The browser sends only a product ID and file or image ID to an allowlisted gateway. No storage credential enters the bundle. Spring owns final validation and asset lifecycle. Local illustrations are separate from the backend image relation.

The host must be explicitly configured for approved cloud writes and the import lab never enables that flag. Product deletion also checks for linked images when the flag is closed. The route carries no cleanup command. Before any future exercise, use separate test storage, an approved budget and an owner-provided target. The candidate Spring build enforces 5 MiB per file, PNG or JPEG and a maximum edge of 4096 pixels. Vercel function request limits can be lower than that envelope. Reject failures before retrying to avoid accidental duplicate assets.
