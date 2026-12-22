# Time To Time — Phase 7 Acceptance and Verification Record

**Status:** In progress — architecture baseline authored; implementation and verification pending  
**Phase:** 7 — Authentication, authorization and security  
**Owner authority:** Routine technical decisions delegated by the owner; owner identity, production activation, billing and cloud approvals remain reserved  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`

## Scope baseline

See [Phase 7 Security Architecture](PHASE_7_SECURITY_ARCHITECTURE.md). Phase 7 is limited to authentication, authorization and security foundations. It does not implement customer/business modules or provision production resources.

## Acceptance matrix

| ID | Dimension | Acceptance requirement | Evidence required | Status |
|---|---|---|---|---|
| SEC-ENG-01 | Engineering | Firebase SDK versions are pinned and lockfile is reproducible | Clean `npm ci`, package manifest/lock review | Pending |
| SEC-ENG-02 | Engineering | Firebase Admin SDK is server-only and cannot enter client import graph | Boundary checker negative tests + CI | Pending |
| SEC-ENG-03 | Engineering | Admin session exchange verifies ID token, revocation, recent auth and verified email | Emulator integration tests | Pending |
| SEC-ENG-04 | Engineering | Protected requests verify session revocation and active allowlist record | Emulator integration tests | Pending |
| SEC-ENG-05 | Engineering | Only active `role=admin` records with matching verified email are authorized | Unit + emulator tests | Pending |
| SEC-ENG-06 | Engineering | CSRF and exact Origin checks protect session exchange, logout and future mutation boundary | Positive/negative route tests | Pending |
| SEC-ENG-07 | Engineering | Session cookies use HttpOnly, Secure production, SameSite=Strict, Path=/, no Domain, bounded expiry | Cookie assertions + production configuration tests | Pending |
| SEC-ENG-08 | Engineering | Login/session abuse controls are server-side, concurrency-safe and fail closed | Emulator concurrency/fault tests | Pending |
| SEC-ENG-09 | Engineering | Security lifecycle audit events are server-authored and append-only | Emulator audit assertions | Pending |
| SEC-ENG-10 | Engineering | Firestore client access remains default-deny and is emulator-tested | Rules test matrix | Pending |
| SEC-ENG-11 | Engineering | Unit test command cannot execute emulator integration tests; emulator guard rejects non-demo or partial configuration | Config test + command inspection + CI | Pending |
| SEC-ENG-12 | Engineering | No secret, account, cloud resource, billing or production data is created/changed | Changed-file review and explicit environment boundary | Pending |
| SEC-PROD-01 | Product | No customer accounts, public registration or extra admin accounts exist | Route/API inventory and tests | Pending |
| SEC-PROD-02 | Product | Exactly two separately provisioned full admins are supported | Provisioning runbook; real identity mapping remains owner-blocked | Pending |
| SEC-PROD-03 | Product | Owner-controlled disablement denies next request and revokes sessions | Emulator integration test + runbook | Pending |
| SEC-PROD-04 | Product | Password reset is generic and does not disclose account existence | UI and endpoint tests; Firebase setting separately verified | Pending |
| SEC-EXP-01 | Experience | Login/recovery/error/loading states are responsive and keyboard accessible | Playwright smoke tests | Pending |
| SEC-EXP-02 | Experience | Form labels, focus, status/error announcements and noindex/private route behavior are verified | Automated browser tests + manual review boundary | Pending |
| SEC-EXP-03 | Experience | Authentication responses do not leak account existence or sensitive internals | Negative response tests | Pending |

## Required verification commands

The final implementation must provide separate commands and CI jobs for:
1. Standard unit/component tests — no emulator dependency and no emulator integration files included.
2. Firestore Rules emulator tests.
3. Auth + Firestore emulator integration tests guarded by a `demo-*` project and both emulator host variables.
4. Lint, strict TypeScript, server/client boundary check, production build and Playwright Chromium smoke tests.

No CI success is claimed until the final PR head and the post-merge main commit both pass.

## Existing candidate branch review

PR #8 (`phase-1/engineering-foundation`) is an unmerged historical candidate, not an approved implementation. Its initial auth/session/rate-limit/audit/rules work may be selectively reused only after independent review and repair. The review identified a critical test-isolation defect: its default `vitest.config.ts` included integration tests under `src/**/*.test.ts`, so the emulator-only guard did not protect the default test command. Its direct session request parsing also relied on optional Content-Length plus `request.json()`, rather than the Phase 5 bounded streaming JSON parser. The branch must not be merged wholesale.

## Current progress

- [x] Confirm current sequential phase is Phase 7 and branch from canonical `main`.
- [x] Define Phase 7 scope, dependencies, ownership boundaries, threat model and approval gates.
- [ ] Review and implement the authentication/session foundation on top of the accepted Phase 4/5 architecture.
- [ ] Implement central protected-page/API authorization and fail-closed admin allowlist.
- [ ] Implement CSRF, secure cookie lifecycle, logout and disable/revocation procedure.
- [ ] Add server-only Firebase Admin initialization and environment validation.
- [ ] Keep Firestore default-deny; add comprehensive emulator tests.
- [ ] Fix unit/emulator test isolation and verify concurrency/failure cases.
- [ ] Complete browser, keyboard and responsive smoke tests.
- [ ] Complete documentation, decisions, traceability, backlog and file ownership/freeze updates.
- [ ] Pass PR-head CI, review changed files, merge and pass post-merge main CI.
- [ ] Record final acceptance and freeze Phase 7 files before Phase 8.

## Explicit non-claims

Until acceptance is recorded:
- Firebase Authentication is not configured or enabled by this repository branch.
- The two real administrator accounts and allowlist records do not exist by virtue of this work.
- No Firebase settings, IAM roles, deployed rules, Storage bucket, billing, hosting or cloud resources are changed.
- No WCAG 2.2 AA certification, penetration test, independent security audit or production readiness is claimed.
