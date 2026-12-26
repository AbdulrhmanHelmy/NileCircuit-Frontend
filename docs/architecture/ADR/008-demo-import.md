# ADR 008 · Isolated workflow import

Accepted. Replaying explicit Spring operations preserves verification, order snapshots, idempotency, stock movements, discounts and audit events. Backend bootstrap owns the initial users. Registration uses only the loopback mail reader. No database loader creates products or transactions. The reconciler reads stable identities from the API and fails on ambiguity or drift. Order addresses are unique within this isolated fictional lab.

A release plan contains only categories, products and their asset paths. The importer has a fixed loopback write target. Production catalog changes require a later, separately authorized operation. Private test history remains in the disposable schema. Studio WebP files are illustrations selected by SKU and are independent of approved remote image records.
