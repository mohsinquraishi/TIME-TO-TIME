# Time To Time — Project Status

**Roadmap:** Owner-approved Phase 0 transition followed by 15 delivery phases (1–15). **Current state:** Phases 0–10 are accepted and closed for their documented repository scopes. Phase 7 merged through PR #25 as `d4a9c5427fba73a7c10c377cd39e31d177d7531e`; post-merge main CI run #51055180328 passed. Phase 4 frontend foundation merged through PR #16 (merge commit `d7568eff95429f5b71bd79de55ec47e57313c62e`); final PR-head CI run #18 and main-branch CI run #19 passed. Phase 3 design-system specification was merged through PR #14 (commit `ed6fc1c8af541ae7aad6d271cc09d9dec23bc604`).

**Last updated:** 25 December 2026  
**Target launch:** 1 January 2027 (target only; mandatory release gates take priority)  
**Current phase:** Phase 11 — Finance and reporting (operational bookkeeping). Owner scope and currency clarification recorded 26 December 2026; implementation has not started. D-322 confirms project-wide INR only, whole rupees, precision 0. Phase 10 quote/order compatibility and Phase 6 amount-field semantics require controlled review; payment-method and reporting date/timezone defaults remain open. Phase 10 is accepted and merged through PR #28 as `91262d5d61ff761b4d54225b2b4ef2f8ba870dd9`; PR-head CI [#51590359182](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51590359182) and final post-merge main CI [#51592493470](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51592493470) passed 87 unit/component, 54 Auth/Firestore emulator and 16 Playwright tests. A targeted Phase 7 rate-limit retry race was fixed in PR #29 (`bacb791e35bef038f4421259f2a36d8dfad74bb4`) after an intermittent main-run failure; PR-head and post-merge verification passed.

This document distinguishes merged source, authored tests and verified execution.

## Phase 8 — shared business platform (accepted and merged)

- Phase 8 implementation merged to canonical `main` through PR #26 as squash commit `02c8767ff0da7b30686f4f0ab88304a3a2ad80ef` on 22 December 2026.
- Final PR-head CI [#51089417294](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51089417294) passed on `44e17f024bca8dea6bfdea98e7f337157cff5246`; post-merge main CI [#51089968164](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51089968164) passed on the merge commit.
- Verified on both runs: clean npm ci; high/critical full-tree audit; production dependency audit at moderate severity; tracked-file credential-pattern scan; ESLint; strict TypeScript; server/client boundary checks; 37 unit/component tests; production build; 7 Playwright browser tests; and 26 Auth/Firestore emulator tests.
- Implemented protected admin shell; customer/contact/location services and screens; internal enquiries and customer/enquiry communications; append-only activity/audit history; retry-stable idempotency; generic transaction-safe reference counters; private attachment metadata-only support; bounded cursor pagination and normalized customer search; in-app follow-up scheduling, due/overdue queue, completion outcomes and immutable reschedule lineage with Asia/Kolkata time handling.
- Phase 8 file ownership and shared-file reopening evidence are recorded in `docs/FILE_OWNERSHIP.md` and `docs/FILE_FREEZE_REGISTER.md`. Phase 8 is accepted and frozen.
- Seven moderate audit findings remain in development-only Firebase CLI transitive dependencies; production dependency audit passed. No forced breaking downgrade was applied.
- No live Firebase Console settings, real admin identities, production resources, Storage bucket, billing or region changes were made. Production setup remains owner-controlled; attachment binary upload/download remains Phase 13/15.
- **Next sequential phase at Phase 9 acceptance:** Phase 10 — CRM, quotations, orders and production. Phase 9 was accepted and frozen before Phase 10 work began.

## Phase 9 — public website and enquiries (accepted and merged)

- Phase 9 implementation merged to canonical `main` through [PR #27](https://github.com/mohsinquraishi/TIME-TO-TIME/pull/27) as squash commit `6201580fb8aef7aac289cfa3d4dd30a5bcb9c56a` on 23 December 2026.
- PR-head CI [#51351801895](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51351801895) passed on `6ee53a9c49d6b538001578872db69f644a5bf5de`; post-merge main CI [#51352324740](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51352324740) passed on the merge commit.
- Both runs passed 65 unit/component tests, 15 Playwright browser tests and 30 Auth/Firestore emulator tests. Clean `npm ci`, ESLint, strict TypeScript, production build, high/critical full-tree dependency audit, production dependency audit at moderate severity, tracked-file credential scan and server/client boundary checks passed.
- Implemented responsive public home, product catalogue, three product detail pages, gallery empty state, contact/enquiry form and public robots policy. Public product facts are sourced from one typed catalogue; no prices, unapproved media, logo recreation, phone/WhatsApp, address or unsupported claims are published.
- Public enquiry intake uses same-origin bounded JSON, strict validation, production trusted-proxy address resolution, HMAC rate limiting, idempotency, minimum-dwell/honeypot checks and atomic enquiry/activity/audit writes. Website submissions appear in the protected admin enquiry list/detail. No customer, quote, order, payment or admin assignment is created.
- Firestore default-deny rules remain unchanged. TTL policies are declared in the index manifest; production intake remains disabled until TTL activation is verified and `PUBLIC_ENQUIRY_TTL_READY=true`. Proxy topology, direct-origin restriction and HMAC secret remain deployment gates.
- Seven moderate findings remain in development-only Firebase CLI transitive dependencies; production dependency audit passed. No new dependencies were added.
- No live Firebase resources, production secrets, real admin identities, billing, region, customer data or Storage bucket were provisioned or changed.
- Phase 9 ownership and freeze records are complete. The phase is accepted and frozen for repository scope. Full screen-reader/assistive-technology, 200% zoom and real-device QA remain Phase 14 release gates.
- Owner-controlled logo/photos/contact details/address/domain and legal privacy notice remain publication gates; no production deployment is claimed.
- **Phase 10:** accepted and merged through PR #28; details and verification are recorded below.

## Phase 10 — CRM, quotations, orders and production (accepted and merged)

- PR [#28](https://github.com/mohsinquraishi/TIME-TO-TIME/pull/28) squash-merged to canonical `main` as `91262d5d61ff761b4d54225b2b4ef2f8ba870dd9` on 24 December 2026.
- PR-head CI [#51590359182](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51590359182) passed; post-merge main CI [#51592493470](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51592493470) passed after the PR #29 rate-limit concurrency regression fix.
- Both runs passed clean lockfile installation, high/critical dependency audit, production dependency audit at moderate severity, tracked-file credential scan, ESLint, strict TypeScript, server/client boundary checks, production build, **87 unit/component tests**, **54 Auth/Firestore emulator tests** and **16 Playwright browser tests**.
- The emulator suite includes 24 Phase 10 CRM/operations integration tests covering duplicate review/merge and replay, enquiry lifecycle, versioned quotes, exact-version decisions, concurrent order conversion, product-specific requirements, production transitions/rework, concurrent partial fulfilment and cancellation.
- Implemented protected customer/enquiry workflows, advisory duplicate review and bounded merge, explicit enquiry assignment/status transitions, versioned quotes and exact-version approval, explicit idempotent quote-to-order conversion, product-specific item snapshots, stencil feasibility/payment attestation, motor-cover variants/manual bulk transport, Hyderabad chimney measurement versions, guarded production/QC/rework, specification change requests, cancellation and quantity-based fulfilment.
- The Phase 10 operational API is server-only, active-admin guarded, schema-validated, idempotent, transactionally enforced and audited. Firestore client rules remain default-deny.
- Seven moderate dependency advisories remain in development-only Firebase CLI transitive dependencies; the production dependency audit passed. No breaking forced downgrade was applied.
- No live Firebase resources, real admin identities, production settings, billing, production customer data, finance ledger or tax rules were provisioned. Full WCAG 2.2 AA and authenticated production smoke tests remain Phase 14/release gates.
- Phase 10 ownership and freeze records are complete. The next sequential phase is Phase 11 — Finance and reporting, accountant-gated; do not implement tax-dependent features or financial issuance until professional confirmation is recorded.

## Phase 11 — earlier accountant-dependent planning baseline (historical; superseded for current operational scope)

- Added [Phase 11 Finance Architecture](PHASE_11_ARCHITECTURE.md) and [Phase 11 Acceptance](PHASE_11_ACCEPTANCE.md), merged through PR #30 as `6b0c974aac4ed5958b9b994a239f82aebb1a867a`. Post-merge main CI [#51599311503](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51599311503) passed.
- Completed the permitted planning scope: finance workflows, source-of-truth model, immutable ledger invariants, server-side security boundaries, screen/query plan, accountant/owner approval checklist, and post-approval verification plan.
- The acceptance record marks implementation and final phase acceptance **BLOCKED** pending the remaining owner/accountant financial configuration.
- Confirmed fresh-start policy remains 1 January 2027 with zero opening balances unless the owner explicitly changes it. No 2026 ledger/customer/order/dues/expense import is authorized.
- INR whole-rupee precision (0 decimals) is owner-confirmed; no paise/fractional rupees. Proposed financial document-number formats remain unapproved and inactive under D-319. No unverified tax treatment or invoice legal fields are assumed.
- No finance application code, Firestore collections/indexes/rules, financial records, production Firebase resource, invoice/receipt issuance or tax calculation was created. Tests described in the acceptance document are plans, not executed evidence.
- Added [Accountant and Owner Approval Pack](PHASE_11_ACCOUNTANT_APPROVAL_PACK.md) through [PR #34](https://github.com/mohsinquraishi/TIME-TO-TIME/pull/34), merged as `2a16966f8f21e54a02c97e746a6e84a9478ffd8c`. Both PR-head checks passed; post-merge main CI run [#51606258662](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51606258662) passed both security-emulator and lint/type/unit/build/browser jobs. The pack separates owner and accountant decisions and defines feature-specific gates.
- Clarified the deferred future capability in [PR #35](https://github.com/mohsinquraishi/TIME-TO-TIME/pull/35), merged as `b1d24d517bcddf7e33e6f6447adde61f1fefe52a`; PR-head and post-merge main CI both passed Auth/Firestore emulator security and lint/type/unit/build/browser smoke jobs.
- Removed the deferred capability from current-scope documentation in [PR #36](https://github.com/mohsinquraishi/TIME-TO-TIME/pull/36), merged as `9210d84d778203a1af6d5656f27f8f6d6c45a55f`. PR-head and post-merge main CI run [#51608945654](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51608945654) passed both Auth/Firestore emulator security and lint/type/unit/build/browser-smoke jobs. The future-only owner decision remains in D-317; Phase 11 implementation and final acceptance remain blocked by required accountant/owner financial configuration.
- Engineering/Product/Experience planning criteria are documented. Implementation, finance integrity tests, accountant sample-document review, reconciliation and final acceptance remain blocked by the remaining external financial configuration.

### Phase 11 document-number format approval withdrawn — 24 December 2026

- The owner withdrew the delegated approval recorded as D-318. D-318 is retained as historical audit context but is marked withdrawn and superseded by D-319.
- All four proposed finance document-number formats are again **Proposed — not owner-approved and not active**. Explicit owner approval is required before implementation/activation; accountant-controlled sequence, cancellation, retention and applicable document rules remain separate gates.
- The Phase 11 architecture, accountant/owner approval pack, acceptance checklist and governance records were updated. No finance application code, schema, financial records or numbering activation was introduced.

## Verified repository state

- Canonical repository: [mohsinquraishi/TIME-TO-TIME](https://github.com/mohsinquraishi/TIME-TO-TIME).
- Phase 0 transition merge commit: `ca7f0f17625735e7018a7bc7852813b61b37dec2`; subsequent accepted implementation phases are recorded by their respective PRs and CI evidence above.
- Main contains accepted Phases 0–10, including the Phase 10 CRM/quotation/order/production foundation. Phase 11 finance/reporting is next and accountant-gated; Phases 12–13 remain unimplemented.
- Draft PR #8, branch `phase-1/engineering-foundation`, head `6c0e7b79ea4050a13e7cb245685b81034476d23e`, contains the initial Next.js/TypeScript and admin-auth foundation. It is open, unmerged and not production-ready.
- PR #8 reports 56 changed files. No CI status checks were reported for its head commit; no workflow files appear in its tree.
- The complete current inventory and static code review are recorded in [TRANSITION_AUDIT.md](TRANSITION_AUDIT.md).
- Firebase project ID is `time-to-time-stencil-maker`; prior user-reported CLI initialization and database listing are historical evidence, not a live cloud audit.
- Main Firestore rules deny all client reads and writes.
- No cloud resource was provisioned by this repository documentation work.

## Transition audit — completed statically

- [x] Inspected the full tracked main inventory.
- [x] Inspected the full tracked Phase 1 branch inventory and PR #8 metadata.
- [x] Reviewed the initial application, auth/session, security, audit, idempotency, rate-limit and test source.
- [x] Mapped existing work to the owner-approved Phase 0 + 15 delivery-phase structure.
- [x] Identified incomplete work, a P0 unit/integration test isolation defect, shared dependencies and freeze decisions.
- [x] Recorded files to preserve, hold and review.
- [x] Reconcile roadmap, status, decisions, backlog, ownership/freeze records and requirements traceability against the approved phase sequence.
- [x] Owner-directed completion and merge of the documentation-only transition PR #11 (merge commit `ca7f0f17625735e7018a7bc7852813b61b37dec2`).
- [x] Owner approved the new Phase 0 + 15 delivery-phase structure on 13 December 2026.

## Phase 1 — accepted planning baseline

- Completed cross-review of project requirements, master plan, architecture, proposed Firestore schema/data-model review, query catalogue, security/authentication documents, Firebase setup, region research, roadmap, traceability, ownership and freeze registers.
- Reconciled business workflows and phase dependencies; preserved all unknown manufacturing, commercial, identity, tax, retention, region and billing facts as explicit gates.
- Extended requirement-to-acceptance traceability and corrected malformed literal newline sequences in README/status/backlog/ownership planning text.
- Recorded the owner's 21 December 2026 delegation to complete Phase 1 decisions and acceptance on their behalf, excluding accountant/legal and unverified owner-specific facts.
- Accepted Phase 1 across Engineering, Product and Experience as a planning baseline only. This is not implementation, runtime, cloud or release acceptance.
- No application source, Firebase rules, cloud resources, billing or production data were changed.

## Phase 2 — accepted UX and experience architecture

- Reviewed the former PR #10 UX proposal against the accepted Phase 1 requirements and roadmap; its stale Phase 1 labelling and status-file changes were not merged.
- Adopted the UX architecture as a Phase 2-owned document and completed its customer journeys, two-admin navigation, 46-screen functional inventory (8 public and 38 administrator screens), responsive patterns and shared interaction contracts.
- Added detailed public enquiry defaults, safe retry/conflict/offline states, explicit media privacy and DTP/media/3D specialist journeys.
- Added structural low-fidelity wireframes and a task-based usability/accessibility acceptance plan.
- Recorded delegated decisions while preserving owner, accountant, privacy, content, measurement and security gates.
- Accepted Phase 2 across Engineering, Product and Experience as a planning baseline only; no application code, build, browser test, real-user test or accessibility conformance audit is claimed.
- No Firebase rules, cloud resources, billing or production data were changed.

## Phase 3 — design system and visual specification

- Completed semantic colour, typography, spacing, shape, elevation and responsive tokens in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).
- Specified shared component contracts and keyboard, focus, touch, contrast, reflow, zoom and reduced-motion behaviour.
- Added [Phase 3 design acceptance](PHASE_3_DESIGN_ACCEPTANCE.md), delegated decisions D-023–D-028, traceability DS-01–DS-07 and Phase 3 file ownership/freeze entries.
- Static contrast calculations and documentation consistency checks are recorded; no application implementation, browser/screen-reader test, real-user usability test or WCAG conformance is claimed.
- Original logo/native brand colour verification remains blocked under D-304; the chosen green is a UI token only.
- No application source, Firebase rules, cloud resources, billing or production data changed.

## Phase 4 — frontend architecture and foundation (accepted and merged)

- Dedicated branch and PR #16 establish Next.js App Router, React 19, strict TypeScript and Node 24.12.0.
- Public route-group boundary, noindex internal preview, Phase 3 semantic CSS tokens, generic error/loading/not-found states and responsive styles are implemented.
- Generic Button, TextField, Card and Notice primitives are implemented with 5 passing component tests.
- Exact npm dependency pins and package-lock.json are committed. Final PR-head CI run #18 and post-merge main CI run #19 passed npm ci, ESLint 10.16.0, strict TypeScript, 5 component tests, production build, Chromium installation and 4 Playwright browser smoke tests.
- Browser smoke coverage includes the noindex preview, security header, keyboard skip link, 320 px horizontal overflow and 404 response.
- ESLint 10 is supported by Next.js 16.5.3; bundled plugin peer-range warnings are documented in D-035. jsdom 26.1.0 emits a transitive whatwg-encoding deprecation warning; it does not fail tests.
- CI now has read-only repository permission and installs only from the committed lockfile.
- No Firebase, authentication, backend, business modules, finance, DTP, cloud resources, billing or production data were introduced.
- Phase 4 is accepted under delegated owner authority and merged at `d7568eff95429f5b71bd79de55ec47e57313c62e`. Main CI run #19 passed on that merge commit.

## Phase 5 — backend and server architecture (accepted and merged)

- PR #19 [Phase 5 backend/server architecture](https://github.com/mohsinquraishi/TIME-TO-TIME/pull/19) merged to canonical `main` as `f370cada41620cd5328673e1b9bcfc48e0717fdb`.
- Implemented the server runtime guard, bounded streaming JSON parser, safe API error mapping, request context, common Route Handler wrapper and success envelope.
- Added static server/client import-boundary enforcement with alias, relative and transitive negative tests plus a server-component positive test.
- Added the boundary check to CI; no dependency or lockfile change was made.
- Defined Route Handler, transport/application/domain/ports/infrastructure, transaction, idempotency and retryable-job contracts without introducing Firestore or Firebase Auth.
- Default JSON body limit is 64 KiB; the configurable hard cap is 1 MiB.
- Final PR-head CI run [#29](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/50812136336) passed. Post-merge main push CI run [#30](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/50814524851) passed on the merge commit. All 11 workflow steps completed successfully, including clean install, lint, strict TypeScript, boundary check, unit/component tests, production build, Chromium and Playwright smoke tests.
- Phase 5 accepted under delegated owner authority for the documented scope. No Firebase persistence, authentication, business features, production deployment, WCAG conformance or full security certification is claimed.


## Phase 6 — database and persistence architecture (accepted and merged)

- Reconciled the Firestore schema, data-model review and screen-driven query catalogue against the accepted requirements and Phase 5 server contracts.
- Added [Phase 6 Database Architecture](PHASE_6_DATABASE_ARCHITECTURE.md) and [Phase 6 Acceptance](PHASE_6_DATABASE_ACCEPTANCE.md).
- Defined collection ownership, root-collection/subcollection rules, document IDs/business numbers, historical snapshots, immutable event ledgers, rebuildable projections and schema versions.
- Defined exact integer/scale quantity storage, integer minor-unit money storage with accountant-gated currency/tax semantics, UTC timestamps and date-only fields.
- Defined transaction read-before-write/retry rules, actor/operation-scoped idempotency, sequential counter contention handling, migrations, archive-first retention, backup/restore and emulator limitations.
- Added decisions D-123–D-138 and persistence traceability DATA-03–DATA-09; recorded D-314 as the owner approval gate for RPO/RTO; updated ownership/freeze and backlog records.
- Corrected README wording: asia-south1 is only a local candidate value, not an owner-approved permanent Firestore region.
- No Firebase SDK/dependency, collection, index, rules, backup schedule, TTL policy, cloud resource, production data or application feature was added. Firestore Rules remain default-deny and the composite index manifest remains empty.
- PR #21 merged to canonical main as `fedbb8a24bcc014e2094725af2d212ac81ae8c9d`. Final PR-head CI run [#45](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/50821252798) and post-merge main CI run [#46](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/50821488106) passed all 11 workflow steps.
- Phase 6 accepted under delegated owner authority for the documented architecture scope. No Firestore database, index, persistence adapter, emulator test, Auth/Rules enforcement, backup schedule, TTL policy, cloud resource or production data was created. Region, billing, retention, RPO/RTO, accountant and owner gates remain blocked.


## Current blockers and controls

- Phase 0 static inventory, PR mapping, ownership/freeze mapping and requirements phase reconciliation are merged to `main` through documentation-only PR #11. No application code or cloud resources were changed.
- PR #8 is a historical candidate from the earlier foundation effort and remains unmerged; PR #25 is merged and accepted as Phase 7. Do not merge PR #8 wholesale.
- PR #10's original UX proposal has been superseded by Phase 2 PR #13; its stale Phase 1 status changes were intentionally excluded.
- The Phase 7 implementation fixes emulator test isolation: default unit tests exclude integration/rules suites, and the explicit emulator suite requires a demo project plus both emulator hosts.
- Phase 4 frontend foundation remains verified through PR #16 and main CI run #19. Phase 7 Auth/Firestore emulator tests are verified: 12 tests passed on PR-head and post-merge main CI. PR #8's historical candidate tests are not part of the accepted delivery.
- Frontend CI and Phase 5 server-boundary enforcement remain verified. Phase 7 admin authentication, centralized route/API authorization, audit events, provisioning/disablement and emulator tests passed PR-head CI run #51054460649 and post-merge main CI run #51055180328.
- Local PC synchronization is not verified.
- Do not provision Firestore, Storage, hosting, billing or production accounts without their separate approvals.
- Formal finance issuance and accounting treatment remain accountant-gated.
- The 1 January 2027 launch date is a target, not permission to bypass quality gates.

## Next sequential action

Phase 11 planning baseline and the owner/accountant approval pack are documented in PHASE_11_ARCHITECTURE.md, PHASE_11_ACCEPTANCE.md and PHASE_11_ACCOUNTANT_APPROVAL_PACK.md. Obtain required written confirmations feature by feature before implementation.

## Release discipline

Defer launch if any mandatory security, data integrity, finance, accessibility, recovery or owner-acceptance gate remains incomplete.



## Phase 11 readiness audit — 25 December 2026

- Refreshed the Phase 11 repository/readiness audit in [PHASE_11_READINESS_AUDIT.md](PHASE_11_READINESS_AUDIT.md), based on main commit `d408367967e83ca55f8ae419875c79a85260a7b4`.
- Confirmed there is no finance source code, finance API, admin finance screen, finance-specific test, finance index or finance collection on main. Phase 10 quote/order amounts remain commercial records and are not a payment ledger.
- Reconciled owner-confirmed constraints: 1 January 2027 financial start; zero opening balances unless explicitly changed; no 2026 ledger imports; GST-specific functionality deferred; server-authoritative operations; append-only financial history.
- Separated feature-specific owner/accountant gates and adopted only technical guardrails already supported by accepted architecture. No currency, rounding, legal document fields, number format, payment/refund treatment, expense accounting classification, date semantics or retention rule was invented.
- PR #33 remains open and is based on a stale main commit. Its shorter accountant handoff duplicates the purpose of the already-merged `PHASE_11_ACCOUNTANT_APPROVAL_PACK.md`; do not merge it without reconciling its useful content and updating its base.
- This audit/documentation update does not add finance code, schema, indexes, rules, financial data, credentials, dependencies or Firebase resources.
- **Current status:** readiness/planning audit complete; Phase 11 implementation and final acceptance remain blocked feature-by-feature until the relevant owner/accountant facts are supplied. No later phase may begin before Phase 11 acceptance.


## Phase 11 — current owner-directed operational bookkeeping scope (26 December 2026)

- The owner states Time To Time is a small business, is not GST-registered and has no accountant. This is an owner-stated business fact for scope; it is not independent legal/tax verification or an exemption determination.
- The lack of an accountant is not a blanket blocker for internal management bookkeeping. Current scope is defined in [PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md](PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md).
- Current in-scope work: accepted-order values, actual payments received against orders (partial/full), linked refunds/reversals, expenses, internal activity statements and bounded management reports/exports.
- GST features, statutory/tax invoices, formal receipt issuance, tax calculations/filing, accounting classifications and audited profit are excluded. Internal exports must not claim statutory status.
- Fresh start remains 1 January 2027, zero opening balances and no 2026 ledger imports.
- **Current setup gates:** payment methods and reporting timezone/date-boundary defaults remain to be confirmed. INR whole-rupee currency (precision 0) is owner-confirmed. No real finance implementation has started.
- No finance application source, API, screens, finance-specific tests, collections or indexes were present in the audited main tree. Documentation updates do not constitute implementation.
- Main at the start of this documentation batch was `1b6974bd3f02382f08bfcb23baa328302bfb47ca`; main CI run [#51765681702](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51765681702) passed on that exact SHA.
- Phase 11 remains open and unaccepted until implementation, integration, security, concurrency, reconciliation, accessibility, responsive and CI evidence passes. Do not begin Phase 12 first.
