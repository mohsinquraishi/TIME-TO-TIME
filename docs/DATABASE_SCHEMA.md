# Time To Time — Firestore Data Model

**Status:** Accepted Phase 6 logical schema baseline; not deployed  
**Database:** Cloud Firestore (confirmed)  
**Last updated:** 21 December 2026

This is the accepted logical model for subsequent implementation phases, not a deployed schema or Firestore export. Collection creation, rules, indexes and data access are introduced only by their owning phases. See [Phase 6 Database Architecture](PHASE_6_DATABASE_ARCHITECTURE.md) and [Phase 6 Acceptance](PHASE_6_DATABASE_ACCEPTANCE.md).

## 1. Conventions

- Firestore document IDs are technical identifiers; business numbers are separate.
- Persist timestamps as Firestore Timestamp. API payloads use ISO 8601.
- Money is stored as integer minor units with an explicit currency code. INR is the proposed default; confirm currency with the owner/accountant before issuing financial documents.
- Quantities use an integer value plus decimal scale and explicit unit code; product/workflow validation defines permitted precision.
- Date-only business values use ISO `YYYY-MM-DD`; instants use Firestore Timestamp (UTC).
- Public product/gallery data is published through minimised projections, separate from private source records.
- Server derives actor UID and authoritative timestamps.
- Durable records include `schemaVersion`.
- Common metadata where appropriate: `createdAt`, `createdBy`, `updatedAt`, `updatedBy`.
- Events include `occurredAt`, `recordedAt`, `actorUid`, `requestId`, `schemaVersion`.
- Avoid unbounded arrays, large embedded histories and file binaries in documents.

## 2. Logical collection catalogue (phase-owned; not deployed)

| Domain | Collections |
|---|---|
| Access/config | `admins`, `systemSettings` |
| Numbering/retries | `numberCounters`, `idempotencyRecords` |
| Public projections | `publicProducts`, `publicGallery` |
| Customers | `customers`, `customerLocations`, `customerContacts`, `customerMergeEvents` |
| Enquiries | `enquiries`, `followUps`, `communications` |
| Approvals | `approvals` |
| Orders | `orders`, `orderItems`, `orderStatusEvents`, `orderChangeRequests` |
| Production | `jobCards`, `productionEvents`, `qualityChecks`, `measurementVisits` |
| Fulfilment | `fulfilments`, `fulfilmentItems` |
| Catalogue | `products`, `productVariants`, `productDesigns` |
| Quotations | `quotations`, `quotationVersions` |
| Finance | `invoices`, `payments`, `paymentAllocations`, `paymentAllocationReversals`, `receipts`, `refunds`, `refundEvents`, `financialAdjustments` |
| Expenses/purchasing | `expenses`, `suppliers`, `purchases`, `goodsReceipts` |
| Inventory | `stockItems`, `stockMovements`, `stockReservations`, `stockBalances` |
| After-sales | `complaints`, `complaintEvents` |
| Media/DTP | `mediaAssets`, `mediaProcessingJobs`, `designProjects`, `designVersions`, `designExports` |
| Governance | `auditEvents`, `backgroundJobs`, `reconciliationExceptions` (derived) |
| Projections | `monthlySummaries`, `customerFinancialSummaries`, `orderSummaries`, `jobSummaries` |

Some collections are later-phase candidates. Avoid creating every collection before its feature is approved and its access/query patterns are designed.

## 3. Core entities

### 3.1 Admins

`admins/{uid}`
- `uid`
- `displayName`
- `email` (owner-supplied)
- `role` (initially full administrator)
- `active`
- `createdAt`, `updatedAt`
- `provisionedBy`
- `sessionVersion` — non-negative integer; defaults to `0` and increments whenever all existing sessions must be invalidated. Never decrement or reset on reactivation.
- `sessionExchangeWindowStartedAt` — optional Firestore Timestamp for the current server-side rate-limit window.
- `sessionExchangeCount` — optional non-negative integer count in that window; updated transactionally on the existing admin document.

`admins/{uid}/sessions/{sessionHash}` stores only a SHA-256 digest of the Firebase session cookie as its document ID, never the cookie/token itself:
- `active` — boolean;
- `sessionVersion` — version captured when the session was created;
- `createdAt`, `expiresAt`, and optional `revokedAt`.

The session-exchange rate limit is stored on the existing admin document rather than a separate collection, so concurrent transactions contend on the same allowlist record.

Only controlled server-side provisioning may create or change admin authorization records. Never store passwords or raw session cookies in Firestore. Each protected request verifies the Firebase session cookie with revocation checking, the active allowlist record, and a matching active unexpired session record. Logout revokes one session record; admin disablement increments `sessionVersion` to invalidate all prior session records.

### 3.2 Customers

`customers/{customerId}`
- `customerNumber` — unique server-generated ID, e.g. TT/CUS/2027/001
- `customerType` — individual | business
- `displayName`
- `businessName` (business customers where applicable)
- `primaryPhone`
- `email` (optional)
- `primaryContactId`
- `primaryLocationId`
- `status` — active | archived
- `mergedIntoCustomerId` (optional)
- common metadata and schemaVersion

`customerLocations/{locationId}`
- `customerId`
- `label` (Home, Shop, Factory, Site, or owner-defined)
- address fields: address lines, area, city, state, PIN, country
- `landmarkOrDirections`
- `locationType`
- `isDefault`
- optional location contact name/phone snapshot
- active/status and metadata

`customerContacts/{contactId}`
- `customerId`
- `name`, `phone`, optional `email`
- `roleOrRelationship`
- optional `locationId`
- `isPrimary`
- `active`
- `notes`
- metadata

Enforce one primary contact per customer in server logic/transaction. Historical order and visit records snapshot the contact/location used; do not rely on mutable current customer data to reconstruct history.

### 3.3 Enquiries and follow-ups

`enquiries/{enquiryId}`
- `enquiryNumber` (proposed TT/ENQ/YYYY/NNN)
- `customerId` (optional for quick enquiries)
- temporary customer name/phone/details when not yet linked
- `source`
- `productCategories[]`
- `initialRequirements`
- `assignedAdminUid`
- `status`
- `followUpAt` (optional projection)
- quotation IDs, converted order ID (when applicable)
- `closureReason`
- metadata/schemaVersion

`followUps/{followUpId}`
- `enquiryId`, `customerId`
- `assignedAdminUid`
- `dueAt`
- `notes`
- `outcome`
- `status` — scheduled | completed | cancelled
- `previousFollowUpId` (for reschedule lineage)
- actor and timestamps

`communications/{communicationId}`
- customer/enquiry/order references
- channel (WhatsApp, phone, walk-in, website, other)
- summary/notes, occurredAt, recordedBy
- optional evidence reference

### 3.4 Approvals

`approvals/{approvalId}`
- customer, enquiry, order and relevant item references
- `subjectType` (quotation_version, design_version, specification, change_request, other)
- `subjectId` and `subjectVersion`
- `method` (whatsapp, phone_verbal, in_person)
- `approvedAt`
- `recordedBy`
- `notes`
- optional evidence asset reference

Approval records are append-only from the application perspective. A later approval does not erase earlier approval history.

### 3.5 Quotations

`quotations/{quotationId}`
- `quotationNumber` (proposed TT/QTN/YYYY/NNN)
- `customerId`, `enquiryId`
- `status`
- `currentVersionId`
- issue/validity metadata
- metadata/schemaVersion

`quotationVersions/{versionId}`
- `quotationId`, `versionNumber`
- customer/billing snapshot
- item lines: description, product category, quantityValue, quantityScale, unitCode, rateMinor, amountMinor
- additional charge lines
- item and overall discounts
- tax configuration snapshot only after accountant approval
- subtotalMinor, totalMinor, currencyCode
- `issuedAt`, `validUntil`, `issuedBy`
- immutable issued content

An issued version is never edited in place. A revision creates a new version. Approval links to an exact version.

### 3.6 Orders and items

`orders/{orderId}`
- `orderNumber` (proposed TT/ORD/YYYY/NNN)
- `customerId`, source enquiry and approved quotation/version references
- customer/contact/location snapshots
- `status`
- order date and notes
- financial summary projections (rebuildable)
- metadata/schemaVersion

`orderItems/{itemId}`
- `orderId`
- `productCategory`
- product/variant reference if applicable
- `description`
- `quantityValue`, `quantityScale`, `unitCode`
- specification snapshot
- relevant file references
- `productionStage`
- completed/cancelled/fulfilled quantity projections using the same unit and decimal scale
- item status and metadata

`orderStatusEvents/{eventId}`
- orderId, fromStatus, toStatus, reason, actorUid, occurredAt

`orderChangeRequests/{changeId}`
- orderId/itemId
- old specification snapshot
- proposed new specification snapshot
- customer approval reference
- status, requestedBy, timestamps

### 3.7 Production

`jobCards/{jobCardId}`
- orderId, orderItemId, productCategory
- quantityValue, quantityScale, unitCode
- product-specific currentStage
- target date if agreed
- assigned admin
- required measurement/design references
- status and metadata

`productionEvents/{eventId}`
- jobCardId, fromStage, toStage
- actorUid, occurredAt, notes, evidence references

`qualityChecks/{checkId}`
- jobCardId, inspected quantityValue, quantityScale, unitCode
- result (pass/fail/partial)
- criteria/checklist version
- notes, evidence, inspectedBy, inspectedAt
- rework reference if failed

`measurementVisits/{visitId}`
- order/enquiry/customer references
- location snapshot
- scheduled/visited timestamps
- bounded measurement entries: label, integer value, decimal scale and unitCode
- measurement version, recordedBy, notes, evidence

Dimension labels, units and permitted precision are owner-defined; do not invent chimney measurement fields or tolerances.

Do not invent chimney measurement fields or quality criteria. Define them with the owner before implementing production-critical forms.

### 3.8 Fulfilment

`fulfilments/{fulfilmentId}`
- orderId
- method (collection, delivery, other)
- fulfilledAt
- destination and recipient snapshots
- recordedBy
- proof asset reference
- notes

`fulfilmentItems/{fulfilmentItemId}`
- fulfilmentId, orderId, orderItemId
- quantityValue, quantityScale, unitCode
- item snapshot

Fulfilment writes must transactionally check remaining active quantity and prevent over-fulfilment.

## 4. Finance entities

Finance model is operational and must be reviewed by the business accountant before enabling tax/legal documents.

### 4.1 Invoices

`invoices/{invoiceId}`
- `invoiceNumber` (proposed TT/INV/YYYY/NNN)
- order/customer references
- immutable customer/billing and item snapshots
- `invoiceDate` and `dueDate` as ISO date-only values; `issuedAt` as Firestore Timestamp
- tax snapshot only after accountant approval
- `subtotalMinor`, `totalMinor`, `currencyCode`
- status and schema metadata

### 4.2 Payments and allocations

`payments/{paymentId}`
- customerId
- `amountMinor`, `currencyCode`
- `receivedAt`, method, reference
- `recordedAt`, `recordedBy`, `requestId`, `schemaVersion`
- Recorded payment facts are immutable; corrections use linked reversal/refund/adjustment records

`paymentAllocations/{allocationId}`
- paymentId, invoiceId
- amountMinor, currencyCode
- allocatedAt, allocatedBy, schemaVersion

`paymentAllocationReversals/{reversalId}`
- original allocationId, paymentId, invoiceId
- amountMinor, currencyCode, reason
- reversedAt, reversedBy, requestId, schemaVersion

An allocation is not edited or deleted to reverse it. The reversal is a separate immutable event.

A payment may be allocated across invoices; an invoice may receive multiple payments. Available payment amount and invoice outstanding must be computed and validated server-side.

### 4.3 Receipts, refunds and adjustments

`receipts/{receiptId}`
- `receiptNumber` (proposed TT/REC/YYYY/NNN)
- `paymentId`, `customerId` and customer snapshot
- amountMinor, currencyCode, method and received-date snapshot
- `issuedBy`, `issuedAt`, `schemaVersion`
- document reference

A receipt evidences a payment; it is not a second payment.

`refunds/{refundId}`
- original payment and optional invoice references
- amountMinor, currencyCode, requestedAt, method/reference
- reason, status, recordedAt, recordedBy, schemaVersion
- external transfer evidence where available

`refundEvents/{eventId}`
- refundId, fromStatus, toStatus, reason
- occurredAt, actorUid, requestId, schemaVersion

`financialAdjustments/{adjustmentId}`
- affected invoice/payment references
- type, amountMinor, currencyCode, reason
- approval/actor/timestamp
- accountant-approved treatment reference

Credit/debit note treatment and tax consequences require accountant verification. Never silently mutate issued financial records.

### 4.4 Expenses

`expenses/{expenseId}`
- `expenseNumber` (proposed TT/EXP/YYYY/NNN)
- expenseDate, category, amountMinor, currencyCode
- supplier reference/name snapshot
- description
- paymentStatus, paymentMethod, paidAt/reference
- receipt asset reference
- recordedBy and metadata

Avoid recording the same cash outflow twice as both a supplier payment and an unrelated expense.

## 5. Purchasing and inventory (later phase)

`suppliers/{supplierId}`: supplier identity and contact details supplied by the owner.

`purchases/{purchaseId}`: supplier, purchase lines with exact quantity representation and currency-coded amounts, status and source document.

`goodsReceipts/{receiptId}`: accepted quantityValue, quantityScale and unitCode plus inspection outcome linked to purchase lines.

`stockItems/{stockItemId}`: material/product identity, verified attributes, unitCode and reorder threshold represented with quantityValue/quantityScale.

`stockMovements/{movementId}`: immutable movement type, quantityValue, quantityScale, unitCode, time, actor, reason and related purchase/order/job.

`stockReservations/{reservationId}`: reserved quantityValue, quantityScale and unitCode against order/job; release/consume status.

`stockBalances/{stockItemId}`: rebuildable physical/reserved quantityValue/quantityScale projections with unitCode.

A purchase alone does not increase stock. Accepted goods receipt increases physical stock. Reservation changes reserved quantity; consumption changes physical stock. Costing/valuation is blocked pending accountant approval.

## 6. Complaints and media

`complaints/{complaintId}`: customer/order/item references, category, description, source, status, assigned admin, resolution and closure metadata.

`complaintEvents/{eventId}`: append-only status/action/communication history.

`mediaAssets/{assetId}`: storage path, owner entity references, media type, visibility, approval status, original/enhanced relationship, file metadata, uploader and timestamps.

`mediaProcessingJobs/{jobId}`: source asset, requested operation, job state, attempts and output asset references.

Do not store binary file content in Firestore. Public media must have explicit approval and publication state.

## 7. DTP and background jobs (later phase)

`designProjects/{projectId}`: owner/customer/order references, canvas/page settings, unit, project status and current version.

`designVersions/{versionId}`: projectId, version number, source document reference, preview asset and creation metadata.

`designExports/{exportId}`: project/version, format, requested dimensions/scale, job state and output asset.

`backgroundJobs/{jobId}`: jobType, entityType/entityId, status, attempts/maxAttempts, retryAfter, lock metadata, error summary and timestamps.

Large vector documents, previews and exports belong in Storage; Firestore stores metadata and version references.

## 8. Audit and projections

`auditEvents/{eventId}`
- entityType, entityId, action
- actorUid, occurredAt, requestId
- reason where required
- selective before/after summary
- schemaVersion

Never log passwords, tokens, secret values or unnecessary personal data. Audit records should be append-only through application pathways. Client writes to audit records are denied.

Projection collections such as monthlySummaries, customerFinancialSummaries, orderSummaries and jobSummaries are derived and rebuildable. Source business records remain authoritative.

## 9. Number counters

`numberCounters/{counterKey}`
- documentType
- year
- lastAllocatedSequence
- updatedAt, schemaVersion

`idempotencyRecords/{recordDigest}`
- actorScopeType (verified_admin or server_issued_public_scope), actorScopeDigest, optional actorUid, operationName, keyDigest, requestHash
- state, resultEntityType, resultEntityId
- createdAt, schemaVersion
- no automatic expiresAt/TTL until retention is approved

Allocate numbers transactionally with the target record and idempotency record where required. Ensure concurrent requests cannot receive duplicate numbers. Never reuse an issued number. Proposed formats and numbering scope are specified in PROJECT_REQUIREMENTS.md.

## 10. Candidate indexes

Derive final indexes from implemented query patterns. Candidate composite indexes (not deployment instructions):
- customers: status + normalizedName; customerType + createdAt
- customerLocations/customerContacts: customerId + active + createdAt
- enquiries: status + updatedAt; assignedAdminUid + status + updatedAt; customerId + createdAt
- followUps: status + dueAt; assignedAdminUid + status + dueAt; enquiryId + dueAt
- communications: enquiryId + occurredAt
- quotations: status + createdAt; customerId + createdAt; enquiryId + createdAt
- quotationVersions: quotationId + versionNumber
- approvals: subjectType + subjectId + approvedAt
- orders: status + createdAt; customerId + createdAt
- orderItems: orderId + createdAt
- orderStatusEvents: orderId + occurredAt
- orderChangeRequests: orderId + createdAt; orderId + orderItemId + createdAt
- jobCards: currentStage + targetDate; productCategory + currentStage + targetDate; assignedAdminUid + currentStage + targetDate
- productionEvents: jobCardId + occurredAt
- qualityChecks: jobCardId + inspectedAt
- measurementVisits: orderId + visitedAt; enquiryId + visitedAt
- fulfilments: orderId + fulfilledAt; fulfilmentItems: fulfilmentId + createdAt; orderItemId + createdAt
- invoices: customerId + invoiceDate; status + invoiceDate; status + dueDate
- payments: customerId + receivedAt
- paymentAllocations: invoiceId + allocatedAt; paymentId + allocatedAt
- paymentAllocationReversals: allocationId + reversedAt
- receipts: paymentId + issuedAt; customerId + issuedAt
- refunds: paymentId + requestedAt; refundEvents: refundId + occurredAt
- expenses: category + expenseDate; paymentStatus + expenseDate
- suppliers: active + normalizedName
- purchases: status + createdAt; supplierId + createdAt
- goodsReceipts: purchaseId + receivedAt
- stockMovements: stockItemId + occurredAt
- complaints: status + createdAt; assignedAdminUid + status + createdAt; customerId + createdAt
- mediaAssets: ownerType + ownerId + createdAt; approvalStatus + createdAt
- publicProducts/publicGallery: publicationStatus + displayOrder
- designVersions: projectId + versionNumber
- designExports: projectId + createdAt
- auditEvents: entityType + entityId + occurredAt; actorUid + occurredAt
- backgroundJobs: status + retryAfter; status + createdAt
- reconciliationExceptions: status + detectedAt

These are candidates, not deployed index definitions. Add indexes only after validating query shapes. Exempt large fields from indexing where they are not queried.

## 11. Core invariants

- One primary contact per customer at a time.
- Historical orders/visits retain address and contact snapshots.
- Enquiry conversion is explicit and idempotent.
- Issued quotation versions and invoices are immutable.
- Approval refers to an exact version.
- Order items progress independently.
- Cancelled quantity cannot be fulfilled.
- Fulfilment quantity cannot exceed active remaining quantity.
- Failed quality checks block readiness.
- Payments cannot be over-allocated or over-refunded.
- Financial corrections are represented by separate auditable events.
- Stock reservations do not change physical quantity.
- Public reads return only approved published content.
- Projections can be rebuilt from source records.


## 12. Phase 6 persistence contract

- The collection catalogue is logical. Create a collection only when its owning feature is implemented and its query, access policy, indexes and tests are ready.
- Use root collections for independently queried entities and cross-parent queues; use subcollections only for strictly parent-scoped records with understood lifecycle semantics.
- Durable records carry `schemaVersion`. Immutable records, append-only events and rebuildable projections follow [Phase 6 Database Architecture](PHASE_6_DATABASE_ARCHITECTURE.md).
- Idempotency keys are actor/operation scoped and stored as digests; raw keys are not stored. Retention/TTL is not configured until approved.
- Transaction callbacks must be side-effect-free and safe to retry. Number counter, target record, event/audit and idempotency result commit atomically where required.
- `admins` is a Phase 7 identity collection; its inclusion in this catalogue does not authorize admin implementation in Phase 6.
- `firestore.indexes.json` remains empty until an implemented screen query requires a composite index and validation is available.
- `firestore.rules` remains default-deny until Phase 7.


**Quantity storage note:** For every quantity-bearing source record, store `quantityValue` (safe integer), `quantityScale` (non-negative integer) and `unitCode`; do not mix scales/units in arithmetic without explicit normalisation. The owning feature validates precision and physical units.


**Public idempotency:** For administrator commands, actor scope is the Phase 7-verified admin UID. For anonymous public enquiry submissions, actor scope must be a server-issued submission scope bound to the request/session context; never accept a caller-supplied actor UID. Rate limiting and abuse controls remain required.
