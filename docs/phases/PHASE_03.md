# Phase 3 · Customer commerce

Arabic RTL and English LTR cover manual verification and recovery, sign-in, profile, address book, favourites, drawer and cart, coupon review, checkout outcomes, history, order details, security and notifications. Guests resume a validated local destination and confirm additions after login. Spring has no guest basket. The lab uses simulated payment and COD. Hosted builds refuse checkout and payment writes. No real funds or external delivery were involved.

[Routes](../design/ROUTE_MAP.md) · [Gallery](../design/commerce/README.md) · [Contracts](../integration/API_CONTRACTS.md) · [Login and refresh](../integration/AUTHENTICATION.md) · [Shopping sequences](../architecture/DATA_FLOW.md) · [Session model](../security/SECURITY_MODEL.md) · [Test results](../testing/TEST_REPORT.md) · [Local reproduction](../deployment/ENVIRONMENT_VARIABLES.md)

Hosting customer access requires HTTPS, an exact origin, an encrypted session store and the configured backend. Production provisioning and Phase 4 remain outside this delivery.
