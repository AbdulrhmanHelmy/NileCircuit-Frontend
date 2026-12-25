# ERROR HANDLING

The client rejects unsuccessful HTTP responses before decoding JSON. Query exposes pending and error states. Preserve request IDs for later support and map field violations to forms.

## Customer requests

The bridge returns numeric status and preserves upstream Retry-After. Private 401 triggers at most one rotation and retry before invalidation. A forbidden resource stays forbidden. Refresh the cart after 409. Resolve 400 or 422 field problems before resubmitting. For an uncertain checkout inspect history and retry the identical request under the existing session key.
