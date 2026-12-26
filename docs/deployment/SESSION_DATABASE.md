# Session database deployment runbook

## Prepare a separate database

Provisioning requires owner approval and a dedicated schema. The disposable lab used nc_sessions. Production needs its own writer and credentials. Keep commerce tables, Flyway history and session data under different database identities. A database administrator applies [session.sql](../../scripts/session.sql) with schema creation permissions outside the application.

```sql
SELECT DATABASE(), VERSION(), UTC_TIMESTAMP();
SHOW CREATE TABLE nc_sessions;
SHOW GRANTS FOR CURRENT_USER();
```

Run these checks with an approved staging principal. Confirm a single InnoDB table, an indexed expiry time and one primary key. The runtime account needs SELECT, INSERT, UPDATE and DELETE on the session table. DDL, grants, schema-wide administration and backend application access are outside its privileges. Only a trusted migration identity should apply the SQL file.

## Runtime inputs

Generate the session encryption key using a secret manager backed by a cryptographic RNG. Store 32 random bytes encoded as standard Base64 directly in its secret field. Use one value across replicas in one environment, a different value per environment, and invalidate existing sessions during a planned key change. Do not commit the encoded value, capture console output with it, expose it using VITE or add it to a client-side setting.

Set NC_SESSION_DB to the dedicated MySQL URI. Percent-encode credentials. Do not include query options. Set NC_DB_CA to the certificate chain for remote TLS. Remote verification checks the certificate and server name. In isolated local development only, NC_LOCAL_DB_PUBLIC_KEY can pin a known MySQL server public PEM after a cold restart. It applies only on loopback with NC_LAB=1. Use a trusted source for that public key. Remote deployments require verified TLS.

The server stores only a hashed random handle, sealed payload and UTC expiry. The browser receives the opaque host cookie with HttpOnly, Secure and SameSite=Lax. A successful sign-in sets a seven-day limit. Expired rows fail lookup. New sessions prune at most 50 expired rows. For inactive sites an operator may schedule a separately reviewed indexed small-batch expiry task against only the session schema. Monitor row count, oldest expired row, lock latency and connection saturation. Never store tokens or cookie values in monitoring output.

## Acceptance in disposable staging

1. Verify TLS identity and certificate failure with an incorrect CA. Confirm the runtime cannot access the commerce schema.
2. Connect twice to the same writer. Acquire GET_LOCK using a newly generated random lock name on A with zero timeout. Require result 1. On B require 0 for the same name. Release on A with RELEASE_LOCK and expect 1, then demonstrate acquisition on B. Release B. Repeat through the proposed proxy and after a connection drop. Use only disposable lock names.
3. Load one account concurrently, rotate once and verify that a replay cannot recreate a session. Log out, then request admin data with the previous cookie and check 401. Repeat for two distinct users. Confirm private cache and robots directives on errors as well as on success.
4. Validate connection budgets and cold start with a realistic concurrency cap. Only qualify the service if every operation remains pinned until lock release. Named locks belong to the database connection. Transaction pooling or multiplexing that changes connections invalidates the assumption. See [MySQL locking functions](https://dev.mysql.com/doc/refman/8.4/en/locking-functions.html).
5. Record certificate renewal, key rotation, backup and incident ownership. Stop if any check fails. No hosted service has been provisioned by this phase.
