# Time To Time — Phase 4 Frontend Foundation Acceptance

**Status:** Accepted under delegated owner authority; PR #16 merged and main-branch verification passed  
**Phase:** 4 — Frontend architecture and foundation  
**Owner authority:** Routine technical decisions delegated by the owner on 21 December 2026  
**Canonical repository:** mohsinquraishi/TIME-TO-TIME

## 1. Scope

Phase 4 owns frontend architecture, App Router foundation, global design-token integration, generic UI primitives, error/loading/not-found states, TypeScript/lint/test configuration, reproducible dependency installation and CI.

It does not implement authentication, server/data services, public product/enquiry features, admin business modules, finance or DTP.

## 2. Engineering acceptance

| ID | Criterion | Evidence required | Status |
|---|---|---|---|
| FE-ENG-01 | Next.js App Router, React and strict TypeScript foundation | Package/config and CI typecheck/build | Verified — CI run #18 |
| FE-ENG-02 | Public/admin route ownership boundaries documented | Architecture document and route tree | Verified — static review and production build |
| FE-ENG-03 | Dependencies exact-pinned and reproducible | Committed package-lock.json and successful npm ci | Verified — lockfile committed; npm ci passed in main CI run #19 |
| FE-ENG-04 | Shared files have explicit owners and import direction | Ownership register and architecture document | Verified — governance review |
| FE-ENG-05 | Lint, typecheck, unit tests and production build pass | Successful GitHub Actions run | Verified — main CI run #19 |
| FE-ENG-06 | Browser smoke tests pass against production build | Successful Playwright CI run | Verified — 4 Playwright tests passed in main CI run #19 |
| FE-ENG-07 | No Firebase/backend/auth/business feature introduced early | Dependency and PR diff review | Verified — static dependency/source review |

## 3. Product acceptance

| ID | Criterion | Evidence required | Status |
|---|---|---|---|
| FE-PROD-01 | Root preview does not imply completed public site or invent facts | Root page and noindex metadata | Verified — Playwright smoke test |
| FE-PROD-02 | Public/admin boundaries preserve Phase 2 journeys and ownership | Architecture document and route tree | Verified — architecture review |
| FE-PROD-03 | Generic primitives remain domain-neutral | Component source review and tests | Verified — 5 component tests passed |
| FE-PROD-04 | No customer account, checkout, public admin registration or finance functionality | Route and dependency review | Verified — static route/dependency review |

## 4. Experience acceptance

| ID | Criterion | Evidence required | Status |
|---|---|---|---|
| FE-EXP-01 | UI primitives implement Phase 3 tokens and states | CSS Modules and global token stylesheet | Verified — source review and production build |
| FE-EXP-02 | Labels, hint/error association and live announcements accessible | Component tests and browser checks | Verified — 5 component tests passed |
| FE-EXP-03 | Keyboard skip link, visible focus and reduced-motion support exist | CSS/layout and Playwright | Verified — Playwright keyboard smoke passed; reduced-motion rule source-reviewed |
| FE-EXP-04 | 320 px layout has no horizontal overflow | Playwright viewport test | Verified — Playwright 320 px test passed |
| FE-EXP-05 | Error/loading/not-found states do not leak raw exception data | Source review and CI | Verified — source review, production build and 404 browser test |

## 5. Delegated technical decisions

| ID | Decision | Status |
|---|---|---|
| D-029 | Use Next.js App Router, React 19, strict TypeScript and Node 24 LTS with a pinned local/CI runtime. | Accepted under owner delegation; PR CI run #18 and main CI run #19 passed |
| D-030 | Use CSS Modules plus Phase 3 semantic CSS tokens; do not adopt Tailwind/shadcn or another UI kit in this foundation. | Accepted under owner delegation; production build passed |
| D-031 | Use npm with exact direct dependency pins and a committed package-lock.json; CI uses npm ci. | Accepted under owner delegation; committed lockfile and npm ci verified in main CI run #19 |
| D-032 | Use Vitest/Testing Library for component tests and Playwright Chromium for production-build smoke tests. | Accepted under owner delegation; 5 unit/component and 4 browser tests passed in main CI run #19 |
| D-033 | Keep Phase 4 domain-neutral: no Firebase SDK/Admin SDK, auth/session, server APIs, Zod domain schemas or business features. | Accepted under owner delegation; static dependency/source review |
| D-034 | Default to Server Components; use local client state only when interactivity requires it; no global state library yet. | Accepted under owner delegation; architecture review |

| D-035 | Use current ESLint 10.16.0 with eslint-config-next 16.5.3. Next.js officially supports ESLint 10; some bundled plugin peer ranges remain stale and emit npm override warnings, but the lint job passes. Do not downgrade to the EOL ESLint 9 line or suppress warnings with legacy peer resolution. | Accepted under owner delegation; Next.js ESLint documentation and main CI run #19 |

## 6. Security and release gates

- Do not add service-account keys, Firebase credentials, local environment files or production configuration.
- Do not create an admin route that exposes records before Phase 7 authorization.
- Do not use client-only hiding as authorization.
- Do not add public uploads, customer accounts, checkout, finance or business record writes.
- Keep public preview noindex until Phase 9 publication acceptance.
- Full CSP/HSTS and deployment headers are deferred to security/deployment phases after hosting details are verified.

## 7. Verification record

Local repository cloning was unavailable in this execution environment, so verification was performed through GitHub Actions on the canonical repository.

PR CI run #18 completed successfully on final PR head 59ce69f894045e6aa5d22775aac217e6219a4719. Post-merge main CI run #19 also passed on merge commit d7568eff95429f5b71bd79de55ec47e57313c62e. Both runs verified Node 24.12.0; committed lockfile install (npm ci); ESLint 10.16.0; strict TypeScript; 5 Vitest/Testing Library tests; Next.js production build; Chromium installation; and 4 Playwright browser smoke tests. The final CI workflow uses read-only contents permission and npm ci from the committed lockfile. npm reports known ESLint 10 plugin peer-range warnings documented in D-035; lint passes. jsdom 26.1.0 emits a transitive whatwg-encoding deprecation warning; it does not fail tests.

## 8. Phase 4 disposition

Phase 4 frontend foundation is accepted under the owner's explicit delegation. PR CI run #18 and post-merge main CI run #19 passed. The acceptance covers the frontend foundation scope only; it does not certify WCAG 2.2 AA or replace Phase 14 manual accessibility/security/release verification. PR #16 merged to canonical main at `d7568eff95429f5b71bd79de55ec47e57313c62e`; main CI run #19 passed. Phase 4 is closed for its documented foundation scope.
