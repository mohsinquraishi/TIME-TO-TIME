# Time To Time — Project Status

**Roadmap:** Owner-approved Phase 0 transition followed by 15 delivery phases (1–15). **Current state:** Phases 0–3 planning/design scopes are complete. Phase 4 frontend foundation implementation is complete on branch `phase-4/frontend-foundation`; final read-only CI cleanup and final-head verification are pending before merge. Phase 3 design-system specification was merged through PR #14 (commit `ed6fc1c8af541ae7aad6d271cc09d9dec23bc604`).

**Last updated:** 21 December 2026  
**Target launch:** 1 January 2027 (target only; mandatory release gates take priority)  
**Current phase:** Phase 4 — frontend architecture and foundation, in progress. Phases 0–3 remain closed for their documented acceptance scopes.

This document distinguishes tracked source, unmerged branch work, authored tests and verified execution.

## Verified repository state

- Canonical repository: [mohsinquraishi/TIME-TO-TIME](https://github.com/mohsinquraishi/TIME-TO-TIME).
- Phase 0 merge commit: `ca7f0f17625735e7018a7bc7852813b61b37dec2`; subsequent changes on `main` in this closeout were documentation-only status corrections.
- Main contains the approved planning/documentation baseline and Firebase local configuration; it has no application source tree.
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

## Phase 4 — frontend architecture and foundation (in progress)

- Created a dedicated Phase 4 branch from the verified main commit; no existing main implementation was overwritten.
- Reviewed PR #8 and selected only the frontend foundation direction. PR #8 remains open/unmerged; its Firebase/auth/session/server/business-adjacent code is excluded and reserved for later owning phases.
- Added Next.js App Router/React/strict TypeScript configuration, Node 24 runtime pin, public route group, noindex internal preview, global Phase 3 token integration and generic error/loading/not-found states.
- Added domain-neutral Button, TextField, Card and Notice primitives with component tests.
- Added Vitest/Testing Library and Playwright production-build smoke harness plus GitHub Actions CI.
- Added frontend architecture/acceptance documents and Phase 4 decision, traceability, backlog, ownership and freeze entries.
- The npm lockfile is not yet committed. CI evidence is pending; Phase 4 is not accepted until the clean install, lint, typecheck, component tests, production build and Playwright checks pass.
- No Firebase, auth, backend, business modules, cloud resources, billing or production data were introduced.

## Phase 4 — frontend architecture and foundation (implementation verified; final run pending)

- Dedicated branch and PR #16 establish the Next.js App Router, React 19, strict TypeScript and Node 24.12.0 baseline.
- Public route-group boundary, noindex internal preview, Phase 3 semantic CSS tokens, generic error/loading/not-found states and responsive styles are implemented.
- Generic Button, TextField, Card and Notice primitives are implemented with 5 passing component tests.
- npm exact dependency pins and package-lock.json are committed. Clean npm ci, ESLint 10.16.0, TypeScript, component tests and production build passed in GitHub Actions run #14.
- Chromium installed and all 4 Playwright smoke tests passed in CI run #14, including keyboard skip link, noindex metadata, security header, 320 px overflow and 404 response.
- ESLint 10 is supported by Next.js 16.5.3; some bundled plugins still emit declared peer-range warnings. The lint job passes; this compatibility note is recorded in D-035. jsdom 26.1.0 emits a transitive whatwg-encoding deprecation warning; tests pass.
- The CI workflow is being simplified to least-privilege read-only permissions and npm ci from the committed lockfile. A final CI run on the final PR head is required.
- No Firebase, auth, backend, business modules, finance, DTP, cloud resources, billing or production data were introduced.

## Implementation state

### Authored but not merged or executable-verified

- Next.js App Router / TypeScript scaffold.
- Firebase client/server initialization.
- Initial administrator sign-in and server session boundary.
- CSRF/origin checks, active-admin allowlist and protected placeholder admin page.
- Request IDs, audit event writer, rate-limit and idempotency utilities.
- Unit, emulator integration, rules and Playwright test sources.

### Not implemented or not verified

- Approved Phase 2 UX architecture and structural wireframes are documented; Phase 3 visual design system is not yet approved.
- Approved application architecture, final data contracts and final security specification under the new sequence.
- Clean dependency install and `package-lock.json`.
- Lint, formatting, type-check, unit tests, production build and Playwright execution.
- Emulator test execution and correction of the P0 test isolation defect.
- CI, dependency/secret scanning and protected admin parent layout.
- Admin provisioning/disablement and verified Firebase Auth settings.
- Public website, CRM, quotations, orders, production, finance and reporting.
- Inventory, media, DTP Studio and 3D.
- Firestore database provisioning, Storage bucket, hosting, custom domain, backups, restore drill and production monitoring.

## Current blockers and controls

- Phase 0 static inventory, PR mapping, ownership/freeze mapping and requirements phase reconciliation are merged to `main` through documentation-only PR #11. No application code or cloud resources were changed.
- PR #8 remains an open draft, unmerged and not executable-verified. Its head is not mergeable at the time of inspection. Preserve it as a candidate and do not merge as-is.
- PR #10's original UX proposal has been superseded by Phase 2 PR #13; its stale Phase 1 status changes were intentionally excluded.
- The PR #8 P0 test-isolation defect remains: the default Vitest suite may include emulator integration tests without the emulator-only guard.
- Clean dependency install, lockfile, lint, type-check, unit tests, production build, emulator tests and Playwright execution remain unverified.
- CI, protected admin parent layout, request-body bounds, append-only audit enforcement, admin provisioning/disablement and production Auth settings remain outstanding.
- Local PC synchronization is not verified.
- Do not provision Firestore, Storage, hosting, billing or production accounts without their separate approvals.
- GST/tax and formal finance issuance remain accountant-gated.
- The 1 January 2027 launch date is a target, not permission to bypass quality gates.

## Next sequential action

Complete the final read-only CI run on PR #16's final head, reconcile acceptance/freeze records, merge PR #16 and verify main. Do not merge PR #8 wholesale or begin Phase 5 before Phase 4 acceptance.

## Release discipline

Defer launch if any mandatory security, data integrity, finance, accessibility, recovery or owner-acceptance gate remains incomplete.
