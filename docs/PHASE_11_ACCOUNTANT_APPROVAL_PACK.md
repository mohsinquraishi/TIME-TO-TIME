# Phase 11 — Accountant and Owner Approval Pack

**Purpose:** Collect the minimum written business/accounting decisions needed to implement Phase 11 safely.
**Status:** Blank approval template; no answers or accounting policy are implied.
**Prepared:** 24 December 2026
**Owner:** Time To Time

> Do not treat this template as accounting or tax advice. The accountant should answer only within their professional remit. Mark an item **Not applicable** only with a short reason. Attach dated written advice or examples where useful. Do not include passwords, portal credentials, bank login details or other secrets.

## 1. Business and fresh-start confirmation (owner)

| Item | Owner response |
|---|---|
| Legal/business name to appear on documents | |
| Billing address and other owner-approved identity fields | |
| Confirm financial start date is 1 January 2027 | |
| Confirm opening balances are zero | |
| If either start date or opening balances change, describe and approve the exact change | |
| Approve proposed document number formats, or provide alternatives | |

Proposed formats (not active until approved): `TT/QTN/YYYY/NNN`, `TT/INV/YYYY/NNN`, `TT/REC/YYYY/NNN`, `TT/EXP/YYYY/NNN`.

Owner name/role:  
Approval date:  
Signature or written approval reference:

## 2. Core accounting configuration (accountant)

| Decision | Accountant's confirmed answer | Effective date / notes |
|---|---|---|
| Operating currency code | | |
| Minor-unit exponent / precision | | |
| Is more than one currency required? If yes, describe | | |
| Amount rounding policy and examples | | |
| Accounting/reporting timezone | | |
| Reporting period boundaries | | |
| Date basis for sales, receipts, refunds and expenses | | |
| Invoice eligibility and issue timing | | |
| Due-date rule, if any | | |
| Required non-tax invoice/receipt fields | | |
| Cancellation/correction process for issued documents | | |
| Document numbering, sequence gaps and cancelled numbers | | |
| Required record retention period | | |

Please provide at least two representative arithmetic examples, including rounding, with the expected result and explanation.

## 3. Payments, advances and allocations (accountant)

| Decision | Confirmed rule / Not applicable + reason |
|---|---|
| When a receipt is recognised as received | |
| Whether advances/unapplied receipts are permitted and their treatment | |
| Allocation rules across invoices | |
| Treatment of partial payments and overpayments | |
| Allocation reversal/correction process | |
| Refund eligibility, approval and recording treatment | |
| Treatment of payment fees/charges, if applicable | |
| Required receipt evidence and document fields | |

Please provide examples for: partial payment; one payment across multiple invoices; an advance not yet allocated; allocation reversal; partial refund.

## 4. Expenses and reporting (accountant)

| Decision | Confirmed rule / Not applicable + reason |
|---|---|
| Required expense categories and any accounting distinctions | |
| Paid, unpaid and part-paid expense treatment | |
| Expense date versus payment date reporting | |
| Supplier advances / reimbursements, if applicable | |
| Recoverable/input tax treatment, if applicable | |
| Which expense types are excluded from operational cash reports | |
| Customer statement opening/closing and credit-balance semantics | |
| Report definitions for billed, collected, due, refunded and expenses | |
| Whether estimated profit may be shown; approved formula and limitations | |

## 5. GST — deliberately deferred

GST-specific capability is **not required now** and must remain disabled/unconfigured. Leave this section blank unless/until the owner decides GST is needed.

When activation is requested in the future, obtain a separate dated accountant configuration covering registration/effective date, verified GSTIN supplied by the owner if applicable, document types and mandatory fields, classifications, rates/exemptions, place-of-supply treatment, tax-inclusive/exclusive pricing, rounding, historical-document handling and any compliance integrations. No GST calculation or GST-bearing issuance is permitted before that separate approval and tested implementation.

## 6. Feature-by-feature approval and dependency gates

The implementation team will not infer a blanket approval from this pack. Each feature is enabled only when its required inputs are complete:

| Feature | Minimum prerequisite before implementation/activation |
|---|---|
| Currency-aware monetary records | Currency code, precision and rounding examples |
| Invoice issuance | Owner billing identity/number series plus accountant-approved document fields, eligibility, dates and correction rules |
| Payment recording | Currency/precision plus confirmed receipt recognition, methods/evidence and date rules |
| Payment allocation/advances | Payment rules plus confirmed allocation, unapplied balance and reversal treatment |
| Refunds/adjustments | Confirmed eligibility, approval authority, limits, lineage and accounting treatment |
| Expense records/reporting | Currency/precision plus expense date/payment-state and reporting classifications |
| Customer statements/reports | Confirmed date bases, reporting periods, credit-balance and metric definitions |
| GST capability | Separate future activation request, accountant configuration, owner approval and regression-tested implementation |

A feature may be implemented only if its dependencies are approved and it can operate without silently assuming an unapproved rule. Otherwise it remains disabled. No placeholder default may be used to issue or post real financial records.

## 7. Confirmation record

Accountant name/role (as supplied by owner):  
Firm (optional):  
Date of written confirmation:  
Document/email reference or attachment location:  
Scope of advice and any exclusions:

Owner confirms that the recorded answers reflect the business's intended use and authorises their use as the Phase 11 requirements baseline.

Owner name/role:  
Approval date:  
Written approval reference:

## 8. Handling and change control

- Store the completed approval in the project’s restricted owner-controlled records; do not publish personal contact details or sensitive credentials in the public repository.
- Record approved decisions in the project decision register using only the minimum necessary business facts.
- If advice changes, preserve the previous effective-dated configuration and document the impact; never silently rewrite historical issued records.
- Any uncertain, unanswered or contradictory item remains blocked and is referred back to the accountant/owner.
- This pack does not authorise production Firebase provisioning, live issuance, tax calculations or launch.
