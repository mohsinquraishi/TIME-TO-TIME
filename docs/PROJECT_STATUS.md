# Time To Time — Project Status

**Last updated:** 9 December 2026  
**Target launch:** 1 January 2027 (target only; mandatory release gates take priority)  
**Current phase:** Phase 0 — Repository transition and requirements baseline.

This document distinguishes tracked source, unmerged branch work, authored tests and verified execution.

## Verified repository state

- Canonical repository: [mohsinquraishi/TIME-TO-TIME](https://github.com/mohsinquraishi/TIME-TO-TIME).
- Current main ref audited: `77bcedc1453c08252ac415cde1969ddce0989bc8`.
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
- [x] Mapped existing work to the new UX-first phase sequence.
- [x] Identified incomplete work, a P0 unit/integration test isolation defect, shared dependencies and freeze decisions.
- [x] Recorded files to preserve, hold and review.
- [ ] Reconcile and merge the documentation transition baseline.
- [ ] Owner accepts the reordered roadmap and audit findings.

## Implementation state

### Authored but not merged or executable-verified

- Next.js App Router / TypeScript scaffold.
- Firebase client/server initialization.
- Initial administrator sign-in and server session boundary.
- CSRF/origin checks, active-admin allowlist and protected placeholder admin page.
- Request IDs, audit event writer, rate-limit and idempotency utilities.
- Unit, emulator integration, rules and Playwright test sources.

### Not implemented or not verified

- Product UX/screen specifications and approved UI design system.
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

- PR #8 must remain unmerged until Phases 1–5 specifications are approved and its P0 test-isolation defect and Phase 6–7 acceptance gaps are resolved.
- Local PC synchronization is not verified. The last reported pull was blocked by an untracked `.vscode/extensions.json`; do not assume the local copy is current.
- Do not enable production login before verifying Firebase Authentication provider and user-action settings and supplying the two owner-approved admin identities.
- Do not provision Firestore, Storage, hosting or billing resources without the relevant region, cost and owner approvals.
- GST/tax and formal finance issuance remain accountant-gated.
- 1 January 2027 is a target, not permission to bypass quality gates.

## Next sequential action

Complete Phase 1 product UX architecture: journeys, sitemap, screen inventory, permissions and UI states. Do not begin new feature implementation while UX/UI/architecture/data/security specifications remain unapproved.

## Release discipline

Defer launch if any mandatory security, data integrity, finance, accessibility, recovery or owner-acceptance gate remains incomplete.
