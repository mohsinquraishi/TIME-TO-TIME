# Time To Time — Phase 6 Database and Persistence Architecture

**Status:** Accepted Phase 6 architecture; merged PR #21; not deployed  
**Phase owner:** 6 — Database and persistence architecture  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`  
**Inputs:** Accepted requirements, UX architecture, Phase 5 server contracts, existing Firestore schema, data-model review and query catalogue  
**Last reviewed:** 21 December 2026

## 1. Purpose and scope

This document resolves the database and persistence design before feature implementation. Cloud Firestore remains the confirmed primary database.

Included:
- Logical collections, document ownership, relationships and schema conventions.
- Historical snapshots, immutable records, append-only events and rebuildable projections.
- Field representation, identifiers, date/time and money conventions.
- Screen-driven queries, cursor pagination and index governance.
- Transaction, concurrency, business-number and idempotency contracts.
- Schema evolution, migration, retention and deletion controls.
- Backup, restore and recovery runbook requirements.
- Emulator and verification boundaries, with infrastructure approval gates.

Excluded:
- Creating or changing the production Firestore database, region, billing or service accounts.
- Firebase Authentication, session handling, admin authorization, CSRF and Firestore Security Rules changes (Phase 7).
- Customer, enquiry, quotation, order, production, finance or inventory feature implementation (Phases 8–12).
- Cloud Storage object implementation (Phase 13), hosting or deployment (Phase 15).

No real customer, order, payment, expense or production data is imported or seeded by this phase.

## 2. Accepted architecture decisions

| ID | Decision | Status |
|---|---|---|
| D-123 | Use Cloud Firestore as the only primary operational database. Keep independently queried/lifecycle-managed entities in root collections; use explicit document references. Do not embed unbounded histories. | Accepted under owner delegation |
| D-124 | Use Firestore-generated document IDs as technical identifiers. Human-readable business numbers are separate fields, allocated by a server transaction and never used for authorization or document paths. | Accepted under owner delegation |
| D-125 | Historical orders, visits, issued quotations/invoices and approvals retain immutable snapshots or exact version references. Corrections create a new version, reversal or adjustment. | Accepted under owner delegation |
| D-126 | Store instants as Firestore Timestamp in UTC. Store business date-only values as ISO `YYYY-MM-DD` strings. Use Asia/Kolkata for display/business-day interpretation as a proposed application default; test date boundaries. | Accepted technical convention; D-014 remains a proposed timezone |
| D-127 | Store money as integer minor units with an explicit currency code. Currency, exponent, tax and formal document semantics remain accountant-gated; do not issue financial documents until D-307 is resolved. | Accepted storage convention; accountant decisions blocked |
| D-128 | Store measured/operational quantities with explicit unit and exact decimal representation (integer value plus decimal scale); validate permitted precision by product/workflow. Do not use binary floating-point for authoritative arithmetic. | Accepted under owner delegation |
| D-129 | Source records and append-only events are authoritative. Dashboard totals and status summaries are rebuildable projections and must reconcile to source records. | Accepted under owner delegation |
| D-130 | Use server-side Firestore transactions for read-dependent invariants. Transaction callbacks are deterministic, side-effect-free, bounded and safe to rerun; perform all reads before writes. | Accepted under owner delegation |
| D-131 | Use durable idempotency scoped by a server-verified actor context, operation and caller key. Admin commands use the authenticated admin UID; anonymous public submissions use a server-issued submission scope. Same key + same request hash returns the original result; same key + different hash is a conflict. Do not expire records until retention is approved. | Accepted under owner delegation |
| D-132 | Keep composite indexes minimal and query-driven. The current index manifest remains empty because no persisted feature query is implemented and validated yet. | Accepted under owner delegation |
| D-133 | Version durable documents with `schemaVersion`. Use expand → backfill → validate → contract migrations, with dry-run, checkpointing, idempotency and a tested recovery plan. | Accepted under owner delegation |
| D-134 | Archive business records by default. No TTL or automatic deletion for customer, order, financial, approval or audit records until owner/legal/accountant retention rules are approved. | Accepted safe default; retention period blocked |
| D-135 | Require scheduled backups and a successful restore drill before real business data is used. Daily backup is the proposed minimum; retention duration, activation and spend require owner approval. | Proposed operational target; cost/retention approval blocked |
| D-136 | The `asia-south1` value in local `firebase.json` is a candidate configuration value only, not an approved permanent region or proof of a deployed database. Do not provision until D-310 and D-311 are resolved. | Confirmed status clarification; region/billing blocked |
| D-137 | Keep public catalogue/gallery projections separate from private product, customer and media records. Public reads remain disabled until Phase 7 rules and Phase 9 publication workflows pass tests. | Accepted under owner delegation |
| D-138 | All privileged Firestore access is server-only. Admin SDK bypasses Firestore Security Rules; no protected data operation may be exposed before Phase 7 authentication and authorization guards are in place. | Confirmed phase boundary |

## 3. Environment and trust boundaries

- No Firebase project ID or default project alias has been supplied/approved. The previously tracked identifier was unsupported and has been removed from `.firebaserc`.
- The intended database identifier is `(default)`; no database is verified or provisioned, and current repository Rules are default-deny.
- The previous `asia-south1` local candidate was not owner-approved and has been removed from `firebase.json`. No permanent Firestore region is selected.
- Before provisioning the default database, verify the live Firestore database list AND the project's default Google Cloud resource-location dependency. A database may inherit a location previously set by App Engine or another resource even when no Firestore database currently appears in the listing.
- Firestore database location cannot be changed after provisioning. Compare latency to Hyderabad, regional/multi-region availability, hosting/Storage compatibility and current pricing before owner approval.
- No credentials, service-account key, production project access, billing change or database provisioning is part of Phase 6.
- The future Node server adapter must use Application Default Credentials in supported Google environments where possible. Do not commit service-account keys or place Admin SDK code in browser bundles.
- Server client libraries bypass Firestore Security Rules and authenticate through Google credentials/IAM. Phase 7 must independently verify the Firebase session and active-admin record before every protected server operation, and define least-privilege IAM.
- Keep `firestore.rules` default-deny. Do not relax rules to make emulator tests pass.

References: [Firebase Admin SDK setup](https://firebase.google.com/docs/admin/setup), [Firestore Security Rules conditions and server-library bypass](https://firebase.google.com/docs/firestore/security/rules-conditions).

## 4. Logical data model

### 4.1 Collection ownership and lifecycle

The catalogue is a logical plan. A collection is created only when its owning feature is implemented and its access patterns, rules, indexes and tests are ready.

| Collection(s) | Purpose / relationship | Owning phase |
|---|---|---:|
| `numberCounters`, `idempotencyRecords` | Shared transaction primitives; counter per document type/year; idempotency record per actor/operation/key digest | 6 design; 8+ implementation |
| `customers`, `customerLocations`, `customerContacts`, `customerMergeEvents` | Customer master and location/contact history | 8/10 |
| `enquiries`, `followUps`, `communications` | Enquiry lifecycle, reminder lineage and channel history | 8/10 |
| `approvals` | Immutable approval of an exact subject version | 10 |
| `quotations`, `quotationVersions` | Quotation aggregate and immutable issued versions | 10 |
| `orders`, `orderItems`, `orderStatusEvents`, `orderChangeRequests` | Order header, independently progressing items, status history and approved changes | 10 |
| `jobCards`, `productionEvents`, `qualityChecks`, `measurementVisits` | Production, quality/rework and versioned site measurements | 10 |
| `fulfilments`, `fulfilmentItems` | Partial collection/delivery by order item and quantity | 10 |
| `products`, `productVariants`, `productDesigns` | Private catalogue source records | 9/10 |
| `publicProducts`, `publicGallery` | Minimised publication projections, never source-of-truth business records | 9/13; access rules 7 |
| `invoices`, `payments`, `paymentAllocations`, `paymentAllocationReversals`, `receipts`, `refunds`, `refundEvents`, `financialAdjustments`, `expenses` | Financial source records and immutable correction lineage | 11 |
| `auditEvents` | Append-only application audit trail with actor and request correlation | 8; policy 7 |
| `admins`, `systemSettings` | Admin allowlist and controlled settings | 7/8 |
| `suppliers`, `purchases`, `goodsReceipts`, `stockItems`, `stockMovements`, `stockReservations`, `stockBalances` | Procurement and inventory ledger/projections | 12 |
| `complaints`, `complaintEvents` | After-sales and resolution history | 12 |
| `mediaAssets`, `mediaProcessingJobs` | Media metadata, original/enhanced relationships and processing state | 13 |
| `designProjects`, `designVersions`, `designExports` | DTP source/version/export metadata; binaries live in Storage | 13 |
| `backgroundJobs` | Retryable job state and bounded diagnostics | 8/13 |
| `monthlySummaries`, `customerFinancialSummaries`, `orderSummaries`, `jobSummaries` | Rebuildable reporting/read projections | 8–13 |

Use root collections for independently queried entities and cross-parent queues. Keep child IDs and parent IDs explicit. A subcollection is appropriate only where the data is strictly parent-scoped, never queried globally, and its lifecycle/deletion semantics are understood. Do not put an unbounded event history inside a parent document.

### 4.2 Document identity and common metadata

- Firestore document IDs are opaque technical IDs. Do not expose them as customer-facing references unless the UX explicitly requires it.
- Business numbers are separate, unique, immutable fields; numbering formats remain subject to the existing owner-approval requirements in `PROJECT_REQUIREMENTS.md`.
- Durable source records include `schemaVersion` and applicable `createdAt`, `createdBy`, `updatedAt`, `updatedBy`.
- Event records include `occurredAt`, `recordedAt`, `actorUid`, `requestId`, `schemaVersion`, and a reason where required.
- The server derives actor identity and authoritative timestamps. Never trust caller-supplied actor IDs, roles or timestamps.
- Use explicit references (document IDs) and preserve snapshots where historical meaning must not change.
- Keep file bytes outside Firestore. Store only validated metadata, storage path, ownership, visibility and version relationships.

### 4.3 Exact field representations

**Money**
- Store `amountMinor` as a safe integer and `currencyCode` on every monetary source record.
- Currency exponent, supported currency, GST, tax rates, place-of-supply and invoice treatment are not inferred here. Accountant confirmation is required before finance issuance.
- Never calculate authoritative money with JavaScript binary floating-point. Validate integer bounds and use deterministic integer arithmetic.
- A receipt documents a payment; it must never create a second cash receipt in reporting.

**Quantities and measurements**
- Store an integer `quantityValue`, integer `quantityScale` and explicit `unitCode`; value = `quantityValue / 10^quantityScale`.
- Domain validation chooses the allowed precision and unit for each product/workflow. Do not infer manufacturing tolerances, chimney dimensions or product-specific precision.
- Convert to a common unit/scale before comparisons. Reject unsafe integer overflow and invalid scale.
- Measurements used for manufacture are versioned and snapshotted by the job/order that consumes them.

**Time**
- Store instants as Firestore Timestamp (UTC). Convert to Asia/Kolkata for display/business-day filters using an explicit timezone-aware boundary.
- Store date-only concepts (e.g. an expense date or due date where no time is intended) as `YYYY-MM-DD`, not midnight UTC.
- Test year-end, local midnight, overdue and report-period boundaries. Do not infer a legal/accounting date policy.

**Large and sensitive values**
- Keep notes, long descriptions, snapshots, raw files and large arrays out of query/index paths unless required.
- Firestore documents are limited to 1 MiB; keep transaction request sizes below the documented 10 MiB limit and monitor index-entry fan-out (40,000 entries per document maximum). These are hard service ceilings, not targets; leave substantial headroom and recheck current limits before implementation.
- Keep personal phone/address data private and out of logs. Exact phone lookup is a bounded server query; phone numbers are not unique customer identifiers.
- Avoid arrays for event histories, contacts, order items or other unbounded relationships.

## 5. Authoritative records, snapshots and projections

### Immutable or append-only through application operations
- Issued quotation versions and issued invoices.
- Approval records tied to an exact subject ID and version.
- Payment records once recorded; payment allocations; allocation reversals.
- Refund and refund-event history; financial adjustments.
- Order/production/fulfilment status events, stock movements and audit events.
- Measurement versions used for manufacture.

Corrections append a superseding version, reversal, adjustment or event with actor, timestamp and reason. Do not silently overwrite or delete historical facts.

### Mutable operational records
Draft quotations, customer contact data, enquiry status, current order/item status, job assignment and draft work may be changed through validated server commands. Important state transitions also append an event in the same atomic operation where practical.

### Rebuildable projections
Paid/outstanding totals, fulfilled quantities, current-stage summaries, customer/order summaries and dashboards are projections. Source records remain authoritative. Provide reconciliation jobs and a documented rebuild path before relying on a projection for decisions.

The application cannot claim immutability merely because Firestore Rules deny browser writes: Admin SDK bypasses Rules. Enforce append-only behaviour in server command design, least-privilege IAM and automated tests.

## 6. Query and index strategy

- Use the accepted screen-driven catalogue in `QUERY_CATALOGUE.md` as the source of query intent.
- Private admin queries are server-side only after Phase 7 authorization. Public reads use minimised `publicProducts`/`publicGallery` projections only after explicit publication approval and tested rules.
- Every list has explicit filters, deterministic ordering, stable tie-breaker and bounded cursor pagination. Use `startAfter`-style cursors, not unbounded reads or offsets.
- Customer search uses normalised exact-phone lookup and bounded name-prefix lookup; do not implement substring search by downloading a collection. Shared family/business phone numbers are allowed, so do not impose phone uniqueness.
- Add a composite index only when a real implemented screen query requires it. Keep `firestore.indexes.json` with empty `indexes` and `fieldOverrides` until then.
- Review index fan-out and exempt large/unqueried text, snapshots, notes and maps. Do not index every field by default without review.
- The Firestore Emulator does not enforce composite indexes; emulator success is not index proof. Validate required indexes against a real non-production Firestore database before deployment, with approved region and spend.
- Document each index with its consuming screen/query, filters, sort order, rationale and validation evidence.

References: [Firestore Emulator limitations](https://firebase.google.com/docs/emulator-suite/connect_firestore), [Firestore usage and limits](https://firebase.google.com/docs/firestore/quotas).

## 7. Transaction, concurrency and idempotency contract

### 7.1 Transaction shape

For a non-idempotent state-changing command:

1. For administrator commands, authenticate and authorize through Phase 7 first. For anonymous public enquiry submissions, validate a server-issued submission scope and apply Phase 9 rate-limit/abuse controls.
2. Validate the request and calculate a canonical request hash.
3. Begin a Firestore transaction.
4. Read the idempotency record, counter and all source documents needed for invariant checks.
5. Complete all reads before any writes.
6. If the key exists with the same request hash, return its stored result; if the hash differs, return a conflict.
7. Validate current state and calculate deterministic updates.
8. Write source records, event/audit records, counter and idempotency result atomically.
9. Commit. Perform external side effects only after commit, through an outbox/job with retry-safe semantics.

Transaction callbacks may execute more than once. They must not send WhatsApp messages, call Porter, send emails, write external files or mutate process/global state. Generate stable IDs and deterministic values outside a callback only when safe to reuse across retries.

### 7.2 Number allocation

- Use one counter document per document type and business year, e.g. `numberCounters/{type}_{year}`.
- Counter increment and target record creation occur in the same transaction.
- Determine business year from the configured business timezone and server clock, not a caller-supplied date. Asia/Kolkata is the proposed timezone, not yet confirmed; do not enable business-number issuance until timezone and numbering formats are approved.
- Never reuse a number after issuance. Failed transactions do not consume a committed number; committed numbers remain reserved even if a record is later cancelled.
- Sequential numbering intentionally serializes writes to one counter per type/year. This is acceptable for the expected low-volume single-business workflow; handle contention with bounded retry and a safe retryable error, never by allocating duplicate numbers or sharding a sequential counter.
- Proposed quotation/invoice/receipt/expense number formats remain owner-approval gated; do not treat draft proposals as final numbering policy.

### 7.3 Idempotency

- Scope by server-verified actor context + operation name + idempotency key; store a digest of the key in the document ID to avoid exposing raw keys. For admin operations, actor context is the Phase 7-verified UID. For anonymous public enquiry submissions, use a server-issued submission scope bound to the request/session context; never trust a caller-supplied actor UID.
- Store canonical request hash, status, result entity reference, created timestamp and schema version. Public idempotency remains subject to Phase 9 rate limits and abuse controls.
- Same scope/key and same hash returns the original result. Same scope/key and different hash is a conflict.
- Persist the result in the same transaction as the business mutation.
- Do not delete or TTL idempotency records until the retry horizon and retention policy are approved. Financial/business retries must never become duplicate operations.
- Idempotency is not a substitute for domain uniqueness or authorization.

Firestore transaction callbacks can be retried on concurrent changes; all reads must precede writes and external side effects must remain outside the callback. Transactions have documented size/time limits; design bounded commands and handle contention explicitly. References: [Transactions and batched writes](https://firebase.google.com/docs/firestore/manage-data/transactions), [Transaction serializability and contention](https://firebase.google.com/docs/firestore/transaction-data-contention).

## 8. Schema versioning and migrations

- New durable documents start at `schemaVersion: 1`; the exact first production version is set when the first feature is implemented.
- Schema changes are additive first. Deploy readers that accept old and new shapes, then run an idempotent backfill, validate counts/invariants, switch writers, and remove old fields only in a later reviewed contract step.
- Every migration has: owner, scope, preconditions, dry-run mode, bounded page size/concurrency, checkpoint/cursor, progress metrics, error capture, retry strategy, validation query, rollback/forward-fix plan and completion record.
- Migration commands are server/admin-only, never callable from the public application. They must be restartable and safe after partial completion.
- Take/verify a backup before destructive or broad migration. Test the migration and recovery against an isolated non-production dataset first.
- Never import 2026 customers, orders, dues, pending payments or expenses. Operational financial start is 1 January 2027 with zero opening balances unless the owner explicitly changes it. Do not seed real records in CI.

## 9. Retention, archive and deletion

- Archive inactive customers and operational records by default; preserve references and history.
- No legal/accounting retention period is inferred. Customer anonymisation, financial deletion, media retention and audit retention remain blocked under D-309/D-307.
- Do not configure TTL for customers, orders, quotations, invoices, payments, expenses, approvals or audit events.
- TTL may be considered only for explicitly ephemeral records after an approved retention policy. TTL deletion is asynchronous (typically within 24 hours), billed, non-transactional and does not delete subcollections; it is not a security or immediate-revocation mechanism.
- Deletion/anonymisation must be a reviewed workflow that preserves legally required records and reference integrity.

Reference: [Firestore TTL policies and behaviour](https://firebase.google.com/docs/firestore/ttl).

## 10. Backup, restore and recovery

### Required controls before real data
- A scheduled backup policy is configured for the production database after region and billing approval.
- Proposed minimum cadence: daily. Retention duration and cost are owner-approved after accountant/legal retention review.
- A backup is verified as complete and restorable; backup age and last successful restore drill are monitored.
- A restore drill is completed in a separate non-production database before real business data is entered.
- Recovery point objective (RPO) and recovery time objective (RTO) are not assumed; the owner must approve acceptable data-loss and downtime targets before production use.
- Recovery runbook records incident owner, write-freeze, source backup/time, restore target, validation, reconciliation, cutover decision and communication.

### Restore procedure
1. Freeze application writes and record the incident/cutoff time.
2. Identify the last known-good backup and the expected recovery point.
3. Restore to a new database; do not overwrite the source during investigation.
4. Verify collection/document counts, schema versions, key relationships, number counters, financial allocations/refunds and audit continuity.
5. Run application read/write smoke tests in the isolated restored environment.
6. Compare authoritative source totals to projections and resolve discrepancies.
7. Obtain release-owner approval before switching application configuration to the restored database.
8. Preserve the original database and incident evidence until the recovery review is complete.

Firestore scheduled backups reside in the same location as the source database and restore to a new database. They do not include TTL policies. Current Firestore pricing documentation states that TTL deletes, PITR data, backup data and restore operations are not included in free usage and require billing to be enabled; confirm current pricing and spend before activation. A same-region backup is not a substitute for a cross-region disaster-recovery plan.

Reference: [Firestore backup and restore](https://firebase.google.com/docs/firestore/backups), [Firestore pricing/usage limits](https://firebase.google.com/docs/firestore/quotas), [Firestore pricing](https://firebase.google.com/docs/firestore/pricing).

## 11. Emulator and verification strategy

- Use a dedicated demo project ID (e.g. `demo-time-to-time`) for emulator tests; never point tests at the production project.
- Emulator startup and test scripts must explicitly set project ID and emulator host. Production mode must reject emulator configuration; emulator mode must not silently fall back to production credentials.
- Separate pure unit tests, Firestore emulator integration tests and later Auth/Rules tests. The default unit suite must not start or require emulators.
- Seed only synthetic fixtures. Reset emulator state between tests and verify reset completion.
- Test transaction retries/concurrency, unique numbering, same-key replay, different-payload conflict, snapshots, append-only events, projection rebuild, migration restartability and restore runbook.
- The emulator does not reproduce every production behaviour, does not enforce composite indexes and may differ in transaction contention/limits. Use a controlled non-production Firestore project for index and service-limit verification when infrastructure approval exists.
- Phase 7 owns Auth and Rules tests. No unauthenticated/Admin SDK bypass tests are treated as authorization proof in Phase 6.

## 12. Infrastructure gates — do not bypass

| Gate | Status | Required before |
|---|---|---|
| Permanent Firestore region (D-310) | Blocked; no region selected; prior unapproved local candidate removed | Creating the database; region cannot be casually changed later |
| Billing and spend budget (D-311) | Blocked | Paid backup/PITR/TTL or paid cloud services |
| Storage region and retention (D-312) | Blocked | Creating production Storage bucket |
| Admin identities and authorization (D-301) | Blocked; Phase 7 | Any protected server data operation |
| Customer/legal retention (D-309) | Blocked | Anonymisation, deletion or TTL |
| Accountant finance policy (D-307) | Blocked | Currency/tax-sensitive financial issuance |
| Real-data restore drill | Not yet run; must be completed in non-production | First real business data entry |

No database, index, backup schedule, TTL policy, billing upgrade or production data is provisioned by this phase.

## 13. Phase 7–15 implementation handoff

- Phase 7: session/active-admin verification, CSRF, IAM and Firestore Rules. Admin SDK operations remain unavailable to protected routes until this is in place.
- Phase 8: implement shared persistence primitives (repositories, audit, numbering and idempotency) against the accepted contracts, with emulator tests.
- Phase 9: implement separate public read projections and restricted enquiry creation.
- Phase 10: implement customer/enquiry/quote/order/production repositories and transaction invariants.
- Phase 11: implement finance only after accountant gates.
- Phase 12–13: add inventory, media and DTP collections only with their owning feature and access tests.
- Phase 14: full migration, reconciliation, restore, security, accessibility and release verification.
- Phase 15: provision approved cloud resources, configure backups/monitoring and deploy with rollback.

