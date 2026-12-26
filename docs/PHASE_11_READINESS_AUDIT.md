# Phase 11 — Readiness and Dependency Audit

**Audit date:** 25 December 2026  
**Repository:** `mohsinquraishi/TIME-TO-TIME`  
**Audited ref:** `main` at `d408367967e83ca55f8ae419875c79a85260a7b4`  
**Phase owner:** 11 — Finance and reporting  
**Result:** Repository readiness audit complete. Current operational bookkeeping scope is owner-directed; owner has confirmed INR whole rupees (precision 0). Implementation remains unstarted pending remaining operational configuration, architecture reconciliation and engineering verification.  
**This is not Phase 11 acceptance or production approval.**

> **Scope update (26 December 2026):** The owner states the business is not GST-registered and has no accountant. See [PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md](PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md). An accountant is not a blanket prerequisite for internal management bookkeeping. GST/statutory/tax features remain excluded. This current scope supersedes the older accountant-gated assumptions below; retain those only as historical/future-only context.

## 1. Executive result

The repository contains a detailed Phase 11 architecture, acceptance plan and owner/accountant approval pack. The `main` source tree contains **no finance application implementation**: no finance domain services, finance API routes, finance screens, finance-specific tests, finance Firestore indexes or finance collections. Existing Phase 8/10 customer, quote, order, production, audit, authentication and idempotency capabilities are prerequisites, not a finance ledger.

The principal gap is not a missing generic coding task. It is missing business/accounting configuration that determines what the system is allowed to record and issue. Implementing money workflows with guessed currency precision, rounding, document fields, receipt recognition, date bases or refund treatment would create unreliable financial records.

**Decision:** finish all safe audit, requirements traceability and technical preparation now. Do not create finance source, schema, indexes, rules or financial records until each feature's own prerequisites are recorded in the existing [Accountant and Owner Approval Pack](PHASE_11_ACCOUNTANT_APPROVAL_PACK.md). Do not hold unrelated features behind a blanket gate when their own prerequisites can be satisfied independently.

## 2. Verified repository baseline

- Phase 10 CRM, quotations, orders and production is accepted and merged to `main`; its documented PR-head and post-merge CI evidence is in `PROJECT_STATUS.md`.
- Phase 11 architecture and acceptance planning are present.
- The accountant/owner approval pack is present but blank; it contains no professional accounting answers or owner billing-identity/number-series approval.
- The latest main commit inspected is `d408367967e83ca55f8ae419875c79a85260a7b4`; the main CI run for that commit passed. That run is repository CI evidence, not finance test evidence.
- Open PR #33 proposes a shorter accountant handoff document. Its PR-head CI passed, but its base is stale and the current main already contains a more comprehensive approval pack. Do not merge it blindly or create two competing approval templates. Reconcile it only if it adds a clearly useful, non-duplicative improvement.
- PR #8 is an unrelated historical Phase 1 draft and is not part of this audit.

## 3. Confirmed facts and constraints

These facts are already recorded in owner-approved project instructions or the decision register; they must not be asked again as unresolved questions:

| Fact | Status | Implementation consequence |
|---|---|---|
| Financial start date: 1 January 2027 | Confirmed | Financial reporting starts on this date. |
| Opening balances: zero unless owner changes them explicitly | Confirmed default | Do not import or synthesize opening balances. |
| No 2026 customers, orders, dues, payments or expenses in the new ledger | Confirmed | No 2026 ledger migration. |
| GST-specific functionality | Excluded from current scope; owner states the business is not GST-registered | No GST fields, rates, calculations or GST-bearing documents. Owner statement is not independent legal/tax verification or an exemption determination. |
| Exactly two separately provisioned full admins | Confirmed | Use existing Phase 7 active-admin guard; no new roles or customer finance access. |
| Financial calculations, issuance, allocation, reversal and reporting are server-authoritative | Confirmed architecture/security constraint | Never trust browser totals, actor IDs, timestamps or numbering values. |
| Financial history is append-only | Confirmed architecture constraint | Correct through linked reversal/adjustment records, not destructive edits. |
| Money is represented as whole-rupee INR integer amounts | Owner-confirmed; precision 0; no paise/fractional rupees | Reject fractional rupee values; never silently round; no floating-point money arithmetic. |
| Business expense categories | Confirmed product requirement | Materials, labour, transport, utilities, rent, tools, packaging, repairs, miscellaneous and custom. Accounting/reporting treatment still requires accountant confirmation. |

## 4. Decisions deliberately not made

The following are not safe technical defaults and are not approved by a general delegation to make routine project decisions:

- Owner-confirmed INR only; whole rupees; precision 0; no multi-currency or paise support.
- Monetary rounding, discounts/charges and calculation examples.
- Legal/business billing identity, address and document identifiers.
- Any invoice/receipt/expense number format. D-318 was withdrawn and D-319 requires explicit owner approval. Proposed formats remain inactive.
- Document type, mandatory non-tax fields, invoice eligibility/timing, due-date rules and correction/cancellation treatment.
- Whether advances/unapplied receipts are permitted and how receipts, allocations, overpayments and reversals are treated.
- Refund eligibility, approval authority and accounting treatment.
- Expense recognition/payment-state treatment and accounting classification.
- Accounting timezone, report date bases, reporting period boundaries, statement credit-balance semantics and metric definitions.
- Record-retention periods and sequence-gap/cancelled-number rules.

These require the relevant owner confirmation and/or dated accountant confirmation. No answer is inferred from the business being located in India.

## 5. Historical formal-accounting implementation gates — deferred only

The following table describes future formal-accounting capabilities and does not block current internal operational bookkeeping. Current-scope implementation gates are in PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md.

A feature can be implemented only after its own required facts are complete and reviewed. A missing invoice rule must not block an otherwise approved expense workflow, but no feature may invent shared currency or date semantics.

| Feature | Minimum gate before implementation | Current status |
|---|---|---|
| Currency-aware monetary primitive/configuration | INR only; whole rupees; precision 0; fractional input rejection | **Owner configuration confirmed; implementation pending** |
| Invoice issuance and invoice PDF | Owner-approved billing identity and number series; accountant-approved document type/fields, eligibility/timing, due dates, rounding and correction/cancellation rules | **Blocked** |
| Payment receipt recording | Currency/precision; accountant-confirmed recognition date, methods/evidence and receipt fields | **Blocked** |
| Receipt document | Approved receipt content/number series and proof that it evidences an existing payment without creating a second cash event | **Blocked** |
| Payment allocations and advances | Payment rules plus advance/unapplied-balance, split allocation, overpayment and reversal semantics | **Blocked** |
| Refunds and adjustments | Eligibility, authority, lifecycle, limits, evidence and linked correction treatment | **Blocked** |
| Expenses | Currency/precision; expense date, paid/unpaid/part-paid semantics, categories and reporting treatment | **Blocked** |
| Customer statements | Reporting date basis, opening/period/closing balance and credit-balance treatment | **Blocked** |
| Monthly reports and exports | Period boundaries, date basis and definitions for billed, collected, due, refunded and expenses; bounded export and reconciliation design | **Blocked** |
| Profit estimate | Approved cost inputs and formula; otherwise omit the metric | **Not enabled** |

## 6. Technical decisions and guardrails adopted for implementation

These are technical constraints already supported by accepted project architecture and Phase 6–8 contracts; they do not determine accounting policy:

1. Keep all privileged finance reads/writes behind Node.js Route Handlers and the existing active-admin authorization guard.
2. Keep Firestore client access default-deny. Do not add finance access to client rules.
3. Store monetary values as integer minor units with an explicit currency code. Currency exponent and rounding are configuration, never hard-coded assumptions.
4. Make issued documents, payments, allocations, refunds and adjustments immutable source records. Use append-only events and linked reversals.
5. Keep a receipt document separate from the underlying payment; a receipt must not create a second cash event.
6. Keep invoiced sales separate from cash collections and use their separately approved date bases.
7. Use server transactions, read-before-write discipline, actor/operation-scoped idempotency and audit events for every financial mutation.
8. Allocate document numbers only on the server, transactionally and only after the owner approves a format and the accountant confirms sequence/cancellation rules.
9. Keep summaries rebuildable from source records; prove report-to-ledger reconciliation.
10. Generate bounded PDF/Excel exports server-side, authorize and audit them, set no-store headers, and reconcile exported totals to on-screen results.
11. Do not create speculative indexes. Add an index only with a shipped query and validate it in an approved non-production Firestore database.
12. Do not provision Firebase resources, change billing/region, create real admin identities or enable live finance during this phase's code work.

## 7. Historical audit disposition — safe planning and deferred formal-accounting work

### Safe and completed by this audit

- Reconcile current Phase 11 documents with the owner-confirmed project constraints.
- Identify exact source-code absence and distinguish existing Phase 10 commercial quote values from actual finance records.
- Split the external dependency into feature-specific gates.
- Define implementation guardrails from accepted platform contracts.
- Preserve the January 2027 zero-opening-balance policy and GST deferral.
- Record the current PR #33 disposition and stale-base concern.
- Define the ordered implementation and verification checklist below.

### Not safe until approvals are recorded

- Finance domain services, schemas, API routes, UI, indexes or financial Firestore collections.
- Invoice/receipt numbering or issuance.
- Recording actual payments, allocations, refunds or expenses.
- Calculating balances, dues, monthly financial metrics or profit.
- Generating customer financial statements or issued financial documents.
- Any production financial data, Firebase provisioning or tax/legal configuration.

## 8. Implementation sequence after the gates are supplied

1. Record the dated owner/accountant answers in the restricted approval record; do not put private identity documents or credentials in this public repository.
2. Add only approved configuration and domain contracts. Review Phase 6 schema/query ownership and reopen those files minimally with a migration and security impact assessment.
3. Implement currency-safe primitives and shared finance invariants with unit/property tests.
4. Implement invoices and document snapshots only after invoice gates; add transactional numbering, idempotency, audit and PDF reconciliation tests.
5. Implement payments/receipts, then allocations/advances, then refunds/adjustments, each with concurrency and replay tests.
6. Implement expenses and customer statements/reports after their respective date/classification gates.
7. Add only query-backed indexes; validate against an approved non-production Firestore instance.
8. Add protected, accessible admin screens and server-side PDF/Excel exports; test keyboard, mobile, zoom, error/retry and authorization states.
9. Run clean install, dependency/security checks, lint, strict typecheck, unit, Auth/Firestore emulator, production build and Playwright tests. Run accountant sample-document review and source-to-report reconciliation.
10. Update ownership/freeze registers and acceptance evidence. Merge only after PR-head CI passes; verify post-merge main CI.

## 9. Engineering / Product / Experience acceptance

| Dimension | Required evidence | Audit result |
|---|---|---|
| Engineering | Server-authoritative writes, authorization, transaction/idempotency, immutable audit, concurrency tests, bounded queries, exports and reconciliation | Design guardrails identified; implementation/tests not started |
| Product | Actual accountant-approved invoice, receipt, payment, allocation, refund, expense and reporting workflows | Requirements mapped; accountant/owner facts missing |
| Experience | Protected responsive admin flows, clear monetary states, safe retry/confirmation, accessible screens and reconciled exports | Screen/test requirements identified; UI not started |

## 10. Historical external inputs and phase status (25 December 2026; superseded for current scope)

The current operational setup no longer has a currency blocker; INR whole-rupee configuration is owner-confirmed. The current owner setup record is [PHASE_11_ACCOUNTANT_APPROVAL_PACK.md](PHASE_11_ACCOUNTANT_APPROVAL_PACK.md). Accountant/professional review is a future gate only if the owner requests excluded statutory/tax/formal-accounting features.

**Audit disposition:** the repository/readiness audit is complete. Phase 11 implementation and final acceptance remain **BLOCKED**, not because of an engineering estimate or a missing generic approval, but because the accounting facts listed above are absent. Once answers arrive, implement each feature in dependency order and keep unresolved features disabled. Do not skip Phase 11 or claim it complete until all in-scope features have their required approvals, implementation and verification evidence.


## 11. Owner clarification and revised current-scope disposition — 26 December 2026

The owner clarified that Time To Time is a small business, is not GST-registered and has no accountant. Record this as the owner's current business statement; do not present it as independently verified legal status or an exemption. Do not build GST functionality unless the owner later requests it and the required professional/legal review is completed.

The earlier audit treated accountant answers as a blanket prerequisite for finance. That was too broad for the current product need. The current Phase 11 scope is limited to non-statutory internal management records: accepted-order values, payments received against orders, partial/full payments, refunds/reversals, expenses, internal activity statements and operational reports/exports. The owner-approved fresh-start policy remains 1 January 2027, zero opening balances and no 2026 ledger imports.

No statutory invoice, tax invoice, formal receipt, tax calculation, tax filing, accounting classification or audited profit feature is included. These are excluded, not silently approximated. Use opaque internal IDs, not the unapproved D-319 number formats. Reports must distinguish order value, actual cash received, refunds, expenses and pending operational work; an operational cash movement summary is not profit.

**Current blocker:** currency is no longer blocked: INR only, whole rupees, precision 0 is owner-confirmed. Operational payment methods and reporting date/timezone behaviour must be recorded before the corresponding workflows are activated. The absence of an accountant is not a blocker for these internal records.

**Implementation remains not started.** No finance source, schema, index, rules, data, Firebase resource or production setting is created by this scope clarification. Phase 11 remains unaccepted until implementation, security, integration, concurrency, reconciliation, accessibility, responsive and CI evidence passes.
