# Time To Time — Phase 4 Frontend Foundation Acceptance

**Status:** In progress; final acceptance blocked on committed lockfile and successful CI evidence  
**Phase:** 4 — Frontend architecture and foundation  
**Owner authority:** Routine technical decisions delegated by the owner on 21 December 2026  
**Canonical repository:** mohsinquraishi/TIME-TO-TIME

## 1. Scope

Phase 4 owns frontend architecture, App Router foundation, global design-token integration, generic UI primitives, error/loading/not-found states, TypeScript/lint/test configuration, reproducible dependency installation and CI.

It does not implement authentication, server/data services, public product/enquiry features, admin business modules, finance or DTP.

## 2. Engineering acceptance

| ID | Criterion | Evidence required | Status |
|---|---|---|---|
| FE-ENG-01 | Next.js App Router, React and strict TypeScript foundation | Package/config and CI typecheck/build | Implemented; CI pending |
| FE-ENG-02 | Public/admin route ownership boundaries documented | Architecture document and route tree | Implemented |
| FE-ENG-03 | Dependencies exact-pinned and reproducible | Committed package-lock.json and successful npm ci | Blocked: lockfile bootstrap |
| FE-ENG-04 | Shared files have explicit owners and import direction | Ownership register and architecture document | In progress |
| FE-ENG-05 | Lint, typecheck, unit tests and production build pass | Successful GitHub Actions run | Blocked: CI evidence |
| FE-ENG-06 | Browser smoke tests pass against production build | Successful Playwright CI run | Blocked: CI evidence |
| FE-ENG-07 | No Firebase/backend/auth/business feature introduced early | Dependency and PR diff review | In progress |

## 3. Product acceptance

| ID | Criterion | Evidence required | Status |
|---|---|---|---|
| FE-PROD-01 | Root preview does not imply completed public site or invent facts | Root page and noindex metadata | Implemented; CI pending |
| FE-PROD-02 | Public/admin boundaries preserve Phase 2 journeys and ownership | Architecture document and route tree | Implemented |
| FE-PROD-03 | Generic primitives remain domain-neutral | Component source review | Implemented; tests pending |
| FE-PROD-04 | No customer account, checkout, public admin registration or finance functionality | Route and dependency review | Implemented; final diff review pending |

## 4. Experience acceptance

| ID | Criterion | Evidence required | Status |
|---|---|---|---|
| FE-EXP-01 | UI primitives implement Phase 3 tokens and states | CSS Modules and global token stylesheet | Implemented; rendered review pending |
| FE-EXP-02 | Labels, hint/error association and live announcements accessible | Component tests and browser checks | Implemented; tests pending |
| FE-EXP-03 | Keyboard skip link, visible focus and reduced-motion support exist | CSS/layout and Playwright | Implemented; browser run pending |
| FE-EXP-04 | 320 px layout has no horizontal overflow | Playwright viewport test | Blocked: CI evidence |
| FE-EXP-05 | Error/loading/not-found states do not leak raw exception data | Source review and CI | Implemented; CI pending |

## 5. Delegated technical decisions

| ID | Decision | Status |
|---|---|---|
| D-029 | Use Next.js App Router, React 19 and strict TypeScript; use Node 24 LTS with a pinned local/CI runtime. | Proposed for Phase 4 acceptance |
| D-030 | Use CSS Modules plus Phase 3 semantic CSS tokens; do not adopt Tailwind/shadcn or another UI kit in this foundation. | Proposed for Phase 4 acceptance |
| D-031 | Use npm with exact direct dependency pins and commit package-lock.json; CI uses npm ci. | Proposed; lockfile pending |
| D-032 | Use Vitest/Testing Library for component tests and Playwright Chromium for production-build smoke tests. | Proposed for Phase 4 acceptance |
| D-033 | Keep Phase 4 domain-neutral: no Firebase SDK/Admin SDK, auth/session, server APIs, Zod domain schemas or business features. | Proposed for Phase 4 acceptance |
| D-034 | Default to Server Components; use local client state only when interactivity requires it; no global state library yet. | Proposed for Phase 4 acceptance |

## 6. Security and release gates

- Do not add service-account keys, Firebase credentials, local environment files or production configuration.
- Do not create an admin route that exposes records before Phase 7 authorization.
- Do not use client-only hiding as authorization.
- Do not add public uploads, customer accounts, checkout, finance or business record writes.
- Keep public preview noindex until Phase 9 publication acceptance.
- Full CSP/HSTS and deployment headers are deferred to security/deployment phases after hosting details are verified.

## 7. Verification record

No local install/build/test has been run because the current execution environment cannot resolve github.com for a repository clone. GitHub Actions CI is being added to provide reproducible verification.

Do not mark Phase 4 complete until:
- package-lock.json is committed;
- npm ci succeeds from the committed lockfile;
- lint, typecheck, component tests, production build and Playwright smoke tests all pass on the final PR head;
- docs, traceability, backlog, ownership and freeze registers are reconciled;
- the PR is merged and the main SHA is verified.

## 8. Phase 4 disposition

Phase 4 remains in progress. No claim of bug-free runtime or application readiness is made before CI passes.
