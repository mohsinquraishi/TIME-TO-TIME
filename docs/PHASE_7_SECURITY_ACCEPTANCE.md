# Time To Time — Phase 7 Security Acceptance

**Status:** In progress — design baseline prepared; implementation and emulator evidence not accepted  
**Phase:** 7 — Authentication, authorization and security  
**Owner authority:** Routine technical defaults delegated 22 December 2026; identities and production infrastructure remain owner-controlled

## 1. Acceptance boundary

Phase 7 is complete only when server-side authentication and authorization are implemented, isolated emulator tests execute, and all CI checks pass on PR head and post-merge main. This phase does not create real admin identities, change live Firebase settings, provision production resources or certify the complete product.

## 2. Engineering acceptance

| ID | Criterion | Evidence required | Status |
|---|---|---|---|
| SEC-ENG-01 | Exact Firebase Auth/Admin dependencies and committed lock | Clean npm ci and dependency review | Verified on PR-head run #216; rerun after latest additions |
| SEC-ENG-02 | Server-only Firebase initialization and emulator/production separation | Import-boundary and initialization tests | Implementation authored; boundary check passed on run #216; rerun pending |
| SEC-ENG-03 | Session exchange validates bounded body, Origin, CSRF, token revocation, recent auth, verified email, allowlist and rate limit | Route and emulator tests | Implementation authored; emulator execution pending |
| SEC-ENG-04 | Shared active-admin guard protects every page/API before privileged access | Negative route/API tests | Guard and protected API wrapper implemented; emulator tests pending |
| SEC-ENG-05 | Cookie attributes, expiry, logout and disablement/revocation are correct | Cookie lifecycle tests | Design defined; execution pending |
| SEC-ENG-06 | Firestore client access stays default-deny | Rules compile + emulator tests | Rules verified statically; emulator pending |
| SEC-ENG-07 | Default unit tests exclude emulator suites; explicit demo-only suite fails closed | Test discovery + missing-env negative tests | Implemented; guard unit tests passed on run #216; emulator suite pending |
| SEC-ENG-08 | Auth/session/rules/CSRF/concurrency/audit/cleanup cases pass emulators | CI emulator evidence | Tests and read-only JDK 25 CI job authored; execution pending |
| SEC-ENG-09 | No secrets, real identities or production data committed | Secret scan + changed-file review | Pending |
| SEC-ENG-10 | Existing frontend/server regression remains green | npm ci, lint, typecheck, unit, build, Playwright, emulator CI | Blocked |

## 3. Product acceptance

- Exactly two separate owner-provisioned full-admin accounts can access the workspace.
- No customer accounts/login and no public admin registration.
- Missing, inactive, non-admin, unverified, mismatched or disabled identities are denied.
- Password reset response is privacy-preserving.
- Provisioning/disablement are controlled, documented and auditable.
- No business module or production data is introduced.

**Status:** Requirements and control design reconciled; provisioning and disablement services authored; emulator verification pending.

## 4. Experience acceptance

- Login/reset/loading/generic failure/rate-limit/expired-session states are accessible.
- Keyboard operation, focus visibility, labels, error announcements and responsive layout are tested.
- Private content is not rendered before server authorization.
- Errors do not reveal whether an email is an administrator account.

**Status:** Login/noindex/protected redirect browser smoke tests passed on run #216 before latest backend-only additions; full final-head regression pending. This is not a WCAG conformance claim.

## 5. Repository evidence and blockers

- Phase-start main commit: `42a4aa6a34b21f8e6b65d3dfd1579d05836b6e6b`.
- PR #8 is open, draft, unmerged and non-mergeable; head `6c0e7b79ea4050a13e7cb245685b81034476d23e` has no reported workflow runs.
- PR #8 has 56 changed files and no committed package lock. Its default Vitest config can include Auth/Firestore integration tests without the emulator guard. Do not merge it wholesale.
- Main CI uses `npm ci`; Phase 7 must add exact dependency pins and a reviewed committed lock.
- Phase 5 bounded request parsing and server-only import checks must be reused.
- Firebase CLI 15.39.0 is pinned; Firestore emulator CI uses JDK 25 per current Firebase requirements. The new emulator suite has not yet completed on the latest head.

## 6. Required verification before acceptance

1. Fix test isolation; prove default tests cannot initialize Firebase or contact any project.
2. Generate and commit exact dependency lock; prove clean npm ci.
3. Pass lint, strict typecheck, unit/component tests and production build.
4. Run Auth and Firestore emulators using explicit demo project and execute isolated rules/session suites.
5. Prove tests fail closed if either emulator host is missing or project ID is not demo.
6. Test protected routes/APIs against missing, expired, revoked and inactive-admin sessions before privileged access.
7. Run Playwright login route, noindex, keyboard, responsive and protected-route tests.
8. Review changes for secrets, production IDs, unsafe rule relaxation and frozen Phase 4/5 changes.
9. Merge only after PR checks pass; verify post-merge main checks.
10. Record merge SHA, CI run IDs and test counts.

## 7. Current decision

**Phase 7 is not accepted or closed.** Design and delegated routine defaults are prepared. Authentication code, centralized authorization, emulator tests and CI evidence remain outstanding. Exact identities and live Firebase Console configuration remain owner-controlled gates before production login.
