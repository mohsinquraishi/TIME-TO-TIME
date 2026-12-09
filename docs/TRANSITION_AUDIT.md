# Time To Time — Repository Transition Audit

**Status:** Static repository audit completed; executable verification remains blocked on a synchronized local checkout and safe test setup.  
**Audit date:** 9 December 2026  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`  
**Main ref audited:** `77bcedc1453c08252ac415cde1969ddce0989bc8`  
**Phase 1 working ref audited:** `6c0e7b79ea4050a13e7cb245685b81034476d23e`  
**Related change:** [Draft PR #8](https://github.com/mohsinquraishi/TIME-TO-TIME/pull/8)

This audit covers the complete tracked file inventories on `main` and the Phase 1 working branch, the Phase 1 source/configuration files, the PR description and changed-file summary, and the current documentation baseline. It is a static repository audit, not a local build, runtime, penetration, Firebase Console, IAM, billing or cloud-resource audit.

## 1. Executive result

The repository has two distinct states:

- **main:** planning documentation and Firebase local configuration; no application source tree.
- **Phase 1 branch / PR #8:** a real initial Next.js/TypeScript scaffold and first administrator authentication/security utilities, plus tests and updated documentation. PR #8 is still a draft, unmerged and not production-ready.

The correct strategy is to preserve useful work and move it into the new dependency-driven roadmap. Do not discard PR #8, merge it as-is, or start business modules before the preceding UX, UI, architecture, data and security specifications are approved.

## 2. Repository inventory

### main branch

The audited main tree contains 24 tree entries, including 20 tracked files and directory entries. Its tracked files are:

- Root: `.firebaserc`, `.gitignore`, `.vscode/extensions.json`, `README.md`, `firebase.json`, `firestore.indexes.json`, `firestore.rules`.
- Documentation: administrator authentication design, architecture, database schema, data-model review, decisions, deployment-region research, Firebase setup, master plan, project requirements, project status, query catalogue, repository audit, requirements traceability, roadmap and security.

There is no `package.json`, `src/`, application route, automated test source, lockfile or CI workflow on main.

### Phase 1 working branch

The Phase 1 branch tree contains 56 tracked files (88 tree entries including directories). It adds:

- Next.js App Router / React / TypeScript scaffold and configuration.
- Public development placeholder at `src/app/page.tsx`.
- Admin login, logout and a protected placeholder admin page.
- Session, CSRF and logout API routes.
- Firebase client and server initialization.
- Admin allowlist checks and server session verification.
- Audit event and request-ID utilities.
- Rate-limit and idempotency utilities.
- Unit, emulator integration, Firestore rules and Playwright smoke-test sources.
- Emulator and environment examples.
- Phase 1 documentation and status/roadmap updates.

PR #8 reports 56 changed files, is open and marked draft. No CI status checks were reported for its head commit. No `.github/workflows/` files appear in the audited branch tree.

## 3. Implementation classification

| Area | Existing state | Disposition |
|---|---|---|
| Business requirements and workflows | Documented on main | Preserve as business source of truth |
| Product UX and screen specifications | Not found | Create in Phase 1 |
| Visual design system and approved UI | Only minimal CSS tokens and placeholder pages | Design in Phase 2; do not treat current styles as final |
| System architecture | Proposed documentation | Reconcile in Phase 3 |
| Logical Firestore schema and query catalogue | Detailed proposals, not deployed schema | Review and approve in Phase 4 |
| Security and admin-auth design | Detailed proposals | Reconcile in Phase 5 |
| Next.js / TypeScript scaffold | Authored on PR #8 | Preserve as candidate foundation; verify in Phase 6 |
| Firebase Admin/client separation | Authored on PR #8 | Preserve subject to review and tests |
| Admin sign-in/session/CSRF | Initial implementation on PR #8 | Preserve as candidate; security verification required |
| Audit/idempotency/rate-limit primitives | Initial implementation on PR #8 | Preserve as candidate; review contracts and emulator tests |
| Public website | Development placeholder only | Build in Phase 8 |
| CRM, quotations, orders, production, finance | Not implemented | Build in their assigned phases |
| Inventory, media, DTP and 3D | Not implemented | Later phases |
| Automated tests | Sources authored, not executed | Fix isolation and execute in Phase 16 |
| CI, deployment and recovery | Not present/verified | Add and verify in Phases 6/16/17 as appropriate |

## 4. Existing code mapped to the new phases

| Existing path / group | New phase | Audit disposition |
|---|---|---|
| `package.json`, `.nvmrc`, `tsconfig.json`, `next.config.ts`, ESLint/PostCSS config | 6 — Application foundation | Candidate foundation; lockfile/runtime/tooling verification required |
| `src/app/layout.tsx`, `src/app/globals.css` | 6 — Foundation; visual decisions in 2 | Keep only as scaffold until design tokens are approved |
| `src/app/page.tsx` | 8 — Public website | Placeholder, not a finished website |
| `src/app/admin/login/**`, `logout-button.tsx`, `admin/page.tsx` | 7 — Shared platform / admin shell | Candidate; redesign against approved UX/UI |
| `src/app/api/admin/**` | 7 — Shared platform | Candidate; strengthen shared authorization, request validation and body limits |
| `src/lib/firebase/**` | 7 — Shared platform | Preserve server/client boundary; emulator tests pending |
| `src/lib/auth/**` | 7 — Shared platform | Candidate; security and session lifecycle review required |
| `src/lib/audit/**` | 7 — Shared platform | Candidate; define enforced append-only and actor contracts |
| `src/lib/security/**` | 7 — Shared platform | Candidate; test isolation is currently defective |
| `src/test/**`, `vitest*.config.ts`, `e2e/**` | 16 — QA (harness foundations begin in 6) | Preserve after test-scope correction |
| `firebase.json`, `firestore.rules`, `firestore.indexes.json`, `.firebaserc` | 4/5/6/7 depending on concern | Keep safe defaults; do not provision cloud resources without approval |
| Existing docs | 0–5 and 16–17 | Retain as source documents; reconcile phase references and ownership |

No customer, order, production, finance, DTP, media or 3D implementation was found in either audited tree.

## 5. Defects, gaps and review findings

### P0 — Default test command can include emulator integration tests

`vitest.config.ts` includes `src/**/*.test.ts`, which also matches `*.integration.test.ts`. The default `npm test` therefore includes Firebase integration suites. The demo-project / both-emulators guard is only installed by `vitest.emulator.config.ts`.

**Risk:** a normal unit-test command may execute integration code without the emulator guard. Some integration tests create and delete Auth users and Firestore records. With production credentials/environment, this creates a risk of touching a real Firebase project.

**Required correction:** exclude all integration tests from the default unit suite and make every emulator integration entrypoint require the demo project and both emulator hosts. Add a test proving that the ordinary unit command cannot load integration suites.

### High — Phase 1 verification is incomplete

- No `package-lock.json`; clean reproducible installation is not established.
- No successful lint, type-check, unit test, production build or Playwright run is evidenced.
- Firestore Rules Unit Testing and Auth/Firestore emulator integration tests are authored but unexecuted.
- No CI workflow or dependency/secret scanning workflow is present.
- Admin provisioning and disablement are not implemented.
- Firebase Authentication provider and self-service account settings are not verified.
- Protected-page and recent-auth-age tests are explicitly outstanding.
- No cloud Firestore database, Storage bucket, hosting or production admin accounts are verified.

### High — Admin protection is page-local

The current `/admin` page calls `requireActiveAdmin()`, but there is no protected parent admin layout or shared protected-route boundary. Before adding nested admin pages, enforce protection centrally in the admin route layout and provide a shared server-side authorization guard for every admin API/domain operation. Do not rely on developers remembering to add checks page by page.

### Medium — Request body bound is incomplete

The session route checks Content-Length only when the header is present, then parses JSON. The declared token length limit is applied after parsing. Add a bounded streaming/body reader or another server-enforced maximum so requests without Content-Length cannot bypass the intended request-size limit.

### Medium — Runtime version declaration differs

`.nvmrc` contains `24`, while `package.json` requires Node `>=24.12.0`. Align the local runtime selector with the documented minimum and validate the chosen exact runtime.

### Medium — Audit append-only semantics are not enforced

The audit helper uses document creation, which is a good start, but Firebase Admin SDK bypasses Firestore Rules. Append-only behaviour currently depends on application code convention and privileged service access. Define a narrow write API and least-privilege operational boundary; prohibit update/delete paths and test the invariant.

### Medium — Logout limitation is acknowledged but remains a design decision

Logout clears the browser cookie but does not invalidate a copied cookie server-side. The Phase 1 document acknowledges that a stolen cookie remains usable until expiry or revocation. Before production, decide whether to retain this bounded risk or introduce per-session server-side revocation. Avoid global refresh-token revocation on ordinary logout unless the owner explicitly accepts its effect on the other admin's sessions.

### Medium — UI and feature structure are not yet established

There is no reusable design system, approved navigation, feature-module structure, service layer, shared form/table patterns or business module code. Existing placeholder CSS and pages must not become accidental final UI decisions.

### Documentation/configuration cleanups

- The ordinary test command and emulator test command overlap in scope; define one safe, unambiguous test matrix.
- `test:rules` does not itself start the emulator; document or wrap the required emulator lifecycle.
- `.env.emulator.example` is a template, not automatically loaded by its filename; document the safe copy/selection procedure or make the script load it explicitly.
- No formatting script or agreed formatter configuration is present.
- No application-level CSP is implemented; the Phase 1 document correctly records CSP as a release gate.

## 6. Duplicated, misplaced and shared responsibilities

No duplicate business feature implementations were found because no business modules exist yet. The principal risks are overlapping test entrypoints and future responsibility leakage.

- `src/app/**`: route composition, layouts and page-level orchestration only.
- `src/features/<domain>/**`: domain-specific UI, schemas, hooks, types and feature services.
- `src/components/ui/**`: reusable presentation primitives only; no business logic.
- `src/components/shared/**`: cross-feature composition and shared interactions.
- `src/lib/firebase/**`: Firebase SDK initialization only.
- `src/lib/auth/**` and `src/lib/security/**`: shared identity/security primitives; never feature-specific business rules.
- `src/server/**` (proposed): server-only domain services, authorization-aware data access and transaction boundaries.
- `src/types/**` and `src/config/**`: genuinely shared contracts/configuration only.
- `tests/**`: unit, integration and end-to-end suites with explicit environment boundaries.

The final folder structure and import boundaries must be approved in Phase 3 before broad implementation. This is a proposed ownership model, not a claim that these directories already exist.

## 7. Files and decisions to freeze

### Freeze immediately as stable constraints

- `docs/PROJECT_REQUIREMENTS.md`: authoritative business requirements and workflow constraints. Change only through an owner-approved requirement change.
- `firestore.rules`: retain default-deny client access until a feature-specific rule change is designed and emulator-tested.
- `.firebaserc`: retain the canonical Firebase project mapping; no alternate project or repository.
- `firestore.indexes.json`: keep empty until real approved query patterns require indexes.
- Existing logo and green brand identity: preserve; do not invent a replacement identity.

### Freeze as proposals until their designated review phase

- `docs/DATABASE_SCHEMA.md`, `docs/DATA_MODEL_REVIEW.md`, `docs/QUERY_CATALOGUE.md`: no casual edits; review and approve in Phase 4.
- `docs/SECURITY.md`, `docs/ADMIN_AUTH_DESIGN.md`: no casual edits; reconcile and approve in Phase 5.
- `docs/ARCHITECTURE.md`: reconcile and approve in Phase 3.
- Firebase region, hosting, Storage and billing choices: do not treat local configuration or research as production approval.

### Hold / do not merge yet

- PR #8: preserve as a review candidate. Do not merge until the new Phase 1–5 specifications are approved, the P0 test-isolation defect is corrected, and Phase 6/7 acceptance evidence is complete.
- Existing placeholder pages and CSS: retain as scaffold only; do not expand into production UX before Phases 1–2.

## 8. Shared-file dependency map

| Shared file/group | Consumed by | Change control |
|---|---|---|
| Root layout and global CSS | Every route | UI tokens/components approval; broad regression check |
| Firebase Admin initialization | All server data/auth services | Server-only review and emulator tests |
| Firebase client initialization | Browser Firebase features | Public env and emulator boundary review |
| Admin session/auth guard | All admin pages and APIs | Security review; central contract |
| CSRF/origin helpers | Every state-changing browser API | Security regression suite |
| Audit writer/request ID | All sensitive mutations | Actor attribution and append-only tests |
| Idempotency transaction helper | Financial/order/numbering operations | Concurrency, replay and conflict tests |
| Environment schema | Every server entrypoint | Config validation and deployment tests |
| Firestore rules/indexes | All client access/query shapes | Feature-specific emulator tests |
| Shared UI primitives | All feature screens | Accessibility and visual regression |

## 9. Reorganised backlog

The complete feature scope is retained. The new sequence is:

0. Repository transition, requirements baseline and audit.
1. Product discovery, UX journeys, sitemap and complete screen/state inventory.
2. UI design system, responsive rules, reusable component specifications and accessibility.
3. System/software architecture, module boundaries, APIs, folder ownership and shared contracts.
4. Database/data architecture, Firestore model, relationships, queries, indexes, transactions and migrations.
5. Security/privacy/authentication architecture, admin lifecycle, file access and threat model.
6. Application foundation: runtime, dependencies, Next.js scaffold, Firebase initialization, environment, lint/type/test tooling and CI baseline.
7. Shared platform infrastructure: protected admin shell, API/service boundaries, auth/session, validation, audit, idempotency, error handling and common UI primitives.
8. Public website and enquiry intake.
9. CRM, customers, contacts, locations, communications and follow-ups.
10. Quotations, approvals, orders, production, quality and fulfilment.
11. Finance, payments, receipts, expenses, statements, reports and exports (accountant-gated).
12. Operational expansion: suppliers, purchasing, inventory, complaints and delivery integrations.
13. Product/media management and photography enhancement.
14. DTP Studio and exact-scale exports.
15. 3D viewing and presentation-only AI models.
16. Full QA, security, accessibility, performance, backup/restore and acceptance.
17. Production deployment, monitoring, rollback and launch.

Each phase has an explicit exit gate in `ROADMAP.md`. Work proceeds sequentially; later phases may not bypass unresolved dependencies.

## 10. Verification limits and next actions

Verified from repository evidence:
- canonical repository and main/head refs;
- branch inventories and PR #8 draft/unmerged state;
- tracked source/configuration/documents listed above;
- absence of CI workflow files in the Phase 1 branch tree;
- no CI status checks reported for the PR head.

Not verified:
- local PC working-copy synchronization;
- dependency installation, lockfile generation, lint, type-check, tests or production build;
- Firebase Console Auth settings, Firestore database, Storage, IAM, billing, hosting or production data;
- actual runtime security or accessibility.

**Next sequential action:** approve and complete Phase 1 UX/product specifications. Do not start new feature implementation. Preserve PR #8 for later controlled foundation verification and correction.
