# Phase 11 — Operational Bookkeeping Scope

**Status:** Owner-directed scope clarification; planning update only. Implementation has not started.  
**Owner clarification date:** 26 December 2026  
**Owning phase:** 11 — Finance and reporting  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`

## 1. Purpose and authority

This document defines the current Phase 11 scope for Time To Time as a small business that has stated it is not GST-registered and does not have an accountant.

The absence of an accountant is **not** a blocker to building ordinary internal management records. It is not permission to invent accounting, tax, statutory-document or legal-compliance rules. This module is an operational cashbook and order-payment tracker, not a statutory accounting system.

The owner-stated GST position is recorded as a current business fact for product scope only. It is not an independent verification of registration status, an exemption determination or tax advice. GST functionality remains excluded until the owner explicitly requests a separately reviewed scope.

This document supersedes conflicting accountant-gated assumptions in the earlier Phase 11 planning documents for the limited operational scope below. Earlier formal-accounting designs are retained as historical/future-only context, not current implementation requirements.

## 2. Confirmed scope and exclusions

### Confirmed owner constraints

- The business currently states it does not have GST registration.
- The business currently has no accountant.
- Financial/operational records start on **1 January 2027**.
- Opening balances are **zero** unless the owner explicitly changes this.
- Do not import 2026 customers, orders, dues, payments or expenses into the new records.
- Exactly two separately authenticated full administrators use the admin workspace.
- Finance mutations remain server-authoritative, idempotent, actor-attributed and append-only audited.
- Existing Phase 10 accepted orders and quote snapshots remain the commercial source records.

### Included operational workflows

1. Record an accepted order's agreed value from its immutable Phase 10 commercial snapshot.
2. Record money actually received against an order, including partial and full payments.
3. Show order value, amount received, refunds recorded and remaining order balance as operational figures.
4. Record refunds against the original payment/order with reason, actor, date and immutable history.
5. Record business expenses using the already-approved categories: materials, labour, transport, utilities, rent, tools, packaging, repairs, miscellaneous and owner-defined custom.
6. Provide internal customer/order activity statements and date-filtered operational reports.
7. Export bounded internal reports to PDF/Excel after authorization and reconciliation checks.
8. Show a simple operational cash movement summary only when its included inputs and date basis are visible.

### Explicitly excluded

- GST registration workflows, GSTIN, tax rates/calculations, CGST/SGST/IGST, HSN/SAC, tax returns, e-invoicing and e-way bills.
- Statutory tax invoices, legally represented invoices, formal receipt books or any claim that an exported document satisfies legal/accounting requirements.
- Accounting classifications, accrual accounting, audited profit/loss, tax advice, tax filing, statutory compliance determinations or accountant sign-off.
- Payment gateways, bank feeds, automatic bank reconciliation, customer logins and online checkout.
- Supplier purchasing, inventory and goods receipt (Phase 12).
- Manufacturing cost accounting. A profit figure is excluded until complete cost inputs and a separately approved method exist.

## 3. Terminology and source-of-truth rules

Use these labels in the UI and reports:

| Use | Do not label it as |
|---|---|
| Order value / agreed order amount | Invoiced sales or tax invoice total |
| Payment received | Revenue recognised or invoice settlement unless separately established |
| Order balance | Statutory receivable, tax due or audited debtor balance |
| Internal payment record | Tax receipt or statutory receipt |
| Internal activity statement | Formal customer ledger or statutory statement |
| Operational cash movement | Profit, audited cash flow or P&L |

Phase 10 accepted quote/order snapshots are immutable commercial facts. Phase 11 must not rewrite them. Every payment is a distinct actual receipt event linked to an order. A payment record must not be duplicated by an export or acknowledgement document.

Money is recorded in Indian rupees (INR) only, as whole rupee amounts. The owner confirmed no paise/fractional rupee support on 26 December 2026. Store amounts as non-negative/positive integer rupee values according to each record's validation; do not store paise, decimal rupees or floating-point money. Reject any fractional rupee input at the API boundary; never silently round it. Currency is fixed to INR for this operational scope, with no multi-currency support or user-selectable currency.

Use server timestamps and preserve the admin-entered business date where relevant. Asia/Kolkata is the current proposed business timezone based on the existing project decision; it must be covered by date-boundary tests and remain visibly configurable rather than embedded in financial calculations.

## 4. Operational data requirements

### Order payment record

- Order ID and immutable order snapshot reference.
- Currency code and integer minor-unit amount.
- Received date/time.
- Method (initial proposed choices: cash, UPI, bank transfer, other).
- Optional transaction/reference text.
- Recording admin derived from the authenticated server session.
- Server-created timestamp, idempotency key/hash and audit event.
- Reversal/refund links where applicable.

Payments are recorded against one order in the initial scope. Unapplied advances, one payment split across multiple orders and cross-currency allocations are excluded until separately specified.

### Refund record

- Original payment and order references.
- Amount and currency; cannot exceed the unreversed amount of the source payment.
- Refund date, method/reference where available, reason and recording admin.
- Append-only lifecycle/history; corrections use linked reversal/adjustment records, never silent edits/deletes.

### Expense record

- Expense date, amount, currency and one approved category.
- Optional separate paid date and payment method/reference.
- Supplier/name snapshot and description.
- Optional private receipt evidence metadata/file, subject to the existing upload security boundary.
- Recording admin, server timestamp, idempotency and audit history.

The application may show recorded, paid and unpaid operational states. It must not infer formal accounting recognition or tax deductibility from those states.

### Reports

- Accepted order value by order date.
- Payments received by received date.
- Refunds paid/recorded by their explicit event date.
- Remaining order balances derived from order value less linked payments/refunds under the displayed formula.
- Expenses by expense date and category; paid expenses can be separately shown by paid date.
- Pending operational work sourced from Phase 10, clearly separated from money totals.
- Optional operational cash movement: payments actually received minus refunds actually paid minus expenses actually paid, with date basis and formula shown.

Do not call this summary profit. Do not generate an accounting P&L. Customer statements are internal activity summaries, not formal account statements.

## 5. Numbering and documents

Do not activate the previously proposed QTN/INV/REC/EXP number formats. D-319 remains in force.

Use opaque server-generated record IDs for internal payments, refunds and expenses. Do not issue statutory invoice/receipt numbers or generate tax/legal documents in this scope. Internal PDF/Excel exports must be clearly labelled **Internal management report — not a tax invoice or statutory accounting document**.

## 6. Security and integrity requirements

- Every finance page, API and export independently uses the existing Phase 7 active-admin guard.
- No browser direct Firestore access; keep current default-deny rules.
- Derive actor, timestamps, totals and identifiers on the server.
- Validate all request payloads at the boundary; reject invalid currency, precision, non-positive amounts and cross-order references.
- Use transaction-safe writes, actor/operation-scoped idempotency and append-only audit events.
- Prevent duplicate payment submissions and over-refunds under concurrency.
- Keep source records immutable; corrections are linked reversals.
- Restrict and audit exports; use bounded date ranges/row counts and no-store responses.
- Do not provision Firebase, create production admin identities, alter billing/region or use real customer/financial data during implementation.

## 7. Dependencies and implementation sequence

1. Apply the owner-confirmed INR-only, whole-rupee amount model (precision 0; paise unsupported).
2. Confirm operational payment methods and date/timezone behaviour.
3. Reconcile Phase 11 data contracts with Phase 6 schema/query ownership; document minimal reopenings before editing shared files.
4. Implement currency-safe primitives and order-payment domain services.
5. Implement expenses and linked refunds/reversals.
6. Implement protected admin screens, internal statements and bounded reports/exports.
7. Add query-backed indexes only for shipped queries and validate them in an approved non-production environment.
8. Run unit, emulator, concurrency, authorization, browser, accessibility, responsive, export and reconciliation tests.
9. Complete Engineering/Product/Experience review, update ownership/freeze/status, open a PR, pass PR-head CI and verify post-merge main CI.
10. Keep statutory accounting, tax-document issuance and GST functionality excluded. Do not skip Phase 11 or proceed to Phase 12 before Phase 11 acceptance.

## 8. Phase 11 acceptance criteria

### Engineering
- Currency/precision are explicit and validated; integer-only arithmetic.
- Payment/refund/expense writes are server-only, idempotent, transactional and audited.
- Concurrent retries cannot duplicate receipts or exceed refund limits.
- Source records and reversals remain immutable and linked.
- Reports/exports reconcile to source records; bounded queries and no-store exports.
- Existing authentication and Firestore default-deny security remain intact.

### Product
- Admins can record accepted-order payments, partial payments, refunds and expenses.
- Order balances are clearly operational and derived from accepted order value and linked events.
- January 2027 fresh start and zero opening balances are enforced.
- Reports distinguish order value, receipts, refunds, expenses and pending work.
- No unsupported accounting, tax or legal claims are made.

### Experience
- Clear terms, amounts, currency, dates, balances and irreversible actions.
- Usable desktop/mobile layouts, keyboard access, visible focus and accessible form errors.
- Loading, empty, success, conflict, retry and permission-denied states.
- Internal exports are readable and clearly labelled as non-statutory management reports.

## 9. Remaining gates and limitations

**Confirmed:** INR only, whole rupees, precision 0; paise/fractional rupees are not supported. This owner decision removes the currency/precision blocker. Payment-method options and reporting timezone/date-boundary behaviour still require explicit owner confirmation or clearly recorded owner-approved defaults before the dependent workflows are finalized.

**Out of current scope, not a blocker to this operational module:** accountant review, GST functionality, statutory tax invoices, tax calculations, tax filing and formal accounting classifications.

No production finance use is permitted until Phase 14/15 security, backup/recovery, deployment and owner release gates pass.
