# Time To Time — Phase 10 CRM, Quotations, Orders and Production Architecture

**Status:** Accepted and merged to canonical main for repository scope
**Phase:** 10 — CRM, quotations, orders and production
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`
**Base:** `main` at `beaefafb82335afc1dd7c5f5d47ce333ea820785`; merged as `91262d5d61ff761b4d54225b2b4ef2f8ba870dd9`
**Dependencies:** Accepted Phases 1–9; Phase 8 customer/enquiry/audit/idempotency/counter primitives; Phase 7 active-admin authorization; Phase 5 bounded HTTP and validation; Phase 6 Firestore model/index discipline.

## 1. Phase objective

Deliver the protected operational workflow from customer/enquiry management through versioned quotations, explicit order conversion, product-specific production, quality/rework and partial fulfilment. Keep each domain record distinct, immutable where issued/approved, actor-attributed and auditable. Do not implement finance, tax, inventory, complaints, DTP, media storage or delivery-provider integration in this phase.

## 2. Included scope

1. Customer and enquiry operations: customer linking, duplicate detection/review and safe bounded merge; assignment; explicit enquiry status transitions and closure reasons; notes and activity history.
2. Quotation lifecycle: draft, versioned revision, issue, validity, line/additional charges/discounts, exact-version approval/rejection, immutable approval history.
3. Order lifecycle: explicit conversion from an approved quote version; multiple product categories/items; immutable customer/contact/location/specification snapshots; item-level progress; cancellation and change requests.
4. Product workflows:
   - Stencils: requirements and feasibility record before quote; no design stage until exact quote version is approved and an administrator records the payment gate as confirmed. This operational confirmation is not a payment ledger or receipt; Phase 11 reconciles actual payments.
   - Motor covers: 0.5, 1, 1.5 and 2 HP variants only as supplied by the confirmed product catalogue. Shop collection is the normal default. For bulk orders above 10 units, record optional customer-paid transport/Porter arrangement manually; no integration or availability promise.
   - Chimneys: Hyderabad-only site measurement; versioned measured dimensions/specification; manufacturing blocked until an approved measurement version is attached to the order item.
5. Production: category-specific guarded transitions, actor/time/reason history, quality checks, failed-check rework and item-level readiness.
6. Fulfilment: separate immutable collection/delivery events, partial quantities, recipient/destination/method/admin/proof reference; transactionally prevent excess or duplicate fulfilment.
7. Tests, query indexes, admin UI and Phase 10 ownership/acceptance documentation.

## 3. Explicit exclusions and gates

- Invoices, receipts, payment allocations/ledger, refunds, expenses, finance reports and profit calculations are Phase 11. Phase 10 does not calculate tax.
- Project currency is fixed to Indian rupees (INR) only under owner decision D-322. Do not ask admins to select or enter a currency per quotation. Quote/order monetary amounts are whole rupees (precision 0); reject paise/fractional rupee input and never silently round.
- Proposed human-readable quotation/order reference formats are not activated without owner approval. Use Firestore technical IDs internally and keep the existing generic counter unused for these documents until the format is approved. No customer-number format has been approved; use internal Firestore IDs only until the owner approves a human-readable format.
- The stencil payment gate is an operational attestation by an admin that payment has been confirmed outside this module. It stores actor/time/reference/notes, not amount or payment transaction. It must not create a receipt or imply finance reconciliation.
- No Porter API, SMS, WhatsApp, email, customer portal, online checkout, external messaging or automated reminders.
- No binary upload/download, Storage bucket, DTP design editor, photo/3D media or manufacturing CAD.
- No supplier purchasing, inventory reservation/consumption, complaints/after-sales or costing.
- No live Firebase provisioning, billing, region, production identities, production data migration or deployment.
- No automatic conversion of enquiry to quote, quote to order, or order to invoice. Every conversion is explicit and traceable.

## 4. Domain model and ownership

All records are private. Firestore access is server-only through Node.js route handlers and Phase 7 `withAdminApi`. Firestore Rules remain default-deny. Actor UID, timestamps, request ID and schema version are server-derived. All mutations use bounded schemas, CSRF/Origin, idempotency and atomic activity/audit writes.

### 4.1 Customers and duplicate review

- Extend existing `customers` documents without rewriting Phase 8 fields.
- Duplicate candidates are advisory only, based on exact normalized phone and/or normalized name + business name. Never auto-merge or auto-link.
- Duplicate candidates show exact match reasons; merge itself is explicit, idempotent and auditable. The transaction re-reads and repoints known related records. Preserve source customer as a `merged` tombstone with `mergedIntoCustomerId`; ordinary customer mutations are blocked. Never delete it or reuse its ID.
- Merge only when the related-record set is within a documented safe transaction bound (maximum 100 related references and Firestore transaction write budget). If larger than 100, or if private attachment metadata still points to the source (its storage object path cannot be safely rewritten in this phase), refuse with a conflict and require a reviewed migration; do not partially merge. Any newly introduced customer-owned collection must be added to the merge registry and tests before it can be used.
- Historical enquiry/order/measurement/quote snapshots remain unchanged. Current customer foreign keys are repointed only for known supported collections in the same transaction.

### 4.2 Enquiries

- Existing Phase 8 `enquiries` collection remains the source of truth.
- Allowed statuses: `new`, `contacted`, `requirements_pending`, `feasibility_checking`, `quotation_pending`, `quotation_sent`, `awaiting_customer_decision`, `approved`, `converted_to_order`, `not_proceeding`.
- Transition graph is explicit; every transition records previous/new status, actor, timestamp, reason and request ID in append-only event history. Terminal `not_proceeding` and `converted_to_order` cannot reopen through ordinary status patch.
- Closure as not proceeding requires a reason. Approved does not auto-create an order.
- Enquiry/customer linking preserves original contact snapshot and is explicit. Admin assignment is validated against active admin records.
- Enquiry requirements and feasibility assessments are append-only versions/records; edits do not overwrite earlier customer-supplied facts.

### 4.3 Quotations

Use `quotes` as the logical aggregate and `quoteVersions` as immutable version documents. `quoteApprovals` are append-only. A quote root stores customer/enquiry relationship, latest version pointer, state summary and server metadata. Each version stores:
- version number and state (draft, issued, expired, superseded, rejected, approved);
- fixed currency code INR from the owner-approved project configuration; no per-quote currency selector;
- item lines: product category, description, quantity, unit, unit rate and computed line amount;
- additional charge lines, item discounts and overall discount with explicit type/value;
- validity date, terms/notes and immutable customer/contact/location/specification snapshots;
- server-computed totals using safe integer whole-rupee arithmetic (precision 0); reject fractional rupees; no tax fields or tax calculations;
- issued actor/time and predecessor version pointer.

Draft edits are allowed only before issue. Issuing freezes the version. Any revision creates a new draft version linked to the prior version; never mutate an issued version. Expiry is evaluated at action/read time in Asia/Kolkata; no cron is required. Approval/rejection records exact version ID, decision, method, timestamp, admin, notes and evidence metadata. Approval cannot be applied to another version. Rejection and expiry do not erase history.

### 4.4 Orders and order items

- `orders` is the order aggregate; `orderItems` are separate documents for independent product progress.
- Conversion is a single idempotent transaction from one approved, unconverted quote version. It creates the order and items, marks the quote/enquiry conversion relationship, and appends audit/activity. Duplicate conversion returns the existing order or conflicts; it never creates a second order.
- Preserve quote-version and enquiry references, customer/contact/location snapshots, accepted commercial/specification snapshots and source.
- Item quantity is positive and unit explicit. Item category is one of stencils, motor covers or chimneys. Product-specific schema validation prevents incompatible fields.
- Order state is derived from item/cancellation/fulfilment states; do not let a client set aggregate state directly.
- Cancellations are append-only requests/events with reason, actor and time. Cancelled quantity cannot exceed unfulfilled active quantity.
- Specification changes are requests with old/new snapshots and approval decision. Approved changes increment spec version and preserve the prior version; no silent overwrite.

### 4.5 Product-specific records

- Stencil feasibility is a versioned assessment with outcome `feasible`, `feasible_with_changes` or `not_feasible`, dimensions/requirements as admin-entered text/structured values, constraints and reviewer. A not-feasible item cannot be quoted as feasible or enter design.
- Stencil design workflow gate is a sequence of exact quote-version approval and admin-recorded payment confirmation. The payment attestation is not an accounting entry. Design start is rejected until both exist; design completion/approval are later operational stages, not a DTP editor.
- Motor cover HP options are restricted to 0.5, 1, 1.5 or 2. Quantity above 10 makes customer-paid transport optional and manually recorded. Collection remains default; do not infer delivery or Porter availability.
- Chimney measurement visit must record a Hyderabad service location snapshot, visit date, admin, measurement units and one or more measured values. Every revision creates a new immutable measurement version. Manufacturing requires a selected completed measurement version and exact approval reference.

### 4.6 Production, quality and fulfilment

- Category-specific transition graphs are enforced server-side. Every transition is an append-only `orderItemEvents` record with actor, timestamp, from/to stage, reason and request ID.
- Stencils: `requirements_received → feasibility_checking → quotation_approval → payment_confirmation → design_pending → designing → design_approval (when required) → manufacturing → quality_check → ready → completed`. Design start guard checks approved quote version and payment attestation.
- Motor covers: `order_confirmed → manufacturing_preparation → quality_check → ready_for_collection → delivery_arranged (only when applicable) → completed`.
- Chimneys: `measurement_pending → measured → manufacturing → quality_check → ready → completed`; quote approval occurs before order conversion, and manufacturing rechecks that the attached completed Hyderabad measurement version is still current. Collection/delivery method is recorded by admins; no chimney delivery policy is assumed.
- A failed quality check requires failure reason and creates rework path; it cannot advance to ready. Rework returns to manufacturing/preparation stage with history. Passed checks require inspector, timestamp and recorded result.
- Fulfilment events are immutable. Each event contains item quantities, method (collection/delivery), date, destination/recipient, admin and optional proof metadata. Transaction checks active quantity and previously fulfilled quantity before write. Partial fulfilment leaves item/order incomplete. No quantity can be fulfilled twice or above ordered less cancelled.

## 5. API and application boundaries

Routes remain thin; domain services are server-only. Proposed route families:
- `/api/admin/customers/duplicates`, `/api/admin/customers/merge`
- `/api/admin/enquiries/[enquiryId]/status`, `assignment`, `link-customer`, `feasibility`
- `/api/admin/quotes`, `/api/admin/quotes/[quoteId]`, `versions`, `issue`, `approve`, `reject`
- `/api/admin/orders`, `/api/admin/orders/[orderId]`, `convert-from-quote`
- `/api/admin/order-items/[itemId]/stage`, `quality`, `changes`, `cancel`
- `/api/admin/chimney-measurements` and version routes
- `/api/admin/fulfilments`

Every mutation: authenticated active admin, exact trusted Origin, CSRF, bounded JSON, strict Zod schema, required Idempotency-Key, server-derived actor/time, transaction and append-only activity/audit. List APIs are cursor-paginated with bounded page size and stable ordering. No generic catch-all status update endpoint.

## 6. Query/index plan

Add only indexes required by shipped screens/queries: quote status/updatedAt; order status/updatedAt; enquiry status/updatedAt; quote versions quoteId/versionNumber; quote approvals quoteId/recordedAt; order items orderId/createdAt; fulfilments orderId/fulfilledAt; order-item events entityId/occurredAt; enquiry status events entityId/occurredAt; chimney measurement versions enquiryId/versionNumber; order-item change requests orderItemId/requestedAt and orderItemId/status; quote enquiryId/status; attachment metadata ownerType/ownerId. Single-field duplicate lookups use Firestore automatic indexes. Confirm exact definitions against emulator tests and query plans. Emulator does not prove production index deployment.

## 7. UX and admin navigation

Phase 10 adds protected navigation for CRM, Quotes, Orders and Production while retaining Dashboard, Customers and Enquiries. Screens provide list filters, detail timelines, explicit transitions, confirmation for irreversible actions, clear loading/empty/error/success states, preserved form values on recoverable errors, keyboard operation and responsive layouts. Avoid giant forms: progressive sections for customer, item, quote, measurement and fulfilment.

The interface must show record type and lifecycle state distinctly; never label quote as invoice or order as payment. Use neutral status labels and clear stage history. Show exact quote version on approval and order conversion. Show the payment gate as “Admin-confirmed payment (operational gate)” with explicit disclaimer that the financial ledger is Phase 11.

## 8. Engineering invariants and test strategy

- All mutation commands are idempotent; same key+payload replays original result, different payload conflicts.
- All cross-document invariants are enforced inside Firestore transactions, not browser state.
- Quote versions and approvals, measurements, order-item event history, change requests, cancellations and fulfilments are immutable.
- Firestore Rules remain default-deny; no client direct reads/writes.
- No unbounded reads, offset pagination or unbounded merge/fulfilment transactions.
- Every state transition is checked against current persisted state in transaction.
- Concurrent conversion, fulfilment and sequence allocation cannot duplicate/overrun.
- Validate quantity/amount precision, safe integer limits, date ranges, enums and record ownership.
- Unit tests cover transition graphs, decimal arithmetic, product schema, quote validity and quantity equations.
- Emulator tests cover transactions, replay/conflict, atomic activity/audit, merge bounds, conversion uniqueness, measurement gate, payment gate, stage transitions, quality rework, cancellation and concurrent fulfilment.
- Browser tests cover every new protected page and core workflows, form errors/retry, keyboard, narrow viewport and anonymous redirects.
- Full CI: clean install, audits, credential scan, lint, strict types, server boundaries, unit, production build, Playwright and Auth/Firestore emulator suite.

## 9. Data and migration safety

No historical data migration is included. Existing Phase 8/9 records remain readable. New fields are additive and versioned. Do not rewrite Phase 8 customer/enquiry history. Existing enquiry records are not retroactively linked, assigned or status-mutated. New Phase 10 writes use schemaVersion 1 and server timestamps. Do not import 2026 business data. The operational start date remains 1 January 2027; any record dates before that must be explicitly labelled as historical and require owner approval rather than silently accepted.

## 10. Owner-controlled boundaries

No invented price, discount, validity, product dimensions, tolerances, material, chimney checklist, transport fee, customer consent, legal term, warranty or delivery promise. Admins enter actual quote values/terms in whole INR rupees. Currency is fixed to INR and is not a per-quote choice. Chimney measured fields are admin-defined per visit; no default engineering tolerance is assumed. Quote approval method and evidence reflect what actually happened. Stencil payment confirmation is an admin attestation only. Quote/order human reference numbering, quote validity defaults, legal text and production-specific detailed checklists remain configurable/explicit rather than fabricated.

## 11. Phase 10 decision set

- D-170: keep Phase 10 finance-free; quotes may contain manually entered amounts, but no invoices, receipts, payment ledger, tax or finance reports.
- D-171 is superseded by D-322: INR only, whole rupees, precision 0 for quotations and order snapshots; no paise or per-quote currency selection.
- D-172: issued quote versions and approvals are immutable; revisions create new versions; approval must identify exact version.
- D-173: quote-to-order conversion is explicit, idempotent and one-time per approved version.
- D-174: stencil design gate requires exact quote-version approval plus an admin-recorded payment confirmation attestation; attestation is not a finance transaction.
- D-175: chimney manufacturing requires a completed, versioned measurement record whose site city is Hyderabad.
- D-176: motor-cover transport for quantities above 10 is optional and manually recorded at customer expense; no Porter integration or availability promise.
- D-177: fulfilment is immutable, quantity-based and transactionally bounded by ordered less cancelled less already fulfilled.
- D-178: customer merge is explicit, previewed, audited and bounded to at most 100 related references per transaction; larger merges are blocked for reviewed migration.
- D-179: human-readable customer/quote/order reference numbering, quote validity and legal text have no defaults until owner approval; use internal Firestore IDs only.
- D-180: category-specific stage transitions and quality rework are enforced server-side; no client-set aggregate status.
- D-181: no business-specific dimensional/tolerance/checklist defaults are invented; chimney measurement values and stencil feasibility evidence are entered by admins.
- D-182: production and fulfilment are distinct; partial fulfilment is recorded independently and does not complete unfinished items/orders.

**D-170–D-182 are accepted technical implementation decisions under the owner's delegation for routine Phase 10 work.** They do not approve unverified business facts, tax, finance, retention, infrastructure, commercial terms, customer-facing legal text or manufacturing specifications.

## 12. Acceptance boundary

Phase 10 was accepted for its original repository scope. D-322 is a subsequent owner-approved currency requirement change: Phase 10 currency-dependent implementation and tests must be minimally reopened and reverified. Other accepted Phase 10 behaviour remains frozen. Legal terms, quote/order human reference formats, payment attestation policy, actual manufacturing checklists and production deployment remain separate gates.
