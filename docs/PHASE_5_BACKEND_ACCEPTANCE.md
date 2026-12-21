# Time To Time — Phase 5 Backend and Server Architecture Acceptance

**Status:** Accepted and closed for the documented Phase 5 scope on 21 December 2026  
**Phase:** 5 — Backend and server architecture  
**Owner authority:** Routine technical decisions delegated by the owner on 21 December 2026  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`

## 1. Scope boundary

Phase 5 establishes a reusable server foundation only. It does not implement Firebase persistence, authentication/authorization, customer or business modules, finance, background-job infrastructure, cloud resources or deployment. Those remain owned by Phases 6–15.

## 2. Engineering acceptance

| ID | Criterion | Required evidence | Status |
|---|---|---|---|
| BE-ENG-01 | Server-only code has a clear module boundary | `src/server/**`, runtime guard and import-graph checker | Verified — PR #19 CI run #29 and post-merge main CI run #30 passed |
| BE-ENG-02 | Client Components cannot import server modules, including transitive imports | Alias/relative/transitive negative tests and CI boundary step | Verified — PR #19 CI run #29 and post-merge main CI run #30 passed |
| BE-ENG-03 | Request bodies are bounded and validated | Streaming byte limit, media-type, JSON and schema tests | Verified — PR #19 CI run #29 and post-merge main CI run #30 passed |
| BE-ENG-04 | API errors are stable and do not leak internals | Typed error map and generic unknown-error test | Verified — PR #19 CI run #29 and post-merge main CI run #30 passed |
| BE-ENG-05 | Request IDs and response safety headers are consistent | Handler tests for request ID, no-store and nosniff | Verified — PR #19 CI run #29 and post-merge main CI run #30 passed |
| BE-ENG-06 | Service, repository, transaction and job boundaries are explicit | Phase 5 architecture document | Verified — changed-file and phase-boundary review completed; scope exclusions preserved |
| BE-ENG-07 | Existing frontend remains stable | Full CI: lint, typecheck, unit tests, build and Playwright | Verified — PR #19 CI run #29 and post-merge main CI run #30 passed |
| BE-ENG-08 | No later-phase implementation is introduced early | Dependency and changed-file review | Verified — no later-phase implementation introduced |

## 3. Product acceptance

- The server foundation preserves the approved product workflows without inventing product rules or commercial values.
- Public, administrator and internal service boundaries remain separate.
- Server-authoritative state changes, financial calculations and numbering are explicitly required, but not prematurely implemented.
- No public enquiry, checkout, customer account, order tracking or finance endpoint is added.
- Authentication and active-admin enforcement remain a Phase 7 prerequisite for protected operations.

## 4. Experience acceptance

- API consumers receive predictable success/error envelopes and a request ID for support.
- Validation feedback is safe and does not echo sensitive input or parser internals.
- All API responses default to non-cacheable behaviour.
- This phase changes no visual UI; Phase 4 component and browser smoke tests must remain green.
- Manual accessibility/usability acceptance remains in Phase 14.

## 5. Decisions accepted under delegation

| ID | Decision | Status |
|---|---|---|
| D-114 | Use Next.js Route Handlers as the common mutation/API boundary; keep route handlers thin. Do not use Server Actions for business mutations in the initial architecture. | Accepted under owner delegation |
| D-115 | Use transport → application service → domain → ports → infrastructure layering; keep domain logic independent of Next.js and Firebase. | Accepted under owner delegation |
| D-116 | Enforce server/client separation with a runtime server guard and a CI static import-graph checker; avoid adding a package solely for a marker import. | Accepted under owner delegation |
| D-117 | JSON body default is 64 KiB; configurable maximum is 1 MiB, enforced by declared length and streaming byte count. | Accepted under owner delegation |
| D-118 | Use typed API errors, generic unknown-error responses, server-generated request IDs, `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`. | Accepted under owner delegation |
| D-119 | Define runtime validation through a `safeParse`-compatible schema interface; concrete domain schemas are added by their owning feature phases. | Accepted under owner delegation |
| D-120 | Require durable actor/operation-scoped idempotency for non-idempotent commands; define at-least-once, idempotent background-job semantics without selecting a queue provider. | Accepted under owner delegation |
| D-121 | Keep Firebase SDK/persistence in Phase 6 and authentication/authorization/CSRF/session enforcement in Phase 7. | Confirmed phase boundary |
| D-122 | Any Route Handler using Node APIs explicitly declares the Node.js runtime. | Accepted under owner delegation; checked in route-level review when endpoints are introduced |

## 6. Security and release gates

- No Firebase credentials, service accounts, Auth SDK, Admin SDK, Firestore repositories or cloud resources are introduced.
- No request-supplied actor identity or business totals are trusted.
- No client import of server modules is permitted.
- No public endpoint is exposed without its owning phase's validation and abuse controls.
- No production-readiness, WCAG 2.2 AA or full security certification is claimed.

## 7. Acceptance record

Complete this section only after:
1. Final PR-head CI passes all checks.
2. Changed-file review confirms phase boundaries and no unrelated Phase 4 regressions.
3. PR is merged to canonical `main`.
4. Post-merge main CI passes.
5. The final merge SHA and CI run are recorded here and in `PROJECT_STATUS.md`.

**Acceptance decision:** Phase 5 is **Accepted** under the owner's delegated technical authority. PR #19 was merged to canonical `main` as `f370cada41620cd5328673e1b9bcfc48e0717fdb`. Final PR-head CI run [#29](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/50812136336) passed; post-merge `push` CI run [#30](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/50814524851) on the merge commit also passed. Run #30's completed job passed clean `npm ci`, lint, strict TypeScript, server/client boundary enforcement, unit/component tests, production build, Chromium installation and Playwright browser smoke tests. The changed-file review confirmed the Phase 5 boundary and no premature Phase 6/7 or business implementation.

**Accepted scope limitation:** This acceptance covers the reusable server/backend architecture foundation and automated CI evidence only. It does not claim Firebase persistence, authentication/authorization, production deployment, manual accessibility/usability conformance, comprehensive security certification or zero defects. Those remain in their owning phases.
