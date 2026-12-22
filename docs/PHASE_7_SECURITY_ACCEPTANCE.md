# Phase 7 — Authentication, Authorization and Security Acceptance

**Status:** Implementation verified on the Phase 7 pull-request head. Merge, post-merge CI and documentation closeout are still pending. This is not production deployment or production security certification.

## Accepted implementation scope

| ID | Acceptance requirement | Evidence / status |
|---|---|---|
| SEC-ENG-01 | Exact dependency graph, server-only boundary and dependency advisory gate | **Verified.** Clean npm ci; npm audit at moderate severity reported 0 vulnerabilities; pinned versions and scoped overrides are committed. |
| SEC-ENG-02 | No Firebase Admin or privileged server module enters the browser bundle | **Verified.** Server-only markers, transitive static import-graph enforcement and negative boundary tests pass. |
| SEC-ENG-03 | Firebase ID-token verification, recent authentication and verified email | **Verified.** Auth emulator tests cover valid and rejected identities; recent-auth window is five minutes. |
| SEC-ENG-04 | Only the two explicitly allowlisted administrators can establish a session | **Verified in code/emulator.** Role, active state, verified email and email-to-record match are checked server-side; caller-supplied UID/role/actor fields are rejected. |
| SEC-ENG-05 | Protected requests revalidate session, allowlist and session record | **Verified.** Firebase session-cookie revocation check, active admin record, hashed session record, expiry and sessionVersion must all match. |
| SEC-ENG-06 | CSRF and trusted-origin enforcement on mutations | **Verified.** Exact configured Origin, double-submit CSRF cookie/header and constant-time comparison are covered by emulator integration tests. |
| SEC-ENG-07 | Secure, host-only cookie lifecycle | **Verified by unit tests.** HttpOnly, SameSite Strict, Path, production Secure and no Domain; logout clears cookies. |
| SEC-ENG-08 | Session-exchange rate limiting | **Verified for sequential state and boundaries.** The Firestore transaction stores the count on the existing admin document; 10 exchanges are allowed per 15-minute window and later attempts are denied. **Production gate:** emulator parallel contention did not provide reliable serialization evidence. A 25+ request concurrent test against a non-production provisioned Firestore database is mandatory before production activation. |
| SEC-ENG-09 | Append-only server-authored security audit events | **Verified in emulator tests.** Session creation, logout and administrator disablement events are asserted; raw cookies/tokens are not persisted. |
| SEC-ENG-10 | Default-deny client Firestore access | **Verified.** Three Rules emulator tests cover unauthenticated, ordinary authenticated and claim-spoofed clients, including admin session subcollections. |
| SEC-ENG-11 | Test isolation and emulator safety | **Verified.** 43 unit/component tests across 9 files; 11 Auth/Firestore emulator tests across 2 files; explicit emulator guards keep integration tests out of the default unit suite. |
| SEC-ENG-12 | No secrets, caller identity trust or public registration | **Verified by code review and tests.** ADC is used server-side; no service-account key, public registration, customer account, or client-supplied actor identity is introduced. |
| SEC-PROD-01 | Exactly two separate full administrator accounts; no customer accounts | **Implemented; owner blocked.** Bootstrap script refuses projects with other than exactly two Auth users and creates no users or passwords. Actual emails and UIDs have not been supplied or provisioned. |
| SEC-PROD-02 | Controlled provisioning and activation | **Implemented; owner blocked.** Dry-run, owner-approved provisioning and activation scripts; scripts have not been run against a real Firebase project. |
| SEC-PROD-03 | Administrator disablement and session invalidation | **Verified in emulator for the server operation.** Allowlist is disabled first, sessionVersion increments, Auth is disabled and refresh tokens are revoked. Operator script remains unexecuted pending owner approval. |
| SEC-PROD-04 | No account enumeration through password recovery | **Verified at UI level.** Generic confirmation is tested. Firebase Auth account-creation and email-enumeration settings remain owner-configuration gates. |
| SEC-EXP-01 | Responsive, keyboard-operable administrator login | **Automated verification passed.** 8 Playwright browser tests include 320px layout and login keyboard order. |
| SEC-EXP-02 | Accessible labels, status/error feedback and noindex admin surface | **Automated checks passed.** Manual screen-reader and WCAG 2.2 AA assessment remains in Phase 14. |
| SEC-EXP-03 | Safe, non-enumerating authentication responses | **Verified.** Invalid token and non-allowlisted identity responses are compared; reset confirmation is generic. |

## Verification evidence

Latest complete PR-head CI run:

- [GitHub Actions run #51040805276](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51040805276) — all 14 workflow steps succeeded.
- npm ci — clean install from committed package-lock.json.
- npm audit --audit-level=moderate — **0 vulnerabilities reported**.
- ESLint, strict TypeScript and server/client boundary check — passed.
- Vitest — **43 passed / 9 files**.
- Firebase Auth and Firestore emulator suites — **11 passed / 2 files**.
- Next.js production build — passed.
- Playwright Chromium — **8 passed**.

Non-fatal tooling warnings remain: ESLint 10 peer-range warnings inherited from the existing lint stack and transitive deprecation notices (including json-ptr and node-domexception). They did not fail the run; review these dependencies during future upgrades.

## Production blockers and explicit non-claims

The following remain **Blocked** until the owner supplies/approves the required project and operational details:

1. The two administrator email addresses and Firebase UIDs.
2. The actual Firebase project ID and production Authentication provider, account-creation, email-enumeration and authorized-domain settings.
3. Least-privilege IAM assignments for runtime and operator ADC identities.
4. Firestore production database location, billing and backup/restore configuration. Location is immutable after provisioning.
5. Controlled execution of the provisioning and activation scripts.
6. The required concurrent session-rate-limit staging test and disablement-race test.
7. Production smoke tests, recovery drill and manual WCAG 2.2 AA/screen-reader assessment.

No Firebase Auth users/settings, Firestore database, indexes, deployed Rules, Storage bucket, IAM roles, billing, cloud resources or production data were created or changed in this phase. No credentials or service-account keys were added. The Firestore Rules file remains default-deny; emulator tests do not prove production IAM or deployed Rules.

This acceptance does not claim the system is bug-free, production-ready, WCAG-conformant or security-certified. It accepts the Phase 7 source, architecture and automated verification scope only. Post-merge CI and the final freeze/closeout record are still required before Phase 8 begins.
