# Time To Time — Repository Transition Audit

**Status:** Static GitHub audit and phase mapping refreshed; executable verification remains outstanding  
**Audit refresh:** 13 December 2026  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`  
**Main ref inspected:** `5788c54a178bbf139f19101245ab95060fc8428b`  
**Engineering candidate:** PR #8, head `6c0e7b79ea4050a13e7cb245685b81034476d23e`  
**UX candidate:** PR #10, head `3dc6a0e831a8a17bacc4f59f5e682dc6293ce743`

This is a historical static repository and pull-request audit of the main ref recorded above on 13 December 2026. At that time main had no application source tree. Subsequent update: Phase 4 frontend foundation was merged to main through PR #16 on 21 December 2026 (merge commit `d7568eff95429f5b71bd79de55ec47e57313c62e`); see PROJECT_STATUS.md for the current inventory. This audit does not establish security certification, accessibility conformance, Firebase Console state, cloud IAM, billing or deployed resources.

## 1. Executive result

The canonical repository has three distinct states:

- **main:** planning documentation and local Firebase configuration; no application source tree.
- **PR #8 — engineering foundation:** a 56-file draft containing a Next.js/TypeScript scaffold and initial admin authentication/security utilities and tests. It is open, unmerged, not executable-verified and was reported non-mergeable at inspection.
- **PR #10 — UX architecture:** a four-file draft containing a proposed UX architecture and related documentation updates. It is open and unmerged. The owner-approved master roadmap does not automatically approve the UX content.

The owner approved a new structure on 13 December 2026: Phase 0 transition/audit followed by 15 delivery phases (1–15). Preserve useful work, map it to the new phase owners and do not merge either draft as a shortcut around the new gates.

## 2. Repository inventory

### main

The recursive main tree at the inspected commit contains 23 tracked files, plus directory entries. Tracked files comprise:

- Root/configuration: `.firebaserc`, `.gitignore`, `.vscode/extensions.json`, `README.md`, `firebase.json`, `firestore.indexes.json`, `firestore.rules`.
- Documentation: `ADMIN_AUTH_DESIGN.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `DATA_MODEL_REVIEW.md`, `DECISIONS.md`, `DEPLOYMENT_REGION_RESEARCH.md`, `FIREBASE_SETUP.md`, `MASTER_PROJECT_PLAN.md`, `PROJECT_REQUIREMENTS.md`, `PROJECT_STATUS.md`, `QUERY_CATALOGUE.md`, `REPOSITORY_AUDIT.md`, `REQUIREMENTS_TRACEABILITY.md`, `ROADMAP.md`, `SECURITY.md`, `TRANSITION_AUDIT.md`.

There is no `package.json`, `src/`, application route, automated test source, lockfile or CI workflow on main.

### PR #8 — engineering foundation

- 56 changed files; open draft; not merged.
- Adds a Next.js App Router / React / TypeScript scaffold.
- Adds public and placeholder admin pages, admin login/logout and session API routes.
- Adds Firebase client/server initialization, active-admin checks, session/CSRF utilities.
- Adds request ID, audit, rate-limit and idempotency primitives.
- Adds unit, emulator integration, Firestore rules and Playwright test sources.
- Adds environment examples and configuration.
- No successful clean install, lockfile, lint, type-check, unit run, production build, emulator run or Playwright run is evidenced.
- The PR head was reported non-mergeable at inspection; no CI status checks were reported in the earlier static review.

### PR #10 — UX architecture

- Four changed files; open draft; not merged.
- Adds `docs/UX_ARCHITECTURE.md` and updates README, project status and roadmap on its branch.
- Covers public sitemap, product journeys, admin workspace, screen inventory, interaction states, responsive behaviour and proposed UX acceptance criteria.
- The UX document is a proposal awaiting its own review; roadmap approval is not UX approval.
- No application code, database schema, Firebase rules, cloud resources, billing or production data are changed by this draft.

## 3. Implementation classification

| Area | Existing state | Approved phase / disposition |
|---|---|---|
| Business requirements and workflows | Documented on main | Phase 1; preserve as source of truth |
| Product UX and screen specifications | Proposed in PR #10 | Phase 2; owner review required |
| Visual design system | Not approved | Phase 3 |
| Frontend scaffold | Candidate code on PR #8 | Phase 4; verify and align |
| Backend/server contracts | Proposed docs and candidate utilities | Phase 5 |
| Logical Firestore schema/query catalogue | Detailed proposals, not deployed schema | Phase 6 |
| Admin authentication/security | Detailed proposals and candidate code | Phase 7 |
| Shared admin/business platform | Not implemented as complete product | Phase 8 |
| Public website | Placeholder only on PR #8 | Phase 9 |
| CRM, quotations, orders, production | Not implemented | Phase 10 |
| Finance and reporting | Not implemented; accountant gates remain | Phase 11 |
| Inventory, purchasing, complaints | Not implemented | Phase 12 |
| DTP, media and 3D | Not implemented | Phase 13 |
| Automated verification | Test sources authored on PR #8, not executed | Phase 4 foundation and Phase 14 acceptance |
| Deployment/recovery | Not implemented or verified | Phase 15 |

No customer, order, production, finance, inventory, DTP, media or 3D feature implementation was found in the audited main/PR #8 trees.

## 4. Existing code mapped to approved phases

| Existing path / group | Phase | Audit disposition |
|---|---:|---|
| `package.json`, `.nvmrc`, `tsconfig.json`, `next.config.ts`, ESLint/PostCSS config on PR #8 | 4 | Candidate foundation; lockfile/runtime/tooling verification required |
| `src/app/layout.tsx`, `src/app/globals.css` on PR #8 | 3–4 | Keep as scaffold; visual tokens and shared components must follow Phase 3 approval |
| `src/app/page.tsx` on PR #8 | 9 | Placeholder, not a finished public website |
| `src/app/admin/login/**`, `logout-button.tsx`, `admin/page.tsx` on PR #8 | 7–8 | Candidate auth/admin shell; security and UX/UI review required |
| `src/app/api/admin/**` on PR #8 | 5/7/8 | Candidate server routes; review request validation, body bounds, authorization and shared service boundaries |
| `src/lib/firebase/**` on PR #8 | 5–7 | Preserve server/client separation; emulator verification pending |
| `src/lib/auth/**` on PR #8 | 7 | Candidate; security and session lifecycle review required |
| `src/lib/audit/**` on PR #8 | 8 | Candidate shared platform; verify append-only semantics and actor attribution |
| `src/lib/security/**` on PR #8 | 5/7/8 | Candidate primitives; test isolation defect and emulator verification remain |
| `src/test/**`, `vitest*.config.ts`, `e2e/**` on PR #8 | 4/14 | Preserve after test-scope correction; execute in isolated environments |
| `docs/UX_ARCHITECTURE.md` and related edits on PR #10 | 2 | Proposed UX deliverable; review against Phase 1 requirements and Phase 2 exit gate |
| `firebase.json`, `firestore.rules`, `firestore.indexes.json`, `.firebaserc` on main | 4/6/7 | Keep safe defaults; no cloud provisioning implied |
| Requirements and business workflow documents | 1 | Preserve as source requirements; changes require owner approval |
| Architecture, schema, query and security documents | 5/6/7 | Preserve as proposals; reconcile and approve in their owning phases |

The exact final file/folder boundaries remain subject to Phase 4 frontend and Phase 5 backend architecture approval. See [FILE_OWNERSHIP.md](FILE_OWNERSHIP.md).

## 5. Defects, gaps and review findings

### P0 — Default test command can include emulator integration tests

`vitest.config.ts` includes `src/**/*.test.ts`, which also matches `*.integration.test.ts`. The default unit command may therefore load Firebase integration suites. The demo-project / both-emulators guard is only installed by `vitest.emulator.config.ts`.

**Risk:** an ordinary unit-test command may execute integration code without the emulator guard, potentially touching a real Firebase project if production credentials/environment are present.

**Required correction:** exclude integration tests from the default unit suite; make every emulator integration entrypoint require a `demo-*` project and both emulator hosts; add a test proving the ordinary unit command cannot load integration suites.

### High — PR #8 verification is incomplete

- No `package-lock.json`; reproducible clean installation is not established.
- No successful lint, type-check, unit test, production build or Playwright run is evidenced.
- Firestore Rules Unit Testing and Auth/Firestore emulator tests are authored but unexecuted.
- No CI workflow or dependency/secret scanning workflow is present in the audited PR #8 tree.
- Admin provisioning and disablement are not implemented.
- Firebase Authentication provider and self-service account settings are not verified.
- Protected-page and recent-auth-age tests remain outstanding.
- No cloud Firestore database, Storage bucket, hosting or production admin accounts are verified.

### High — Admin protection is page-local

The current `/admin` page calls `requireActiveAdmin()`, but there is no protected parent admin layout or shared protected-route boundary. Before adding nested admin pages, enforce protection centrally in the admin route layout and provide a shared server-side authorization guard for every admin API/domain operation.

### Medium — Request body bound is incomplete

The session route checks Content-Length only when the header is present, then parses JSON. Add a bounded streaming/body reader or another server-enforced maximum so requests without Content-Length cannot bypass the intended request-size limit.

### Medium — Runtime version declaration differs

`.nvmrc` contains `24`, while `package.json` requires Node `>=24.12.0`. Align the local runtime selector with the documented minimum and validate the chosen runtime.

### Medium — Audit append-only semantics are not enforced

The audit helper uses document creation, but Firebase Admin SDK bypasses Firestore Rules. Append-only behaviour currently depends on application code convention and privileged service access. Define a narrow write API, least-privilege operational boundary and tests prohibiting update/delete paths.

### Medium — Logout/revocation policy needs a final decision

Logout clears the browser cookie but does not invalidate a copied cookie server-side. Decide whether to retain this bounded risk or introduce per-session server-side revocation. Avoid global refresh-token revocation on ordinary logout unless the owner accepts its effect on the other administrator's sessions.

### Medium — UI and feature structure are not established

There is no approved reusable design system, navigation, feature-module structure, service layer or shared form/table pattern. Placeholder CSS/pages must not become accidental final UI decisions.

### Other configuration/test cleanups

- Define one safe, unambiguous unit/integration/e2e test matrix.
- `test:rules` does not itself start the emulator; document or wrap emulator lifecycle.
- `.env.emulator.example` is not automatically loaded by its filename; document safe selection or load it explicitly.
- No formatter configuration/format script is established.
- No application-level CSP is implemented; retain as a release gate.

## 6. Shared responsibilities and dependency boundaries

- `src/app/**`: route composition, layouts and page-level orchestration only.
- `src/features/<domain>/**`: domain UI, schemas, hooks, types and feature services.
- `src/components/ui/**`: reusable presentation primitives only; no business logic.
- `src/components/shared/**`: cross-feature composition and shared interactions.
- `src/lib/firebase/**`: Firebase SDK initialization only.
- `src/lib/auth/**` and `src/lib/security/**`: shared identity/security primitives.
- `src/server/**` (proposed): server-only domain services, authorization-aware data access and transaction boundaries.
- `src/types/**` and `src/config/**`: genuinely shared contracts/configuration only.
- `tests/**`: unit, integration and end-to-end suites with explicit environment boundaries.

These are proposed boundaries, not a claim that all directories already exist. Phase 4/5 must approve the actual structure before broad implementation.

## 7. Freeze and hold decisions

The authoritative live register is [FILE_FREEZE_REGISTER.md](FILE_FREEZE_REGISTER.md). Current summary:

### Frozen constraints / safe baselines
- `docs/PROJECT_REQUIREMENTS.md`: preserve confirmed business requirements; changes require owner approval.
- `.firebaserc`: retain canonical Firebase project mapping.
- `firestore.rules`: retain default-deny client access until feature rules are designed and emulator-tested.
- `firestore.indexes.json`: keep empty until real approved query patterns require indexes.
- Existing logo and green identity: preserve.
- Firebase Authentication and Cloud Firestore selections: confirmed; implementation/provisioning remain separately gated.

### Hold for designated review
- UX proposal on PR #10: Phase 2.
- Frontend design tokens/components: Phase 3.
- Architecture and server boundaries: Phases 4–5.
- Database/schema/query proposals: Phase 6.
- Security/admin-auth proposals: Phase 7.
- Deployment region/hosting research: Phase 15.

### Candidate code — do not merge as-is
- PR #8 remains a review candidate. Map and verify its files in their owning phases; correct the P0 test isolation defect and all security/foundation gaps before merge.
- PR #10 remains a proposed UX deliverable. Review it against Phase 1 requirements before approval.
- Placeholder pages/styles are scaffolding, not finished product UX.

## 8. Backlog and phase exit control

The actionable backlog is maintained in [BACKLOG.md](BACKLOG.md). The approved phase sequence is:

0. Repository transition and audit.
1. Product requirements and system blueprint.
2. UI/UX and experience architecture.
3. Design system and visual specification.
4. Frontend architecture and foundation.
5. Backend and server architecture.
6. Database and persistence architecture.
7. Authentication, authorization and security foundation.
8. Shared business platform.
9. Public website and enquiry intake.
10. CRM, quotations, orders and production.
11. Finance and reporting (accountant-gated).
12. Operational expansion.
13. DTP Studio, product media and 3D.
14. Integrated quality, security and release verification.
15. Production deployment and launch.

Each phase must pass Engineering, Product and Experience acceptance. Phase 0 documentation reconciliation is in progress on the dedicated transition branch. Feature implementation must not bypass prerequisite approvals.

## 9. Verification limits and next actions

Verified from GitHub evidence:
- canonical repository identity, default branch and connected repository permissions;
- recursive main tree at the stated commit;
- PR #8 and PR #10 metadata and changed-file inventories;
- PR #8 draft/unmerged state and its known source/configuration/test contents;
- PR #10 draft/unmerged state and its UX documentation scope;
- existing default-deny Firestore rules in main;
- absence of application source, lockfile and CI workflow on main.

Not verified:
- local PC working-copy synchronization;
- dependency installation, lockfile generation, lint, type-check, tests or production build;
- Firebase Console Auth settings, Firestore database, Storage, IAM, billing, hosting or production data;
- actual runtime security, accessibility or browser usability.

**Next sequential action:** complete Phase 0 documentation/backlog reconciliation and owner review of the transition PR. Then begin Phase 1 product requirements and system blueprint. Do not start feature implementation before its required specifications and acceptance criteria are approved.
