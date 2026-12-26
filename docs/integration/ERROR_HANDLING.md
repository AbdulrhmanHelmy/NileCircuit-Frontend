# ERROR HANDLING

The client rejects unsuccessful HTTP responses before decoding JSON. Query exposes pending and error states. Preserve request IDs for later support and map field violations to forms.

## Customer requests

The bridge returns numeric status and preserves upstream Retry-After. Private 401 triggers at most one rotation and retry before invalidation. A forbidden resource stays forbidden. Refresh the cart after 409. Resolve 400 or 422 field problems before resubmitting. For an uncertain checkout inspect history and retry the identical request under the existing session key.

## Administration failures

The client shows localized errors for invalid arguments, lost session, role denial, conflicts, unsupported upload type or size and throttling. Network failure leaves a form intact. After a timeout re-read the record before issuing another write. Origin mismatch during login returns 403 before the session bridge calls Spring. Expired or missing admin sessions receive a private 401. A valid customer receives 403. Unknown route IDs and backend conflicts retain their HTTP semantics. Review retries using the operator-visible resource ID. No verbose upstream exception reaches a browser.
