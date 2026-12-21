# Time To Time — Data Model and Architecture Review

**Status:** Accepted Phase 6 logical data-model review; not deployed or emulator-tested  
**Reviewed against:** current requirements, architecture, security and Firestore schema documents  
**Date:** 21 December 2026

## 1. Review outcome

The reviewed logical schema covers the required domains and preserves authoritative source records separately from rebuildable projections. Phase 6 resolves the storage, transaction, query, migration, retention and recovery contracts before feature implementation. This is an architecture acceptance, not proof of deployed or runtime-tested persistence.

This review establishes a consistent engineering baseline. It does not provision Firestore, create collections, deploy indexes/rules, authorize billing changes or settle owner/accountant-dependent facts.

## 2. Accepted Phase 6 technical decisions

| Area | Accepted baseline / open dependency | Reason / constraint |
|---|---|---|
| Collection layout | Keep independently queried entities in root collections, linked by Firestore document IDs and explicit reference fields | Supports cross-customer queues and lifecycle queries without unbounded embedded arrays |
| Technical IDs | Use Firestore-generated IDs; keep human-readable business numbers in separate fields | Business numbers can change format and must never be used as authorization |
| Child records | Store independently queried items, contacts, locations, follow-ups, events, versions and allocations as separate documents | Independent lifecycle/query needs; no unbounded embedded histories |
| Snapshots | Copy relevant customer, contact, location, product, specification and commercial details into historical/issued records | Later master-record edits must not rewrite history |
| Money | Integer minor units plus explicit currency code; no floating-point arithmetic | Currency/exponent and tax treatment remain accountant-gated; no financial issuance before approval |
| Quantities | Integer value + decimal scale + explicit unit code | Exact representation; permitted precision remains product/workflow-specific and must be owner-verified |
| Time | Firestore Timestamp (UTC) for instants; ISO `YYYY-MM-DD` for date-only values; Asia/Kolkata proposed for display/business-day boundaries | Test local date boundaries; do not infer legal/accounting date policy |
| Durable schema | Include schemaVersion and maintain explicit migration procedures | Supports controlled evolution |
| Events | Append-only event documents for approvals, status changes, production, fulfilment, allocation reversals and audit | Preserves traceable history |
| Projections | Keep rebuildable summaries separate; source records remain authoritative | Dashboards must not become the ledger; reconciliation and rebuild path required |
| File storage | Proposed object-storage provider (Firebase Storage remains proposed); keep bytes outside Firestore and metadata/access relationships in Firestore | Keeps documents small; provider, bucket region, retention and access rules remain approval-gated and Phase 7/13-owned |
| Admin access | Verify Firebase session and active admin record on every protected server operation | Admin SDK bypasses Firestore Rules |
| Public access | Public reads only from deliberately published catalogue/gallery projections; enquiries use a restricted server endpoint | Prevents public access to CRM, order, production and finance records |

## 3. Record ownership and relationships

- A customer owns multiple customer-location and customer-contact records. Server transactions enforce one active primary contact and, where configured, one default location.
- An enquiry may exist before a customer is known. It retains original submitted/contact details; later linking does not erase that history.
- A quotation belongs to a customer and may originate from an enquiry. Each issued quotation version is a separate immutable record.
- An approval references the exact subject type, subject ID and version. It never means “whatever the current version is”.
- An order may originate from an approved quotation, but conversion is an explicit administrator action. The order and each item retain customer, location, specification and commercial snapshots.
- Order items progress independently. Job cards reference an order item and represent production work/quantity.
- Production completion, quality acceptance and fulfilment are separate facts. A completed item is not automatically delivered or collected.
- A fulfilment event contains fulfilment-item records. Each quantity is checked against remaining active quantity in a transaction.
- An invoice is a separately issued financial document. Quote approval does not automatically issue an invoice.
- A payment records money received. Allocation records connect payments to invoices. A receipt documents a payment and must not create a second cash transaction.
- Refunds and financial corrections are new records linked to source transactions; issued history is not silently overwritten.
- A purchase does not increase inventory. Accepted goods receipt increases physical stock; reservations affect available stock; consumption reduces physical stock.

## 4. Required document behaviour

### Immutable/versioned records

Treat issued quotation versions, issued invoices, recorded approvals, measurement versions used for manufacture, payment receipt events, refund events, stock movements, fulfilment events and audit events as immutable through normal application operations.

Corrections create a new version, reversal, adjustment or superseding event with actor, timestamp and reason.

### Mutable operational records

Customer contact details, current enquiry status, current order/item stage, job assignment and draft records may be updated through validated server operations. Important transitions also write an event record in the same atomic operation where practical.

### Projections

Paid totals, outstanding balances, fulfilled quantities, current-stage summaries and dashboard totals are projections. They may be updated transactionally for fast reads, but must be rebuildable from authoritative source records. Reconciliation must detect divergence.

## 5. Transaction and idempotency baseline

Use server-side Firestore transactions for atomic operations:

1. Read and validate current state.
2. Check the idempotency record and request hash.
3. Allocate a business number where required.
4. Create/update source records and append event/audit records.
5. Update only the projections required by the operation.
6. Store the idempotent result.
7. Commit without external side effects inside the transaction callback.

Transaction callbacks may run more than once. Never send WhatsApp messages, call Porter, initiate transfers or invoke other non-transactional services from inside them.

Idempotency records are scoped to a server-verified actor context and operation, store a request hash and resulting entity/response reference, and reject reuse of the same key with a different request body. Admin operations use the authenticated admin UID; anonymous public enquiry submissions use a server-issued submission scope, never a caller-supplied actor ID. Retention/cleanup must not permit retries to create duplicate financial or business operations.

Business-number counters are scoped by document type and year. Counter increment and target-record creation occur in one transaction. Numbers are never reused. A retry with the same idempotency key returns its original result rather than allocating another number.

## 6. Financial ledger safeguards

- Payments, allocations, allocation reversals, refunds, receipts and financial adjustments are distinct records.
- An allocation reversal is a new immutable `paymentAllocationReversals` record linked to the original allocation; do not delete or overwrite the original allocation.
- Refund state transitions are retained in `refundEvents`; the original payment and refund history are not silently overwritten.
- Validate that active allocations never exceed the payment amount or the amount available for allocation under the approved accounting model.
- Validate refund totals against refundable amount and prior refunds.
- An issued invoice snapshot is immutable. Corrections require accountant-approved document treatment.
- Do not calculate GST or enable GST invoice issuance until the accountant confirms registration, rates, place-of-supply handling and document requirements.
- Do not enable formal cost valuation or audited profit claims. Operational profit remains an estimate only after cost inputs are verified.

## 7. Product and production safeguards

- Product categories and known product facts are controlled catalogue data. Do not invent thickness, grade, material dimensions, prices, tolerances or lead times.
- Stencil workflow has no online checkout. Design work begins only after feasibility, customer approval and required payment/advance conditions are recorded.
- Motor-cover fulfilment defaults to collection. Delivery for bulk orders over 10 units remains manual unless a Porter integration is separately verified.
- Chimney jobs are restricted to Hyderabad and require a completed, versioned site-measurement record before manufacturing. Measurement fields and quality criteria require owner confirmation.
- Production stages are product-specific. Failed quality checks block readiness until recorded rework and a subsequent accepted check.
- Cancelled quantities cannot be produced as active work or fulfilled. Order completion must not be inferred from one item.

## 8. Search and duplicate handling

Firestore is not a general full-text search engine. Initial customer lookup uses normalized exact-phone matching and normalized name-prefix queries with bounded pagination. Do not download entire collections to implement “contains” search.

Duplicate prevention is a server workflow, not a uniqueness assumption based only on phone number: family/business customers may share contact details. Show possible matches to the admin, then require an explicit link/merge decision. Preserve merge history and original references.

## 9. Security and privacy constraints

- The browser never receives Firebase Admin credentials or trusted financial totals.
- Every protected server endpoint verifies session, active admin record, input schema and business invariants.
- Firestore and Storage rules remain default-deny for direct client access until Phase 7 public/admin access design and emulator-tested rules are ready.
- Admin SDK bypasses Firestore Security Rules; every protected server operation must authenticate/authorize independently before accessing privileged persistence.
- Public catalogue/gallery reads return only explicitly approved published records.
- Private downloads use short-lived access. Signed URLs are bearer links and cannot be promised to be instantly revocable.
- Do not log passwords, tokens, full addresses, complete phone numbers or unnecessary financial payloads.
- Owner must provide the two admin identities/emails. Do not invent them.

## 10. Open gates — do not guess

| Gate | Required evidence | Blocks |
|---|---|---|
| Firestore region | Owner confirms permanent database region after reviewing location/latency; `asia-south1` in local config is only a candidate | Cloud database creation |
| Billing | Owner approval after current pricing/quotas are reviewed | Paid features or billing upgrade |
| Admin identities | Owner supplies exact two admin identities/emails | Account provisioning |
| Business contact/address/assets | Approved phone, WhatsApp, verified shop address/map pin and logo/photos | Public launch content |
| Product specifications | Verified attributes, dimensions, standards and quality criteria | Detailed production/quality forms |
| Chimney measurements | Owner defines actual measurement checklist and units | Production-critical chimney form |
| Finance/tax | Accountant confirms currency, GST status, tax treatment, invoice fields, credit/debit notes and retention | Invoice/tax issuance and formal finance |
| Retention/anonymisation | Retention requirements confirmed | Customer anonymisation/deletion |
| Hosting/Storage regions | Compatibility, latency, price and residency reviewed | Production deployment |

## 11. Phase 6 acceptance and later implementation gates

- Query patterns are mapped to screens and index governance is explicit; composite indexes remain empty until implemented queries require them.
- Transaction callbacks are side-effect-free and idempotency, numbering, immutable history and projection reconciliation have defined contracts.
- Migration procedures are restartable, bounded and recoverable.
- Archive is the default. Retention periods and TTL remain blocked pending owner/legal/accountant review.
- Scheduled backup and restore drill are required before real business data. Daily cadence is proposed; activation and retention spend require approval. Owner-approved RPO/RTO targets are also required before production use.
- Emulator tests for persistence, concurrency, migration and synthetic data are required when adapters are implemented in Phase 8/10/11. Auth/Rules tests remain Phase 7.
- Real non-production Firestore verification is required for composite indexes and service-limit behaviours the emulator does not reproduce.

This review is accepted as the Phase 6 logical architecture baseline. It is not evidence of deployed collections, indexes, persistence adapters, security, backups or production readiness. See [Phase 6 Database Architecture](PHASE_6_DATABASE_ARCHITECTURE.md).
