# Phase 11 — Owner Operational Setup and Future Compliance Gate

**Purpose:** Record the minimum owner decisions required for the current internal operational bookkeeping scope.  
**Status:** Owner clarification partly recorded; operational setup remains incomplete. This is not an accountant approval pack.  
**Updated:** 26 December 2026  
**Owner:** Time To Time

> The owner states that the business is not GST-registered and has no accountant. An accountant is not required as a blanket prerequisite for ordinary internal order-payment and expense records. This document is not tax/legal advice and does not establish exemption, statutory compliance or the validity of any document.

## 1. Confirmed owner facts and fresh start

| Item | Current status |
|---|---|
| Business is a small business | Owner-stated |
| GST registration | Owner states the business is not GST-registered; not independently verified |
| Accountant | Owner states there is no accountant |
| Operational/financial start | Confirmed: 1 January 2027 |
| Opening balances | Confirmed default: zero |
| 2026 import | Not authorized; no 2026 customers/orders/dues/payments/expenses are to be imported |
| Administrators | Exactly two separately authenticated full admins |
| GST-specific features | Excluded from current scope; no GST calculations or GST document fields |

The GST statement is a product-scope constraint only. Do not infer exemption, tax treatment or legal obligations. If the business circumstances change, the owner must request a separate scope review before GST features are designed or enabled.

## 2. Owner decisions required before monetary implementation

| Decision | Current status | Owner answer |
|---|---|---|
| Operating currency code | **Confirmed: INR only** | Owner: “only rupees” (26 December 2026) |
| Minor-unit exponent/precision | **Confirmed: 0 decimal places; whole rupees only; paise unsupported** | Owner: “only rupees” (26 December 2026) |
| Confirm no multi-currency requirement for initial use | Proposed: one currency per order/expense record | |
| Operational payment methods to enable | Proposed: cash, UPI, bank transfer, other | |
| Business reporting timezone | Proposed: Asia/Kolkata, consistent with existing project context | |
| Date basis for payment reports | Proposed: actual received date | |
| Date basis for expenses | Proposed: expense date; paid-date view separately | |
| Confirm internal-only terminology and reports | Proposed: order value, payment received, order balance, expense, operational cash movement | |

Currency and precision are now owner-confirmed: INR only, precision 0, whole rupees. Reject fractional rupee values; do not silently round. Payment methods and reporting timezone/date-boundary behaviour remain to be confirmed before dependent workflows are finalized.

## 3. Current operational records (no accountant approval required)

The current Phase 11 scope is defined in [PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md](PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md). It covers:

- Accepted order value from the immutable Phase 10 order/quote snapshot.
- Actual payments received against one order, including partial and full payments.
- Order balance as an operational calculation, not a statutory receivable.
- Refund records linked to the original payment/order with reason and immutable history.
- Expenses using the already-approved business categories, with expense date and optional paid date/method/reference.
- Internal customer/order activity statements and bounded management reports/exports.
- Optional operational cash movement (payments actually received minus refunds actually paid minus expenses actually paid), never described as profit.

Internal exports must be labelled: **“Internal management report — not a tax invoice or statutory accounting document.”**

## 4. Explicit exclusions

Do not implement or issue:
- GST registration, GSTIN, tax rates/calculations, CGST/SGST/IGST, HSN/SAC, tax returns, e-invoicing or e-way bills.
- Statutory/tax invoices, formal receipt books or documents claiming legal/accounting validity.
- Accounting classifications, tax deductibility, audited P&L, tax advice or tax filing.
- Payment gateways, bank feeds, automatic bank reconciliation or customer accounts.
- Unapproved numbering formats. D-319 remains in force; use opaque server-generated internal IDs only.

If the owner later requests any excluded capability, create a separate requirements and professional-review gate. Do not treat the current operational approval as approval for those features.

## 5. Operational integrity and security confirmation

The following are engineering constraints, not accounting opinions:
- Server derives administrator identity, timestamps, amounts and internal IDs.
- All finance APIs/pages/exports require the existing active-admin guard.
- Firestore client rules remain default-deny.
- Whole-rupee integer amounts in INR only; precision 0; reject paise/fractional rupee inputs; no floating-point money arithmetic.
- Idempotent transaction-safe writes and append-only audit/reversal history.
- Payments are recorded once and linked to one order in the initial scope; no split/unapplied advances in this release.
- Refund totals cannot exceed the unreversed original payment.
- Bounded, authorized, no-store exports; report totals reconcile to source records.

## 6. Confirmation record

Owner confirmation of the currency and precision decision (confirmed 26 December 2026):

- Owner approval reference/date:
- Currency code: INR only
- Minor-unit exponent: 0 (whole rupees only; paise unsupported)
- Operational payment methods:
- Reporting timezone/date basis:
- Any limitations or exclusions:

This confirmation authorizes only the internal operational bookkeeping scope. It does not authorize statutory documents, GST, tax calculations, tax filing, production Firebase provisioning or launch.

## 7. Future professional review

There is currently no accountant. Do not block internal management records solely for that reason. If the owner later wants statutory invoices, tax calculations, GST features, formal accounting classifications or legal-compliance claims, those features remain blocked until the relevant authoritative professional/legal review and owner approval are obtained.

## 8. Handling and change control

- Do not put passwords, bank login details, payment credentials or sensitive identity documents in this public repository.
- Keep private business records in restricted owner-controlled storage.
- Record future scope changes in the decision register with effective date and impact.
- Preserve historical payment, refund and expense records; corrections are linked reversals/adjustments, never silent deletion.
- Production use remains gated by Phase 14/15 security, backup/restore, deployment and owner release acceptance.
