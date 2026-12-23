# Time To Time — Phase 10 CRM, Quotations, Orders and Production Acceptance

**Status:** Proposed; implementation and verification pending
**Authority:** Routine technical decisions delegated within confirmed workflows. Commercial, tax, finance, legal, retention and infrastructure decisions remain owner/professional controlled.

## 1. Exit criteria

Phase 10 must pass all required Engineering, Product and Experience criteria on PR head and post-merge main. Code presence or screenshots alone do not constitute acceptance.

## 2. Engineering acceptance

| ID | Criterion | Required evidence | Status |
|---|---|---|---|
| P10-ENG-01 | Existing Phase 4–9 boundaries remain stable | Full CI and shared-file regression review | Pending |
| P10-ENG-02 | Customer duplicate candidates are advisory; merge is explicit, bounded and auditable | Unit/emulator tests for exact match, false positives, replay, conflict, 100-reference cap and immutable tombstone | Pending |
| P10-ENG-03 | Enquiry status/assignment/linking use explicit transitions and preserve snapshots | Transition matrix and emulator tests including invalid/terminal transitions | Pending |
| P10-ENG-04 | Quote drafts validate line arithmetic and explicit currency; issued versions are immutable | Decimal/property tests and emulator issue/revision tests | Pending |
| P10-ENG-05 | Approval/rejection binds to exact immutable quote version | Emulator tests for version mismatch, replay and concurrent decision | Pending |
| P10-ENG-06 | Approved quote converts to one order exactly once | Concurrent conversion emulator test and duplicate/replay checks | Pending |
| P10-ENG-07 | Order items are product-specific and have immutable snapshots | Zod schema tests and emulator persistence/readback | Pending |
| P10-ENG-08 | Stencil design cannot start without approved quote version and admin payment attestation | Emulator tests for missing/incorrect approval, missing payment gate and valid gate | Pending |
| P10-ENG-09 | Chimney manufacturing requires completed Hyderabad measurement version | Emulator tests for wrong city, incomplete measurement, stale version and valid measurement | Pending |
| P10-ENG-10 | Motor-cover HP values are restricted and bulk transport is manual/customer-paid | Unit/schema tests for allowed HP and quantity thresholds | Pending |
| P10-ENG-11 | Category-specific production transitions and quality rework are enforced | Transition matrix tests, forbidden transitions and failed-QC/rework emulator tests | Pending |
| P10-ENG-12 | Cancellation and specification changes preserve history and approval | Emulator tests for reason, quantity limits, version lineage and replay | Pending |
| P10-ENG-13 | Fulfilment cannot exceed active unfulfilled quantities under concurrency | Emulator race tests, partial fulfilment and cancellation interactions | Pending |
| P10-ENG-14 | Every privileged mutation is active-admin guarded, idempotent, atomic and audited | Route review, boundary scan and emulator assertions for activity/audit actor/request ID | Pending |
| P10-ENG-15 | Lists and histories are bounded and cursor-paginated; indexes match shipped queries | Query/index review and emulator pagination tests | Pending |
| P10-ENG-16 | No Phase 11 finance/tax, Phase 12 inventory/complaints or Phase 13 DTP/media scope leaked in | Changed-file and API inventory review | Pending |

## 3. Product acceptance

| ID | Criterion | Required evidence | Status |
|---|---|---|---|
| P10-PROD-01 | WhatsApp, phone, walk-in and website enquiries are visible in one admin workflow | Source/status/detail tests and browser verification | Pending |
| P10-PROD-02 | Enquiries can be assigned, progressed, linked to customers and closed with reason | Full status journey and history verification | Pending |
| P10-PROD-03 | Stencil feasibility is checked before quotation; design waits for quote approval and payment confirmation | End-to-end stencil workflow test | Pending |
| P10-PROD-04 | Motor-cover HP and collection/bulk transport rules are accurately enforced | End-to-end variant and quantity tests | Pending |
| P10-PROD-05 | Chimney measurement is Hyderabad-only, versioned and required before manufacture | End-to-end measurement/quote/order test | Pending |
| P10-PROD-06 | Quote versions, exact approval and explicit order conversion remain traceable | End-to-end quote revision/approval/conversion test | Pending |
| P10-PROD-07 | Production, quality, rework, cancellation and fulfilment are distinct and independently traceable | Multi-item mixed-category order test with partial fulfilment | Pending |
| P10-PROD-08 | No automatic checkout, payment ledger, invoice or external messaging is introduced | Scope review and absence tests | Pending |

## 4. Experience acceptance

| ID | Criterion | Required evidence | Status |
|---|---|---|---|
| P10-UX-01 | CRM, Quotes, Orders and Production navigation is consistent with the protected admin shell | Browser route and navigation tests | Pending |
| P10-UX-02 | Progressive forms support customer, enquiry, quote, order, measurement and fulfilment without overwhelming users | Browser tests and source-level UX review | Pending |
| P10-UX-03 | Every form has labels, field-level errors, retained values after recoverable failure and busy/success/error feedback | Component/browser tests | Pending |
| P10-UX-04 | Irreversible operations (merge, issue, approval, conversion, cancellation, completion) show clear confirmation and exact record/version context | Browser interaction tests | Pending |
| P10-UX-05 | Lifecycle timelines show actor/time/reason and distinguish quote, order, production and fulfilment states | Browser assertions and data mapping review | Pending |
| P10-UX-06 | Keyboard/touch/responsive layouts and semantic accessibility foundations are preserved | Playwright viewport/keyboard tests; full WCAG audit remains Phase 14 | Pending |

## 5. Security and data boundaries

- All private APIs use Phase 7 `withAdminApi`; server pages call `requireAdminPage`.
- Firestore client Rules remain default-deny; no browser direct Firestore access.
- Every mutation has bounded Zod input, same-origin/CSRF, active-admin actor, idempotency and atomic activity/audit.
- No raw customer data, credentials, payment references or quote contents in application logs.
- Issued quote versions, approvals, measurements, stage events, change requests, cancellation and fulfilment records are immutable.
- Merge and fulfilment transactions are bounded and fail closed when invariants cannot be proven.
- No automatic deletion or retention policy is introduced.

## 6. Verification record

To be filled only with exact PR-head and post-merge run IDs, commit SHAs, test counts, audit output and merge evidence. Required commands:
- `npm ci --no-audit --no-fund`
- `npm run lint`
- `npm run typecheck`
- `npm run check:server-boundaries`
- `npm run test:unit`
- `npm run build`
- `npm run test:e2e`
- `npm run test:emulated`
- `npm audit --audit-level=high`
- `npm audit --omit=dev --audit-level=moderate`
- tracked-file credential-pattern scan in CI

## 7. Acceptance decision

**Phase 10 is not accepted until all required repository-scope criteria pass on PR head, the PR is merged to canonical main, post-merge main CI passes and file ownership/freeze records are complete.** Do not claim production readiness or accounting correctness from this phase.
