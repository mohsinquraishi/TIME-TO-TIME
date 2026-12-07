# Phase 1 — Engineering Foundation and Secure Admin Identity

**Status:** In progress — initial scaffold and first session-boundary code authored; executable validation remains pending.  
**Planning baseline accepted:** 7 December 2026.

## Scope and guardrails

Phase 1 establishes the application runtime, reproducible dependency setup, environment validation, server-only Firebase initialization, local emulator workflow, CI checks and the two-admin identity boundary. It must not provision paid cloud resources or create owner/father accounts without the required identities and environment approval.

## Initial implementation authored

- Next.js App Router and TypeScript application shell.
- Strict TypeScript configuration and ESLint flat config.
- Node.js 24.12+ runtime requirement (the owner previously verified Node.js 24.22.3; Rules Unit Testing 6.0.0 requires Node.js 24.12+).
- Explicit dependency versions in package.json; a generated and reviewed npm lockfile is still required before CI can be trusted.
- Zod-based server environment validation with bare-origin enforcement and HTTPS required in production.
- Baseline browser security headers, with production HSTS; a tested CSP remains a release gate.
- Firebase Admin SDK isolated in a server-only module and initialized with Application Default Credentials outside emulator mode.
- Firebase client authentication uses in-memory persistence for the sign-in handoff; the login form includes a generic password-reset response to avoid revealing account existence.
- Admin session endpoint checks recent sign-in, verified email matching the admins/{uid} record, active full-admin allowlist, exact Origin and double-submit CSRF token.
- Session cookies are HttpOnly, SameSite=Strict, Secure in production, host-only in production, and capped at the proposed 12 hours; owner approval remains pending.
- Protected admin page rechecks the session and active-admin record on every server render.
- Local Auth and Firestore emulator ports configured in firebase.json; browser Auth emulator connection is opt-in through NEXT_PUBLIC_USE_FIREBASE_EMULATORS.
- Firestore Rules Unit Testing suite covers unauthenticated, authenticated non-admin and forged admin-claim direct client access; execution still requires the Firestore emulator.
- Guarded emulator integration tests cover active/inactive/non-admin/verified-email allowlist checks, CSRF/origin rejection, revoked tokens, session/logout cookies, concurrent session rate limiting, idempotency replay/conflict and append-only audit writes; they refuse to run unless both emulators and a demo-* project are configured.
- Vitest and Playwright harnesses with initial environment, CSRF and browser smoke tests.
- Server-only append-only audit event writer records successful administrator session creation with a server-generated request ID; no passwords or tokens are stored.
- Generic Firestore transaction idempotency helper hashes keys/payloads, returns prior results for matching retries and rejects key reuse with a different payload.
- Existing default-deny Firestore rules remain unchanged.

## Security limits still to resolve

- A Firestore-transaction-backed per-admin session-creation limiter (proposed 10 attempts per 15 minutes) and unit-tested decision function are authored; owner approval and concurrent emulator verification remain pending. Firebase Authentication's own abuse controls handle password sign-in attempts.
- Logout clears the browser session cookie; stolen session cookies remain valid until expiry or revocation. The design intentionally avoids global token revocation on ordinary logout.
- Admin provisioning and disablement workflows are not yet implemented. Firebase Authentication user self-service account creation/deletion must be disabled and email enumeration protection enabled in project settings; both must be verified before login/password reset is enabled.
- Firestore Rules Unit Testing cases are authored but have not yet been executed; protected-page authorization and recent-auth age integration tests remain outstanding; emulator route tests are authored but not yet executed.
- No real admin users are created. Exact admin emails and account ownership are still owner-provided inputs.
- No Cloud Firestore database, Storage bucket, hosting service or billing change has been provisioned.

## Required next work

1. Synchronize a clean local checkout and install dependencies on Node.js 24.12 or later. Use .env.emulator.example for local emulator-only configuration; it targets the demo-time-to-time project ID.
2. Generate and commit package-lock.json using the pinned package versions.
3. Run lint, type-check, unit tests, production build and Playwright smoke test; fix all findings.
4. Verify installed package peer compatibility and update exact pins if needed.
5. Complete Auth and Firestore emulator setup and default-deny rule tests.
6. Run Firestore Rules Unit Testing and the rate-limit/idempotency/audit integration suite against the demo emulators; fix all findings.
8. Verify Firebase Auth user self-service account creation/deletion is disabled and email enumeration protection is enabled; test that end-user registration is rejected while controlled Admin SDK provisioning and generic password-reset behaviour work.
9. Complete session/logout/CSRF/revocation and inactive-admin tests.
10. Add controlled admin provisioning/disablement service; do not activate real accounts before the owner supplies both identities.
11. Add typed route/service boundaries and numbering foundations.
12. Add CI after the lockfile exists; include secret/dependency scanning and build/test gates.
13. Update this document and roadmap only when implementation and test evidence exist.

## Dependency and runtime research

- Next.js installation documentation states Node.js 20.9 or later: https://nextjs.org/docs/app/getting-started/installation
- Firebase Admin Node.js SDK requires Node.js 22 or later: https://firebase.google.com/docs/admin/setup
- Firebase Emulator Suite supports local Auth/Firestore testing and reads emulator settings from firebase.json: https://firebase.google.com/docs/emulator-suite/install_and_configure
- Firebase Authentication supports disabling end-user self-service account creation/deletion for projects where administrators provision users: https://firebase.google.com/docs/auth/users. This avoids requiring Identity Platform blocking functions solely to prevent public sign-up.
- Firebase recommends email enumeration protection to reduce account discovery through sign-in and password-reset endpoints: https://firebase.google.com/docs/auth/web/password-auth
- Firestore Admin SDK connects to the emulator using FIRESTORE_EMULATOR_HOST without a URL scheme: https://firebase.google.com/docs/emulator-suite/connect_firestore
- Auth emulator accepts emulator-issued ID tokens and session cookies through the Admin SDK only when FIREBASE_AUTH_EMULATOR_HOST is configured; never set it in production: https://firebase.google.com/docs/emulator-suite/connect_auth
- Auth emulator does not reproduce production rate limiting/anti-abuse controls, so emulator success does not replace production configuration review: https://firebase.google.com/docs/emulator-suite/connect_auth
- The initial dependency pins were checked against current npm package listings on 7 December 2026. They remain provisional until a clean npm install and lockfile validation complete.

## Acceptance evidence

Phase 1 is not complete until clean-install reproducibility, lint/type/build/unit/e2e tests, emulator rule tests, unauthenticated/non-admin/inactive-admin denial, CSRF/session/revocation behaviour, actor-spoofing protection, durable rate limiting, default-deny rules, secret scanning and CI are all verified.
