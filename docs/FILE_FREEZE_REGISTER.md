# Time To Time — File Freeze and Hold Register

**Status:** Active freeze register; Phases 0–10 accepted and merged; Phase 11 planning is documented but implementation is blocked  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`  
**Last reviewed:** 24 December 2026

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
| `firestore.indexes.json` | Phase 6-owned manifest; Phase 8 query indexes and Phase 9 TTL field overrides recorded; production deployment pending | Add only query-backed indexes and explicitly approved TTL fields; do not claim production readiness before deployment verification |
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
| `firebase.json` | Local project/database candidate config; region not approved | Do not treat `asia-south1` as a permanent region choice. No database provisioning before D-310/D-311 approval. |

Phase 6 acceptance does not freeze implementation adapters or feature data: shared persistence adapters are Phase 8; authentication and rules are Phase 7; feature repositories belong to their feature phases. No cloud resource, backup schedule, TTL policy or production data is created by the Phase 6 architecture work.


## Phase 9 public website and enquiries — accepted, merged and frozen

| File / item | Status | Change rule |
|---|---|---|
| `docs/PHASE_9_PUBLIC_WEBSITE_ARCHITECTURE.md`, `docs/PHASE_9_ACCEPTANCE.md` | Accepted and merged via PR #27 `6201580fb8aef7aac289cfa3d4dd30a5bcb9c56a`; PR-head CI #51351801895 and post-merge main CI #51352324740 passed | Frozen after formal Phase 9 acceptance. Reopen only for a demonstrated defect or approved requirement/decision change. |
| `docs/DECISIONS.md` D-162–D-169 | Delegated technical decisions recorded | Preserve confirmed product facts and fail-closed security; owner approval remains required for business/asset/contact/infrastructure gates. |
| `src/app/(public)/**`, `src/components/public/**`, `src/features/public-catalogue/**`, `src/features/public-enquiries/**`, `src/app/robots.ts`, `e2e/public-site.spec.ts` | Phase 9 implementation accepted and merged; 65 unit, 15 browser and 30 emulator tests passed on PR head and main | Frozen. No unapproved assets/contact, pricing, ecommerce, account or external tracking additions. |
| `src/app/api/public/enquiries/route.ts`, `src/features/public-enquiries/**` | Phase 9 public intake accepted and merged; emulator concurrency/idempotency/audit tests passed | Frozen. Server-only, same-origin, bounded, strict validation, trusted proxy, HMAC rate limit, idempotency, atomic audit/activity; production fails closed without verified config. |
| `.env.example` | Phase 5-owned environment template reopened for Phase 9 settings; accepted and frozen | Values remain blank/placeholders only; never commit real proxy settings or HMAC secrets. |
| Admin enquiry list/detail, `src/server/http/errors.ts`, `firestore.indexes.json`, `vitest.config.mjs`, `vitest.emulator.config.mts`, `e2e/smoke.spec.ts` | Phase 4/5/6/7/8 shared files minimally reopened; Phase 9 regression passed | Frozen after Phase 9 acceptance; reopen only for demonstrated defect or approved change. |
| `firestore.rules`, `package.json`, `package-lock.json`, Firebase project configuration | Frozen / unchanged unless evidence requires otherwise | No public client grants, no new dependencies, no live Firebase or billing changes. |

## Phase 7 durable session rate-limit concurrency regression — accepted and re-frozen

| File / item | Status | Change rule |
|---|---|---|
| `src/lib/security/admin-session-rate-limit.ts` | Phase 7-owned security file reopened for a demonstrated retry-order race; PR #29 merged as `bacb791e35bef038f4421259f2a36d8dfad74bb4` | Sample time inside every retryable transaction attempt and prevent window-start rollback; PR-head CI #51592199645 and post-merge main CI #51592493470 passed; re-frozen. |
| `src/lib/auth/admin-session.integration.test.ts` | Phase 7-owned emulator test reopened | Ten concurrent requests, durable count and subsequent rejection verified on PR-head and post-merge main; demo-only emulator guard preserved; re-frozen. |
| `docs/PHASE_7_SECURITY_ACCEPTANCE.md`, `docs/FILE_OWNERSHIP.md` | Accepted regression follow-up evidence | Root cause, fix, test, PR #29 merge and re-freeze recorded. |

## Phase 8 shared business platform — accepted, merged and frozen

| File / item | Status | Change rule |
|---|---|---|
| `docs/PHASE_8_SHARED_PLATFORM_ARCHITECTURE.md`, `docs/PHASE_8_ACCEPTANCE.md` | Scope, architecture and acceptance evidence updated; final PR-head CI run #51089417294 and post-merge main CI #51089968164 passed | Frozen after merge `02c8767ff0da7b30686f4f0ab88304a3a2ad80ef`; PR-head and post-merge main CI passed. Reopen only for a demonstrated defect or approved requirement change. |
| `src/components/admin/admin-shell.tsx`, `admin-forms.tsx`, `admin-form-utils.ts`, `forms.module.css` | Phase 8-owned protected shell/forms; stable retry idempotency keys and inline feedback | Freeze after acceptance; no Firebase Admin imports or unguarded mutations in client components. |
| `src/app/admin/page.tsx`, `src/app/admin/customers/**`, `src/app/admin/enquiries/**`, `workspace.module.css` | Dashboard, customer/enquiry detail and paginated history screens implemented | Every page keeps independent active-admin guard; only Phase 8 modules enabled. |
| `src/app/api/admin/customers/**`, `src/app/api/admin/enquiries/**`, `src/app/api/admin/follow-ups/**`, `src/app/api/admin/attachments/route.ts` | Guarded Node.js APIs implemented; PR-head CI passed | All private routes use `withAdminApi`; POST/PATCH use bounded JSON, CSRF/Origin and idempotency. |
| `src/lib/platform/**` | Server-only customer, contact, location, enquiry, communication, follow-up, attachment metadata, audit/activity, idempotency and counter services; emulator tests pass | Freeze after acceptance; mutations remain transactional, actor-attributed and bounded. |
| `firestore.rules` | Phase 7 frozen default-deny; unchanged | No client read/write grants; all private data remains behind guarded server routes. |
| `firestore.indexes.json` | Phase 6-owned manifest reopened for exact Phase 8 shipped-query indexes | Do not deploy/claim production index readiness until Phase 15 deployment verification; update only with query-backed indexes. |
| `src/lib/audit/audit-event.ts` | Phase 7-owned audit contract minimally reopened for transaction-aware append helper | Preserve existing event schema and secret exclusions; regression verified in emulator suite. |
| `src/server/http/handler.ts`, `src/lib/auth/with-admin-api.ts` | Phase 5/7 wrappers minimally reopened to forward dynamic route context | Preserve request ID, no-store, safe errors, CSRF/Origin and active-admin checks; HTTP regression test passed. |
| `vitest.emulator.config.mts` | Phase 7-owned emulator harness includes Phase 8 suite | Preserve demo-only guard and default test isolation. |
| `e2e/smoke.spec.ts` | Phase 4-owned browser smoke tests include protected Phase 8 page redirects | Preserve existing smoke coverage; 7 Playwright tests passed on PR-head. |
| `package.json`, `package-lock.json`, Firebase project config, Storage Rules | Unchanged by Phase 8 | Remain frozen; no new dependencies, live project changes or storage provisioning. |

### Phase 8 shared-file reopening record

- `src/server/http/handler.ts` (Phase 5) and `src/lib/auth/with-admin-api.ts` (Phase 7): forwarded optional Next.js route context to dynamic guarded routes. Existing auth/CSRF/Origin/request-ID/no-store/error behavior preserved; HTTP context regression test passed.
- `src/lib/audit/audit-event.ts` (Phase 7): added transaction-aware append helper so business mutation, activity event and audit event commit atomically; emulator coverage passed.
- `firestore.indexes.json` (Phase 6): added query-backed indexes for customers, contacts, locations, enquiries, communications, activity, follow-ups and private attachment metadata. Emulator tests do not verify production index deployment.
- `vitest.emulator.config.mts` (Phase 7): added Phase 8 integration suite without changing the demo-project guard or default unit suite.
- `e2e/smoke.spec.ts` (Phase 4): added anonymous redirect checks for protected customer/enquiry pages.
- No Phase 8 change to Firestore Rules, Storage Rules, package manifests, lockfile, Firebase project configuration, production credentials, region, billing or live data.

## Phase 7 authentication and security — accepted, merged and frozen

| File / item | Status | Change rule |
|---|---|---|
| `docs/ADMIN_AUTH_DESIGN.md`, `docs/PHASE_7_SECURITY_ARCHITECTURE.md`, `docs/PHASE_7_SECURITY_ACCEPTANCE.md` | Accepted Phase 7 architecture and evidence; PR #25 merged as `d4a9c5427fba73a7c10c377cd39e31d177d7531e`; main CI #51055180328 passed | Frozen as Phase 7 acceptance records. Reopen only for demonstrated security defect or approved requirement change. |
| `firestore.rules` | Existing default-deny safe baseline retained | Do not relax client access; rule changes require emulator tests. |
| Firebase/Auth/session/CSRF/provisioning modules | Accepted and merged to main via PR #25; PR-head CI #51054460649 and main CI #51055180328 passed | Frozen after verified merge; reopen only for a demonstrated security defect or approved architecture change. PR #8 is historical; do not merge wholesale. |
| Auth/Firestore emulator config/tests | Accepted; 12 tests passed on PR-head and post-merge main CI | Must fail closed outside explicit demo project and stay excluded from default unit suite; keep emulator job read-only. |
| `package.json`, `package-lock.json`, `.github/workflows/frontend-ci.yml` | Phase 4-owned frozen shared files | Reopen minimally for exact Firebase dependencies and emulator CI; preserve read-only permissions, npm ci and full regression. |

Phase 7 repository security foundation is accepted and frozen. No real admin identities, Firebase Console settings, cloud resources, Storage bucket or billing changes were made; production setup remains owner-controlled.


### Phase 7 shared-file reopening record

| File | Reopening | Evidence / rule |
|---|---|---|
| `next.config.ts` | Phase 7 added production-only HSTS without removing existing headers | Playwright assertion passed on PR-head and post-merge main CI; file re-frozen. |
| `.gitignore` | Added explicit `!.env.emulator.example` exception only | Required to commit non-secret demo emulator template; all other `.env.*` remain ignored. |
| `package.json` / `package-lock.json` | Added exact Firebase/Auth/Zod/rules-test/CLI dependencies and regenerated lock | Lock refresh workflow completed and `npm audit --audit-level=high` passed; clean npm ci and full CI on final head remain pending. |
| `.github/workflows/frontend-ci.yml` | Added a separate read-only Auth/Firestore emulator job using JDK 25, tracked-file credential-pattern scan, and production dependency audit | Final PR-head run #51054460649 passed both jobs; preserve contents:read permissions; PR-head and post-merge main CI passed. |
| `src/components/ui/primitives.tsx` | Phase 7 reopened the Phase 4-owned shared TextField label to add a literal accessible-name separator between label and Required/Optional status | CI exposed a failing existing accessibility query because adjacent spans collapsed into `Phone numberRequired`. Minimal whitespace-only correction; component tests and full browser regression passed on PR-head and post-merge main CI; file re-frozen. |
| `e2e/smoke.spec.ts` | Phase 7 reopened the Phase 4-owned browser smoke test to remove stale assumptions that the public homepage contains admin login fields | CI showed the root route is the internal public preview and admin sign-in is a separate `/admin/login` route. Dedicated skip-link and login-route tests passed on PR-head and post-merge main CI; file re-frozen. |

## Phase 10 CRM, quotations, orders and production — accepted and frozen

| File / item | Status | Change rule |
|---|---|---|
| `.github/workflows/frontend-ci.yml` | Phase 4-owned shared CI file, minimally reopened by Phase 10 | Fixed tracked-file credential scan argument parsing (`git grep -e`); PR-head CI run #51590359182 and final post-merge main CI run #51592493470 passed after PR #29; shared CI file re-frozen. |
| `docs/PHASE_10_ARCHITECTURE.md`, `docs/PHASE_10_ACCEPTANCE.md` | Accepted and merged; PR-head and post-merge main CI passed | Freeze after Phase 10 acceptance and successful post-merge main CI. |
| `src/lib/operations/**` | Phase 10-owned server schemas, domain rules, transactional services and tests | Every mutation must be idempotent, transactionally guarded, actor-attributed and append-only audited; frozen after acceptance. |
| `src/app/api/admin/operations/route.ts` | Phase 10 guarded command/list endpoint | Preserve `withAdminApi`, bounded Zod schemas, CSRF/Origin, no-store and stable idempotency; no public exposure. |
| `src/app/admin/quotes/**`, `orders/**`, `production/**` | Phase 10 protected pages | Every page calls `requireAdminPage`; no client-side Firestore or privileged SDK. |
| `src/components/admin/operations-forms.tsx` | Phase 10 reusable progressive forms | Preserve labels, keyboard operation, inline errors and stable retry keys. |
| `src/components/admin/admin-shell.tsx`, `src/app/admin/page.tsx` | Phase 8 shared files reopened for Phase 10 navigation | Frozen after Phase 10 acceptance; preserve authentication/layout. |
| `src/app/admin/customers/**`, `src/app/admin/enquiries/**` | Phase 8/9 screens reopened for CRM and product workflows | Keep existing contact/communication/activity/follow-up histories and page guards. |
| `src/lib/platform/schemas.ts`, `service.ts`, `src/components/admin/admin-forms.tsx` | Phase 8 customer/location files reopened for location contact and 2027 customer number | Additive changes only; no human-readable customer number is activated; test default-location and idempotency regressions. |
| `firestore.indexes.json` | Phase 6 manifest reopened for exact Phase 10 query indexes | Never claim production index readiness from emulator CI alone. |
| `vitest.emulator.config.mts`, `e2e/smoke.spec.ts` | Phase 7/4 test files reopened | Preserve demo-only emulator guard and existing browser coverage. |

Shared-file reopenings are documented in `docs/FILE_OWNERSHIP.md`. Phase 10 was accepted and merged; all Phase 10-owned and reopened shared files are frozen. Any later change requires documented reopening, impact analysis and regression verification.


## Phase 11 finance and reporting — planning baseline only; implementation blocked

| File / item | Status | Change rule |
|---|---|---|
| `docs/PHASE_11_ARCHITECTURE.md`, `docs/PHASE_11_ACCEPTANCE.md` | Planning deliverables merged through PR #30 as `6b0c974aac4ed5958b9b994a239f82aebb1a867a`; not final phase acceptance | Keep feature-specific accountant/owner gates explicit. Do not represent planned tests as executed. |
| `docs/PHASE_11_ACCOUNTANT_APPROVAL_PACK.md` | Added through PR #34, squash-merged as `2a16966f8f21e54a02c97e746a6e84a9478ffd8c`; blank approval template only | Clarifies owner/accountant decisions and feature gates. Store completed sensitive approvals in restricted owner-controlled records, not this public repository. |
| Finance application source, API routes, screens, tests and Firestore indexes | Not created | Do not create until accountant/owner configuration is recorded and architecture/calculation policy is approved. |
| `docs/DATABASE_SCHEMA.md`, `docs/QUERY_CATALOGUE.md` | Phase 6-owned accepted contracts; consumed by Phase 11 | Reopen minimally only for approved finance-specific schema/query changes; add tests, query-backed indexes and ownership impact record. |
| `firestore.rules`, Storage Rules, Firebase configuration and production resources | Frozen safe/owner-controlled boundary | No client finance access, rule relaxation, provisioning, billing, region or production data changes in Phase 11 planning. |

No Phase 11 implementation files are frozen because no finance implementation exists. Final acceptance requires accountant-approved configuration, implementation and verified tests.


## Phase 11 withdrawal of delegated numbering approval — documentation reopening (24 December 2026)

The owner withdrew the delegated format-shape approval recorded as D-318; D-319 supersedes it. The proposed quote/invoice/receipt/expense formats are not owner-approved and must not be implemented or activated as approved. The following Phase 11-owned documents were reopened: `docs/DECISIONS.md`, `docs/PHASE_11_ARCHITECTURE.md`, `docs/PHASE_11_ACCOUNTANT_APPROVAL_PACK.md`, `docs/PHASE_11_ACCEPTANCE.md`, `docs/PROJECT_STATUS.md`, `docs/FILE_FREEZE_REGISTER.md` and `docs/FILE_OWNERSHIP.md`. No application code, tests, schemas, indexes, rules, dependencies, financial records, credentials or cloud resources changed. Re-freeze after PR merge and successful post-merge CI.

## Documentation reopening — Phase 11 current-scope clarification (24 December 2026)

The owner requested that the deferred future capability be removed from current requirements and Phase 11 workflows. The following planning documents were minimally reopened to remove it from immediate scope while preserving the future-only decision record D-317 in this register: `README.md`, `docs/PROJECT_STATUS.md`, `docs/PHASE_11_ACCEPTANCE.md`, `docs/PHASE_11_ARCHITECTURE.md`, `docs/PHASE_11_ACCOUNTANT_APPROVAL_PACK.md`, `docs/PROJECT_REQUIREMENTS.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/MASTER_PROJECT_PLAN.md`, `docs/ROADMAP.md`, `docs/QUERY_CATALOGUE.md`, `docs/SECURITY.md`, `docs/DATA_MODEL_REVIEW.md`, `docs/DESIGN_SYSTEM.md`, `docs/PHASE_1_SYSTEM_BLUEPRINT.md`, `docs/PHASE_3_DESIGN_ACCEPTANCE.md`, `docs/PHASE_6_DATABASE_ARCHITECTURE.md`, `docs/PHASE_10_ARCHITECTURE.md`, `docs/BACKLOG.md`, and this register. Changes are documentation-only; no accepted application implementation or financial policy was altered. PR #36 was merged as `9210d84d778203a1af6d5656f27f8f6d6c45a55f`; PR-head and post-merge main CI run #51608945654 passed Auth/Firestore emulator security and lint/type/unit/build/browser-smoke checks. The listed files are re-frozen for this documentation scope. Phase 11 remains unaccepted until implementation and required professional accounting approvals/tests are complete.


## Phase 11 readiness audit documentation reopening — 25 December 2026

**Reason:** The owner requested a current Phase 11 audit, edits to the phase records and continued work toward completion. The existing architecture/acceptance records did not clearly distinguish the completed repository audit from the still-blocked financial implementation.

**Files reopened minimally:** `README.md`, `docs/PROJECT_STATUS.md`, `docs/PHASE_11_ARCHITECTURE.md`, `docs/PHASE_11_ACCEPTANCE.md`, `docs/FILE_OWNERSHIP.md`, `docs/FILE_FREEZE_REGISTER.md`. Added `docs/PHASE_11_READINESS_AUDIT.md` under Phase 11 ownership.

**Impact and risk:** Documentation-only clarification. No Phase 0–10 application code, accepted schemas, query catalogue, Firestore rules/indexes, dependencies, financial records, credentials, billing, Firebase resources or production settings changed. The audit explicitly preserves D-319 and all accountant/owner gates.

**Regression/verification:** Run the repository CI on the PR head and again after merge. Review links, status consistency, ownership and freeze entries. No finance test is claimed because no finance implementation exists.

**Freeze disposition:** Re-freeze the listed documentation after PR merge and successful post-merge CI. Phase 11 implementation files remain unfrozen/not created. Final Phase 11 acceptance remains blocked pending approved configuration, implementation and evidence.


## Phase 11 readiness audit — re-frozen after verification (25 December 2026)

The documentation changes in PR #40 were merged to `main` as `5d622d1b82eb8f255adb4633a81bb3d93f49f6d2`. PR-head CI run [#51765023804](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51765023804) passed both required jobs. Post-merge main CI run [#51765228841](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51765228841) also passed both required jobs: lint/types/unit/build/browser smoke and Auth/Firestore emulator security tests.

The following documentation is re-frozen for this audit scope: `README.md`, `docs/PROJECT_STATUS.md`, `docs/PHASE_11_ARCHITECTURE.md`, `docs/PHASE_11_ACCEPTANCE.md`, `docs/FILE_OWNERSHIP.md`, `docs/FILE_FREEZE_REGISTER.md` and the new `docs/PHASE_11_READINESS_AUDIT.md`.

No finance application implementation or financial policy was introduced. Phase 11 remains open and unaccepted pending the feature-specific owner/accountant configuration, implementation and finance verification evidence.


## Phase 11 owner-directed operational bookkeeping scope — documentation reopening (26 December 2026)

**Reason:** The owner clarified that the business is not GST-registered and has no accountant. The prior Phase 11 documents treated accountant approval as a blanket prerequisite. That dependency is not appropriate for ordinary internal management records. Current scope is now defined in `docs/PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md`; statutory/tax/formal-accounting features remain excluded.

**Files reopened minimally:** `README.md`, `docs/ROADMAP.md`, `docs/PROJECT_STATUS.md`, `docs/BACKLOG.md`, `docs/DECISIONS.md`, `docs/PHASE_11_ARCHITECTURE.md`, `docs/PHASE_11_ACCEPTANCE.md`, `docs/PHASE_11_READINESS_AUDIT.md`, `docs/PHASE_11_ACCOUNTANT_APPROVAL_PACK.md`, `docs/FILE_OWNERSHIP.md`, `docs/PROJECT_REQUIREMENTS.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/MASTER_PROJECT_PLAN.md`, `docs/QUERY_CATALOGUE.md`, and this register. Added `docs/PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md` and `docs/CURRENT_TASK.md`.

**Impact:** Documentation-only. Earlier-phase planning contracts (`PROJECT_REQUIREMENTS`, `REQUIREMENTS_TRACEABILITY`, `MASTER_PROJECT_PLAN`, `QUERY_CATALOGUE`) were minimally reopened to mark older formal-finance requirements as deferred and point to current Phase 11 scope. No Phase 6 database schema, query implementation, Firestore rules/indexes, application source, Phase 0–10 accepted implementation, finance records, credentials, dependencies, billing or Firebase resources changed. D-319 numbering remains inactive. Currency is owner-confirmed project-wide as INR only, whole rupees, precision 0; paise/fractional rupees are unsupported. Payment/date defaults remain open. Older accountant-dependent documents are retained as historical/future-only context where they conflict with the current scope.

**Verification required:** Review all changed documents and links; run PR-head CI and post-merge main CI; verify no accidental source/config changes. No finance behaviour is claimed or tested by documentation CI.

**Freeze disposition:** Re-freeze the changed documentation only after successful CI and merge. Finance implementation files remain not created/not frozen. Phase 11 remains unaccepted until implementation and finance-specific verification evidence pass.
