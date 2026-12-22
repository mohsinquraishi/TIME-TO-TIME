# Time To Time — Project Status

**Roadmap:** Owner-approved Phase 0 transition followed by 15 delivery phases (1–15). **Current state:** Phases 0–7 are accepted and closed for their documented scopes. Phase 7 merged through PR #25 as `d4a9c5427fba73a7c10c377cd39e31d177d7531e`; post-merge main CI run #51055180328 passed. Phase 4 frontend foundation merged through PR #16 (merge commit `d7568eff95429f5b71bd79de55ec47e57313c62e`); final PR-head CI run #18 and main-branch CI run #19 passed. Phase 3 design-system specification was merged through PR #14 (commit `ed6fc1c8af541ae7aad6d271cc09d9dec23bc604`).

**Last updated:** 22 December 2026  
**Target launch:** 1 January 2027 (target only; mandatory release gates take priority)  
**Current phase:** Phase 8 — shared business platform (architecture and acceptance criteria defined; implementation in progress). Phases 0–7 are accepted and closed for their documented acceptance scopes.

This document distinguishes merged source, authored tests and verified execution.

## Phase 8 — shared business platform (in progress)

- Phase 8 branch: `phase-8/shared-business-platform`, created from canonical main `ef970daad02128d6766b159a0d81015b953a7991`.
- Audited Phase 1 requirements, Phase 2 admin UX, Phase 5 HTTP/server contracts, Phase 6 Firestore schema/query/invariants and Phase 7 auth/security implementation before starting feature work.
- Added `PHASE_8_SHARED_PLATFORM_ARCHITECTURE.md` and `PHASE_8_ACCEPTANCE.md`; recorded D-149–D-161 and Phase 8 file ownership/freeze boundaries.
- Implementation includes the protected admin shell, customer/contact/location services and screens, internal enquiry/customer/enquiry communication APIs and screens, append-only activity/audit events, durable retry-stable idempotency, generic reference counters, private attachment metadata-only service, bounded cursor pagination, normalized search, query indexes and in-app follow-up scheduling/due queue/completion/reschedule lineage with Asia/Kolkata time handling.
- Draft PR #26: `phase-8/shared-business-platform`; verified head `dfeb2184dde3e57265258003261146614eb7372e`. Final PR-head CI run #51088873502 passed both frontend/security and Auth/Firestore emulator jobs: 37 unit/component, 7 Playwright and 26 emulator tests; lint, strict typecheck, build, audits, credential scan and boundary checks passed.
- Remaining: finish file ownership/freeze evidence, mark PR ready, merge to canonical main, and pass post-merge main CI before Phase 8 acceptance. No Phase 9 work has started.
- Production region, billing, Storage, retention and real customer data remain outside this phase's authority.

## Phase 7 — authentication, authorization and security (accepted and merged)

- Phase 7 implementation merged to canonical `main` through PR #25 as squash commit `d4a9c5427fba73a7c10c377cd39e31d177d7531e` on 22 December 2026.
- Implemented lazy server-only Firebase Admin initialization with strict demo-project/emulator pairing; bounded session exchange; five-minute recent-auth and revocation checks; verified-email active-admin allowlist; secure session cookies; CSRF/Origin checks; durable session rate limit; audit events; centralized protected API wrapper; protected admin landing page; controlled provisioning cap of two admins; fail-closed disablement and last-admin lockout protection.
- Firestore client rules remain default-deny. Default Vitest excludes emulator integration/rules suites; explicit Auth/Firestore emulator suite fails closed unless project ID is `demo-*` and both emulator hosts are set.
- PR-head CI run [#51054460649](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51054460649) and post-merge main CI run [#51055180328](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51055180328) passed both frontend/security and Auth/Firestore emulator jobs.
- Verified on both CI runs: clean npm ci; high/critical full-tree audit; production dependency audit at moderate severity; tracked-file credential-pattern scan; ESLint; strict TypeScript; server/client boundary checks; 36 unit/component tests; production build; 6 Playwright browser tests; and 12 Auth/Firestore emulator tests.
- Firebase CLI 16.0.1 is pinned and emulator CI uses JDK 25. Seven moderate audit findings remain in development-only Firebase CLI transitive dependencies; production dependencies passed the separate moderate-or-higher audit. No forced breaking downgrade was applied.
- Temporary write-enabled lockfile bootstrap workflow was removed after generating the committed lockfile. The final workflow has read-only repository permissions.
- Shared Phase 4 TextField and browser smoke files were minimally reopened for verified accessibility/test defects; changes and regression evidence are recorded in ownership/freeze docs.
- Phase 7 is accepted and closed for the repository security-foundation scope. No live Firebase Console settings, real admin identities, production resources, Storage bucket or billing changes were made; exact owner/father identities and live settings remain owner-controlled production setup gates before production login.

## Verified repository state

- Canonical repository: [mohsinquraishi/TIME-TO-TIME](https://github.com/mohsinquraishi/TIME-TO-TIME).
- Phase 0 merge commit: `ca7f0f17625735e7018a7bc7852813b61b37dec2`; subsequent changes on `main` in this closeout were documentation-only status corrections.
- Main contains the approved planning/documentation baseline, accepted Phase 4 frontend source tree, Phase 5 generic server foundation and Phase 7 authentication/security foundation. Phase 8 persistence adapters and later business modules remain unimplemented.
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
- GST/tax and formal finance issuance remain accountant-gated.
- The 1 January 2027 launch date is a target, not permission to bypass quality gates.

## Next sequential action

Begin Phase 8 — shared business platform — with its requirements, architecture, data ownership, security and acceptance criteria. Phase 7 is accepted; do not begin dependent feature work before the Phase 8 design is approved.

## Release discipline

Defer launch if any mandatory security, data integrity, finance, accessibility, recovery or owner-acceptance gate remains incomplete.
