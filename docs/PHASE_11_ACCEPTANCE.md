# Phase 11 — Finance and Reporting Acceptance

**Status:** Planning scope updated; operational bookkeeping implementation not started; final acceptance BLOCKED pending remaining operational configuration, implementation and verification  
**Date:** 24 December 2026  
**Owning phase:** 11  
**Architecture:** [PHASE_11_ARCHITECTURE.md](PHASE_11_ARCHITECTURE.md)

## 1. Current decision

Phase 11 remains the current sequential phase. The owner has clarified that the business is not GST-registered and has no accountant. Ordinary internal operational bookkeeping does not require an accountant as a blanket prerequisite. This does not authorize tax/legal conclusions or statutory-document issuance.

The current scope is the owner-directed [Operational Bookkeeping Scope](PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md). It covers accepted-order values, payments received against orders, partial/full payments, linked refunds/reversals, expenses, internal activity statements and bounded management reports/exports. GST functionality, statutory tax invoices, formal receipt issuance, tax calculations/filing, accounting classifications and audited profit are excluded.

**Phase 11 is not complete.** No finance implementation or finance tests exist yet. Monetary implementation is no longer blocked on currency: the owner confirmed INR only, whole rupees, precision 0 and no paise on 26 December 2026. No production financial data, Firebase provisioning or release is authorized by this planning update.

## 2. Scope and dependencies

Current in-scope workflows and terminology are defined in [PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md](PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md).

Prerequisites:
- Accepted Phase 10 CRM/quotation/order/production records.
- Accepted Phase 6 money/persistence/idempotency contracts and Phase 7 admin security.
- Owner-confirmed currency configuration: INR only, whole rupees, precision 0; reject fractional rupees.
- Operational date/timezone behaviour and enabled payment methods recorded as owner-approved defaults.
- Approved non-production Firebase environment for index/runtime validation before production.

An accountant is not a prerequisite for the internal operational records in the current scope. Statutory, GST and formal accounting features remain excluded and require separate review if requested.

## 3. Deliverables and current evidence

| Deliverable | Required evidence | Current status |
|---|---|---|
| Finance requirements/workflows | Reviewed architecture and traceable acceptance criteria | Proposed in PHASE_11_ARCHITECTURE.md |
| Data model and invariants | Reconciled schema, transaction and lifecycle rules | Proposed; based on Phase 6 logical schema |
| Screen/query plan | Bounded admin screens and query families | Proposed; aligns with QUERY_CATALOGUE.md |
| Owner operational configuration | Currency/precision; payment/date defaults | **Currency confirmed — INR only; whole rupees; precision 0; payment/date defaults open** |
| Owner commercial approvals | Identity, number formats and any opening-balance change | **Blocked — not supplied** |
| Finance implementation | Server-only services, protected screens, persisted records | Not started; proceed after remaining operational defaults and Phase 6 contract reconciliation |
| Automated finance tests | Unit/component, emulator concurrency, browser and export/reconciliation tests | Not run; implementation not started |
| CI/merge evidence | PR-head and post-merge main CI on finance implementation | Not applicable |
| Production activation | Owner-controlled Firebase, admin identities, backup and release gates | Blocked; later phases |

## 4. Historical formal-accounting configuration checklist (deferred)

The following items are not prerequisites for the current internal operational bookkeeping scope. They apply only if the owner later requests statutory invoices, formal accounting, GST/tax features or other excluded capabilities.

Use the [Phase 11 Accountant and Owner Approval Pack](PHASE_11_ACCOUNTANT_APPROVAL_PACK.md) as the decision-collection template. Required financial configuration includes:

- Reporting timezone/periods; current currency is INR whole rupees, precision 0.
- Non-tax invoice/receipt fields, invoice eligibility/timing, due dates and correction/cancellation rules.
- Receipt recognition, payment evidence, advances, unapplied balances, allocations and reversals.
- Refund eligibility/approval/treatment, expense classifications/payment states and reporting semantics.
- Owner-approved billing identity, explicit owner approval of any proposed document-number formats, and confirmation of the 1 January 2027 fresh start with zero opening balances. D-318 was withdrawn under D-319; no number format is currently owner-approved. Accountant confirmation of sequence gaps, cancelled numbers and retention remains separately required before activation.


## 5. Test plan required after approval

### Domain/unit tests
- INR whole-rupee integer validation and rejection of fractional rupee amounts.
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
| Product | Current operational workflows match accepted order/payment/expense requirements and fresh-start policy | Scope documented; implementation pending |
| Experience | Protected, responsive, accessible workflows with understandable states and reliable recovery; Phase 14 manual accessibility gate | Planning baseline proposed; implementation/review not run |

## 7. Scope boundary and next action

- Planning baseline may be reviewed now.
- Monetary implementation may proceed using confirmed INR whole-rupee integer amounts; finalize payment methods and reporting date/timezone defaults before enabling dependent workflows.
- Update the decision register for any remaining approved operational defaults, reconcile Phase 6 data contracts, then implement the current operational scope in a dedicated branch with full tests and PR/CI evidence.
- Accountant/professional review remains a separate gate only for future statutory/tax/formal-accounting features; its absence does not block the current internal bookkeeping scope.



## 8. Readiness audit refresh — 25 December 2026

The repository-level readiness audit is recorded in [PHASE_11_READINESS_AUDIT.md](PHASE_11_READINESS_AUDIT.md). It confirms that the main source tree has no finance implementation and that the existing accountant/owner approval pack remains blank.

The 25 December audit was the prior accountant-dependent planning baseline. Its formal-accounting gates are historical/future-only. Current owner-directed scope and the owner's current no-GST/no-accountant statement are recorded in PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md and D-320. The 1 January 2027 fresh start, zero opening balances, no 2026 ledger imports, server-authoritative operations and append-only history remain in force. D-319 numbering formats remain unapproved.

### Historical 25 December phase work status — superseded for current scope

| Workstream | Status |
|---|---|
| Requirements/architecture/readiness audit | **Complete for planning scope** |
| Technical security/data-integrity guardrails | **Defined from accepted platform contracts** |
| Currency code and precision | **Confirmed — INR only; whole rupees; precision 0** |
| Statutory invoice and formal receipt issuance | **Excluded from current scope** |
| Order-linked payments and refunds | **In current scope; implementation not started; operational method/date defaults remain open** |
| Operational expenses and management reports | **In current scope; implementation not started** |
| Finance implementation and tests | **Not started; dependent gates unresolved** |
| Final Phase 11 acceptance | **Blocked** |

A feature may proceed once its own prerequisites are confirmed; unrelated unanswered items do not create a blanket dependency. Currency is confirmed as INR whole rupees (precision 0); payment-method and date/timezone defaults remain separate gates. No placeholder values may be used to make a workflow appear complete.

### Acceptance evidence boundary

The successful CI run for the documentation PR validates only repository checks at its tested commit; it is not evidence of finance implementation or finance tests. This audit is documentation-only. No financial calculation, ledger mutation, export reconciliation or non-production Firestore index validation has been executed.

**Phase 11 is not accepted.** The next implementation action is to confirm payment methods and reporting timezone/date-boundary defaults, reconcile Phase 6 data contracts, then implement and test the current operational scope in `PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md`. Accountant review is not required for this scope.


## 9. Current-scope acceptance authority — 26 December 2026

The owner-directed operational scope document is authoritative over older accountant-dependent test plans in this file. The current test plan must cover INR whole-rupee integer arithmetic with precision 0 and fractional-rupee rejection, accepted-order payment recording, partial/full payments, refund caps and reversal lineage, expense recording, server authorization, idempotency, concurrency, audit, internal statements, report/export reconciliation, fresh-start enforcement and responsive/accessibility behaviour. It must not test or enable statutory invoices, tax receipts, GST, tax calculations, tax filing or audited profit because those features are excluded.

**Acceptance state:** Planning clarification only. Implementation not started; currency configuration is owner-confirmed; final Phase 11 acceptance remains blocked until code, integration, tests, documentation and CI evidence pass across Engineering, Product and Experience.
