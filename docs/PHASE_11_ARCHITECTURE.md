# Phase 11 — Finance and Reporting Architecture

**Status:** Planning baseline updated; current operational bookkeeping scope is defined in PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md. Implementation not started.  
**Owning phase:** 11 — Finance and reporting  
**Date:** 24 December 2026  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`

> **Current scope authority (26 December 2026):** Follow [PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md](PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md). This owner-directed operational scope supersedes conflicting accountant-gated formal-accounting workflows below. Older invoice/tax/accounting material is retained as future-only design context, not current implementation permission.

## 1. Purpose and boundary

Define a coherent, auditable finance module integrated with accepted Phase 8 shared platform and Phase 10 quotations/orders/production. This document is an architecture and requirements baseline, not financial implementation, tax advice, an accounting policy, or proof of accountant approval.

Phase 11 may complete requirements analysis, domain boundaries, user journeys, data contracts, security design, query planning and test design. **Do not implement or enable invoice/receipt issuance, accounting classifications or live financial posting until the required accounting configuration is recorded and reviewed.** Do not create financial records or provision production services during this planning stage.

## 2. Confirmed requirements and proposed decisions

| Topic | Status | Baseline |
|---|---|---|
| Financial start | Confirmed | Start on 1 January 2027. Import no 2026 customers, orders, dues, payments or expenses into the new financial ledger. |
| Opening balances | Confirmed default | Zero unless the owner explicitly changes this before financial activation. |
| Currency | **Confirmed** | INR only; whole rupees; precision 0; paise/fractional rupees unsupported (owner confirmation, 26 December 2026). Reject fractional inputs; never silently round. |
| Number formats | Proposed; not owner-approved; not activated | Proposed shapes: `TT/QTN/YYYY/NNN`, `TT/INV/YYYY/NNN`, `TT/REC/YYYY/NNN`, `TT/EXP/YYYY/NNN`. D-318 was withdrawn by the owner under D-319. Obtain explicit owner approval before implementation/activation; accountant confirmation of sequence gaps, cancellations, retention and applicable document rules remains separately required. |
| Two administrators | Confirmed | Exactly two separately provisioned full administrators; actor identity comes from verified server session. |
| Financial authority | Confirmed | All calculations, issuance, allocations, reversals, numbering and reports are server-authoritative. |
| Audit | Confirmed | Preserve append-only history; corrections are linked reversals/adjustments, never silent edits/deletes. |
| Profit | Confirmed limitation | Reports may show estimated profit only when supported cost inputs and an approved methodology exist; never label estimates as audited or exact profit. |

## 3. Product workflows

### 3.1 Invoice issuance

1. Admin opens an eligible order and reviews its approved commercial snapshot.
2. Admin selects eligible items/quantities and confirms customer billing snapshot and invoice date/due date.
3. Server validates order eligibility, remaining uninvoiced quantities/amounts, currency consistency, approved non-tax document configuration and numbering configuration.
4. Server calculates totals using integer minor units and the approved rounding policy; browser-supplied totals are ignored.
5. In one retry-safe transaction, server allocates the unique invoice number, stores an immutable issued invoice snapshot, writes audit/activity history and persists the idempotent result.
6. Any correction follows the accountant-approved adjustment/credit/debit-note process; an issued invoice is never edited in place.

**Blocked:** Eligibility, advance treatment, invoice timing, required non-tax document fields, rounding, cancellation and correction treatment require accountant approval. Tax-specific fields and calculations remain outside the current scope.

### 3.2 Payments, advances and allocations

- Record each actual receipt once with amount, currency, received date/time, method, reference/evidence where available, recorder and audit metadata.
- A payment is a cash fact; an allocation links that payment to an invoice. A receipt document evidences a payment and must not create a second cash transaction.
- Support partial and full payments, one payment allocated across multiple invoices, multiple payments against one invoice, and unapplied advances only after the accountant confirms the approved treatment.
- In a server transaction, enforce currency match, positive bounded amount, available unallocated payment balance and invoice outstanding balance. Prevent over-allocation and duplicate retries.
- Reverse allocations through immutable, reasoned reversal records. Do not mutate or delete the original allocation.
- Show billed, received, allocated, unapplied, refunded and outstanding amounts as separately defined values; never conflate invoiced sales with cash collections.

### 3.3 Refunds and adjustments

- A refund references the original payment and, where applicable, invoice/allocation lineage.
- Record requested/approved/paid or rejected lifecycle only after the accountant confirms the required states and approval authority.
- Prevent aggregate refunds from exceeding the eligible unreversed payment amount.
- Keep refund events append-only and retain method/reference/evidence and actor.
- Financial adjustments require reason, source references, actor, timestamp and accountant-approved treatment. Credit/debit note and tax effects remain blocked pending approval.

### 3.4 Expenses

- Record expense date, category, amount, currency, payment status/method/date/reference, supplier name/reference snapshot, description, optional receipt evidence and recorder.
- Categories: materials, labour, transport, utilities, rent, tools, packaging, repairs, miscellaneous and owner-defined custom.
- Support paid/unpaid/part-paid only after payment-state semantics are approved. Avoid double-counting a supplier cash outflow as both an expense payment and another expense.
- Supplier purchasing, purchase orders and goods receipt belong to Phase 12; Phase 11 may store a supplier identity/name snapshot on an expense but must not build purchasing or inventory.

### 3.5 Statements and reporting

- Customer statements reconcile invoices, payments, allocations, allocation reversals, refunds and approved adjustments over an explicit date range.
- Monthly reporting begins January 2027. Do not import or infer 2026 balances.
- Separate at minimum:
  - invoiced sales by invoice date;
  - cash collections by received date;
  - allocated and unapplied receipts;
  - outstanding/overdue balances using approved due-date/status rules;
  - refunds and adjustments;
  - expenses by expense date/category/payment state;
  - orders and product-category sales using immutable invoice/order item snapshots;
  - pending operational work sourced from Phase 10, clearly distinguished from financial amounts.
- Estimated profit is optional and must display its formula, included cost inputs, period and an explicit **estimate** label. Do not imply full cost accounting where labour/material cost capture is incomplete.
- PDF/Excel exports must be generated server-side from authorized, bounded, date-filtered data; exports must reflect the same reconciled totals as the on-screen report and include generation metadata.

## 4. Domain model and source-of-truth rules

Use the Phase 6 logical schema in `DATABASE_SCHEMA.md` as the starting point; this section refines Phase 11 ownership without creating collections.

| Record | Authority and lifecycle |
|---|---|
| Invoice + issued invoice lines | Immutable issued commercial/tax snapshot; version/correction via approved linked document, never in-place edit. |
| Payment | Immutable record of money received; correction/refund is a separate linked event. |
| Payment allocation | Immutable link between payment and invoice; reversal is a separate immutable record. |
| Receipt | Immutable evidence document linked to one payment; never a second payment. |
| Refund + refund events | Refund fact and append-only status lineage; aggregate caps enforced transactionally. |
| Financial adjustment | Immutable reasoned correction linked to source records and approved treatment. |
| Expense | Audited expense record with optional evidence and explicit payment state; no duplicate cash movement. |
| Monthly/customer summaries | Rebuildable projections only; never authoritative ledger entries. |
| Number counter/idempotency record | Server-controlled infrastructure; unique allocation and retry-safe result in same transaction as issuance. |

All money in current Phase 11 operational scope uses whole-rupee INR integer amounts (precision 0). Never use floating-point arithmetic, paise or fractional rupee values. Reject fractional inputs at the API boundary; never silently round. No multi-currency support. Statutory/tax semantics remain excluded. Quantities retain integer value, decimal scale and unit code from the accepted Phase 6 contract.

### Financial invariants

1. Every issued financial document has a unique server-assigned number and immutable snapshot.
2. A retry with the same actor/operation/idempotency key and same request hash returns the original result; a different request hash conflicts.
3. Payment, invoice, allocation and refund currencies must match under the approved currency model.
4. Total active allocations cannot exceed a payment's available amount or an invoice's eligible outstanding amount.
5. Reversed allocations remain visible in history and reduce active allocated totals exactly once.
6. Total completed refunds cannot exceed the eligible original receipt after prior refunds/reversals.
7. A receipt never creates a payment; an allocation never creates cash.
8. Invoiced sales and cash collections are separate measures with separate date bases.
9. Projections are rebuildable from authoritative records; reconciliation detects drift.
10. No 2026 opening ledger, imported dues or non-zero opening balance is introduced without explicit owner change and a documented migration plan.

## 5. Security, privacy and operational controls

- Every page and API operation independently verifies the Firebase session and active admin record through the Phase 7 guard. Hiding a navigation link is not authorization.
- Exactly two separately provisioned administrators; no customer accounts, public financial routes or public registration.
- Firebase Admin/privileged credentials remain server-only. Firestore client rules remain default-deny; no browser direct reads/writes for finance.
- Validate bounded request bodies and Zod/domain schemas; derive actor UID, timestamps and all totals on the server.
- Require CSRF/Origin protection, stable idempotency, transaction read-before-write discipline, safe errors, no-store responses and append-only audit events.
- Apply least-privilege access to exports and receipt evidence; do not put financial data in public projections, logs, URLs or analytics.
- Restrict export ranges/row counts, avoid unbounded reads, expire temporary export artifacts under an approved retention policy, and audit generation/download.
- No retention period, legal-document template or tax field may be guessed. Accountant/legal and owner approval gates remain explicit.
- Backup/restore and reconciliation drills remain mandatory before real financial use and are verified in Phase 14/15.

## 6. Screens and user experience

Protected admin navigation (both admins have full permissions):
- Finance overview with selected month and clearly separated sales/collections/dues/expenses.
- Invoices: list, detail, immutable document preview and linked order.
- Payments: record receipt, payment detail, allocation/unapplied balance and receipt evidence.
- Refunds/adjustments: controlled workflows with reason, confirmation and immutable history.
- Expenses: create/list/detail, categories, payment status and optional receipt attachment.
- Customer statement: date range, opening/period/closing view according to accountant-approved statement semantics.
- Reports: monthly, customer, product-category, dues, refunds and expenses.
- Exports: PDF/Excel with date-range preview, row count and confirmation.

Experience requirements:
- Responsive desktop/tablet/mobile layouts; usable touch targets and keyboard access.
- Explicit empty/loading/error/offline/retry/conflict states; never report success before server confirmation.
- Confirmation for issuance, allocation reversal, refund and adjustment; show exact amount, currency, target record and irreversible effect.
- Clear distinction between draft and issued documents, received vs allocated payments, billed vs collected, and estimated vs verified figures.
- Do not expose disabled tax-dependent actions as if available; show a concise blocked reason.

## 7. Queries, pagination and indexes

Consume the Phase 6 query catalogue. Required bounded query families include invoice list/date/customer/status, due/overdue queue, payment/customer/date, allocations by payment/invoice, allocation reversals, receipt by payment/date, refunds/events, expense by date/category/payment state, audit history and monthly summary lookup.

Use cursor pagination, deterministic sort with unique tie-breakers and server-side date filtering. Add composite indexes only alongside a shipped query and validate them in an approved non-production Firestore database; emulator success alone does not prove production index availability. Do not pre-create speculative indexes.

## 8. Historical formal-accounting approval checklist — deferred only

This checklist is not a prerequisite for current internal operational bookkeeping. It applies only if the owner later requests statutory documents, GST/tax features or formal accounting.

Use `PHASE_11_ACCOUNTANT_APPROVAL_PACK.md` to collect dated written decisions. Before finance implementation, resolve only the facts required for the feature being built:

1. Owner billing identity, approved number series and confirmation of the 1 January 2027 fresh start with zero opening balances.
2. Operating currency code, minor-unit exponent and whether multiple currencies are required.
3. Rounding examples and timezone/reporting-period boundaries.
4. Required non-tax invoice/receipt fields, invoice eligibility/timing, due-date rule and cancellation/correction process.
5. Receipt recognition, evidence, advances/unapplied amounts, allocation and reversal treatment.
6. Refund eligibility/approval/treatment and adjustment lineage.
7. Expense date/payment-state/classification and report inclusion.
8. Statement credit-balance semantics and report date bases/metric definitions.
9. Retention requirements and any applicable document-control rules.

A feature may proceed only when its own prerequisites are confirmed; unresolved unrelated features need not block it. Never store credentials or use the accountant as an application admin.

## 9. Historical formal-accounting dependencies — deferred only

The sequence below describes the older formal-accounting design. The current operational implementation sequence in PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md takes precedence.

1. Phase 10 accepted quotation/order snapshots and customer records — verified prerequisite.
2. Owner-confirmed INR whole-rupee configuration (precision 0) — **verified owner input**.
3. Refine and approve Phase 11 domain schemas, calculation policies, statuses and report definitions from the signed configuration.
4. Implement server-only finance domain services, transaction boundaries, idempotency and counters.
5. Add Firestore indexes for actual finance screens and validate in approved non-production Firebase.
6. Add protected UI and accessible workflows; no browser financial authority.
7. Add emulator concurrency/replay/invariant tests, component/browser tests, export integrity tests and reconciliation rebuild tests.
8. Run full CI, review changed files/ownership/freeze, merge via PR, then update acceptance evidence.
9. Production operational bookkeeping activation remains gated by owner-controlled Firebase setup, real admin provisioning, configured currency, backups and Phase 14/15 release checks. Accountant approval applies only to excluded future formal-accounting features.

## 10. Three-dimension acceptance criteria

### Engineering
- Server-only authorization and validation for every finance read/write/export.
- Atomic numbering, immutable issuance, idempotent retries and append-only reversals.
- Exact integer arithmetic with explicit currency/exponent and approved rounding.
- Concurrency tests for allocations, refunds, duplicate issuance and counter contention.
- Rebuild/reconciliation tests; export totals reconcile to source records.
- No public/private data leakage, no client-authoritative totals, no unbounded queries.
- Clean lint, strict typecheck, production build, unit, emulator and browser CI.

### Product
- Quote/order to invoice workflow respects approval and exact commercial snapshots.
- Payments, advances, allocations, receipts, refunds and expenses preserve the real cash/accounting distinctions.
- Statements and reports reconcile and separate invoiced sales from collections.
- January 2027 fresh start and zero opening balances are enforced.
- No unapproved tax assumptions or invented business/accounting facts.

### Experience
- Both admins can complete common tasks with clear statuses and recovery paths.
- Amounts, currency, dates, due values and irreversible actions are explicit.
- Mobile, keyboard, assistive-technology and responsive behaviours are verified.
- Exports are understandable and consistent with on-screen totals.
- Estimated profit is clearly labelled and methodology visible.

## 11. Out of scope

Phase 11 does not implement suppliers/purchasing/inventory (Phase 12), manufacturing cost capture beyond explicitly approved expense inputs, customer logins, payment gateways, online checkout, automatic bank reconciliation, tax filing, e-invoice/e-way bill integrations, or accounting-software integrations unless separately approved and sequenced.



## 12. Readiness audit outcome — 25 December 2026

The current `main` source tree was audited against this architecture and the owner/accountant approval pack. No finance application source, API, screen, finance-specific test, finance index or finance collection exists yet. Phase 10 commercial quote/order records are not a payment ledger.

The feature-specific gate matrix, confirmed facts, deliberately unresolved decisions, safe technical guardrails and implementation sequence are recorded in [PHASE_11_READINESS_AUDIT.md](PHASE_11_READINESS_AUDIT.md). This audit does not relax any accounting gate. It clarifies that an unrelated feature need not wait for another feature's approval, while the confirmed INR whole-rupee configuration applies to all current-scope monetary operations; payment/date settings remain separate gates.

**Historical disposition (25 December 2026):** The prior audit treated accountant/owner answers as feature-specific blockers. The owner-directed operational scope added 26 December 2026 supersedes that blanket dependency for internal bookkeeping. No finance code, schema, indexes, rules, financial data or Firebase resources were introduced by the earlier audit.


## 13. Owner-directed current scope — 26 December 2026

The owner states the business is not GST-registered and has no accountant. This does not establish any legal exemption or tax treatment. An accountant is not a prerequisite for internal order-payment tracking and ordinary management cashbook records. GST, statutory tax invoices, formal receipt issuance, tax calculations/filing, accounting classifications and audited profit/loss are excluded from current Phase 11 scope.

The current in-scope implementation is limited to accepted-order value snapshots, actual payments received against orders (including partial/full payments), linked refunds/reversals, operational expenses, internal customer/order activity statements and bounded internal reports/exports. Use “order value”, “payment received”, “order balance” and “operational cash movement”; do not label these as invoiced sales, statutory receivables, formal receipts or profit. Internal exports must be clearly labelled as management reports, not tax invoices or statutory accounting documents.

The full scope, data requirements, exclusions, security invariants, implementation order and acceptance criteria are authoritative in PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md. Monetary persistence may use the owner-confirmed INR whole-rupee model (precision 0); reject paise/fractional rupees. Payment methods and reporting timezone/date-boundary defaults remain to be confirmed. Keep D-319 numbering formats inactive; use opaque internal IDs only.

The Phase 6 logical finance schema and query catalogue remain accepted planning contracts, not deployed collections or permission to instantiate excluded invoice/receipt/tax workflows. Any schema/query change must follow documented Phase 6 shared-file reopening and regression controls.
