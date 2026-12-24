# Time To Time — Phase 7 Security Acceptance

**Status:** Accepted, merged and re-frozen — original PR #25 plus targeted rate-limit concurrency fix PR #29; post-merge main CI passed  
**Phase:** 7 — Authentication, authorization and security  
**Owner authority:** Routine technical defaults delegated 22 December 2026; identities and production infrastructure remain owner-controlled

## 1. Acceptance boundary

Phase 7 is complete only when server-side authentication and authorization are implemented, isolated emulator tests execute, and all CI checks pass on PR head and post-merge main. This phase does not create real admin identities, change live Firebase settings, provision production resources or certify the complete product.

## 2. Engineering acceptance

| ID | Criterion | Evidence required | Status |
|---|---|---|---|
| SEC-ENG-01 | Exact Firebase Auth/Admin dependencies and committed lock | Clean npm ci and dependency review | Verified on PR-head run #51054460649; direct dependency pins match the lockfile. High/critical audit and production dependency audit at moderate severity passed. Seven moderate advisories remain in the development-only Firebase CLI transitive tree; no forced breaking downgrade applied. |
| SEC-ENG-02 | Server-only Firebase initialization and emulator/production separation | Import-boundary and initialization tests | Verified on PR-head run #51054460649; strict server/client boundary check passed. |
| SEC-ENG-03 | Session exchange validates bounded body, Origin, CSRF, token revocation, recent auth, verified email, allowlist and rate limit | Route and emulator tests | Verified: Auth/Firestore emulator suite passed 12 tests on PR-head run #51054460649. |
| SEC-ENG-04 | Shared active-admin guard protects every page/API before privileged access | Negative route/API tests | Verified for all current protected admin routes/APIs; shared guard and negative tests passed in run #51054460649. New admin endpoints must continue using the wrapper. |
| SEC-ENG-05 | Cookie attributes, expiry, logout and disablement/revocation are correct | Cookie lifecycle tests | Verified by session lifecycle emulator tests, including cookie flags, logout, token revocation, disablement retry and last-admin protection. |
| SEC-ENG-06 | Firestore client access stays default-deny | Rules compile + emulator tests | Verified: all 3 default-deny Firestore rules tests passed in run #51054460649. |
| SEC-ENG-07 | Default unit tests exclude emulator suites; explicit demo-only suite fails closed | Test discovery + missing-env negative tests | Verified on run #51054460649: 36 unit/component tests passed; emulator suite ran only with `demo-time-to-time` and both emulator hosts. |
| SEC-ENG-08 | Auth/session/rules/CSRF/concurrency/audit/cleanup cases pass emulators | CI emulator evidence | Verified: 12 emulator tests across 2 files passed using JDK 25 on run #51054460649. |
| SEC-ENG-09 | No secrets, real identities or production data committed | Credential-pattern scan + changed-file review | Verified on run #51054460649: tracked-file credential-pattern scan passed; example env files contain placeholders/demo-only values; targeted changed-file review found no credentials or production data. This pattern scan complements but does not replace full history-aware secret scanning. |
| SEC-ENG-10 | Existing frontend/server regression remains green | npm ci, lint, typecheck, unit, build, Playwright, emulator CI | Verified on run #51054460649: clean install, audits, lint, typecheck, boundary check, 36 unit/component tests, production build, 6 Playwright tests and 12 emulator tests all passed. |

## 3. Product acceptance

- Exactly two separate owner-provisioned full-admin accounts can access the workspace.
- No customer accounts/login and no public admin registration.
- Missing, inactive, non-admin, unverified, mismatched or disabled identities are denied.
- Password reset response is privacy-preserving.
- Provisioning/disablement are controlled, documented and auditable.
- No business module or production data is introduced.

**Status:** Exactly-two-admin provisioning and fail-closed disablement are implemented and emulator-tested. No real owner/father identities have been provisioned; those remain owner-controlled production setup.

## 4. Experience acceptance

- Login/reset/loading/generic failure/rate-limit/expired-session states are accessible.
- Keyboard operation, focus visibility, labels, error announcements and responsive layout are tested.
- Private content is not rendered before server authorization.
- Errors do not reveal whether an email is an administrator account.

**Status:** Login privacy/no-registration, protected redirect, skip-link keyboard access and 320px reflow browser tests passed (6 Playwright tests) on run #51054460649. This is not a WCAG conformance claim.

## 5. Repository evidence and blockers

- Phase-start main commit: `42a4aa6a34b21f8e6b65d3dfd1579d05836b6e6b`.
- Active implementation: PR #25, branch `phase-7/auth-security-implementation`; it remains open, draft and unmerged pending final acceptance.
- Verified PR head: `cb3dafd13874b0eb674cff7a7ffe80a6f79047a9`; PR-head CI run #51054460649 passed both jobs. Post-merge main CI run #51055180328 also passed both jobs on merge commit `d4a9c5427fba73a7c10c377cd39e31d177d7531e`.
- The lockfile is committed and exact direct dependency pins match. The temporary write-enabled lockfile bootstrap workflow has been removed. `test:rules` points to `vitest.emulator.config.mts`.
- Default Vitest configuration excludes emulator integration/rules suites. The explicit emulator config includes the fail-closed demo-project guard. Emulator evidence: 12 tests passed.
- Phase 5 bounded request parsing and server-only import checks are reused by the session route and CI.
- Firebase CLI 16.0.1 is pinned; the emulator CI uses JDK 25. Clean npm ci, lint, strict typecheck, boundary checks, 36 unit/component tests, production build and 6 Playwright tests passed.
- High/critical full-tree audit passed; production dependencies passed a separate moderate-or-higher audit. Seven moderate advisories remain in the development-only Firebase CLI transitive graph; the automated audit suggests a breaking downgrade, which was not applied without compatibility verification.
- A tracked-file credential-pattern scan passed. It is not a full history-aware secret scanner.
- PR #8 is a historical candidate, not the active Phase 7 branch; do not merge it wholesale.

## 6. Required verification before acceptance

1. Fix test isolation; prove default tests cannot initialize Firebase or contact any project. **Verified.**
2. Generate and commit exact dependency lock; prove clean npm ci. **Verified.**
3. Pass lint, strict typecheck, unit/component tests and production build. **Verified.**
4. Run Auth and Firestore emulators using explicit demo project and execute isolated rules/session suites. **Verified: 12 tests passed.**
5. Prove tests fail closed if either emulator host is missing or project ID is not demo. **Verified by guard tests.**
6. Test protected routes/APIs against missing, expired, revoked and inactive-admin sessions before privileged access. **Verified for implemented routes/APIs.**
7. Run Playwright login route, noindex, keyboard, responsive and protected-route tests. **Verified: 6 tests passed.**
8. Review changes for secrets, production IDs, unsafe rule relaxation and frozen Phase 4/5 changes. **Credential-pattern scan and targeted review passed; shared Phase 4 re-openings documented.**
9. Merge after final PR checks pass; verify post-merge main checks. **Verified: PR #25 merged; main CI run #51055180328 passed.**
10. Record merge SHA, CI run IDs and test counts after merge. **Verified: merge `d4a9c5427fba73a7c10c377cd39e31d177d7531e`; PR-head run #51054460649; post-merge main run #51055180328; 36 unit/component, 6 Playwright and 12 emulator tests passed.**

## 6A. Post-acceptance concurrency regression follow-up — verified

- A later main-branch CI run exposed an intermittent failure in the durable admin-session exchange rate-limit concurrency test.
- Root cause: the rate-limit timestamp was captured before the retryable Firestore transaction. A request retried after a later request committed could reuse an older timestamp, move `windowStartedAt` backwards and lose a count.
- Targeted fix merged through [PR #29](https://github.com/mohsinquraishi/TIME-TO-TIME/pull/29) as `bacb791e35bef038f4421259f2a36d8dfad74bb4`.
- The transaction now samples time inside each callback attempt and clamps it to the persisted window start. The regression test issues ten concurrent requests, asserts the persisted count is exactly ten and confirms later requests are rejected.
- PR-head CI [#51592199645](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51592199645) and post-merge main CI [#51592493470](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51592493470) passed.
- Post-fix main CI passed 87 unit/component tests, 54 Auth/Firestore emulator tests and 16 Playwright tests. The targeted emulator suite includes the concurrent rate-limit regression test.
- Reopened Phase 7 files are re-frozen. No rate-limit threshold, admin policy, identity, Firebase Rules or production setting changed.

## 7. Current decision

**Phase 7 is accepted and closed for the repository security-foundation scope, including the verified PR #29 rate-limit regression fix.** PR #25 and PR #29 are merged; post-merge main CI run #51592493470 passed. Exact owner/father identities and live Firebase Console settings remain owner-controlled production setup gates before production login; no real identities or live settings were created by this phase.
