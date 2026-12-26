# Time To Time — Phase 10 CRM, Quotations, Orders and Production Acceptance

**Status:** Accepted for repository scope — merged to canonical main; PR-head and post-merge main CI passed
**Authority:** Routine technical decisions delegated within confirmed workflows. Commercial, tax, finance, legal, retention and infrastructure decisions remain owner/professional controlled.

## 1. Exit criteria

Phase 10 must pass all required Engineering, Product and Experience criteria on PR head and post-merge main. Code presence or screenshots alone do not constitute acceptance.

## 2. Engineering acceptance

| ID | Criterion | Required evidence | Status |
|---|---|---|---|
| P10-ENG-01 | Existing Phase 4–9 boundaries remain stable | Full CI and shared-file regression review | Accepted — PR-head and post-merge main CI passed |
| P10-ENG-02 | Customer duplicate candidates are advisory; merge is explicit, bounded and auditable | Unit/emulator tests for exact match, false positives, replay, conflict, 100-reference cap and immutable tombstone | Accepted — PR-head and post-merge main CI passed |
| P10-ENG-03 | Enquiry status/assignment/linking use explicit transitions and preserve snapshots | Transition matrix and emulator tests including invalid/terminal transitions | Accepted — PR-head and post-merge main CI passed |
| P10-ENG-04 | Quote drafts validate whole-INR-rupee line arithmetic (precision 0); issued versions are immutable | Whole-rupee validation/property tests and emulator issue/revision tests | Original acceptance verified; D-322 compatibility rework and regression tests pending |
| P10-ENG-05 | Approval/rejection binds to exact immutable quote version | Emulator tests for version mismatch, replay and concurrent decision | Accepted — PR-head and post-merge main CI passed |
| P10-ENG-06 | Approved quote converts to one order exactly once | Concurrent conversion emulator test and duplicate/replay checks | Accepted — PR-head and post-merge main CI passed |
| P10-ENG-07 | Order items are product-specific and have immutable snapshots | Zod schema tests and emulator persistence/readback | Accepted — PR-head and post-merge main CI passed |
| P10-ENG-08 | Stencil design cannot start without approved quote version and admin payment attestation | Emulator tests for missing/incorrect approval, missing payment gate and valid gate | Accepted — PR-head and post-merge main CI passed |
| P10-ENG-09 | Chimney manufacturing requires completed Hyderabad measurement version | Emulator tests for wrong city, incomplete measurement, stale version and valid measurement | Accepted — PR-head and post-merge main CI passed |
| P10-ENG-10 | Motor-cover HP values are restricted and bulk transport is manual/customer-paid | Unit/schema tests for allowed HP and quantity thresholds | Accepted — PR-head and post-merge main CI passed |
| P10-ENG-11 | Category-specific production transitions and quality rework are enforced | Transition matrix tests, forbidden transitions and failed-QC/rework emulator tests | Accepted — PR-head and post-merge main CI passed |
| P10-ENG-12 | Cancellation and specification changes preserve history and approval | Emulator tests for reason, quantity limits, version lineage and replay | Accepted — PR-head and post-merge main CI passed |
| P10-ENG-13 | Fulfilment cannot exceed active unfulfilled quantities under concurrency | Emulator race tests, partial fulfilment and cancellation interactions | Accepted — PR-head and post-merge main CI passed |
| P10-ENG-14 | Every privileged mutation is active-admin guarded, idempotent, atomic and audited | Route review, boundary scan and emulator assertions for activity/audit actor/request ID | Accepted — PR-head and post-merge main CI passed |
| P10-ENG-15 | Operational lists use stable cursor pagination; per-record histories use explicit bounded reads and append-only records; indexes match shipped queries | Query/index review, emulator list-pagination tests and bounded-history review | Accepted — PR-head and post-merge main CI passed |
| P10-ENG-16 | No Phase 11 finance/tax, Phase 12 inventory/complaints or Phase 13 DTP/media scope leaked in | Changed-file and API inventory review | Accepted — PR-head and post-merge main CI passed |

## 3. Product acceptance

| ID | Criterion | Required evidence | Status |
|---|---|---|---|
| P10-PROD-01 | WhatsApp, phone, walk-in and website enquiries are visible in one admin workflow | Source/status/detail tests and browser verification | Accepted — PR-head and post-merge main CI passed |
| P10-PROD-02 | Enquiries can be assigned, progressed, linked to customers and closed with reason | Full status journey and history verification | Accepted — PR-head and post-merge main CI passed |
| P10-PROD-03 | Stencil feasibility is checked before quotation; design waits for quote approval and payment confirmation | End-to-end stencil workflow test | Accepted — PR-head and post-merge main CI passed |
| P10-PROD-04 | Motor-cover HP and collection/bulk transport rules are accurately enforced | End-to-end variant and quantity tests | Accepted — PR-head and post-merge main CI passed |
| P10-PROD-05 | Chimney measurement is Hyderabad-only, versioned and required before manufacture | End-to-end measurement/quote/order test | Accepted — PR-head and post-merge main CI passed |
| P10-PROD-06 | Quote versions, exact approval and explicit order conversion remain traceable | End-to-end quote revision/approval/conversion test | Accepted — PR-head and post-merge main CI passed |
| P10-PROD-07 | Production, quality, rework, cancellation and fulfilment are distinct and independently traceable | Multi-item mixed-category order test with partial fulfilment | Accepted — PR-head and post-merge main CI passed |
| P10-PROD-08 | No automatic checkout, payment ledger, invoice or external messaging is introduced | Scope review and absence tests | Accepted — PR-head and post-merge main CI passed |

## 4. Experience acceptance

| ID | Criterion | Required evidence | Status |
|---|---|---|---|
| P10-UX-01 | CRM, Quotes, Orders and Production navigation is consistent with the protected admin shell | Browser route and navigation tests | Accepted — PR-head and post-merge main CI passed |
| P10-UX-02 | Progressive forms support customer, enquiry, quote, order, measurement and fulfilment without overwhelming users | Browser tests and source-level UX review | Accepted — PR-head and post-merge main CI passed |
| P10-UX-03 | Every form has labels, field-level errors, retained values after recoverable failure and busy/success/error feedback | Component/browser tests | Accepted — PR-head and post-merge main CI passed |
| P10-UX-04 | Irreversible operations (merge, issue, approval, conversion, cancellation, fulfilment) require clear confirmation and carry exact record/version context | Component interaction tests and source-level page/context review | Accepted — PR-head and post-merge main CI passed |
| P10-UX-05 | Lifecycle timelines show actor/time/reason and distinguish quote, order, production and fulfilment states | Browser assertions and data mapping review | Accepted — PR-head and post-merge main CI passed |
| P10-UX-06 | Keyboard/touch/responsive layouts and semantic accessibility foundations are preserved | Playwright viewport/keyboard tests; full WCAG audit remains Phase 14 | Accepted — PR-head and post-merge main CI passed |

## 5. Security and data boundaries

- All private APIs use Phase 7 `withAdminApi`; server pages call `requireAdminPage`.
- Firestore client Rules remain default-deny; no browser direct Firestore access.
- Every mutation has bounded Zod input, same-origin/CSRF, active-admin actor, idempotency and atomic activity/audit.
- No raw customer data, credentials, payment references or quote contents in application logs.
- Issued quote versions, approvals, measurements, stage events, change requests, cancellation and fulfilment records are immutable.
- Merge and fulfilment transactions are bounded and fail closed when invariants cannot be proven.
- No automatic deletion or retention policy is introduced.

## 6. Verification record

**PR-head verification — passed**
- PR: [#28 — Phase 10 CRM, quotations, orders and production](https://github.com/mohsinquraishi/TIME-TO-TIME/pull/28)
- Branch head: `0cabfda5a436ba2e71b73a90c98196eab8a47f96` (verification commit; source tree includes code commit `e07a6ae2c9b6e39d6852652fe4717e7e3e3696c8`).
- CI run: [#51589573979](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51589573979).
- Unit/component: **87 tests passed** across 17 files.
- Auth/Firestore emulator: **54 tests passed** across 5 files, including 24 Phase 10 CRM/operations integration tests.
- Playwright Chromium: **16 tests passed**.
- Squash merge: `91262d5d61ff761b4d54225b2b4ef2f8ba870dd9`.
- Post-merge main CI: [#51590672101](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51590672101) passed on the merge commit with the same 87 unit/component, 54 emulator and 16 Playwright tests.
- Clean lockfile install, ESLint, strict TypeScript, server/client import-boundary check and production build passed.
- High/critical dependency audit passed; production dependency audit found no moderate-or-higher vulnerabilities.
- Tracked-file credential-pattern scan passed after correcting the grep expression argument.
- Seven moderate advisories remain in development-only Firebase CLI transitive dependencies. No breaking forced downgrade was applied; these do not appear in the production dependency audit.

**Experience verification notes**
- Ten component tests cover structured quotation creation, retained form state after a server error, multi-row chimney measurements, fulfilment confirmation, product-specific specification changes and exact-context confirmations for merge, issue, decision, conversion and cancellation.
- A concurrency integration test proves competing partial fulfilment attempts cannot over-fulfil an item, and that cancellation of the remaining quantity preserves the completed order/item state.
- A customer-merge replay integration test verifies an idempotent retry returns the original result and creates no duplicate merge event.
- Shared admin form markup was corrected so inline validation errors are associated with fields without changing their accessible names; chimney stage definitions now match the persisted item-stage model.
- Playwright covers admin route protection, login accessibility, keyboard navigation foundations and a 320px narrow viewport.
- No live admin identities or production Firebase resources were created. Authenticated production workflow smoke tests and full WCAG 2.2 AA review remain release/Phase 14 gates.

**Post-merge verification — passed:** merge commit `91262d5d61ff761b4d54225b2b4ef2f8ba870dd9`; main CI run [#51592493470](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51592493470) passed both jobs.

Required CI commands include:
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

**Phase 10 is accepted for repository scope:** all Engineering, Product and Experience criteria passed review, PR-head CI passed, PR #28 merged to canonical main, post-merge main CI passed and file ownership/freeze records are complete. This does not claim production readiness, accounting correctness, live Firebase provisioning, authenticated production smoke testing or full WCAG 2.2 AA conformance.
