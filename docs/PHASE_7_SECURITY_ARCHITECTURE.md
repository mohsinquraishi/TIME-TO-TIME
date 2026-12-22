# Time To Time — Phase 7 Authentication, Authorization and Security Architecture

**Status:** Accepted and merged; post-merge main CI passed  
**Phase owner:** 7 — Authentication, authorization and security  
**Last reviewed:** 22 December 2026

## 1. Purpose and scope

Establish the identity and authorization boundary before customer, enquiry, order or financial data is introduced.

Included: Firebase Authentication for exactly two separately provisioned administrators; server-managed sessions; CSRF/Origin controls; central active-admin authorization; default-deny Firestore client access; provisioning/disablement design; secrets/audit controls; isolated Auth/Firestore emulator tests and CI.

Excluded: production Auth users or Firebase Console changes; Firestore/Storage/billing/hosting provisioning; customer/business modules; public catalogue reads; finance, inventory, DTP, media/3D and release certification. No real customer or production data is used.

## 2. Baseline and candidate review

- Firebase Authentication and Cloud Firestore are confirmed platform choices. Exactly two separate full-admin identities and no customer accounts/public registration are confirmed requirements.
- Phase 5 provides bounded JSON parsing, server-only import enforcement, Route Handler conventions and safe error contracts. Phase 6 requires privileged Firestore access to remain server-only because Admin SDK bypasses Firestore Rules.
- At Phase 7 start, main had no Firebase Auth implementation or Firebase SDK dependencies. That baseline has been superseded: the accepted Firebase Auth/Admin implementation and exact dependencies are now merged to main. Firestore client rules remain default-deny.
- PR #8 was an earlier candidate and was not merged wholesale. PR #25 on `phase-7/auth-security-implementation` was accepted and merged to main as `d4a9c5427fba73a7c10c377cd39e31d177d7531e`.
- The accepted implementation separates default unit tests from emulator-only integration/rules tests. The emulator-only config applies a fail-closed demo-project/Auth/Firestore-host guard before Firebase Admin test imports; 12 emulator tests passed on PR-head and post-merge main CI.
- Main CI requires `npm ci`; exact Firebase dependencies and the committed lockfile are verified by clean install. PR-head run #51054460649 and post-merge main run #51055180328 passed the frontend and emulator jobs.

## 3. Trust and authorization model

`admins/{uid}` is the authoritative application allowlist. Firebase sign-in alone does not grant application access. Every protected server request must:
1. Require a session cookie and verify it with Firebase Admin `verifySessionCookie(cookie, true)`.
2. Read the current `admins/{uid}` record.
3. Require `active === true`, `role === "admin"`, and a verified Firebase email matching the normalized stored email.
4. Derive actor UID from the verified token; ignore caller-supplied actor IDs, roles and permissions.
5. Validate request input using the Phase 5 bounded parser before privileged data access.

One server-only guard must be reused by every protected page and API. Middleware/Proxy may redirect optimistically but is not a security boundary. Hidden UI, client-side state and Firebase custom claims alone are not authorization.

## 4. Delegated technical defaults

Under the owner's instruction to resolve routine technical decisions:
- Use Email/Password only for two pre-provisioned admins; disable end-user self-service account creation/deletion and enable email enumeration protection.
- Maximum session-cookie lifetime: 12 hours. Require `auth_time` no older than five minutes at session exchange.
- Production session cookie: HttpOnly, Secure, SameSite=Strict, Path=/, host-only, `__Host-` prefix. Use double-submit CSRF token and exact Origin validation on state-changing auth routes.
- Ordinary logout clears the current browser cookie without revoking every device. Disablement must deactivate allowlist, disable Auth user and revoke refresh tokens; each request checks revocation and active status.
- Keep direct Firestore client reads/writes default-deny throughout Phase 7. Public catalogue access belongs to Phase 9.
- Default unit tests never execute emulator suites. Auth/Firestore integration tests run only through an explicit `demo-*` project configuration with both emulator hosts and a fail-closed guard.
- Retain 10 session exchanges per admin UID per 15 minutes only as a secondary session endpoint control; it is not password brute-force protection.

These decisions do not authorize live Firebase settings, real identities, billing, permanent region, service accounts or cloud provisioning.

## 5. Provisioning, disablement and audit

The owner supplies exact identity/email details. A controlled server-only provisioning operation must target a verified project, create no more than two active admin records, prevent duplicate UID/email, set `role: "admin"`, and audit the actor/time. No passwords, real emails, service keys or credentials belong in source control.

Disablement must fail closed: mark allowlist inactive, disable Firebase Auth user, revoke refresh tokens and append an audit event with actor/reason/time. Do not report success until required steps are confirmed; make partial failure safely retryable. Password reset responses remain generic.

## 6. Firestore and Storage boundary

Firestore client rules remain default-deny for every collection in Phase 7. Admin SDK bypasses these rules, so each server operation must enforce the shared guard and least-privilege runtime IAM. No public reads/writes are introduced.

Storage is not provisioned in this phase. Before any bucket/upload workflow is enabled, the owning phase must add and emulator-test default-deny Storage rules and narrow path/type/size controls. Firestore rules do not secure Storage objects.

## 7. Emulator isolation and test matrix

- Default `npm test` / `npm run test:unit` includes unit/component tests only and cannot initialize Firebase or connect to a project.
- Explicit Auth/Firestore emulator config requires `FIREBASE_PROJECT_ID` beginning `demo-` and both emulator host variables. Guard runs before importing Firebase Admin initialization.
- CI starts emulators, waits for readiness, runs the isolated suite and cleans up. Tests use unique IDs and clean up users/documents in finally/after hooks.
- Test unauthenticated, non-admin, forged claims, active/inactive admin, missing/unverified/mismatched email, expired/revoked tokens, old/future auth_time, CSRF, untrusted/missing Origin, malformed/oversized body, rate-limit concurrency, audit failure, logout, disablement and every protected page/API bypass.
- Firestore rules tests assert denial for all direct client paths, including apparently privileged token claims.
- Never fall back to production credentials or a real project ID in tests.

## 8. Acceptance across three dimensions

**Engineering:** exact-pinned dependencies and committed lock; clean npm ci; server-only initialization; bounded parsing; centralized guard; safe cookies/CSRF/revocation; default-deny rules; isolated emulator tests; full CI and post-merge checks pass.

**Product:** only two owner-provisioned full admins; no customer accounts or public registration; inactive/unlisted/unverified/disabled identities denied; provisioning and disablement auditable; no business module added prematurely.

**Experience:** accessible responsive login/reset/error/rate-limit/expired-session states; keyboard/focus/error announcement; no private content before server authorization; generic errors do not reveal account existence.

## 9. Ownership and change control

Phase 7 owns `ADMIN_AUTH_DESIGN.md`, this architecture/acceptance record, Firebase Auth/Admin initialization, session/cookie/CSRF modules, admin login/logout/session routes, active-admin guard, provisioning/disablement, Firestore rules, emulator tests and security CI.

Shared files require minimal reopening:
- `package.json` and `package-lock.json`: Phase 4 owner; exact pins + regenerated committed lock + full CI required.
- `.github/workflows/frontend-ci.yml`: Phase 4 owner; add only a bounded emulator job, retain read-only permissions and npm ci.
- `firebase.json`: Phase 6/15 shared contract; no production region/resource changes.
- `src/server/http/**`: frozen Phase 5 contract; consume bounded parser, do not duplicate it.

PR #25 merged to canonical main as `d4a9c5427fba73a7c10c377cd39e31d177d7531e`; PR-head run #51054460649 and post-merge main run #51055180328 passed.

## 10. Blockers and non-claims

- Firebase Auth code/dependencies are merged to main. PR-head run #51054460649 and post-merge main run #51055180328 passed; 36 unit/component tests, 6 Playwright tests and 12 emulator tests passed. High/critical audit, production moderate-or-higher audit and credential-pattern scan passed. Seven moderate findings remain in development-only Firebase CLI transitive dependencies; production dependency audit is clean.
- Exact Firebase/Auth dependency pins and lockfile are committed; clean npm ci passed on run #216 before the latest provisioning/emulator additions.
- Current execution environment cannot clone the repo locally; GitHub CI is required for runtime verification.
- Live Firebase Console settings and exact owner/father identities are not available to configure/provision.
- No emulator execution, production Firebase resources, Storage bucket, billing or IAM changes occurred.
- No production readiness or security certification is claimed.

## 11. Official references

- https://firebase.google.com/docs/auth/admin/manage-cookies
- https://firebase.google.com/docs/auth/users
- https://firebase.google.com/docs/auth/web/password-auth
- https://firebase.google.com/docs/rules/unit-tests
- https://nextjs.org/docs/app/guides/authentication
