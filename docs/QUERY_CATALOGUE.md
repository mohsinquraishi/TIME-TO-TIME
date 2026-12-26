# Time To Time — Screen and Firestore Query Catalogue

**Status:** Accepted screen-driven query contract; composite indexes remain unimplemented until required by shipped queries  
**Date:** 21 December 2026  
**Purpose:** Derive Firestore access patterns from public/admin screens before defining composite indexes.

## 1. Query conventions

- Private admin data is accessed through authenticated server endpoints/domain services. The browser does not query private collections directly.
- Public clients may read only approved published catalogue/gallery projections. Public enquiry creation uses a validated, rate-limited server endpoint.
- Use cursor pagination with stable deterministic sorting and a unique tie-breaker. Use bounded page sizes; do not use unbounded collection reads or offsets for operational lists.
- Default page-size proposal: 25 records; hard maximum: 100 unless a documented screen-specific exception is accepted.
- Every list has explicit filters, deterministic ordering and an empty state.
- Normalize searchable phone/name values server-side. Do not download whole collections to implement search.
- Create composite indexes only when a real query requires them and an approved non-production Firestore database validates the definition; the emulator does not enforce composite indexes.
- Exact field names and sort directions are finalized with domain types and screens.

## 2. Public website

| Screen / use case | Source | Query shape | Notes |
|---|---|---|---|
| Product catalogue | publicProducts | publicationStatus = published, ordered by displayOrder | Never expose draft/private fields |
| Product detail | publicProducts by published slug/document ID | Single document lookup plus approved public variant/design projection | Validate publication state on server |
| Gallery | publicGallery | publicationStatus = published, ordered by displayOrder | Return only public-safe metadata and approved renditions; never query private mediaAssets from the public browser |
| Enquiry submission | Server endpoint → enquiries | Create operation; no public collection query | Rate limit, validate and apply abuse controls; do not reveal customer existence |

Public catalogue/gallery queries should use minimized projections rather than serialize full internal documents.

## 3. Administrator shell and dashboard

| Screen / use case | Source | Query shape | Notes |
|---|---|---|---|
| Current admin identity | admins/{uid} | Direct document lookup after Firebase session verification | Server-only; reject inactive/missing admin |
| Dashboard monthly cards | monthlySummaries/{period} | Direct lookup for selected month | Rebuildable projection; never source ledger |
| Follow-ups due soon | followUps | status = scheduled, dueAt within requested window, order by dueAt | Include assigned-admin filter for personal dashboard |
| Overdue follow-ups | followUps | status = scheduled, dueAt before now, order by dueAt | Paginated; preserve completed/rescheduled history |
| Recent enquiries | enquiries | Optional status/assignee filters, order by updatedAt descending | Cursor pagination |
| Recent orders | orders | Optional status filter, order by createdAt descending | Item progress loaded separately or via bounded projection |

## 4. Customer relationship management

| Screen / use case | Source | Query shape | Notes |
|---|---|---|---|
| Customer list | customers | Optional status, order by normalized display name or createdAt | Bounded pagination |
| Customer exact phone lookup | customers | normalizedPhone = value | Not a uniqueness guarantee; show possible matches |
| Customer name prefix lookup | customers | normalizedName prefix range, ordered by normalizedName | Prefix search only; avoid contains search |
| Customer detail | customers/{customerId} | Direct lookup | Server authorization required |
| Customer locations | customerLocations | customerId = id, active only, order by createdAt | Keep historical snapshots on orders/visits |
| Customer contacts | customerContacts | customerId = id, active only, order by createdAt | Enforce one primary contact in server logic |
| Customer enquiries | enquiries | customerId = id, order by createdAt descending | Unlinked quick enquiries remain in enquiry workflow |
| Customer orders | orders | customerId = id, order by createdAt descending | Never infer historical address from current profile |
| Customer statement | invoices, payments, allocations and adjustments | Customer-scoped date-range queries; aggregate server-side | Accountant-approved statement rules required |

## 5. Enquiries and follow-ups

| Screen / use case | Source | Query shape | Notes |
|---|---|---|---|
| Enquiry pipeline | enquiries | status = selectedStatus, order by updatedAt descending | Optional assignee filter |
| My assigned enquiries | enquiries | assignedAdminUid = uid, optional status, order by updatedAt descending | Assignment is operational; both admins remain full admins |
| Enquiry communications | communications | enquiryId = id, order by occurredAt descending | Paginate long histories |
| Enquiry follow-up history | followUps | enquiryId = id, order by dueAt descending | Keep reschedule lineage |
| Upcoming/overdue follow-ups | followUps | status = scheduled plus dueAt range, order by dueAt | Optional assignee filter |
| Enquiry quotations | quotations | enquiryId = id, order by createdAt descending | Versions fetched by quotation ID |
| Possible duplicate customer | customers | Exact normalized phone or name prefix | Admin confirms link/merge; no automatic merge |

## 6. Quotations, approvals and orders

| Screen / use case | Source | Query shape | Notes |
|---|---|---|---|
| Quotation list | quotations | Optional status/customerId, order by createdAt descending | Current version is a reference |
| Quotation version history | quotationVersions | quotationId = id, order by versionNumber ascending | Issued versions immutable |
| Approvals for a subject | approvals | subjectType = type and subjectId = id, order by approvedAt descending | Exact version is mandatory |
| Order list | orders | Optional status/customerId, order by createdAt descending | Separate order status from item progress |
| Order items | orderItems | orderId = id, order by createdAt | Bounded per-order list |
| Order status timeline | orderStatusEvents | orderId = id, order by occurredAt ascending | Append-only |
| Item change history | orderChangeRequests | orderId = id and optionally orderItemId = itemId, order by createdAt | Preserve old/new specification snapshots |

## 7. Production, quality and fulfilment

| Screen / use case | Source | Query shape | Notes |
|---|---|---|---|
| Production board by stage | jobCards | currentStage = stage, optional category/assignee, order by targetDate | Product-specific stage vocabulary |
| My assigned jobs | jobCards | assignedAdminUid = uid, optional stage, order by targetDate | Handle missing target dates separately |
| Job timeline | productionEvents | jobCardId = id, order by occurredAt ascending | Append-only |
| Quality checks | qualityChecks | jobCardId = id, order by inspectedAt descending | Failed checks block readiness |
| Chimney measurement history | measurementVisits | enquiryId or orderId = parent, order by visitedAt descending | Versioned measurements and location snapshot |
| Order fulfilments | fulfilments | orderId = id, order by fulfilledAt descending | Each event is separate |
| Fulfilment item detail | fulfilmentItems | fulfilmentId = id or orderItemId = id | Transaction checks active remaining quantity |

## 8. Finance (current Phase 11 operational scope takes precedence)

**Current authority:** [PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md](PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md). The invoice/receipt/allocation query designs below are historical/future-only planning and must not be implemented as current scope. Current queries should cover order-linked payments, refunds/reversals, expenses, internal customer/order activity and bounded management reports. Do not create indexes until a corresponding current-scope query ships and is validated. The owner states there is no accountant and the business is not GST-registered; this does not establish legal/tax status. Currency/exponent remains owner-confirmation gated.

| Screen / use case | Source | Query shape | Notes |
|---|---|---|---|
| Invoice list | invoices | Optional status/customer filter, order by invoiceDate descending | Issued snapshots immutable |
| Due/overdue invoices | invoices | Eligible status plus dueDate before/after selected date | Exact status semantics require accountant review |
| Invoice allocations | paymentAllocations | invoiceId = id, order by allocatedAt | Include linked paymentAllocationReversals |
| Allocation reversal history | paymentAllocationReversals | allocationId = id, order by reversedAt | Append-only reversal lineage |
| Customer payments | payments | customerId = id, order by receivedAt descending | Receipt is separate from allocation |
| Payment allocation history | paymentAllocations | paymentId = id, order by allocatedAt | Never over-allocate |
| Receipts | receipts | paymentId = id or customerId + issuedAt date range | Receipt does not create payment |
| Refund history | refunds | paymentId = id, order by requestedAt | Refunds are separate immutable records |
| Refund status timeline | refundEvents | refundId = id, order by occurredAt | Append-only status/reason history |
| Expenses | expenses | Date range, optional category/payment status, order by expenseDate descending | Avoid supplier-payment double count |
| Monthly dashboard | monthlySummaries/{YYYY-MM} | Direct document lookup | Separate invoiced sales and cash collections; profit estimate only |

Do not activate invoice issuance, formal costing, adjustment treatment or tax reports until the accountant-approved model is documented.

## 9. Operations, inventory and after-sales (later phase)

| Screen / use case | Source | Query shape | Notes |
|---|---|---|---|
| Suppliers | suppliers | Active suppliers ordered by normalized name | Owner-supplied records |
| Purchase list | purchases | Optional status/supplier, order by createdAt | Purchase is not stock receipt |
| Goods receipts | goodsReceipts | purchaseId = id, order by receivedAt | Accepted quantity changes physical stock |
| Stock movement history | stockMovements | stockItemId = id, order by occurredAt | Append-only ledger |
| Low stock | stockBalances | Query eligible active stock items and compare projections | Define threshold semantics |
| Complaints | complaints | Optional status/assignee/customer, order by createdAt | No implied warranty policy |

## 10. Media and DTP (later phase)

| Screen / use case | Source | Query shape | Notes |
|---|---|---|---|
| Product media manager | mediaAssets | ownerType = product, ownerId = id, order by createdAt | Private by default |
| Pending publication review | mediaAssets | approvalStatus = pending, order by createdAt | Admin-only |
| Public gallery projection | Published media projection | Approved + public visibility, ordered by display order | Never query private assets from public pages |
| Processing jobs | mediaProcessingJobs | status in queued/running/failed, order by createdAt | Retryable/idempotent jobs |
| Design versions | designVersions | projectId = id, order by versionNumber | Large source files in Storage |
| Design exports | designExports | projectId = id, order by createdAt | Export metadata only in Firestore |

## 11. Audit and reconciliation

| Screen / use case | Source | Query shape | Notes |
|---|---|---|---|
| Entity audit history | auditEvents | entityType = type and entityId = id, order by occurredAt | Admin-only, append-only |
| Recent audit activity | auditEvents | Order by occurredAt descending; optional actor/action filters | Restrict access and redact sensitive details |
| Reconciliation exceptions | Derived reconciliation records | status = open, order by detectedAt | Later tool; source records remain authoritative |
| Background job monitor | backgroundJobs | Status/next-attempt filters, order by createdAt or retryAfter | Admin-only; bounded diagnostics |

## 12. Index planning rules

1. Confirm current single-field index behaviour during implementation.
2. Composite indexes must match actual equality filters, range filters and ordering in a screen query.
3. Avoid creating every candidate index in advance. Add only indexes used by shipped screens and retain emulator/deployment evidence.
4. Consider index exemptions for large text, notes, snapshots, descriptions and unqueried file metadata to reduce index storage/write amplification.
5. Review index fan-out for arrays/maps; do not index large arrays unless queried.
6. Add an index change in the same reviewed change as the feature/query that requires it.
7. Keep `firestore.indexes.json` minimal and reproducible; an empty file is correct until concrete composite-index requirements are validated.
8. The Firestore Emulator does not enforce composite indexes; successful emulator tests do not prove production index availability. Validate required indexes in an approved non-production Firestore database.

## 13. Implementation blockers

- Customer search normalization and duplicate-review UX need a concrete implementation decision.
- Exact production stage names and quality criteria require owner validation where they imply manufacturing standards.
- Chimney measurement dimensions/units require owner input.
- Financial query semantics and invoice status/tax rules require accountant approval.
- Public product/gallery document shape is separated into `publicProducts` and `publicGallery` projections; public reads remain blocked until Phase 7 Rules and Phase 9 publication workflows are tested.
- Hosting, Firestore and Storage region compatibility and cost must be checked before provisioning/deployment.

This catalogue is the accepted Phase 6 screen-driven query contract. It does not claim that query implementations, composite indexes or production database access have been deployed or tested. See [Phase 6 Database Architecture](PHASE_6_DATABASE_ARCHITECTURE.md).
