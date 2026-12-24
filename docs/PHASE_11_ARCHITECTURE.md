# Phase 11 — Finance and Reporting Architecture

**Status:** Proposed planning baseline; implementation blocked pending accountant-approved accounting and tax configuration  
**Owning phase:** 11 — Finance and reporting  
**Date:** 24 December 2026  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`

## 1. Purpose and boundary

Define a coherent, auditable finance module integrated with accepted Phase 8 shared platform and Phase 10 quotations/orders/production. This document is an architecture and requirements baseline, not financial implementation, tax advice, an accounting policy, or proof of accountant approval.

Phase 11 may complete requirements analysis, domain boundaries, user journeys, data contracts, security design, query planning and test design. **Do not implement or enable invoice/receipt issuance, tax calculation, tax reporting, accounting classifications, or live financial posting until the business accountant's written configuration is recorded and reviewed.** Do not create financial records or provision production services during this planning stage.

## 2. Confirmed requirements and proposed decisions

| Topic | Status | Baseline |
|---|---|---|
| Financial start | Confirmed | Start on 1 January 2027. Import no 2026 customers, orders, dues, payments or expenses into the new financial ledger. |
| Opening balances | Confirmed default | Zero unless the owner explicitly changes this before financial activation. |
| Currency | Blocked | INR is a proposal only; accountant/owner must confirm currency and minor-unit exponent before monetary operations. |
| GST registration and treatment | Blocked | Do not assume registered/unregistered status, GSTIN, tax rates, place-of-supply treatment, or CGST/SGST/IGST rules. |
| GST and non-GST documents | Confirmed requirement; rules blocked | Support the appropriate workflow only after accountant approval of status, document fields and tax treatment. |
| Number formats | Proposed | `TT/QTN/YYYY/NNN`, `TT/INV/YYYY/NNN`, `TT/REC/YYYY/NNN`, `TT/EXP/YYYY/NNN`; owner approval and server allocation required before use. |
| Two administrators | Confirmed | Exactly two separately provisioned full administrators; actor identity comes from verified server session. |
| Financial authority | Confirmed | All calculations, issuance, allocations, reversals, numbering and reports are server-authoritative. |
| Audit | Confirmed | Preserve append-only history; corrections are linked reversals/adjustments, never silent edits/deletes. |
| Profit | Confirmed limitation | Reports may show estimated profit only when supported cost inputs and an approved methodology exist; never label estimates as audited or exact profit. |

## 3. Product workflows

### 3.1 Invoice issuance

1. Admin opens an eligible order and reviews its approved commercial snapshot.
2. Admin selects eligible items/quantities and confirms customer billing snapshot and invoice date/due date.
3. Server validates order eligibility, remaining uninvoiced quantities/amounts, currency consistency, approved tax configuration and numbering configuration.
4. Server calculates totals using integer minor units and the approved rounding policy; browser-supplied totals are ignored.
5. In one retry-safe transaction, server allocates the unique invoice number, stores an immutable issued invoice snapshot, writes audit/activity history and persists the idempotent result.
6. Any correction follows the accountant-approved adjustment/credit/debit-note process; an issued invoice is never edited in place.

**Blocked:** Eligibility, advance treatment, invoice timing, tax invoice/bill-of-supply classification, line/discount/charge/tax structure, rounding, cancellation and credit/debit-note treatment require accountant approval.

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

All money uses integer minor units and an explicit currency code. Never use floating-point arithmetic. The currency/exponent, rounding and tax semantics are not active until approved. Quantities retain integer value, decimal scale and unit code from the accepted Phase 6 contract.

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
- No retention period, legal-document template, GSTIN or tax field may be guessed. Accountant/legal and owner approval gates remain explicit.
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

## 8. Accountant and owner approval checklist — hard implementation gate

Obtain a dated, written configuration from the business accountant and record the approving professional's role/name as supplied by the owner. The configuration must resolve:

1. Business legal name and billing identity to print, billing address and any required identifiers.
2. Currency code and minor-unit exponent; confirm whether INR is the sole operating currency.
3. GST registration status and effective date; GSTIN only if registered and owner supplies verified value.
4. Whether GST and non-GST document workflows are both applicable; invoice/bill-of-supply/other document types and mandatory fields.
5. Applicable product/service classifications, HSN/SAC if required, rates, exemptions and effective dates; do not infer classifications.
6. Place-of-supply rules and when CGST/SGST/IGST applies for actual business transactions.
7. Tax-inclusive/exclusive pricing, discounts, additional charges, taxable base and line-vs-document rounding policy.
8. Invoice timing/eligibility, due-date defaults, validity, cancellations and correction/credit/debit-note process.
9. Advance receipt, unapplied payment, allocation, refund and adjustment accounting treatment.
10. Expense categories and which values are cash-paid, accrued/unpaid, recoverable/input tax or excluded from reports.
11. Reporting period/timezone and date basis for sales, collections, dues, refunds and expenses.
12. Customer statement semantics and treatment of overpayments/credit balances.
13. Required receipt/invoice numbering formats, series reset rules, cancellation/gap handling and legal document retention.
14. Whether e-invoice/e-way bill or other external compliance integrations apply; record applicability without implementing unverified integrations.

Owner must separately approve business identity/content, numbering format and any change to the confirmed zero-opening-balance/fresh-start policy. Do not store sensitive accountant credentials or use the accountant as an application admin.

## 9. Dependencies and implementation sequence

1. Phase 10 accepted quotation/order snapshots and customer records — verified prerequisite.
2. Accountant/owner configuration above — **blocked external dependency**.
3. Refine and approve Phase 11 domain schemas, calculation policies, statuses and report definitions from the signed configuration.
4. Implement server-only finance domain services, transaction boundaries, idempotency and counters.
5. Add Firestore indexes for actual finance screens and validate in approved non-production Firebase.
6. Add protected UI and accessible workflows; no browser financial authority.
7. Add emulator concurrency/replay/invariant tests, component/browser tests, export integrity tests and reconciliation rebuild tests.
8. Run full CI, review changed files/ownership/freeze, merge via PR, then update acceptance evidence.
9. Production finance activation remains gated by owner-controlled Firebase setup, real admin provisioning, accountant-approved configuration, backups and Phase 14/15 release checks.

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

## Owner clarification: GST is deferred until business need (24 December 2026)

GST is not a launch prerequisite merely to preserve future capability. Treat GST-specific behaviour as an optional capability that remains disabled and unconfigured until the owner decides the business needs to use it. Keep future tax configuration isolated and versioned so enabling it later does not rewrite historical issued documents or silently change existing records.

Until activation is separately approved:
- Do not infer GST registration, GSTIN, tax rates, HSN/SAC, place-of-supply rules, CGST/SGST/IGST treatment, rounding rules or statutory invoice fields.
- Do not calculate, display or issue GST amounts or GST-bearing documents.
- Do not present a non-GST workflow as a legal conclusion that the business is exempt or unregistered; the business/accountant must determine the applicable treatment before formal issuance.
- When GST becomes needed, require written accountant configuration, owner approval, effective dates, historical-document handling, validation examples and regression tests before enabling the capability.

This owner decision removes GST-specific implementation from the immediate prerequisite list only where the planned feature can safely operate without tax determination. It does not waive accountant confirmation for currency precision, invoice/document requirements, payment allocation, refunds, expenses, accounting dates or other rules necessary to implement and issue the remaining financial records. Until those non-GST rules are confirmed, affected finance implementation remains blocked. See decision D-317.


## Accountant handoff template

Use [PHASE_11_ACCOUNTANT_HANDOFF.md](PHASE_11_ACCOUNTANT_HANDOFF.md) to collect the remaining non-GST accountant decisions and separate owner confirmations. The template explicitly defers GST activation and does not treat GST deferral as a legal tax classification. Unanswered accounting facts remain blockers; do not infer them or begin dependent financial issuance.
