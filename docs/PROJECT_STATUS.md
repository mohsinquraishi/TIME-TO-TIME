# Time To Time — Project Status

**Roadmap:** Owner-approved Phase 0 transition followed by 15 delivery phases (1–15). **Current state:** Phases 0–6 are accepted and closed for their documented scopes. Phase 4 frontend foundation merged through PR #16 (merge commit `d7568eff95429f5b71bd79de55ec47e57313c62e`); final PR-head CI run #18 and main-branch CI run #19 passed. Phase 3 design-system specification was merged through PR #14 (commit `ed6fc1c8af541ae7aad6d271cc09d9dec23bc604`).

**Last updated:** 22 December 2026  
**Target launch:** 1 January 2027 (target only; mandatory release gates take priority)  
**Current phase:** Phase 7 — authentication, authorization and security. Phases 0–6 are accepted and closed for their documented acceptance scopes.

This document distinguishes tracked source, unmerged branch work, authored tests and verified execution.

## Phase 7 — authentication, authorization and security (in progress)

- Started Phase 7 on 22 December 2026 on dedicated branch `phase-7/auth-security-implementation`, based on main commit `42a4aa6a34b21f8e6b65d3dfd1579d05836b6e6b`. Main is unchanged by this phase branch.
- Prepared Phase 7 security architecture and acceptance criteria; updated the administrator authentication design against current Firebase session-cookie, self-service-account, email-enumeration, emulator and Next.js authorization guidance.
- Recorded delegated routine defaults D-139–D-146: two-admin-only Email/Password identity, 12-hour maximum session, five-minute recent-auth window, strict host-only cookies, CSRF/Origin, centralized server authorization, default-deny Firestore client access and isolated emulator testing.
- Reviewed PR #8 (56 changed files): remains open/draft/unmerged/non-mergeable with no reported CI runs and no committed lockfile. Its default Vitest config risks running emulator suites without the guard (P0); its session route needs Phase 5 bounded parsing and protected API guard coverage. Do not merge wholesale.
- Added exact Firebase client/Admin, Zod, rules-testing and Firebase CLI dependencies with committed package lock. Clean `npm ci`, lint, strict typecheck, server/client boundary checks, unit/component tests, production build and Playwright smoke tests passed in PR-head workflow run #216 on the pre-provisioning-test snapshot (commit `a326583f9f6b735d57f5d54b4fec7c7f27911166`). Later provisioning/disablement test additions and emulator CI job still require a fresh run.
- Implemented server-only Firebase Admin initialization with strict demo-project pairing, session exchange using the Phase 5 bounded parser, active-admin guard, CSRF/Origin checks, secure cookies, rate limiting, audit, controlled two-admin provisioning and fail-closed disablement services. New emulator tests cover these paths; their execution is pending.
- Firebase CLI 16.0.1 is pinned in package.json/package-lock.json; the emulator CI job uses JDK 25. Runtime compatibility remains pending final emulator execution.
- GitHub CI remains the runtime verification route; no local repository clone was available in this execution environment.
- Latest observed PR-head workflows were marked `action_required` with no jobs started, so final-head CI evidence is blocked on repository workflow approval. No Auth/Firestore emulator execution has been verified on the latest head. No live Firebase Console changes, real admin provisioning, production resources, Storage bucket or billing changes have occurred. Phase 7 is not accepted or closed.

## Verified repository state

- Canonical repository: [mohsinquraishi/TIME-TO-TIME](https://github.com/mohsinquraishi/TIME-TO-TIME).
- Phase 0 merge commit: `ca7f0f17625735e7018a7bc7852813b61b37dec2`; subsequent changes on `main` in this closeout were documentation-only status corrections.
- Main contains the approved planning/documentation baseline, accepted Phase 4 frontend source tree and accepted Phase 5 generic server foundation. Firebase persistence, authentication and business modules remain unimplemented.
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
- PR #8 remains an open draft, unmerged and not executable-verified. Its head is not mergeable at the time of inspection. Preserve it as a candidate and do not merge as-is.
- PR #10's original UX proposal has been superseded by Phase 2 PR #13; its stale Phase 1 status changes were intentionally excluded.
- The PR #8 P0 test-isolation defect remains: the default Vitest suite may include emulator integration tests without the emulator-only guard.
- Phase 4 frontend clean install, lockfile, lint, type-check, component tests, production build and Playwright smoke tests are verified through PR #16 and main CI run #19. Firebase emulator/integration tests and the separate PR #8 auth/security test suite remain unverified.
- Frontend CI is configured and passing. Phase 5 bounded request-body handling and server/client import-boundary enforcement are merged and verified by PR-head CI run #29 and post-merge main CI run #30. Protected admin route enforcement, append-only audit enforcement, admin provisioning/disablement, Firebase Auth production settings and emulator tests remain outstanding for Phases 7–8 and 14.
- Local PC synchronization is not verified.
- Do not provision Firestore, Storage, hosting, billing or production accounts without their separate approvals.
- GST/tax and formal finance issuance remain accountant-gated.
- The 1 January 2027 launch date is a target, not permission to bypass quality gates.

## Next sequential action

Begin Phase 7 — authentication, authorization and security — using the accepted Phase 5 server contracts and Phase 6 persistence architecture. Keep PR #8 open and unmerged; review/reuse only after fixing its test-isolation defect and verifying each component in its owning phase.

## Release discipline

Defer launch if any mandatory security, data integrity, finance, accessibility, recovery or owner-acceptance gate remains incomplete.
