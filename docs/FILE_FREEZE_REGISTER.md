# Time To Time — File Freeze and Hold Register

**Status:** Initial register; static GitHub evidence only  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`  
**Last reviewed:** 21 December 2026

## Meaning of statuses

- **Frozen constraint:** Do not casually alter the confirmed requirement or safe configuration. Necessary changes require documented justification.
- **Hold for phase review:** Preserve the work, but do not treat it as approved/final until its owning phase reviews it.
- **Candidate / unverified:** Existing work may be reused, but correctness and runtime quality have not been established.
- **Not applicable yet:** No implementation file exists on the audited main branch.

A file is not marked fully implementation-frozen merely because it exists. Freeze requires phase acceptance and verification evidence.

## Frozen constraints and safe baselines

| File / item | Status | Reason / change rule |
|---|---|---|
| `docs/PROJECT_REQUIREMENTS.md` | Frozen constraint | Source of confirmed business requirements; change only through owner-approved requirement change |
| `.firebaserc` | Frozen constraint | Canonical Firebase project mapping; do not substitute another project |
| `.gitignore` | Hold for maintenance | Preserve secret/dependency/local-tool exclusions; change only with repository hygiene review |
| `firestore.rules` | Frozen safe baseline | Default-deny client access remains until feature-specific rules are designed and emulator-tested |
| `firestore.indexes.json` | Hold / currently empty | Add only indexes justified by approved implemented query patterns |
| Existing logo and green identity | Frozen brand constraint | Preserve existing brand; visual treatment may be refined without replacing identity |
| Firebase Authentication selection | Frozen technology decision | Selected identity provider; detailed implementation remains Phase 7 |
| Cloud Firestore selection | Frozen technology decision | Primary database; cloud provisioning is a separate approval gate |

## Accepted Phase 1 planning outputs

| File | Status | Change rule |
|---|---|---|
| `docs/PHASE_1_SYSTEM_BLUEPRINT.md` (Phase 1 branch / PR #12) | Frozen Phase 1 planning baseline | Reopen only for a demonstrated defect or approved requirement/decision change; document impact and regression review. |
| `docs/REQUIREMENTS_TRACEABILITY.md` (Phase 1 branch / PR #12) | Frozen Phase 1 traceability baseline | Add/change rows only when a requirement or acceptance contract changes; preserve IDs and phase ownership. |

## Accepted Phase 2 planning outputs

| File | Status | Change rule |
|---|---|---|
| `docs/UX_ARCHITECTURE.md` | Frozen Phase 2 UX architecture baseline | Reopen only for demonstrated defect or approved requirement change; record impact and regression review. |
| `docs/PHASE_2_UX_WIREFRAMES.md` | Frozen Phase 2 structural wireframe baseline | Reopen only for traceable UX defect or approved requirement change; preserve Phase 3 visual-token ownership. |
| `docs/PHASE_2_UX_ACCEPTANCE.md` | Frozen Phase 2 acceptance and verification plan | Update only when acceptance criteria or evidence status changes; never mark unexecuted tests as passed. |

## Hold for designated architecture/design review

| File / group | Owning phase | Current disposition |
|---|---:|---|
| `docs/UX_ARCHITECTURE.md` on PR #10 | 2 | Superseded by the accepted main-branch Phase 2 UX architecture; PR #10 closed without merging its stale status updates |
| `docs/ARCHITECTURE.md` | 5 (backend/system contracts) | Existing proposal; reconcile with approved frontend/backend boundaries |
| `docs/DATABASE_SCHEMA.md` | 6 | Accepted Phase 6 logical schema baseline; not deployed. Reopen only for a demonstrated model defect or approved requirement change; feature-specific collections remain with their owning phases. |
| `docs/DATA_MODEL_REVIEW.md` | 6 | Accepted Phase 6 integrity and lifecycle review; not emulator/runtime evidence. Update only with documented invariant changes or verified corrections. |
| `docs/QUERY_CATALOGUE.md` | 6 | Accepted screen-driven query contract; composite indexes remain unimplemented until required by shipped queries and validated outside emulator limitations. |
| `docs/SECURITY.md` | 7 | Security proposal; reconcile with current threat model and implementation |
| `docs/ADMIN_AUTH_DESIGN.md` | 7 | Detailed auth proposal; production settings/identities remain blocked |
| `docs/DEPLOYMENT_REGION_RESEARCH.md` | 15 | Research only; no hosting/billing/region provisioning approval |
| `firebase.json` | 4/6/7 | Local project configuration; not proof of deployed resources |

## Candidate implementation held for verification

| Source | Status | Required handling |
|---|---|---|
| PR #8 — `phase-1/engineering-foundation` | Open draft; 56 changed files; not merged | Preserve. Map scaffold to Phase 4, backend/security utilities to Phases 5/7/8, tests to Phases 4/14. Do not merge as-is. |
| PR #10 — `phase-1/ux-architecture` | Superseded and closed without merge | UX architecture transferred and completed under Phase 2 PR #13; branch retained as historical proposal only. |
| `src/app/page.tsx` on PR #8 | Placeholder candidate | Not a completed public website |
| `src/app/admin/**` on PR #8 | Admin-shell/auth candidate | Requires Phase 2/3 UX/UI alignment and Phase 7 security verification |
| `src/app/api/admin/**` on PR #8 | Server-route candidate | Requires Phase 5/7 review, body-size and shared-boundary checks |
| `src/lib/firebase/**` on PR #8 | Firebase initialization candidate | Preserve server/client separation; emulator verification pending |
| `src/lib/auth/**`, `src/lib/security/**` on PR #8 | Security candidate | P0 test isolation and all outstanding Phase 7 checks remain unresolved |
| `src/lib/audit/**` on PR #8 | Shared platform candidate | Verify append-only semantics and actor/request attribution |
| `vitest*.config.ts`, `e2e/**` on PR #8 | Test-harness candidate | Separate default unit tests from emulator integration tests; run in isolated demo project |

## Explicit non-freeze items

- Do not freeze placeholder CSS or pages as final UI.
- Do not freeze proposed colour values as final brand tokens until Phase 3 approval.
- Do not freeze unexecuted tests as evidence of correctness.
- Do not treat draft PRs as merged implementation.
- Do not provision Firestore, Storage, hosting, billing or production accounts from local configuration or documentation alone.
- Do not publish unverified address, phone/WhatsApp, pricing, tax, warranty, certification or manufacturing details.

## Reopening and freeze approval

A frozen item may be reopened for a demonstrated defect, security issue, approved requirement change or necessary compatibility correction. Record the reason, consumers, impact, regression tests, approval and new verification evidence. No history is silently overwritten.


## Accepted Phase 3 design-system baseline

| File / item | Status | Change rule |
|---|---|---|
| `docs/DESIGN_SYSTEM.md` | Frozen Phase 3 visual specification baseline | Phase 4 consumes this contract. Reopen only for a demonstrated accessibility/contrast defect, verified original-brand-asset conflict, Phase 2 inconsistency or approved requirement change; record impact and regression evidence. |
| `docs/PHASE_3_DESIGN_ACCEPTANCE.md` | Frozen Phase 3 acceptance and handoff record | Update only to correct evidence/status or record a formally approved change; never imply runtime or WCAG conformance testing that was not performed. |
| UI green token `#176B45` and supporting semantic tokens | Accepted Phase 3 interface tokens; not official logo colour evidence | Keep consistent in Phase 4. If the owner-approved original logo establishes a materially different native brand green, reopen only affected brand tokens and rerun contrast checks before public publication. |
| Original Time To Time logo/native colour values | Blocked owner asset | Do not redraw, substitute or recolour. Verify the approved source asset before public publication (D-304). |


## Phase 4 frontend foundation — accepted and frozen after merge

| File / item | Status | Change rule |
|---|---|---|
| package.json, .nvmrc, tsconfig.json, next-env.d.ts | Phase 4 accepted and merged implementation; PR #16 and main CI run #19 passed | Lockfile committed; npm ci, typecheck and production build passed in main CI run #19. Reopen only for a demonstrated defect or approved dependency change; rerun full CI. |
| next.config.ts, eslint.config.mjs, playwright.config.ts, vitest.config.mjs | Phase 4 accepted baseline | ESLint, TypeScript, Vitest and Playwright checks passed in main CI run #19. Reopen only for a demonstrated defect or approved tooling change; rerun full CI. |
| src/app/** and src/components/ui/** | Phase 4 accepted implementation | Implementation and automated route/component checks passed in CI run #19; files are frozen after merge. Phase 3 tokens remain governed by DESIGN_SYSTEM.md. |
| .github/workflows/frontend-ci.yml | Phase 4 CI candidate | Read-only permissions and npm ci-only workflow verified in main CI run #19; frozen unless a demonstrated CI/security defect requires reopening. |
| docs/FRONTEND_ARCHITECTURE.md | Phase 4 architecture baseline | Reopen only for demonstrated dependency/route/import/security defect or approved architecture change. |
| docs/PHASE_4_FRONTEND_ACCEPTANCE.md | Phase 4 evidence record | Accepted and merged; update only to correct evidence/status or record an approved change. |
| package-lock.json | Committed and frozen | Generated from exact package pins; npm ci verified in main CI run #19. |

PR #8 (phase-1/engineering-foundation) remains open and unmerged. Do not merge it wholesale. Its Firebase, auth/session, API, audit, rate-limit and idempotency files remain held for their owning phases.


## Phase 5 backend/server foundation — accepted, merged and frozen

| File / item | Status | Change rule |
|---|---|---|
| `src/server/runtime.ts`, `src/server/http/**` | Phase 5 accepted implementation; PR #19 merged at `f370cada41620cd5328673e1b9bcfc48e0717fdb` | Frozen after PR-head CI run #29 and post-merge main CI run #30 passed. Keep modules transport-only and persistence/auth-free. Reopen only for a demonstrated defect or approved architecture change; rerun full CI. |
| `scripts/check-server-boundaries.mjs` and boundary tests | Phase 5 accepted implementation | Frozen; alias, relative and transitive client-import rejection plus server-component allowance verified in CI runs #29 and #30. Reopen only for a demonstrated defect; rerun full CI. |
| `docs/PHASE_5_BACKEND_ARCHITECTURE.md`, `docs/PHASE_5_BACKEND_ACCEPTANCE.md` | Phase 5 accepted architecture and evidence record | Frozen as the accepted Phase 5 contract; update only to correct evidence/status or record an approved change. No production/security certification claims. |
| `docs/ARCHITECTURE.md` | Phase 5-owned system architecture, updated for accepted frontend/server boundaries | Reopen only for an architecture defect or approved change; preserve Phase 4 contracts. |
| `package.json` | Phase 4-owned shared file, minimally reopened by Phase 5 | Only the boundary-check script was added; dependencies and lockfile remain unchanged. Re-run all CI checks. |
| `.github/workflows/frontend-ci.yml` | Phase 4-owned shared CI file, minimally reopened by Phase 5 | Added one server-boundary check step; retain read-only permissions and npm ci. Full frontend CI regression required. |

Phase 5 files are frozen after PR #19 merge and successful PR-head/main CI. The shared `package.json` and `.github/workflows/frontend-ci.yml` were minimally reopened to add the boundary-check script/step; dependencies and lockfile were unchanged, and full CI regression passed. PR #8 remains an unmerged candidate and must not be merged wholesale.


## Phase 6 database and persistence architecture — accepted, merged and frozen

| File / item | Status | Change rule |
|---|---|---|
| `docs/PHASE_6_DATABASE_ARCHITECTURE.md` | Accepted Phase 6 logical architecture; PR #21 merged at `fedbb8a24bcc014e2094725af2d212ac81ae8c9d`; no database provisioned | Frozen after PR-head CI #45 and post-merge main CI #46 passed. Reopen only for a demonstrated data-integrity, recovery or compatibility defect or approved decision change. |
| `docs/PHASE_6_DATABASE_ACCEPTANCE.md` | Accepted Phase 6 acceptance and evidence record | Frozen after PR #21 merge and CI #45/#46. Update only to correct evidence or record an approved scope change; never imply deployed persistence. |
| `docs/DATABASE_SCHEMA.md`, `docs/DATA_MODEL_REVIEW.md`, `docs/QUERY_CATALOGUE.md` | Accepted logical schema, relationship and query contracts | Frozen as Phase 6 architecture baselines. Feature-specific fields/indexes require owning-phase review, migration analysis and tests. |
| `firestore.indexes.json` | Intentionally empty composite-index manifest | Add only with a shipped query and validated index definition; emulator alone is not index proof. |
| `firestore.rules` | Default-deny frozen safe baseline; Phase 7 owner | Phase 6 must not relax rules. All rule changes require Phase 7 emulator tests. |
| `firebase.json` | Local emulator configuration only; no project alias or Firestore region selected | Cloud provisioning requires an owner-approved project ID, region and billing decision. |

Phase 6 acceptance does not freeze implementation adapters or feature data: shared persistence adapters are Phase 8; authentication and rules are Phase 7; feature repositories belong to their feature phases. No cloud resource, backup schedule, TTL policy or production data is created by the Phase 6 architecture work.


## Phase 7 — authentication and security (active; not frozen)

| File / item | Status | Change rule |
|---|---|---|
| `docs/PHASE_7_SECURITY_ARCHITECTURE.md`, `docs/PHASE_7_SECURITY_ACCEPTANCE.md` | Phase 7 implementation and acceptance baselines | Freeze only after verified PR-head and post-merge CI and formal three-dimension acceptance |
| `src/lib/firebase/**`, `src/lib/auth/**`, `src/lib/security/**`, `src/lib/audit/**` | Phase 7-owned security foundation | No business-domain behavior; server-only boundary and tests required |
| `src/app/api/admin/**`, `src/app/admin/**` | Phase 7 authentication and protected-shell surface | No business endpoints or admin modules before their owning phases |
| `firestore.rules`, optional `storage.rules` | Default-deny security rules | Never deploy from this phase; any rule relaxation requires emulator proof and later release approval |
| `package.json`, `package-lock.json`, `vitest.config.ts`, `.github/workflows/frontend-ci.yml` | Shared files reopened minimally for Phase 7 dependencies/test isolation/CI | Exact lockfile; full Phase 4/5 regression; document dependency and workflow impacts |


### Controlled Phase 6 schema reopen — Phase 7 security dependency

- `docs/DATABASE_SCHEMA.md` was reopened only to add the administrator session-version field and one `sessions` subcollection beneath `admins/{uid}` plus two optional rate-limit fields on the admin document.
- Rationale: a Firebase cookie alone cannot be individually revoked without revoking every device; the hashed session record supports one-session logout, and monotonic `sessionVersion` invalidates all sessions after disablement even if the account is later reactivated.
- Dependencies: Phase 7 session verifier, logout route, disable operation, emulator tests and the accepted Phase 6 append-only audit contract.
- Risk control: raw cookies are never persisted; Firestore client Rules remain default-deny; no new root collections, business queries, indexes or finance models are introduced.
- Re-freeze `docs/DATABASE_SCHEMA.md` after Phase 7 acceptance and post-merge regression verification.


### Controlled Phase 4 CI workflow reopen — Phase 7 dependency security

- `.github/workflows/frontend-ci.yml` was reopened to add `npm audit --audit-level=moderate` after `npm ci`.
- Rationale: Phase 7 adds Firebase Admin/Auth and emulator tooling; the existing CI verified build/tests but did not gate on published dependency advisories.
- Scope: one read-only audit step; no deployment, cloud permissions, secrets or workflow write access.
- Re-run full CI and re-freeze after Phase 7 acceptance.


### Controlled Phase 5 server-boundary checker reopen — Phase 7 dependency

- `scripts/check-server-boundaries.mjs` and `src/server/architecture.test.ts` were reopened to recognize explicit `import "server-only"` markers and test client-to-server-only transitive import rejection.
- Rationale: Firebase Admin initialization, session verification, audit and rate-limit modules must be excluded from the client import graph.
- Scope: additive static detection and regression fixtures; existing Phase 5 Route Handler/body contracts are unchanged.
- Re-freeze both files after Phase 7 acceptance and full Phase 5/7 CI regression.

### Controlled Phase 6 local Firebase config reopen — Phase 7 emulator dependency

- `firebase.json` was reopened only to add the Firebase Authentication emulator endpoint used by the isolated Auth/Firestore test command.
- No project alias, credentials, deployed rules, database, Storage bucket, hosting or cloud resource was added or changed.
- Re-freeze after Phase 7 acceptance and emulator CI verification.


### Controlled Phase 6 infrastructure-fact correction — Phase 7 safety dependency

- Deleted `.firebaserc` because it pointed to an unsupported/unapproved Firebase project ID.
- Removed the unapproved `location` field from `firebase.json`; the file now contains local emulator settings and Rules/index paths only.
- Corrected README, Firebase setup, project status, decisions and Phase 6 architecture documents. Earlier claims of verified CLI project identity/database listing are invalidated or marked unverified; no real project ID or permanent region is selected.
- Rationale: prevent accidental cloud deployment and an irreversible Firestore region choice based on unsupported repository assertions.
- No cloud project was queried, created, changed or deployed. Re-freeze after Phase 7 closeout.

### Controlled Phase 4 test harness reopen — Phase 7 security dependency

- Reopened src/test/setup.ts and Vitest configuration files to keep unit/component tests separate from Auth/Firestore emulator integration tests and require an explicit demo-project emulator guard.
- Reopened e2e/smoke.spec.ts for administrator login keyboard-order, responsive and generic-message browser checks.
- Added a Vitest-only server-only alias target; production Next.js build continues to use the real server-only package.
- Rationale: Phase 7 must verify authentication/persistence behavior without allowing tests to connect to an unapproved cloud project.
- Full clean install, lint, type, boundary, unit, emulator, production build and browser CI is required before re-freeze.
