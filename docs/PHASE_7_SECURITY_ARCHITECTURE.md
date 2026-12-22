# Time To Time — Phase 7 Authentication, Authorization and Security Architecture

**Status:** Phase 7 implementation baseline — proposed pending implementation and verification  
**Phase owner:** 7 — Authentication, authorization and security  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`  
**Inputs:** Accepted Phases 1–6; especially the Phase 5 server boundary and Phase 6 logical persistence/integrity contracts.

## 1. Purpose and strict boundaries

Establish the security foundation before any shared business platform or customer-facing enquiry implementation.

Included:
- Firebase Authentication Email/Password for exactly two pre-provisioned administrators.
- Server-managed Firebase session cookies; no browser-readable session tokens.
- An authoritative `admins/{uid}` allowlist with `active=true`, `role="admin"`, verified email and UID derived only from verified Firebase claims.
- Server-side guards for protected pages and every privileged API/service entry point.
- CSRF and same-origin protections for session creation, logout and later state-changing requests.
- Secure cookie lifecycle, session revocation and administrator disablement procedure.
- Default-deny Firestore and Storage client rules; least-privilege IAM boundary for Admin SDK.
- Audit trail for administrator security lifecycle events.
- Safe environment configuration, emulator isolation, secret handling and security tests.
- Exactly-two-account provisioning runbook, without inventing owner/father email addresses or creating accounts.

Excluded:
- Customer accounts, public registration, public enquiry intake and business modules (Phases 8–10).
- Finance/tax features (Phase 11).
- Supplier/inventory features (Phase 12).
- DTP, media processing and 3D features (Phase 13), though future private uploads must respect the security boundaries established here.
- Production cloud provisioning, billing changes, domain/hosting deployment and account activation (Phase 15 / owner gates).
- Firestore repositories and business persistence adapters (Phase 8).

## 2. Security principals and authorization

### 2.1 Principals

- Public visitor: unauthenticated; no direct private Firestore or Storage access.
- Authenticated Firebase identity without an active allowlist record: no application permissions.
- Active administrator: one of exactly two owner-approved accounts; full administrator role.
- Server runtime: service identity with only the IAM permissions required by deployed server operations. Admin SDK use does not inherit Firestore Rules.

No public endpoint may accept an administrator UID, role, permissions or actor identity from request payloads, query parameters or client state.

### 2.2 Allowlist contract

`admins/{uid}` is the application allowlist and must contain:
- `uid` matching the document ID;
- canonical verified `email`;
- `displayName` only when owner supplied;
- `role: "admin"`;
- `active: boolean`;
- `sessionVersion: non-negative integer` (defaults to `0`, increments to invalidate all existing sessions);
- server timestamps and provisioning actor metadata.

Access is granted only when the session token is valid and not revoked, token email is verified, email matches the allowlist record case-insensitively, the record is active and the role is exactly `admin`. A missing, malformed or unavailable allowlist record fails closed. No role is inferred from a client claim or UI state.

The two user identities and email addresses remain **Blocked** until supplied and verified by the owner. The code must not assume a fixed UID, email or display name. Session records store only a SHA-256 digest of the Firebase session cookie as their document ID; raw session cookies are never persisted.

## 3. Authentication and session lifecycle

1. Firebase Email/Password is the only initial sign-in provider.
2. Firebase self-service account creation/deletion is disabled in project settings; email enumeration protection is enabled. These are manual cloud settings and must be independently verified before login activation.
3. The client signs in using in-memory persistence only and obtains a short-lived Firebase ID token.
4. A same-origin POST exchanges the ID token for a server-created Firebase session cookie. The server verifies the ID token with revocation checking, enforces recent authentication, checks the active allowlist and writes a security audit event before returning the cookie.
5. Session cookie is `HttpOnly`, `Secure` in production, `SameSite=Strict`, `Path=/`, no `Domain`, and uses a `__Host-` prefix in production.
6. The selected application session maximum is 12 hours; recent-authentication window is five minutes. These are **Proposed** application defaults, not Firebase requirements; owner approval is required before production activation.
7. Protected requests verify the session cookie with revocation checking, re-read the active allowlist record, and verify a matching active, unexpired `admins/{uid}/sessions/{sha256(cookie)}` record whose `sessionVersion` matches the admin record. A disabled/missing admin or revoked/missing session is denied even if a cookie has not expired.
8. Logout is POST-only, CSRF-protected, marks only the current hashed session record inactive, and clears both browser cookies. Admin disablement increments `sessionVersion` and revokes refresh tokens, invalidating all prior sessions even after a later reactivation.
9. Password reset uses Firebase's enumeration-protected flow; UI response is generic. No account creation UI or API exists.

Firebase session-cookie duration is supported from five minutes to two weeks. Revocation checking adds an additional network request and is retained for this sensitive two-admin application. See official Firebase session-cookie guidance.

## 4. CSRF, origin and request protections

- Mutating routes require POST/PUT/PATCH/DELETE as appropriate; GET is read-only.
- Session creation, logout and later mutations require exact configured Origin validation and a synchronizer token: random token in a same-site cookie plus matching custom request header, compared in constant time.
- Reject missing, malformed, duplicate or mismatched CSRF values.
- Reject unexpected content types and enforce the Phase 5 bounded streaming request-body contract. Never rely solely on Content-Length.
- Use generic authentication responses; do not reveal whether an email or admin UID exists.
- Responses carrying authentication or private data use `Cache-Control: no-store`.
- Rate limiting is server-enforced and transaction-safe. Firebase Auth abuse controls protect password attempts; the initial session-exchange counter is stored on the existing `admins/{uid}` document using `sessionExchangeWindowStartedAt` and `sessionExchangeCount`, updated transactionally. The implementation default is 10 session exchanges per 15 minutes per UID; this threshold remains Proposed until measured and owner-approved.
- Do not log passwords, ID/session/CSRF tokens, full request bodies, customer contact details or financial payloads.

## 5. Cookies and headers

Production session cookie:
- `__Host-tt_session`; `HttpOnly; Secure; SameSite=Strict; Path=/`; no Domain; max-age bounded by the approved session duration.

Production CSRF cookie:
- `__Host-tt_csrf`; readable by same-origin JavaScript because it is echoed in a custom header; `Secure; SameSite=Strict; Path=/`; no Domain; short lifetime.

Development cookie names may omit `__Host-` only when running on localhost over HTTP. Production must reject insecure configuration rather than silently downgrade cookie security.

Retain Phase 4/5 security headers and add tests for relevant headers on auth responses. Do not expose tokens in URLs or browser storage.

## 6. Administrator provisioning and disablement

Provisioning is a controlled owner-only operation, not a public route:
1. Owner supplies and verifies the two administrator identities and email addresses.
2. Owner confirms Firebase project and approved environment.
3. Authorized operator enables Email/Password and verifies self-service account creation/deletion is disabled and email enumeration protection is enabled.
4. Create exactly two Firebase Auth users through Console or a controlled Admin SDK process; set verified email only after identity verification and the appropriate verification procedure.
5. Use `scripts/provision-admins.mjs` in dry-run mode, then with `--apply` and `OWNER_APPROVED_ADMIN_PROVISIONING=true` to create exactly two inactive allowlist records and `admin.provisioned` audit events. The script verifies exactly two Auth users and never creates users or passwords.
6. After separate owner approval, use the same script with `--activate` and `OWNER_APPROVED_ADMIN_ACTIVATION=true` to activate both records transactionally and record `admin.activated` events.
7. Verify both accounts can sign in and a third account cannot.

Disablement/compromise procedure:
1. For an owner-approved disablement of either administrator, use `scripts/disable-admin.mjs` in dry-run mode, then `--apply` with `OWNER_APPROVED_ADMIN_DISABLEMENT=true`. Both admins remain full administrators; there is no permanent role hierarchy.
2. The script verifies the two known identities, transactionally sets `admins/{uid}.active=false` and increments `sessionVersion`, then disables the Firebase Auth user and revokes refresh tokens.
3. Append-only audit events record the allowlist and completed/partial disablement.
4. Verify protected routes reject the account and old session records no longer match the session version.
6. Reactivation requires owner approval and identity re-verification.

No admin identity, password, service-account key or production secret is stored in the repository.

## 7. Firestore, Storage and IAM

- Firestore client rules remain default-deny for all collections during Phase 7. Do not add client-side admin access: privileged operations go through the authenticated server boundary.
- Storage is still a proposed provider and no bucket is provisioned. If rules are authored, they remain default-deny until Phase 13 defines upload paths, metadata, size/type validation and workflows.
- Admin SDK bypasses Firestore Security Rules. Every privileged server entry point must call the active-admin guard or an explicitly documented public-service guard before privileged reads/writes.
- Runtime service account uses Application Default Credentials and least-privilege IAM; no service-account JSON key in source control.
- No Firebase project setting, Auth provider, account, ruleset, IAM role, billing plan or cloud resource is changed by a repository merge.

## 8. Audit requirements

Security audit events are append-only and server-authored, following the accepted Phase 6 `auditEvents` shape. Record only:
- event ID, schema version, `entityType`, `entityId` and `action`;
- actor UID derived from verified session, or an explicit documented system actor;
- server `occurredAt`, request ID and bounded reason where required;
- selective before/after summary only when a later business operation requires it.

Required events include session created, logout, admin provisioned, activated, disabled, reactivated, password-reset initiation where available, authorization denial and security configuration verification. Never store credentials, raw tokens or unnecessary personal data. Audit write failure on session creation must fail closed; a security event must not be silently discarded.

## 9. Environment and secret controls

- Separate emulator/development and production Firebase project IDs.
- Emulator tests require a `demo-*` project ID and both Auth and Firestore emulator hosts bound to loopback addresses; unit tests must not load integration suites.
- Refuse to initialize production Firebase Admin SDK when emulator variables are partially set or point to a non-demo project.
- Public Firebase web configuration may be exposed only as documented non-secret identifiers; privileged credentials remain server-only.
- Use hosting runtime ADC in deployment. Validate required env variables at startup and reject insecure production origins/cookie settings.
- Never commit populated `.env` files, private keys, tokens or secrets.

## 10. Implementation dependency baseline

The Phase 7 branch pins the following exact versions after checking official release notes and compatibility with the accepted Node 24.12.0 / Next.js 16.5.3 foundation:

| Package | Pinned version | Purpose / evidence |
|---|---:|---|
| `firebase` | `13.5.1` | Browser Email/Password Auth SDK; latest JS release shown in Firebase release notes on 14 Dec 2026 |
| `firebase-admin` | `14.7.0` | Server token/session verification and Firestore access; latest Admin Node release shown on 15 Dec 2026 |
| `firebase-tools` | `16.0.1` | Auth/Firestore emulator orchestration; emulator CI uses Java 25 per current CLI release requirements |
| `jsdom` | `28.1.0` | DOM test environment with patched `parse5` 8.1.1; compatible with the pinned Node 24.12.0 runtime |
| `@firebase/rules-unit-testing` | `6.0.0` | Firestore Rules emulator tests |
| `zod` | `4.6.7` | Runtime validation for session exchange |
| `server-only` | `0.0.1` | Explicit Next.js server-module import guard, backed by the Phase 5 static import-graph check |

The committed `package-lock.json` is generated from the exact package manifest and CI installs with `npm ci`. Scoped npm overrides pin `archiver-utils` and `exegesis` to patched `glob` 14.0.6 without forcing an unrelated Archiver major. The resolved tree uses `minimatch` 11.0.20 and `parse5` 8.1.1. CI runs `npm audit --audit-level=moderate`. Re-review current security advisories and release notes before each production release.


### Emulator limitation and production concurrency gate

The emulator suite verifies the session-exchange counter's persisted state and boundary (10 allowed, the next 2 denied) through successive requests. The Firebase Emulator Suite is not a production concurrency oracle; its transaction contention/serialization behavior can differ from a provisioned Firestore database. Before production activation, run a controlled staging test against a non-production Firestore database with at least 25 simultaneous session exchanges for one active admin. Acceptance: exactly 10 requests are allowed in the window, all remaining requests are rate-limited, no transaction silently loses increments, and a concurrent disablement prevents session issuance. This test is a hard production release gate; do not run it against production customer data.

## 11. Threat model and required controls

| Threat | Required control | Verification |
|---|---|---|
| Public user self-registers | Disable Firebase self-service registration; no app registration route | Console verification + route inventory |
| Authenticated non-admin accesses workspace | Active allowlist + verified email + role check on every request | Unit + emulator + browser tests |
| Stolen/revoked session cookie | HttpOnly/Secure/SameSite, revocation check, bounded lifetime | Emulator session tests |
| Disabled admin retains access | Active record check on every protected request; disable + revoke flow | Integration test |
| CSRF/session fixation | Exact Origin + synchronizer token + session exchange | Negative route tests |
| Spoofed actor/role | Derive actor only from verified token; ignore payload claims | Route/service tests |
| Firestore direct access | Default-deny rules | Rules emulator matrix |
| Admin SDK misuse | Server-only import graph + mandatory guard + least-privilege IAM | Static checks + code review |
| Token/secret leakage | No logs/storage/URLs; secret scanning | Static scan + tests |
| Brute-force/session abuse | Firebase Auth abuse controls + server transaction rate limits | Emulator concurrency tests |
| Auth service outage | Fail closed; safe 503, no bypass | Fault-injection tests |
| Cross-environment data access | Explicit project ID and emulator guard | Startup and emulator tests |

## 12. Acceptance criteria

### Engineering
- Firebase Admin/client SDK dependencies and lockfile are exact and reproducible.
- Server/client boundary is enforced; Admin SDK is server-only.
- Session and allowlist checks are centralized, fail closed and applied to every protected server entry point.
- CSRF, cookie, request-size, origin, rate-limit and audit controls are tested.
- Firestore and any authored Storage rules compile and pass emulator tests.
- Emulator tests cannot run through the default unit-test command or against a non-demo project.
- No secrets or production resources are introduced.
- CI passes clean install, lint, strict TypeScript, server boundary, unit, emulator/rules suites, production build and browser smoke tests.

### Product
- Only two owner-approved full admins can access the admin workspace.
- No customer account, registration, public admin creation or account-management surface exists.
- Admin sign-in, generic password reset response, protected workspace and logout are coherent.
- Owner-controlled provisioning/disablement is documented and auditable.

### Experience
- Login, error, loading and recovery states are accessible and responsive.
- Keyboard operation, focus visibility, labels, status announcements and mobile layout are verified.
- Authentication failures do not reveal account existence or internal system details.
- Manual screen-reader/usability and WCAG 2.2 AA conformance remain Phase 14 verification, not claimed here.

## 13. Owner and external approval gates

**Blocked — owner:** two administrator names/emails and verification; session duration/recent-auth/rate-limit policy; production activation; any account provisioning or disablement.
**Blocked — owner/security:** production Firebase project selection, IAM permissions, domain/origin and hosting environment.
**Blocked — owner/billing:** Blaze/billing changes, paid services and cloud provisioning.
**Blocked — legal/privacy:** retention, privacy notice and incident-notification obligations.
**Confirmed:** exactly two separate full admins; no customer accounts; Firebase Authentication; Cloud Firestore primary database; default-deny private data.
**Proposed:** 12-hour session, five-minute recent-auth, SameSite=Strict, per-admin session exchange limit. Treat as implementation defaults only until owner approves production policy.

## 14. Official references

- Firebase session cookies and revocation: https://firebase.google.com/docs/auth/admin/manage-cookies
- Firebase user management / disable self-service account creation: https://firebase.google.com/docs/auth/users
- Firebase email enumeration protection: https://firebase.google.com/docs/auth/web/password-auth
- Firebase Auth Emulator connection: https://firebase.google.com/docs/emulator-suite/connect_auth
- Firestore Emulator connection: https://firebase.google.com/docs/emulator-suite/connect_firestore
- Firestore Rules emulator tests: https://firebase.google.com/docs/firestore/security/test-rules-emulator
- Firestore server libraries and Rules/IAM boundary: https://firebase.google.com/docs/firestore/solutions/role-based-access

This document defines the Phase 7 implementation contract. It is not evidence that authentication is deployed, the two accounts exist, security settings are enabled, rules are deployed, or the application is production-ready.
