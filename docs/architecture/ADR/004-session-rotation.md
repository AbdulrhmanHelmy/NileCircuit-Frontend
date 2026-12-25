# ADR 004 · Session rotation

Accepted. Store an opaque handle in a host-only cookie. Encrypt the credential pair in MySQL. Serialize work with a named lock and consume refresh state before calling Spring. A crash can require login again. This prevents replay from retrying a spent token.

[Implementation sequences](../DATA_FLOW.md) · [Test results](../../testing/TEST_REPORT.md)
