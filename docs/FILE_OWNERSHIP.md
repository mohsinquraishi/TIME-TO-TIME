# Time To Time — File Ownership and Change-Control Register

**Status:** Accepted file ownership baseline under the owner-approved roadmap  
**Applies to:** Canonical repository `mohsinquraishi/TIME-TO-TIME`

## Purpose

Reduce avoidable rework by assigning every file or file group one primary owner phase. Other phases should consume stable interfaces rather than repeatedly rewriting shared files.

This register distinguishes existing tracked files from planned file groups. Path-level ownership has been refreshed through Phase 10. Phase 11 planning documents now have explicit ownership; implementation paths must be added before finance coding and shared-file reopenings recorded before changing accepted files.

## Ownership principles

1. Every tracked file has one primary owning phase.
2. Shared files have one designated contract owner, even when many modules consume them.
3. Feature-specific UI, schemas, services and tests live with the owning feature where practical.
4. Shared components contain no domain-specific business rules.
5. Server-side business logic does not live in page components.
6. Other phases consume stable interfaces rather than duplicating or casually altering implementations.
7. Ownership does not prohibit necessary fixes; it requires documented impact analysis and regression verification.

## Phase ownership map

| Phase | Primary ownership | Examples / boundaries |
|---|---|---|
| 0 | Transition governance | Audit, inventory, file ownership and freeze registers |
| 1 | Product requirements | Workflows, business rules, module map, acceptance criteria and traceability |
| 2 | UX architecture | Sitemap, journeys, screen inventory, interaction states and responsive behaviour |
| 3 | Design system | Design tokens, typography, reusable visual components and accessibility patterns |
| 4 | Frontend foundation | App Router, route composition, layouts, frontend configuration and shared client patterns |
| 5 | Backend foundation | Server entrypoints, API contracts, service boundaries, validation and job conventions |
| 6 | Data architecture | Firestore schemas, repositories/data access contracts, indexes and migrations |
| 7 | Identity/security | Auth/session, authorization, rules, security middleware and security tests |
| 8 | Shared business platform | Admin shell, shared CRM primitives, audit, references, attachments and common operations |
| 9 | Public website | Public pages, product presentation, gallery and enquiry intake |
| 10 | Core operations | Customers, enquiries, quotes, orders, production, quality and fulfilment |
| 11 | Finance | Invoices, receipts, payments, expenses, statements and reports |
| 12 | Operational expansion | Suppliers, purchasing, stock, complaints and delivery integrations |
| 13 | Specialist studio/media | DTP, exports, image enhancement and 3D presentation |
| 14 | Quality/release verification | Test suites, regression, accessibility, security and recovery evidence |
| 15 | Deployment/operations | Deployment workflows, production configuration, monitoring and rollback |

## Shared-file contracts

| Shared file/group | Contract owner | Consumers | Change requirements |
|---|---|---|---|
| Root app layout and global styles | Phase 4; visual tokens governed by Phase 3 | All routes | Design-system review and broad visual/accessibility regression |
| Shared UI primitives | Phase 3 specification; Phase 4 implementation | All features | Preserve API; add variants deliberately; component tests |
| Route tree and admin/public layouts | Phase 4 | Public/admin modules | Route/security review and navigation regression |
| Server environment validation | Phase 5 | All server modules | Config schema and deployment tests |
| Firebase Admin initialization and Firestore client contract | Phase 6 data-access boundary; Phase 7 authorization gate | Server persistence adapters | Server-only, ADC/emulator isolation and authorization-before-access tests |
| Firestore schema/query contracts | Phase 6 | All persisted features | Migration, query/index and emulator review |
| Auth/session/authorization guard | Phase 7 | Every admin route and mutation | Security review; never rely on UI-only hiding |
| CSRF/origin/request validation | Phase 5/7 | State-changing endpoints | Security regression suite |
| Audit and request ID contracts | Phase 8 platform; security policy Phase 7 | Sensitive mutations | Actor attribution and append-only verification |
| Idempotency/numbering primitives | Phase 5/8 platform | Orders, finance and state transitions | Concurrency, replay and conflict tests |
| Firestore/Storage rules | Phase 7 | All client access | Default-deny baseline; feature-specific emulator tests |
| Test harness and CI | Phase 4 foundation; Phase 14 acceptance | All phases | Separate unit/integration/e2e scopes and CI verification |

## Expected feature structure (proposed)

The following is an architectural direction, not an existing-tree claim:

- `src/app/**`: routing, layouts and page-level composition.
- `src/features/<domain>/**`: domain UI, schemas, types and feature-specific client logic.
- `src/components/ui/**`: reusable presentation primitives only.
- `src/components/shared/**`: cross-feature composition, no domain policy.
- `src/lib/firebase/**`: SDK initialization only.
- `src/lib/auth/**`, `src/lib/security/**`: shared identity/security primitives.
- `src/server/**`: server-only domain services, authorization-aware data access and transactions.
- `src/types/**`, `src/config/**`: genuinely cross-cutting contracts/configuration.
- `tests/**` or colocated tests: explicit unit, integration and end-to-end boundaries.

Final directories, aliases, import restrictions and module contracts are approved in Phases 4–5 before broad feature development.

## File lifecycle

| State | Meaning | Required evidence |
|---|---|---|
| Planned | Ownership and intended contract assigned | Requirements and dependencies identified |
| In progress | Current owner phase is implementing | Scope and acceptance criteria recorded |
| Implemented | Code or document exists | Reviewable change and linked tests |
| Verified | Required checks pass | Test/build/security/UX evidence appropriate to file |
| Frozen | Accepted stable contract | Owner/phase acceptance and freeze-register entry |
| Reopened | Necessary change to frozen file | Reason, impact analysis, approval and regression plan |

## Change procedure for shared or frozen files

1. Identify the file owner and all known consumers.
2. Explain the defect or required change; avoid speculative refactoring.
3. Record API/schema/behaviour compatibility impact.
4. Identify migration, rollback and regression risks.
5. Obtain owner approval if confirmed requirements, security, finance, tax, billing or infrastructure gates change.
6. Update the file and its tests in one coherent change.
7. Run all affected checks and update this register/freeze register.
8. Re-freeze only after acceptance.

## Audited path-level assignments (13 December 2026 snapshot)

The following maps the tracked main-branch files and the changed paths in PR #8 and the historical PR #10 proposal to one primary owning phase. A file may be consumed by other phases, but it has only one primary owner. Shared contract consumers are described above. This is a static ownership record; future implementation paths are refined by their owning phases.

| Path / ref | Primary owner phase | Notes |
|---|---:|---|
| `.firebaserc` (main) | 15 | Canonical Firebase project alias; environment/deployment control. |
| `.gitignore` (main) | 4 | Repository and local-tool hygiene. |
| `.vscode/extensions.json` (main) | 4 | Developer workspace tooling. |
| `README.md` (main) | 0 | Project entry point and links to authoritative planning documents. |
| `firebase.json` (main) | 15 | Firebase CLI/deployment configuration; no cloud provisioning implied. |
| `firestore.indexes.json` (main) | 6 | Firestore index definitions. |
| `firestore.rules` (main) | 7 | Client authorization rules; default-deny baseline. |
| `docs/ADMIN_AUTH_DESIGN.md` (main) | 7 | Detailed administrator identity/session proposal. |
| `docs/ARCHITECTURE.md` (main) | 5 | System/backend architecture source; reconcile with Phase 4 frontend contracts. |
| `docs/DATABASE_SCHEMA.md` (main) | 6 | Logical Firestore schema proposal. |
| `docs/DATA_MODEL_REVIEW.md` (main) | 6 | Data integrity, transaction and ledger review. |
| `docs/DECISIONS.md` (main) | 0 | Cross-phase decision register and approval history. |
| `docs/DEPLOYMENT_REGION_RESEARCH.md` (main) | 15 | Hosting/region/billing research and deployment gates. |
| `docs/FIREBASE_SETUP.md` (main) | 15 | Firebase environment and provisioning instructions. |
| `docs/MASTER_PROJECT_PLAN.md` (main) | 1 | Integrated product scope and system blueprint. |
| `docs/PROJECT_REQUIREMENTS.md` (main) | 1 | Authoritative business requirements. |
| `docs/PHASE_1_SYSTEM_BLUEPRINT.md` | 1 | Accepted product requirements/system blueprint; frozen Phase 1 planning baseline. |
| `docs/PROJECT_STATUS.md` (main) | 0 | Current progress, blockers and next action. |
| `docs/QUERY_CATALOGUE.md` (main) | 6 | Screen-driven query and index planning. |
| `docs/REPOSITORY_AUDIT.md` (main) | 0 | Historical repository audit; retained as history. |
| `docs/REQUIREMENTS_TRACEABILITY.md` (main) | 1 | Requirement-to-module/phase/acceptance mapping. |
| `docs/ROADMAP.md` (main) | 0 | Approved roadmap and phase exit gates. |
| `docs/SECURITY.md` (main) | 7 | Security/privacy requirements and threat controls. |
| `docs/TRANSITION_AUDIT.md` (main) | 0 | Current static repository and code-to-phase audit. |
| `.env.emulator.example` (PR #8) | 4 | Safe local emulator environment template. |
| `.env.example` (PR #8) | 4 | Environment variable template; secrets must remain untracked. |
| `.nvmrc` (PR #8) | 4 | Local Node runtime selector. |
| `README.md` (PR #8) | 0 | Branch-specific documentation update; main README remains the project entry point. |
| `docs/ADMIN_AUTH_DESIGN.md` (PR #8) | 7 | Authentication design candidate. |
| `docs/DATABASE_SCHEMA.md` (PR #8) | 6 | Data-model documentation candidate. |
| `docs/DECISIONS.md` (PR #8) | 0 | Decision register update on draft branch. |
| `docs/FIREBASE_SETUP.md` (PR #8) | 15 | Firebase setup documentation candidate. |
| `docs/PHASE_1_ENGINEERING_FOUNDATION.md` (PR #8) | 7 | Admin/security foundation implementation notes. |
| `docs/PROJECT_STATUS.md` (PR #8) | 0 | Draft branch status update. |
| `docs/ROADMAP.md` (PR #8) | 0 | Draft branch roadmap update; superseded by approved roadmap. |
| `e2e/smoke.spec.ts` (PR #8) | 14 | Browser end-to-end smoke test. |
| `eslint.config.mjs` (PR #8) | 4 | Frontend lint tooling. |
| `firebase.json` (PR #8) | 15 | Firebase CLI/emulator configuration candidate. |
| `next.config.ts` (PR #8) | 4 | Next.js application configuration. |
| `package.json` (PR #8) | 4 | Runtime dependencies and scripts. |
| `playwright.config.ts` (PR #8) | 14 | Browser test runner configuration; foundation begins in Phase 4. |
| `postcss.config.mjs` (PR #8) | 4 | Frontend CSS build tooling. |
| `src/app/admin/login/login-form.tsx` (PR #8) | 7 | Admin sign-in interaction. |
| `src/app/admin/login/page.tsx` (PR #8) | 7 | Admin login route. |
| `src/app/admin/logout-button.tsx` (PR #8) | 7 | Admin logout interaction. |
| `src/app/admin/page.tsx` (PR #8) | 8 | Protected admin shell placeholder. |
| `src/app/api/admin/csrf/route.ts` (PR #8) | 7 | CSRF token endpoint. |
| `src/app/api/admin/logout/route.ts` (PR #8) | 7 | Session logout endpoint. |
| `src/app/api/admin/session/route.ts` (PR #8) | 7 | Admin session creation endpoint. |
| `src/app/globals.css` (PR #8) | 4 | Frontend global styles; tokens must follow Phase 3 design system. |
| `src/app/layout.tsx` (PR #8) | 4 | Root frontend layout. |
| `src/app/page.tsx` (PR #8) | 9 | Public homepage placeholder. |
| `src/lib/audit/audit-event.test.ts` (PR #8) | 14 | Audit behaviour test. |
| `src/lib/audit/audit-event.ts` (PR #8) | 8 | Shared append-only audit writer candidate. |
| `src/lib/audit/request-id.ts` (PR #8) | 5 | Cross-request server tracing utility. |
| `src/lib/auth/admin-access.test.ts` (PR #8) | 14 | Authorization unit test. |
| `src/lib/auth/admin-access.ts` (PR #8) | 7 | Active-admin authorization check. |
| `src/lib/auth/admin-session.integration.test.ts` (PR #8) | 14 | Auth emulator integration test. |
| `src/lib/auth/admin-session.ts` (PR #8) | 7 | Session lifecycle implementation candidate. |
| `src/lib/auth/cookie-names.ts` (PR #8) | 7 | Authentication cookie contract. |
| `src/lib/auth/csrf-core.test.ts` (PR #8) | 14 | CSRF behaviour test. |
| `src/lib/auth/csrf-core.ts` (PR #8) | 7 | CSRF core implementation. |
| `src/lib/auth/csrf.ts` (PR #8) | 7 | CSRF integration helper. |
| `src/lib/env.test.ts` (PR #8) | 14 | Environment validation unit test. |
| `src/lib/env.ts` (PR #8) | 5 | Server environment validation. |
| `src/lib/firebase/admin.ts` (PR #8) | 5 | Server-only Firebase Admin initialization. |
| `src/lib/firebase/client.ts` (PR #8) | 4 | Browser Firebase client initialization. |
| `src/lib/firebase/firestore.rules.test.ts` (PR #8) | 14 | Firestore rules emulator test. |
| `src/lib/security/admin-session-rate-limit.ts` (PR #8) | 7 | Admin session abuse protection. |
| `src/lib/security/firebase-emulator.integration.test.ts` (PR #8) | 14 | Firebase emulator integration tests. |
| `src/lib/security/idempotency-core.test.ts` (PR #8) | 14 | Idempotency unit tests. |
| `src/lib/security/idempotency-core.ts` (PR #8) | 5 | Reusable server transaction/idempotency primitive. |
| `src/lib/security/idempotent-transaction.ts` (PR #8) | 5 | Server transaction wrapper. |
| `src/lib/security/rate-limit-core.test.ts` (PR #8) | 14 | Rate-limit unit tests. |
| `src/lib/security/rate-limit-core.ts` (PR #8) | 7 | Rate-limit decision logic. |
| `src/test/emulator-guard.ts` (PR #8) | 14 | Guard preventing integration tests against non-demo projects. |
| `tsconfig.json` (PR #8) | 4 | TypeScript compiler configuration. |
| `vitest.config.ts` (PR #8) | 4 | Default unit-test runner config; must exclude integration suites. |
| `vitest.emulator.config.ts` (PR #8) | 14 | Emulator integration test runner config. |
| `vitest.rules.config.ts` (PR #8) | 14 | Firestore rules test runner config. |
| `README.md` (PR #10) | 0 | UX proposal branch project overview update. |
| `docs/PROJECT_STATUS.md` (PR #10) | 0 | UX proposal branch status update. |
| `docs/ROADMAP.md` (PR #10) | 0 | UX proposal branch roadmap update; superseded by approved roadmap. |
| `docs/UX_ARCHITECTURE.md` | 2 | Accepted Phase 2 information architecture, journeys, screen inventory and interaction contracts; frozen after Phase 2 acceptance. |
| `docs/PHASE_2_UX_WIREFRAMES.md` | 2 | Accepted low-fidelity structural wireframes and responsive composition; frozen after Phase 2 acceptance. |
| `docs/PHASE_2_UX_ACCEPTANCE.md` | 2 | Phase 2 Engineering/Product/Experience criteria, task scenarios and verification boundaries; frozen after Phase 2 acceptance. |
| `docs/UX_ARCHITECTURE.md` (PR #10 historical branch) | 2 | Original candidate superseded by the accepted main-branch Phase 2 version; stale PR status updates excluded. |

**Inventory scope:** The 23-file main-branch count is the Phase 0 audit snapshot, before Phase 1/2 planning documents were added. PR #8 had 56 changed paths and PR #10 had 4 changed paths at the time of the static audit. Repeated paths across refs are intentionally listed separately because each branch contains a different version of the same path. PR #8 remains an unmerged implementation candidate; PR #10 was superseded and closed without merge.


## Phase 3 owned design-system documents

| File | Primary owner | Consumers / boundary |
|---|---:|---|
| `docs/DESIGN_SYSTEM.md` | 3 | Phase 4 frontend foundation and all later UI phases; visual tokens/component contracts only, no implementation |
| `docs/PHASE_3_DESIGN_ACCEPTANCE.md` | 3 | Phase 4 handoff and Phase 14 verification planning; records evidence boundary and delegated acceptance |

Phase 3 owns the visual contract. Phase 4 owns token/component implementation files. Phase 2 UX architecture and wireframes remain frozen inputs; Phase 3 does not rewrite their journeys or screen inventory. The approved original logo remains an owner-supplied asset gate (D-304).


## Phase 4 frontend foundation ownership

| File / group | Primary owner | Boundary |
|---|---:|---|
| package.json, package-lock.json, .nvmrc, tsconfig.json, next-env.d.ts | 4 | Runtime, exact dependency graph and TypeScript configuration |
| next.config.ts, eslint.config.mjs, playwright.config.ts, vitest.config.mjs | 4 | Frontend framework, lint and test harness |
| .github/workflows/frontend-ci.yml | 4 | Frontend CI workflow; later shared CI expansion requires regression review |
| src/app/layout.tsx, globals.css, system-states.css, src/app/(public)/** | 4 | Root document, Phase 3 token integration and temporary public preview route boundary |
| src/components/ui/primitives.tsx and primitives.module.css | 4 | Generic UI primitive implementation; visual contract remains governed by Phase 3 |
| src/components/ui/primitives.test.tsx, src/test/setup.ts, e2e/smoke.spec.ts | 4 | Frontend foundation tests |
| docs/FRONTEND_ARCHITECTURE.md, docs/PHASE_4_FRONTEND_ACCEPTANCE.md | 4 | Frontend architecture and phase acceptance evidence |

PR #8 remains an unmerged candidate. Phase 4 reimplements only the frontend foundation subset; its auth/session, Firebase, audit, idempotency and server utilities remain held for their owning Phases 5–8. Do not copy them into Phase 4.


## Phase 5 backend/server implementation ownership

| File / group | Primary owner | Boundary |
|---|---:|---|
| `src/server/runtime.ts` | 5 | Runtime guard for server-only modules; no browser API or UI dependency |
| `src/server/http/**` | 5 | Request context, bounded JSON parsing, typed API errors and transport wrapper; no business or persistence logic |
| `src/server/architecture.test.ts`, `src/server/http/http.test.ts` | 5 | Server foundation and import-boundary tests; Node test environment |
| `scripts/check-server-boundaries.mjs` | 5 | Static client/server import graph check |
| `docs/PHASE_5_BACKEND_ARCHITECTURE.md`, `docs/PHASE_5_BACKEND_ACCEPTANCE.md` | 5 | Phase 5 server contract and evidence |
| `docs/ARCHITECTURE.md` | 5 | System/backend architecture contract; frontend contracts remain Phase 4-owned |
| `package.json` server-boundary script entry | 5 (shared file change) | Adds a script only; no dependency graph or lockfile change |
| `.github/workflows/frontend-ci.yml` boundary-check step | 5 (shared CI change) | Minimal Phase 5 check added to Phase 4 CI; full existing suite remains required |
| `README.md`, `docs/PROJECT_STATUS.md`, governance registers | 0 | Status/ownership/freeze/decision records only |

Phase 5 was accepted and merged through PR #19 at `f370cada41620cd5328673e1b9bcfc48e0717fdb`; its implementation files are frozen under `docs/FILE_FREEZE_REGISTER.md`. Phase 6 owns the logical Firestore schema, relationship/query/index contracts, transaction/idempotency design, migrations and recovery architecture. Phase 7 owns identity and security enforcement. Phase 8 owns shared persistence adapter primitives; feature phases own their domain repositories and services.


## Phase 6 database and persistence architecture ownership

| File | Primary owner | Boundary |
|---|---:|---|
| `docs/PHASE_6_DATABASE_ARCHITECTURE.md` | 6 | Accepted logical data/persistence architecture; no deployment or runtime claim |
| `docs/PHASE_6_DATABASE_ACCEPTANCE.md` | 6 | Phase 6 acceptance criteria and evidence boundary |
| `docs/DATABASE_SCHEMA.md` | 6 | Logical Firestore collection/entity/field catalogue; feature-owned collections created only by their owning phase |
| `docs/DATA_MODEL_REVIEW.md` | 6 | Relationships, snapshots, immutable events, projections and integrity invariants |
| `docs/QUERY_CATALOGUE.md` | 6 | Screen-driven query shapes and index governance; composite indexes added with implemented queries |
| `firestore.indexes.json` | 6 (manifest contract) | Keep empty until an implemented query requires a validated composite index |
| `firebase.json` Firestore config | 6/15 shared boundary | Local emulator/database config only; permanent region remains blocked pending owner approval |
| `firestore.rules` | 7 | Phase 6 preserves default-deny; Phase 7 owns all rule changes and emulator security tests |


### Phase 7 post-acceptance security regression reopening — 24 December 2026

- Reopened `src/lib/security/admin-session-rate-limit.ts` and `src/lib/auth/admin-session.integration.test.ts` to fix a retry-order race in the durable session exchange limiter.
- Root cause: `nowMs` was captured before entering Firestore's retryable transaction. If an earlier request retried after a later request committed, the stale timestamp could be earlier than `windowStartedAt`; the rate-limit core then reset the window and lost a count.
- Fix: sample time inside each transaction callback attempt and clamp it to at least the persisted window start. The emulator regression test now runs ten concurrent requests, asserts the durable count is exactly ten, and verifies subsequent requests are rejected.
- This was a targeted security-defect reopening, not a scope or policy change. PR #29 merged as `bacb791e35bef038f4421259f2a36d8dfad74bb4`; PR-head CI #51592199645 and post-merge main CI #51592493470 passed. Both files are re-frozen.

## Phase 8 shared business platform ownership

| File / group | Primary owner | Boundary |
|---|---:|---|
| `docs/PHASE_8_SHARED_PLATFORM_ARCHITECTURE.md`, `docs/PHASE_8_ACCEPTANCE.md` | 8 | Shared platform architecture, acceptance and verification evidence |
| `src/components/admin/**` | 8 | Protected admin shell and shared navigation; no domain data rules |
| `src/lib/platform/**` | 8 | Platform schemas, normalization, pagination, idempotency, counters, customer/enquiry services and activity events |
| `src/app/api/admin/customers/**`, `src/app/api/admin/enquiries/**` | 8 | Thin Node.js Route Handlers guarded by Phase 7; no business logic in handlers |
| `src/app/admin/**` Phase 8 pages/forms | 8 | Customers/enquiries screens; preserve /admin/login and Phase 7 auth lifecycle |
| `src/lib/audit/**` | 8 (policy consumer; Phase 7 security contract) | Append-only audit writes; any reopening must preserve existing Phase 7 event shape and tests |
| `firestore.indexes.json` | 6 (manifest contract; Phase 8 query-driven changes) | Add only exact indexes required by implemented Phase 8 queries; emulator is not index validation |
| `firestore.rules` | 7 | Remains default-deny; Phase 8 must not grant browser access |
| `vitest.emulator.config.mts`, emulator integration suite and CI job | 7 (shared security CI; Phase 8 adds scoped tests) | Keep demo-project guard, read-only workflow permissions and default unit isolation |
| `package.json`, `package-lock.json`, frontend CI | 4 (shared foundation) | Reopen only if a justified dependency/CI change is necessary; preserve exact lock, audits and all existing checks |

## Phase 7 authentication and security ownership

| File / group | Primary owner | Boundary |
|---|---:|---|
| `docs/ADMIN_AUTH_DESIGN.md`, `docs/PHASE_7_SECURITY_ARCHITECTURE.md`, `docs/PHASE_7_SECURITY_ACCEPTANCE.md` | 7 | Identity/session design, threat boundaries and phase evidence; no production configuration claim |
| Firebase client/Admin initialization | 7 | Auth client and server-only Admin SDK; emulator/production separation |
| Admin login, session, CSRF, logout, protected route/API | 7 | Session lifecycle and centralized authorization; consume Phase 5 bounded parser |
| Admin allowlist/provision/disable/revoke and security audit | 7 | Exactly two owner-provisioned admins; server-authoritative identity and audit |
| `firestore.rules`, future `storage.rules` | 7 | Default-deny/narrow tested policy; no public expansion before feature phase |
| Auth/Firestore emulator tests/config | 7 | Explicit demo-project execution; excluded from default unit suite |
| Phase 7 CI steps/scripts | 7 (shared CI) | Read-only emulator job, dependency audits and tracked-file credential-pattern scan; preserve npm ci and contents:read permissions |
| `package.json`, `package-lock.json` | 4 (shared-file change requested by 7) | Exact dependency pins and reproducible lock; full CI required |
| `.github/workflows/frontend-ci.yml` | 4 (shared-file change requested by 7) | Bounded read-only emulator job plus dependency/credential checks with regression verification |

Phase 7 design and source are merged to canonical `main` through PR #25 as `d4a9c5427fba73a7c10c377cd39e31d177d7531e`. Phase 7 is accepted for the repository security-foundation scope. PR #8 remains a historical, unmerged candidate and is not the delivery branch.


### Phase 7 shared-file reopening record

- `next.config.ts` is Phase 4-owned. Phase 7 reopened it minimally to add production-only HSTS (`max-age=31536000`) because this is a baseline transport-security control. The existing security headers were preserved; Playwright asserts HSTS; all 6 browser tests passed on PR-head and post-merge main CI run #51055180328. File re-frozen after acceptance.
- `.gitignore` is Phase 0/4 shared hygiene; Phase 7 added only the explicit `.env.emulator.example` exception so the safe demo-only template can be committed. No secret or local env file is tracked.
- `package.json`/lock and `.github/workflows/frontend-ci.yml` were minimally reopened for exact Firebase dependencies, reproducible lock and read-only emulator CI job. Preserve Phase 4 lint/type/build/browser checks and read-only permissions; PR-head and post-merge main CI passed clean npm ci, audits, credential-pattern scan, emulator, unit and browser tests.
- `src/components/ui/primitives.tsx` was minimally reopened to fix an accessible-name separator regression exposed by Phase 7 CI (`Phone numberRequired` → `Phone number Required`). This is a whitespace-only correction to the Phase 4-owned shared TextField; 36 unit/component tests and all 6 Playwright tests passed on PR-head and post-merge main CI; file re-frozen.
- `e2e/smoke.spec.ts` was minimally reopened after Phase 7 Playwright CI showed its homepage test was still looking for administrator login fields on the public root route. Those stale focus assertions were removed; dedicated skip-link and `/admin/login` tests remain. All 6 Playwright tests passed on PR-head and post-merge main CI; file re-frozen.
- `.github/workflows/frontend-ci.yml` was minimally reopened again to add a tracked-file credential-pattern scan to the validate job. It passed on PR-head and post-merge main CI. It complements targeted changed-file review and does not replace GitHub Secret Protection or a full history-aware secret scanner.


## Phase 8 path-level ownership and shared-file reopening record

| Path / group | Primary owner | Boundary / evidence |
|---|---:|---|
| `src/components/admin/admin-shell.tsx`, `admin-forms.tsx`, `admin-form-utils.ts`, `forms.module.css` | 8 | Protected admin composition and forms only; client components use guarded APIs, never Firebase Admin. Mutation forms reuse an idempotency key for same-payload retries. |
| `src/app/admin/page.tsx`, `src/app/admin/customers/**`, `src/app/admin/enquiries/**`, `workspace.module.css` | 8 | Dashboard, customer and enquiry screens; each page calls the Phase 7 server page guard. |
| `src/app/api/admin/customers/**`, `src/app/api/admin/enquiries/**`, `src/app/api/admin/follow-ups/**`, `src/app/api/admin/attachments/route.ts` | 8 | Guarded Node.js APIs; use Phase 7 `withAdminApi`, Phase 5 bounded JSON and idempotency for mutations. |
| `src/lib/platform/**` | 8 | Server-only platform schemas, services, cursor/idempotency/reference primitives, private attachment metadata and emulator tests. |
| `firestore.indexes.json` | 6 (Phase 8 query-driven reopening) | Exact indexes for customer/enquiry lists, contacts/locations, communications, activity, follow-ups and attachment metadata; production index readiness remains separately verified. |
| `src/lib/audit/audit-event.ts` | 7 (Phase 8 transaction helper reopening) | Added transaction-aware append helper; existing audit schema/security boundary retained. |
| `src/server/http/handler.ts`, `src/lib/auth/with-admin-api.ts` | 5 / 7 respectively (Phase 8 route-context reopening) | Forward optional Next.js dynamic route context without changing request IDs, no-store, CSRF, Origin, active-admin or safe-error behavior; covered by HTTP regression test. |
| `vitest.emulator.config.mts` | 7 (Phase 8 suite addition) | Adds Phase 8 platform integration suite while preserving explicit demo-project guard and default unit-suite isolation. |
| `e2e/smoke.spec.ts` | 4 (Phase 8 regression addition) | Adds anonymous redirect checks for protected customer/enquiry pages; existing public and login smoke coverage retained. |
| `docs/PHASE_8_*`, `docs/PROJECT_STATUS.md`, `docs/BACKLOG.md`, `README.md` | 8 (README owner 0) | Scope, evidence and current phase status; update after merge and post-merge CI. |

## Phase 9 path-level ownership (active branch)

| Path / group | Primary owner | Boundary |
|---|---:|---|
| `src/app/(public)/**`, `src/components/public/**`, `src/features/public-catalogue/**`, `src/features/public-enquiries/**` | 9 | Public routes, static verified product content, accessible navigation/gallery/form; no admin or Firebase client access. |
| `src/app/api/public/enquiries/route.ts`, `src/lib/public-enquiries/**` | 9 | Anonymous intake route, strict schema, trusted-proxy resolver, anti-abuse/idempotency and server-only persistence command. |
| `src/app/robots.ts` | 9 | Index public content; disallow admin/API. No canonical URL or sitemap until domain approval. |
| `.env.example` | 5 (Phase 9 runtime configuration reopening) | Document trusted proxy hops, HMAC secret and TTL readiness variables only; no real secret values. |
| `src/app/admin/enquiries/[enquiryId]/page.tsx`, `src/app/admin/enquiries/page.tsx` | 8 (Phase 9 minimal integration reopening) | Render Website source and safe public contact snapshot fields in the protected admin UI; preserve Phase 7 page guard and Phase 8 service boundaries. |
| `src/server/http/errors.ts` | 5 (Phase 9 minimal shared response reopening) | Add safe 503 Service Unavailable mapping for fail-closed missing proxy/secret config; preserve existing error contract. |
| `firestore.indexes.json` | 6 (Phase 9 TTL policy reopening) | Add TTL field overrides for `publicRateLimits.expiresAt` and `publicEnquiryIdempotency.expiresAt`; no query index is needed. |
| `vitest.config.mjs`, `vitest.emulator.config.mts`, `e2e/smoke.spec.ts` | 4 / 7 / 4 respectively (Phase 9 test expansion) | Resolve `@` and test-only `server-only` shim for public route/unit tests; include isolated public-enquiry emulator and public route/browser coverage without changing test isolation. |
| `docs/PHASE_9_*`, `docs/PROJECT_STATUS.md`, `docs/BACKLOG.md`, `docs/DECISIONS.md`, `README.md` | 9 (README owner 0) | Phase scope, decisions, evidence, status and acceptance. |

### Phase 9 shared-file reopening rationale
- Phase 8 admin enquiry detail/list pages are reopened only to make website-origin contact snapshot fields visible to administrators; no new admin workflow is introduced.
- Phase 5 API error contract is reopened only to return a safe 503 when trusted proxy/secret configuration is missing; existing error codes and safe response shape remain unchanged.
- Phase 6 index manifest is reopened only to declare TTL for public rate-limit windows; it does not enable public Firestore access.
- Phase 4 public route group/layout/page and skip-link stylesheet were reopened to replace the internal development preview with the public site while preserving the skip link; admin routes remain separate.
- Phase 4 unit test harness `vitest.config.mjs` was reopened only to add source alias and the existing test-only `server-only` shim; test isolation and suite selection remain unchanged.
- Phase 4/7 browser/emulator harnesses were reopened only to add public route and isolated public-enquiry tests; demo-project guards and default suite separation remain unchanged.
- `src/app/(public)/layout.tsx`, `page.tsx` and `public.module.css` (Phase 4) were reopened to replace the internal preview with the public site and preserve the accessible skip link.
- `src/server/http/errors.ts` (Phase 5) was reopened only to map a safe `SERVICE_UNAVAILABLE` response for unconfigured public intake.
- `firestore.indexes.json` (Phase 6) was reopened only for TTL policies on public rate-limit/idempotency records; `firestore.rules` stayed default-deny.
- `vitest.config.mjs` (Phase 4) and `.env.example` (Phase 5) were reopened for the unit-test alias and documented blank runtime settings; no secret values were added.

### Shared-file reopening details

- `src/server/http/handler.ts` (Phase 5) and `src/lib/auth/with-admin-api.ts` (Phase 7) were reopened minimally to forward Next.js dynamic route context to guarded handlers. The authorization sequence and HTTP response contract remain unchanged; `src/server/http/http.test.ts` verifies context forwarding.
- `src/lib/audit/audit-event.ts` (Phase 7) was reopened to add `appendAuditEventInTransaction`, so Phase 8 business mutations commit audit and activity records atomically. The existing audit event fields and secret-exclusion policy are preserved.
- `firestore.indexes.json` (Phase 6) was reopened only for composite indexes required by the implemented bounded queries. Emulator tests verify query behaviour but do not establish production index deployment/readiness.
- `vitest.emulator.config.mts` (Phase 7) was reopened only to include the Phase 8 integration suite; explicit demo-project/Auth/Firestore-host checks and separation from default unit tests remain.
- `e2e/smoke.spec.ts` (Phase 4) was reopened only to assert anonymous redirects for the new protected Phase 8 pages.
- No dependency manifests, lockfile, Firebase project configuration, Firestore Rules, Storage Rules, live Firebase settings or production resources were changed by Phase 8.

**Phase 8 ownership status:** Accepted and frozen after PR #26 merge `02c8767ff0da7b30686f4f0ab88304a3a2ad80ef` and post-merge main CI #51089968164. Shared-file reopenings are closed with regression evidence. Reopen only for a demonstrated defect or approved requirement/architecture change.

**Phase 9 ownership status:** Accepted and frozen after PR #27 merge `6201580fb8aef7aac289cfa3d4dd30a5bcb9c56a` and post-merge main CI #51352324740. All Phase 9 shared-file reopenings are closed with regression evidence. Reopen only for a demonstrated defect or approved requirement/architecture change.

## Phase 10 path-level ownership

| Path / group | Primary owner | Boundary / evidence |
|---|---:|---|
| `src/lib/operations/**` | 10 | Server-only CRM/quote/order/production schemas, lifecycle domain rules, transactional services and unit/emulator tests. |
| `src/app/api/admin/operations/route.ts` | 10 | Guarded operations command/list API; all private mutations use Phase 7 wrapper and Phase 8 idempotency/audit primitives. |
| `src/app/admin/quotes/**`, `orders/**`, `production/**` | 10 | Protected quote/order/production list and detail screens. |
| `src/components/admin/operations-forms.tsx` | 10 | Accessible progressive command forms with stable idempotency and inline feedback. |
| `src/components/admin/admin-shell.tsx`, `src/app/admin/page.tsx` | 8 (Phase 10 navigation reopening) | Adds Quotes, Orders and Production navigation/cards only; preserve Phase 8 authentication and layout contract. |
| `src/app/admin/customers/**`, `src/app/admin/enquiries/**` | 8/9 (Phase 10 workflow reopening) | Duplicate review/merge, enquiry transitions/assignment, feasibility and measurement workflows; existing private data and history contracts preserved. |
| `src/lib/platform/schemas.ts`, `service.ts`, `src/components/admin/admin-forms.tsx` | 8 (Phase 10 additive reopening) | Location-specific contact details; existing customer/contact/location API contracts remain backward-compatible. |
| `firestore.indexes.json` | 6 (Phase 10 query-driven reopening) | Composite indexes only for shipped Phase 10 lists and histories. Emulator coverage does not prove production index deployment. |
| `vitest.emulator.config.mts`, `e2e/smoke.spec.ts` | 7/4 (Phase 10 suite reopening) | Add Phase 10 emulator suite and anonymous redirects; preserve explicit demo-project guard and existing public smoke tests. |
| `docs/PHASE_10_*`, `docs/PROJECT_STATUS.md`, `docs/BACKLOG.md`, `docs/DECISIONS.md` | 10 | Phase 10 architecture, acceptance, decisions and verified progress. |

**Phase 10 acceptance:** accepted and merged to canonical `main` as `91262d5d61ff761b4d54225b2b4ef2f8ba870dd9`. PR-head CI #51590359182 and final post-merge main CI #51592493470 passed after the targeted Phase 7 rate-limit fix in PR #29. Phase 10-owned files are frozen; shared Phase 4/6/7/8/9 files reopened for this phase have been re-frozen after regression verification. Any future change requires an explicit reopening record and impact analysis.

### Phase 10 shared-file reopening details

- Phase 8 platform schema/service/forms were reopened additively for location contact name/phone/email. Customer references remain internal Firestore IDs; no human-readable customer numbering is activated without owner approval. No pre-2027 customer number is fabricated; no production records are backfilled.
- Phase 8 admin shell/dashboard and Phase 8/9 customer/enquiry pages were reopened only to expose Phase 10 workflows; page guards and existing communication/activity/follow-up interfaces remain.
- Phase 6 Firestore index manifest was reopened for quote versions/decisions, order item/fulfilment/event histories, enquiry status history, chimney measurements and pending specification changes.
- Phase 7 emulator harness and Phase 4 browser smoke test were reopened to include Phase 10 integration coverage and protected route redirects.
- No Firebase Rules, Storage Rules, package manifests, lockfile, project ID, production region, billing, secrets, live data or production resources changed.


## Phase 11 — finance planning ownership (implementation not started)

| File / group | Primary owner | Current status / change rule |
|---|---|---|
| `docs/PHASE_11_ARCHITECTURE.md`, `docs/PHASE_11_ACCEPTANCE.md` | Phase 11 | Planning baseline merged through PR #30 as `6b0c974aac4ed5958b9b994a239f82aebb1a867a`; do not mark implementation accepted. Reopen for accountant/owner-approved configuration or demonstrated architecture defect; preserve the external approval gate. |
| `src/lib/finance/**`, finance API routes, admin finance screens and finance-specific tests | Phase 11 | Not created. Before implementation, map exact paths, schemas, queries, ownership and dependencies from the approved accountant configuration. |
| `docs/DATABASE_SCHEMA.md`, `docs/QUERY_CATALOGUE.md`, `firestore.indexes.json` | Phase 6 contract owner; Phase 11 consumer | No Phase 11 change yet. Any future schema/query/index amendment requires a documented minimal reopening, actual shipped query, migration/security review and regression validation. |
| `src/lib/auth/**`, `src/lib/audit/**`, shared idempotency/counters and admin shell | Existing Phase 7/8/5 owners | Consume stable contracts. Reopen only for demonstrated finance integration need; document impact and run full shared regression. |
| `firestore.rules`, Storage Rules and production configuration | Phase 7 / Phase 15 | No finance changes or production provisioning authorized. Preserve default-deny and owner-controlled deployment boundary. |

No application implementation, finance data, Firestore collection/index/rule or dependency was added in this planning scope.


### Phase 11 withdrawal of delegated numbering approval — documentation reopening (24 December 2026)

- Reopened the seven Phase 11/shared governance documents listed in `docs/FILE_FREEZE_REGISTER.md` to record the owner's withdrawal of D-318 under D-319. The four proposed number formats are unapproved and inactive; explicit owner approval is required before implementation/activation.
- Accountant confirmation of numbering sequence, cancellation, retention and applicable document rules remains a separate requirement. No application source, test code, schemas, indexes, Firestore/Storage rules, dependencies, credentials, financial records or cloud resources changed. Re-freeze after PR merge and successful post-merge CI.

### Phase 11 scope documentation reopening — 24 December 2026

- Owner-directed cleanup removed the deferred future capability from current product requirements, Phase 11 workflows, architecture, acceptance criteria and approval checklist. Its future-only record remains in `docs/DECISIONS.md` D-317.
- Minimal documentation-only reopening touched `README.md`, `docs/PROJECT_STATUS.md`, `docs/PHASE_11_ACCEPTANCE.md`, `docs/PHASE_11_ARCHITECTURE.md`, `docs/PHASE_11_ACCOUNTANT_APPROVAL_PACK.md`, `docs/PROJECT_REQUIREMENTS.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/MASTER_PROJECT_PLAN.md`, `docs/ROADMAP.md`, `docs/QUERY_CATALOGUE.md`, `docs/SECURITY.md`, `docs/DATA_MODEL_REVIEW.md`, `docs/DESIGN_SYSTEM.md`, `docs/PHASE_1_SYSTEM_BLUEPRINT.md`, `docs/PHASE_3_DESIGN_ACCEPTANCE.md`, `docs/PHASE_6_DATABASE_ARCHITECTURE.md`, `docs/PHASE_10_ARCHITECTURE.md`, `docs/BACKLOG.md`, `docs/DECISIONS.md` and `docs/FILE_FREEZE_REGISTER.md`.
- No application source, test code, schemas, indexes, Firestore/Storage rules, dependencies, credentials, financial records or cloud resources changed. PR #36 merged as `9210d84d778203a1af6d5656f27f8f6d6c45a55f`; PR-head and post-merge main CI run #51608945654 passed both required jobs. Re-frozen for this documentation-only scope.


### Phase 11 readiness audit — 25 December 2026

| File / group | Primary owner | Boundary |
|---|---:|---|
| `docs/PHASE_11_READINESS_AUDIT.md` | 11 | Repository inventory, confirmed facts, unresolved owner/accountant gates, technical guardrails and feature implementation sequence. Documentation only; not finance policy or acceptance evidence. |
| `docs/PHASE_11_ARCHITECTURE.md`, `docs/PHASE_11_ACCEPTANCE.md`, `docs/PROJECT_STATUS.md`, `README.md` | 11 / project governance | Reopened minimally to link the readiness audit and clarify feature-specific blockers; no earlier phase implementation changed. |
| `docs/FILE_OWNERSHIP.md`, `docs/FILE_FREEZE_REGISTER.md` | Project governance | Reopened to record the Phase 11 audit file and this minimal documentation change. |


### Phase 11 operational bookkeeping scope clarification — 26 December 2026

| File / item | Owner | Status / change rule |
|---|---|---|
| `docs/PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md` | Phase 11 | New authoritative current-scope specification for internal operational bookkeeping; no statutory/tax feature permission. |
| `docs/CURRENT_TASK.md` | Project governance / current phase | New continuity record; update after each meaningful Phase 11 batch. |
| `docs/PHASE_11_ARCHITECTURE.md`, `docs/PHASE_11_ACCEPTANCE.md`, `docs/PHASE_11_READINESS_AUDIT.md`, `docs/PHASE_11_ACCOUNTANT_APPROVAL_PACK.md` | Phase 11 | Reopened minimally to make the owner-directed scope authoritative and separate current work from future professional-compliance gates. Implementation remains unstarted. |
| `README.md`, `docs/ROADMAP.md`, `docs/PROJECT_STATUS.md`, `docs/BACKLOG.md`, `docs/DECISIONS.md` | Project governance / Phase 11 | Reopened minimally to reconcile status, scope and dependencies; no Phase 0–10 implementation changed. |
| `docs/PROJECT_REQUIREMENTS.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/MASTER_PROJECT_PLAN.md`, `docs/QUERY_CATALOGUE.md` | Earlier phase-owned shared planning contracts | Reopen only as needed to align current Phase 11 scope; preserve historical formal-accounting designs as deferred context and document regression/traceability impact. |

**Impact:** Documentation-only scope change. No application source, accepted Phase 0–10 implementation, Phase 6 deployed schema, Firestore rules/indexes, financial data, dependencies, secrets, Firebase resources, billing or production settings changed. Owner confirmed project-wide INR only, whole rupees, precision 0 (no paise) on 26 December 2026. D-322 requires a controlled reopening of Phase 10 currency-dependent code/tests and a Phase 6 schema compatibility review before implementation. Re-freeze documentation only after PR-head and post-merge CI pass.


### Earlier-phase planning contract reopening for Phase 11 scope — 26 December 2026

- `docs/PROJECT_REQUIREMENTS.md` (Phase 1 requirements owner): added a current-scope precedence note to the finance section; the older invoice/formal-accounting requirements are explicitly deferred, not deleted.
- `docs/REQUIREMENTS_TRACEABILITY.md` (project traceability): retained historical FIN-01–FIN-10 rows and added current operational FIN-11–FIN-18 acceptance rows. Current and deferred scope are distinguishable.
- `docs/MASTER_PROJECT_PLAN.md` (project master-plan owner): added a top-level Phase 11 scope authority note and marked the old Module F formal-accounting design as deferred.
- `docs/QUERY_CATALOGUE.md` (Phase 6 query-contract owner): added a current-scope precedence note; old invoice/receipt/allocation query ideas remain future-only. No index or query implementation changed.

These are minimal documentation reopenings required to prevent conflicting planning records. No earlier-phase implementation or Phase 6 logical schema was changed. Re-run documentation/CI regression and re-freeze after merge.
