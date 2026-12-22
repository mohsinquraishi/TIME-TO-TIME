# Time To Time — File Ownership and Change-Control Register

**Status:** Proposed governance baseline under the owner-approved roadmap  
**Applies to:** Canonical repository `mohsinquraishi/TIME-TO-TIME`

## Purpose

Reduce avoidable rework by assigning every file or file group one primary owner phase. Other phases should consume stable interfaces rather than repeatedly rewriting shared files.

This register defines intended ownership. It does not claim that proposed directories or files already exist. Exact path-level assignments must be completed against the implementation tree when Phase 0 audit is refreshed and Phase 4 frontend / Phase 5 backend architecture are approved.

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


## Phase 7 file ownership additions

| File / area | Primary owner | Notes |
|---|---|---|
| `docs/PHASE_7_SECURITY_ARCHITECTURE.md` | Phase 7 | Threat model and auth/security implementation contract |
| `docs/PHASE_7_SECURITY_ACCEPTANCE.md` | Phase 7 | Verification evidence and acceptance boundary |
| `src/lib/firebase/**` | Phase 7 | Firebase client/Admin initialization and environment guards; no privileged client imports |
| `src/lib/auth/**` | Phase 7 | Session, active-admin allowlist, CSRF and cookie lifecycle |
| `src/lib/security/**` | Phase 7 | Auth-specific rate limiting and security helpers |
| `src/lib/audit/**` | Phase 7 foundation; shared thereafter | Server-authored security events; later business audit extensions require compatibility review |
| `src/app/api/admin/**` | Phase 7 | Authentication/session/CSRF/logout/provisioning security endpoints only |
| `src/app/admin/login/**`, `src/app/admin/**` | Phase 7 foundation | Login and protected shell only; business modules remain later-phase owned |
| `firestore.rules`, `storage.rules` (if introduced) | Phase 7 | Default-deny rules and emulator test coverage; do not provision/deploy here |
| `vitest.config.ts`, emulator test configs, `package.json`, `package-lock.json`, CI workflow | Shared / Phase 7 change owner | Reopen minimally with clean-install and full regression evidence; preserve Phase 4/5 contracts |


| `docs/ADMIN_PROVISIONING_RUNBOOK.md` | Phase 7 | Owner-controlled manual setup/disablement; identities and execution remain blocked |
| `src/lib/auth/cookie-options.ts` and tests | Phase 7 | Shared strict cookie policy and production/development assertions |


**Controlled Phase 6 schema reopen (Phase 7 security dependency):** `docs/DATABASE_SCHEMA.md` was minimally extended with `admins.sessionVersion`, `admins/{uid}/sessions/{sha256(cookie)}` and transactional session-exchange rate-limit fields on the admin document. This is required to revoke one session on logout and invalidate all older sessions on admin disablement without adding new root collections. No business entities, financial fields, indexes or query catalogue entries were changed. Re-freeze after Phase 7 acceptance.

| `scripts/provision-admins.mjs` | Phase 7 | Dry-run by default; owner-gated creation/activation of exactly two allowlist records; no Auth user/password creation |

| `scripts/disable-admin.mjs` | Phase 7 | Owner-approved disablement of either admin by the other; dry-run default; ADC; no public route |


**Controlled Phase 4 CI workflow reopen (Phase 7 security dependency):** `.github/workflows/frontend-ci.yml` was minimally extended with a full dependency audit gate (`npm audit --audit-level=moderate`) immediately after clean lockfile installation. This is required to detect high/critical vulnerabilities across production and development dependency trees before merge. The workflow remains read-only; no secrets, cloud permissions or deployment steps were added. Re-freeze after Phase 7 acceptance.

| `scripts/check-server-boundaries.mjs`, `src/server/architecture.test.ts` | Phase 5 owner; controlled Phase 7 reopen | Detect explicit `server-only` markers and add transitive import-boundary regression fixtures |
| `firebase.json` | Phase 6 local Firebase config; controlled Phase 7 reopen | Adds Auth emulator endpoint for isolated tests; no real project, rules or cloud resources |


**Controlled Phase 6 infrastructure-fact correction (Phase 7 safety dependency):** `.firebaserc` was deleted and the `location` value removed from `firebase.json`; README, FIREBASE_SETUP, PROJECT_STATUS, DECISIONS and PHASE_6_DATABASE_ARCHITECTURE were corrected. The previously tracked Firebase project ID and asia-south1 region had no owner approval or independently verifiable evidence. No project alias or region is selected. This prevents accidental deployment to an unsupported project or irreversible location. All cloud commands now require an explicit owner-approved project ID. Re-freeze these files after Phase 7 closeout.

| `.firebaserc` | Phase 6 local project binding; deleted in Phase 7 | No owner-approved Firebase project ID or default alias exists; require explicit project selection for cloud operations |

| .env.example, .env.emulator.example | Phase 7 | Placeholders and explicit demo emulator configuration only; never commit real project credentials |
| src/test/server-only-mock.ts | Phase 7 | Empty Vitest-only alias target; production Next.js build resolves the real server-only package |
| src/test/setup.ts, vitest.config.ts, vitest.emulator.config.ts, vitest.rules.config.ts | Phase 4 owner; controlled Phase 7 reopen | Isolate unit and emulator suites; prevent Firebase integration tests from running without explicit demo emulator guard |
| e2e/smoke.spec.ts | Phase 4 owner; controlled Phase 7 reopen | Add admin login keyboard, responsive and safe-message browser regression tests |
| docs/FIREBASE_SETUP.md | Phase 6/7 shared | Owner-gated Firebase project setup, no unapproved project ID/region |
| docs/SECURITY.md | Phase 7 | Current security implementation status, evidence and production blockers |
| docs/ADMIN_AUTH_DESIGN.md | Phase 7 historical | Original proposal retained for history; superseded by Phase 7 architecture |
