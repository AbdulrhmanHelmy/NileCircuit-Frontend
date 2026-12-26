# ADR 010 · Calendar intervals and simulated money

Accepted. Use Spring's native reporting service. The UI uses two inclusive ISO dates and the gateway advances the upper date by one UTC day. Invalid dates fail without contacting the reporting service. Leap day is tested. The dashboard defaults to 30 UTC calendar dates and rejects a selection longer than 365 inclusive days.

Report rows preserve order counts, daily settlements and top products. The analytics component groups by method and currency, displays refunds separately, groups simulated TEST rows under their own heading, and preserves the backend net amount. The laboratory has no historical activity prior to the import dates. Recency is by Spring order ID and no percent growth or estimated lifetime value is inferred. Dashboard low-stock and failed-event counts come from authenticated page totals. Latest IDs are the most recent records on the last five-record page. Reload after a concurrent order to refresh the sample.
