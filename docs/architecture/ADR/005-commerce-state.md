# ADR 005 · Commerce state

Accepted. Query server snapshots and revalidate after writes. Give each reviewed cart a revision and bind pending checkout to a fingerprint and stable key. A stale review must reload. This costs an extra read and avoids silently buying changed lines.

[Implementation sequences](../DATA_FLOW.md) · [Test results](../../testing/TEST_REPORT.md)
