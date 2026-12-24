# Phase 11 — Accountant Configuration Handoff

**Purpose:** Obtain the minimum written accounting decisions needed to implement Time To Time finance workflows safely.
**Status:** Template only — no accountant answers or financial policy are assumed.
**Financial start:** 1 January 2027. Opening balances remain zero unless the owner explicitly changes this in writing.
**Business timezone for operational display:** Asia/Kolkata; accountant to confirm accounting/reporting date treatment below.

## Instructions for the accountant

Please answer each item in writing. Mark items **Not applicable** only with a short reason. Where a decision depends on the business's legal or tax position, please state the applicable treatment and effective date. Do not send passwords, portal credentials, bank login details or other secrets.

The owner will separately approve business identity, numbering formats and any change to the zero-opening-balance policy.

## A. Required before invoice/document issuance

1. **Billing identity:** Exact legal/business name, address and identifiers that must appear on the document. Owner to verify spelling and supply the approved values.
2. **Document type and treatment:** What document may Time To Time issue for the intended transactions before any GST feature is enabled? State mandatory fields and any wording that must or must not appear. Confirm that the proposed workflow is lawful for the business's current status; do not infer exemption or non-registration.
3. **Currency:** Confirm currency code(s) and minor-unit precision. Is one operating currency sufficient, or must records support more than one?
4. **Invoice eligibility and timing:** When may an approved order be invoiced? How are partial quantities, due dates, cancellations and corrections handled?
5. **Amounts and rounding:** Confirm discount/charge treatment, decimal precision and rounding for the currently applicable non-GST workflow. Supply worked examples.
6. **Numbering:** Confirm document series, year reset, gaps, cancelled numbers and whether owner-proposed formats are acceptable. The owner must approve the final format.

## B. Required before payment, advance and refund workflows

7. **Receipts:** Define when a receipt is recorded, required fields, payment methods/references and the distinction between a receipt document and the underlying cash receipt.
8. **Advances and allocations:** Confirm whether advances/unapplied amounts are permitted, how a payment can be allocated across invoices, how overpayments are treated and how allocations may be reversed.
9. **Refunds:** Confirm eligible refund basis, approval authority, lifecycle/statuses, evidence and how partial/multiple refunds are handled.
10. **Adjustments:** Confirm permitted adjustment types, reasons, links to original records and correction process.

## C. Required before expense and reporting workflows

11. **Expenses:** Confirm cash-paid vs unpaid/accrued treatment, part-payment rules, category/report treatment, supplier details and how duplicate cash outflows must be avoided.
12. **Reporting dates:** Confirm accounting timezone and date basis for invoices, collections, refunds and expenses; define month/period boundaries.
13. **Customer statements:** Define opening/period/closing balance, overpayment/credit balance and allocation reversal presentation.
14. **Retention:** Confirm retention requirements for invoices, receipts, refunds, expenses and supporting evidence; state any different periods by record type.
15. **Management reports:** Confirm which reports are required and whether profit may be shown only as an estimate based on captured costs. Identify the cost inputs and formula if approved.

## D. Owner confirmations (not accountant substitutes)

- Approved billing identity and address: ____________________
- Approved document numbering formats: ____________________
- Confirm zero opening balances and no 2026 ledger import, or provide a separate written change request: ____________________
- Approval date and owner: ____________________

## E. Deferred optional GST capability — no action required now

**Owner decision:** GST-specific functionality and tax-rule configuration are deferred until the business actually needs to use GST.

No GST status, GSTIN, HSN/SAC, rates, place-of-supply rules, CGST/SGST/IGST treatment or GST-bearing document fields are to be configured now. Do not issue GST-bearing documents or represent the business as exempt/unregistered based on this deferral.

When the owner later requests GST activation, obtain a separate dated accountant configuration covering registration/effective date, GSTIN verification, classifications, rates/exemptions, place-of-supply, tax calculation/rounding, statutory document fields and any applicable compliance integrations. Require owner approval, worked examples, historical-document handling and regression tests before activation.

## F. Accountant confirmation

I confirm that the answers above reflect the accounting treatment applicable to the business and the stated effective date(s), to the best of my professional knowledge.

- Accountant name and professional role: ____________________
- Firm (if applicable): ____________________
- Date: ____________________
- Effective date(s): ____________________
- Signature / written approval reference: ____________________

**Important:** This template is a collection aid, not accounting or legal advice. Unanswered items remain blocked. No financial implementation or issuance should proceed on the basis of assumptions.
