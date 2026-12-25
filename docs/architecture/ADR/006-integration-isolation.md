# ADR 006 · Integration isolation

Accepted. Use disposable Spring and MySQL with loopback mail and a development-only payment switch. Fixture browser tests remain fast in CI. Local integration requires separate provisioning and catches real authorization and transaction failures.

[Implementation sequences](../DATA_FLOW.md) · [Test results](../../testing/TEST_REPORT.md)
