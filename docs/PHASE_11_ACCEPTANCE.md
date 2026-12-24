# Phase 11 — Finance and Reporting Acceptance

**Status:** Planning deliverables proposed; phase implementation and final acceptance BLOCKED by accountant/owner configuration  
**Date:** 24 December 2026  
**Owning phase:** 11  
**Architecture:** [PHASE_11_ARCHITECTURE.md](PHASE_11_ARCHITECTURE.md)

## 1. Current decision

Phase 11 is the current sequential phase. Requirements and architecture planning can be completed now. The roadmap's exit gate explicitly requires accountant-approved tax/accounting rules, server-side calculations, reconciliation and financial integrity tests. The accountant-dependent facts are not present in the repository and must not be fabricated.

**Therefore Phase 11 cannot honestly be marked complete today.** No finance implementation, issuance, tax calculation, report calculation, production financial data, Firebase provisioning or release claim is authorized by this planning document.

## 2. Scope and dependencies

In scope after the external gate:
- Invoice issuance from eligible approved orders and immutable order/quotation snapshots.
- Payments, advances, allocations, partial/full settlement and receipts.
- Refunds, allocation reversals and accountant-approved adjustments.
- Expenses with categories, supplier snapshots and optional evidence.
- Customer statements and monthly reports from January 2027.
- Separate invoiced sales, cash collections, outstanding dues, refunds and expenses.
- PDF/Excel exports and explicitly estimated profit where cost inputs/methodology permit.

Prerequisites:
- Accepted Phase 10 CRM/quotation/order/production records.
- Accepted Phase 6 money/persistence/idempotency contracts and Phase 7 admin security.
- Written accountant configuration and owner confirmations listed in the architecture.
- Approved non-production Firebase environment for index/runtime validation before production.

## 3. Deliverables and current evidence

| Deliverable | Required evidence | Current status |
|---|---|---|
| Finance requirements/workflows | Reviewed architecture and traceable acceptance criteria | Proposed in PHASE_11_ARCHITECTURE.md |
| Data model and invariants | Reconciled schema, transaction and lifecycle rules | Proposed; based on Phase 6 logical schema |
| Screen/query plan | Bounded admin screens and query families | Proposed; aligns with QUERY_CATALOGUE.md |
| Accountant configuration | Dated written confirmation of all required accounting/tax facts | **Blocked — not supplied** |
| Owner commercial approvals | Identity, number formats and any opening-balance change | **Blocked — not supplied** |
| Finance implementation | Server-only services, protected screens, persisted records | Not started; must wait for configuration |
| Automated finance tests | Unit/component, emulator concurrency, browser and export/reconciliation tests | Not run; implementation is blocked |
| CI/merge evidence | PR-head and post-merge main CI on finance implementation | Not applicable |
| Production activation | Owner-controlled Firebase, admin identities, backup and release gates | Blocked; later phases |

## 4. Accountant configuration checklist

The accountant must confirm, in writing:

- Currency and minor-unit exponent.
- GST registration status/effective date and GSTIN only if applicable and owner-verified.
- Applicable tax/document types, HSN/SAC where required, rates/exemptions/effective dates.
- Place-of-supply treatment and CGST/SGST/IGST applicability.
- Tax-inclusive/exclusive pricing, discounts/charges, taxable base and rounding.
- Invoice issue timing, eligibility, due-date defaults, cancellation and correction process.
- Advance receipts, unapplied credits, allocation, refunds and adjustments.
- Expense/payment classification and report inclusion.
- Reporting period/timezone/date bases and statement/credit-balance semantics.
- Number series, reset/gap/cancellation rules and document retention.
- Applicability of e-invoice/e-way bill or other compliance integrations.

Owner must separately confirm business billing identity, numbering formats and whether the zero opening balance/fresh-start policy changes. Do not request or store passwords, tax portal credentials or other secrets.

## 5. Test plan required after approval

### Domain/unit tests
- Currency/exponent validation and integer-only arithmetic.
- Approved tax/rounding examples supplied by the accountant.
- Invoice eligibility, immutable snapshots and version/correction links.
- Partial/full payments, advances, split allocations and unapplied amounts.
- Allocation reversal, over-allocation and concurrent allocation attempts.
- Refund caps, duplicate/replayed refund commands and reversal lineage.
- Expense categories/payment states and duplicate cash-outflow prevention.
- Report date boundaries, separate date bases and January 2027 fresh-start behaviour.
- Projection rebuild and source-to-report reconciliation.

### Persistence/security tests
- Two concurrent invoice issuances never share a number.
- Same idempotency key/request returns the original result; changed request hash conflicts.
- Concurrent allocations cannot exceed payment or invoice balance.
- Concurrent refunds cannot exceed eligible received funds.
- Every mutation writes source record, event/audit and idempotency result atomically.
- Inactive/anonymous admins are rejected; no public or browser direct finance access.
- No client-supplied actor, timestamp, total, tax result or numbering value is trusted.
- Export authorization, date/row bounds, no-store headers and sensitive-data redaction.

### Experience/browser tests
- Admin-only navigation and direct-route protection.
- Clear draft/issued, received/allocated, billed/collected and refund states.
- Confirmation and recovery for irreversible actions and safe retry after network interruption.
- Keyboard, screen-reader labels/announcements, mobile reflow and zoom.
- PDF/Excel content and totals reconcile to the selected report and source ledger.

### CI and manual verification
- Clean lockfile install, lint, strict TypeScript, import boundaries and production build.
- Unit/component, Auth/Firestore emulator and Playwright suites.
- Validate composite indexes in an approved non-production Firestore instance; emulator alone is insufficient.
- Manual accountant review of generated sample documents/reports before enabling live issuance.
- Backup/restore and reconciliation drill before real financial use.

No tests in this plan are claimed as executed.

## 6. Engineering / Product / Experience acceptance

| Dimension | Exit condition | Status |
|---|---|---|
| Engineering | Server-authoritative calculations, transaction-safe numbering/allocations/refunds, immutable audit history, reconciliation, export integrity and CI pass | Blocked; no implementation |
| Product | Accountant-approved workflows match actual business accounting, fresh-start policy and quote/order lifecycle | Planning baseline proposed; accountant facts blocked |
| Experience | Protected, responsive, accessible workflows with understandable states and reliable recovery; Phase 14 manual accessibility gate | Planning baseline proposed; implementation/review not run |

## 7. Scope boundary and next action

- Planning baseline may be reviewed now.
- Do not proceed to financial code until the accountant configuration and owner-controlled facts are recorded.
- Once supplied, update this architecture and the decision register, obtain approval of the resulting rules, then implement Phase 11 in a dedicated branch with full tests and PR/CI evidence.
- If the required accountant confirmation is unavailable, Phase 11 remains blocked; do not skip ahead to Phase 12 or claim completion.

## Owner clarification — GST deferred until needed (24 December 2026)

**Confirmed:** GST-specific functionality and tax-rule configuration are deferred as an optional capability until the business needs to use GST. It must remain disabled/unconfigured until the owner requests activation and the accountant supplies written rules; the owner must approve the activation. No GST status, GSTIN, rates, HSN/SAC, place-of-supply treatment or statutory fields may be assumed.

**Acceptance boundary:** This clarification removes GST activation/configuration as an immediate requirement for work that can safely be delivered without tax determination. It does not authorize GST calculations or GST-bearing invoices, and it does not waive accountant confirmation for other financial rules required by the remaining finance scope (including currency precision, document requirements, allocations, refunds, expenses and accounting dates). Mark each affected feature independently as blocked until its required facts are confirmed. Preserve historical documents and effective-dated configuration when GST is eventually enabled.

GST activation must have its own change-controlled implementation, accountant-reviewed examples, owner approval and regression coverage. This clarification alone does not change Phase 11 implementation status or constitute phase acceptance.


## Accountant handoff template

Use [PHASE_11_ACCOUNTANT_HANDOFF.md](PHASE_11_ACCOUNTANT_HANDOFF.md) to collect the remaining non-GST accountant decisions and separate owner confirmations. The template explicitly defers GST activation and does not treat GST deferral as a legal tax classification. Unanswered accounting facts remain blockers; do not infer them or begin dependent financial issuance.
