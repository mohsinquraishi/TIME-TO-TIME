# Time To Time — Administrator Authentication Design

**Status:** Accepted Phase 7 design; repository implementation merged and CI/emulator verified. Live Firebase settings and real admin identities remain owner-controlled.  
**Date:** 6 December 2026  
**Scope:** Exactly two initial administrators; no customer accounts and no public administrator registration.

## 1. Recommended approach

Use Firebase Authentication for identity and Firebase Admin SDK session cookies for the Next.js server application.

Use the Firestore document admins/{uid} as the authoritative application access allowlist. Do not treat a successful Firebase sign-in alone as permission to use the administrator workspace.

Both initial accounts have the full administrator role. Their actual email addresses and identities must be supplied by the owner; they are not assumed in this design.

## 2. Sign-in flow

1. Admin enters their email and password on the administrator login page.
2. Firebase Web SDK signs in with the Email/Password provider. Public account creation is not exposed.
3. Client sends the resulting Firebase ID token to a same-origin server session endpoint.
4. Server verifies the ID token and requires a recent authentication time (proposed maximum age: five minutes).
5. Server loads admins/{uid}; reject missing, inactive or non-admin records.
6. Server creates a Firebase session cookie with a proposed 12-hour lifetime.
7. Set the cookie as HttpOnly, Secure in production, SameSite=Lax, Path=/, with no Domain attribute. Use a __Host- prefixed cookie name in production.
8. Clear client-side Firebase Auth persistence/state and redirect to the admin workspace.

Firebase supports session-cookie durations from five minutes to two weeks. The five-minute recent-auth check follows the sensitive-session example in Firebase's documentation. The proposed 12-hour duration is a Time To Time security/usability default, not a Firebase requirement.

## 3. Protected request flow

For every protected page and server operation:

1. Require the session cookie.
2. Verify it using Firebase Admin SDK verifySessionCookie with revocation checking enabled.
3. Read admins/{uid} from the server-side Firestore client.
4. Reject the request if the admin record is missing, inactive or does not have the expected full-admin role.
5. Derive actor UID from the verified token. Never accept actor identity or role from request data.
6. Validate request input and enforce domain invariants before using Admin SDK to read/write business records.

The revocation-check option adds a network request. Given only two administrator accounts and the sensitivity of customer/financial data, the proposed baseline favours prompt revocation over minimizing this request. Measure latency during testing; do not remove the check without a documented security review.

The active admin document is the authoritative allowlist. Custom claims are not required for the first release. Firebase documents that custom claims are set server-side and propagate to ID tokens when a new token is issued; relying on claims alone can therefore leave a stale token during a role change. If custom claims are added later, retain the active-admin server check.

## 4. Cookie and CSRF controls

- Production cookie: Secure, HttpOnly, SameSite=Lax, Path=/, no Domain; use a __Host- prefix.
- Do not put session tokens in localStorage, sessionStorage, URLs or browser-readable JavaScript.
- Protect session creation and every state-changing request with CSRF controls. Use a same-origin anti-CSRF token and validate Origin/Referer as an additional boundary.
- Do not rely on SameSite alone as the only CSRF defence.
- Require POST for logout and state-changing actions; do not mutate business data through GET requests.
- Apply strict content types, request-size limits and server-side schema validation.
- Rate-limit login/session endpoints and return generic authentication errors.

## 5. Logout, disablement and recovery

### Ordinary logout

- Clear the session cookie using the same cookie attributes.
- Do not revoke every refresh token on ordinary logout by default, because that would sign the same admin out of their other sessions/devices.
- The cleared cookie is no longer available to that browser. If copied/stolen, it remains valid until expiry unless revoked; the proposed 12-hour maximum bounds this exposure.

### Disable an administrator

A controlled server-side disable operation must:

1. Set admins/{uid}.active to false.
2. Disable the Firebase Authentication user.
3. Revoke the user's refresh tokens.
4. Write an audit event with actor, reason and timestamp.

Every protected request checks the active admin record and token revocation, so disabling the allowlist record blocks access even if an old cookie has not expired.

### Password recovery

Use Firebase Authentication's password-reset flow for the pre-provisioned account. Do not create a public registration flow. Require re-authentication before sensitive account/session changes.

## 6. Admin provisioning

- Provision exactly two Firebase Authentication users through a controlled owner/admin setup procedure.
- Create matching admins/{uid} allowlist records from a server-only administrative operation.
- Verify the supplied email and account ownership before activation.
- Never store passwords in Firestore, repository files or application logs.
- Never commit service-account keys. Prefer the hosting runtime's Application Default Credentials with least-privilege IAM.
- Do not create or activate either account until the owner supplies the exact identities/emails and the deployment environment is approved.

## 7. Firestore and Storage boundaries

- Keep direct client access to private business collections denied.
- The server verifies identity and active admin authorization before every Admin SDK operation because the Admin SDK bypasses Firestore Security Rules.
- Storage access is separately authorized; Firestore permissions do not automatically protect file objects.
- Public website requests must never inherit administrator session access or serialize private records.

## 8. Required tests

- Unauthenticated request is rejected.
- A valid Firebase user without an admins/{uid} record is rejected.
- Inactive admin is rejected even with an otherwise valid session cookie.
- Expired, malformed and revoked session cookies are rejected.
- A recently authenticated admin can establish a session; an old auth_time is rejected.
- CSRF attempts against session creation, logout and business mutations are rejected.
- Logout clears the cookie with matching attributes.
- Disabling an admin blocks their next protected request and revokes Firebase refresh tokens.
- Request-supplied actor UID, role or permissions are ignored.
- Public requests cannot read customer, order, production, finance or audit records.

## 9. Official references

- Firebase session cookies: https://firebase.google.com/docs/auth/admin/manage-cookies
- Firebase custom claims: https://firebase.google.com/docs/auth/admin/custom-claims
- Firestore server client libraries bypass Security Rules: https://firebase.google.com/docs/firestore/solutions/role-based-access

This is a proposed security design, not evidence that authentication or authorization has been implemented or tested.


---

## Phase 7 security baseline (22 December 2026)

The current phase-specific target is documented in [PHASE_7_SECURITY_ARCHITECTURE.md](PHASE_7_SECURITY_ARCHITECTURE.md). Routine defaults delegated by the owner are:

- Firebase Email/Password for exactly two pre-provisioned administrators; disable end-user self-service account creation/deletion and enable email enumeration protection.
- Maximum session lifetime 12 hours; require `auth_time` no older than five minutes for session exchange.
- Production cookie: HttpOnly, Secure, SameSite=Strict, Path=/, host-only `__Host-` prefix. Require exact Origin and double-submit CSRF for state-changing auth requests.
- Ordinary logout clears the current browser cookie; admin disablement deactivates the allowlist, disables the Auth user and revokes refresh tokens.
- Every protected page/API uses a shared server-only active-admin guard. Middleware/Proxy is UX-only.
- Firestore direct client access remains default-deny. Emulator tests run only through an explicit demo-project configuration and never in the default unit suite.

PR #8 remains an unmerged candidate. Its emulator test-isolation defect and missing committed lockfile must be resolved before reuse. No live Firebase setting, real identity or production resource has been configured by this design work.

This is a design baseline, not evidence of implemented or tested authentication.


---

## Phase 7 implementation status (22 December 2026)

The Phase 7 implementation merged to main through PR #25 (`d4a9c5427fba73a7c10c377cd39e31d177d7531e`). It includes server-only Firebase Auth/Admin initialization, a verified-email active-admin allowlist, bounded session exchange, recent-auth and token-revocation checks, CSRF/Origin protection, secure session cookies, a reusable protected API wrapper, a 10-per-15-minute session-exchange limiter, audit writes, a two-active-admin provisioning service, and fail-closed disablement. PR-head CI #51054460649 and post-merge main CI #51055180328 passed; 36 unit/component, 6 Playwright and 12 Auth/Firestore emulator tests passed. No real administrator identities or live Firebase settings were configured.

The login/reset UI and protected admin landing page are implemented. Emulator test suites cover allowlist, CSRF, demo-project guard, default-deny Firestore rules, session exchange, provisioning cap, protected API checks, rate-limit concurrency and disablement.

Exact dependency pins and a committed lockfile are present. PR-head run #216 passed clean npm ci, lint, strict typecheck, server/client boundary check, unit/component tests, production build and browser smoke tests on the pre-provisioning-test snapshot. The final provisioning/disablement changes and dedicated emulator CI job still require a new passing run.

Firebase CLI 15.39.0 is pinned. Current Firebase documentation requires JDK 25+ for the Firestore emulator. No real administrator identities, live Firebase Console settings, cloud resources or production data were changed.
