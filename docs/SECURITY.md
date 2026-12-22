# Time To Time — Security and Privacy Baseline

**Status:** Required controls and proposed implementation approach; not implemented or tested  
**Last updated:** 6 December 2026

## 1. Security objectives

Protect customer, operational, production and financial information. Prevent unauthorized access, accidental public disclosure, duplicate financial operations and tampering with business history.

This document is a baseline, not a security certification or completed audit.

## 2. Identity and access

- Exactly two initial administrators, each with a separate Firebase Authentication account.
- No public registration for administrators.
- No customer accounts or customer login.
- Admin accounts are provisioned and disabled through a controlled server-side process.
- Every protected request verifies the authenticated identity and active admin authorization.
- Record the actual administrator UID for every business action.
- Do not rely on hidden navigation or disabled buttons as authorization.
- Use the proposed server-managed Firebase session-cookie design in ADMIN_AUTH_DESIGN.md.
- Treat admins/{uid}.active as the authoritative allowlist check on every protected server request; custom claims are not the initial source of authorization.
- Define session expiry/revocation and CSRF protections; test disabling an admin against existing sessions.
- Do not share admin credentials.

Both initial admins have full administrator permissions. Future role granularity requires an explicit scope/security decision.

The active implementation contract is PHASE_7_SECURITY_ARCHITECTURE.md. The detailed original proposal in ADMIN_AUTH_DESIGN.md is superseded by the Phase 7 contract. The active-admin record is checked even when the Firebase session is valid; a Firebase sign-in alone does not grant application access.

## 3. Server-side trust boundary

Firebase Admin SDK bypasses Firestore Security Rules. Therefore:
- Keep Admin SDK usage in server-only modules.
- Never bundle service credentials or privileged configuration into client code.
- Verify the user's session and active admin record before every privileged operation.
- Validate all input at the server boundary.
- Enforce business invariants in server domain services.
- Use least-privilege IAM for runtime service identities.
- Do not trust client-supplied actor IDs, totals, prices, statuses, timestamps or permissions.

## 4. Firestore Security Rules

Default-deny all internal collections. Public clients may read only deliberately published public catalogue/gallery records. Public users must not directly write enquiries or internal records; use a restricted server endpoint.

Rules must be tested with the Firebase Emulator Suite, including:
- unauthenticated access to every private collection;
- authenticated but non-admin access;
- inactive admin access;
- active admin access where intended;
- direct client writes to financial, numbering, stock and audit collections;
- attempts to read unpublished product/media records;
- attempts to query beyond published records.

Firestore rules are not filters: client queries must be constrained to data the rules allow. A query that could return forbidden documents must fail rather than silently filter them.

Do not deploy illustrative rules as production rules. Compile and test the actual rules before release.

## 5. Cloud Storage security

Storage has independent rules and must not inherit assumptions from Firestore access.

- Private by default.
- Public paths only for explicitly approved published assets.
- Restrict upload paths to authorized workflows.
- Validate maximum size and allowed content types in rules where possible.
- Validate file signatures and scan/process uploads server-side where appropriate.
- Prevent path traversal and arbitrary object overwrite.
- Separate customer, order, finance, production, design and public media access.
- Do not expose private file paths in public pages or logs.
- Treat signed URLs as bearer credentials; use short expiries and do not promise immediate revocation.
- Audit sensitive upload, download, publication and deletion actions.

## 6. Public enquiry abuse controls

Public enquiry endpoint should:
- accept only necessary fields;
- validate lengths, formats and allowed values;
- enforce rate limits and abuse detection;
- use Firebase App Check where supported and correctly configured;
- avoid direct public Firestore writes;
- avoid revealing whether a private customer record exists;
- return generic, safe error messages;
- log request IDs and abuse signals without excessive personal data.

App Check is abuse mitigation, not a replacement for authentication or authorization. Monitor before enabling enforcement and test legitimate customer journeys.

## 7. Financial and business integrity

- Server-side calculations only.
- Server-controlled document numbering and idempotency.
- Transactions validate payment allocations, refunds, fulfilment quantities and inventory movements.
- Issued documents and historical approvals are immutable through ordinary application workflows.
- Correct financial errors with reversal/adjustment records.
- Do not allow clients to write counters, payment allocations, refunds, financial projections or audit events.
- Never run external side effects inside retryable Firestore transaction callbacks.
- Audit sensitive changes and record reasons for cancellations/adjustments.

GST configuration, invoice legal content and tax treatment remain blocked pending accountant verification.

## 8. Data minimisation and privacy

- Collect only information needed for enquiries, customer service, fulfilment and records.
- Restrict access to customer contact details and private files to administrators.
- Avoid logging full phone numbers, addresses, file contents or financial details unless necessary.
- Do not place personal or financial data in analytics or public URLs.
- Define retention and anonymisation rules with appropriate professional advice before implementation.
- Archive customers by default; anonymisation must be controlled and audited, while legally required records remain intact.
- No customer self-service access or public order tracking in initial release.

## 9. Secrets and configuration

- Use environment-specific secrets management.
- Keep service account credentials, API keys with privileged scopes and signing secrets out of source control.
- Commit only documented variable names/placeholders in example environment files.
- Rotate credentials if exposed.
- Separate development, staging and production Firebase projects.
- Review repository history for accidental secrets before public launch.

## 10. Audit and monitoring

Audit important events: admin provisioning/disablement, customer merge/anonymisation, quotation issue/revision, approval, order conversion/change/cancellation, production transitions, quality checks, fulfilment, invoice issue, payments, allocations, refunds, expenses, stock changes, media publication and access-policy changes.

Audit entries should include actor, action, entity, time, request ID and reason where relevant. Do not store passwords, tokens or unnecessary sensitive payloads.

Monitor authentication failures, authorization denials, rate-limit events, server errors, failed background jobs and unusual financial operations.

## 11. Backups and recovery

- Configure backups only after confirming supported product, region, retention and cost.
- Document recovery point and recovery time objectives before launch.
- Verify backups by restoring into a non-production environment.
- Perform periodic restore drills.
- Restrict backup access and audit restoration.
- Do not claim backup protection until a restore has been successfully tested.

## 12. Required security tests before release

- Auth/session verification and admin disablement.
- Public/private Firestore rule tests in emulator.
- Storage rule tests for path, type, size and access.
- Server authorization tests for every protected API.
- Input validation and upload validation.
- Rate limiting and public enquiry abuse tests.
- Idempotency/concurrency tests for numbering, payments and fulfilment.
- Audit completeness and tamper-resistance review.
- Dependency and secret scanning.
- Backup restore drill.
- Accessibility and privacy review.

## 13. Incident handling

Prepare a simple incident procedure before production:
1. Contain access or disable affected credentials.
2. Preserve relevant logs and audit records.
3. Assess affected data and workflows.
4. Restore or correct from verified sources.
5. Notify the owner and obtain professional advice on any legal notification duties.
6. Record root cause and preventive actions.

Do not make legal notification promises without verifying applicable obligations.


## Phase 7 implementation baseline

The active implementation contract is [PHASE_7_SECURITY_ARCHITECTURE.md](PHASE_7_SECURITY_ARCHITECTURE.md), and the implementation evidence/limitations are recorded in [PHASE_7_SECURITY_ACCEPTANCE.md](PHASE_7_SECURITY_ACCEPTANCE.md). Implemented controls include server-only Firebase Admin access, verified ID-token/session-cookie handling, active-admin allowlisting, per-session revocation/versioning, CSRF and exact-origin checks, transactional session-exchange rate limiting, append-only audit events, default-deny client Firestore Rules and owner-gated operator scripts.

The latest PR-head CI run passed clean install, npm audit (zero vulnerabilities at moderate severity), lint, strict TypeScript, server/client boundary checks, 43 unit tests, 11 Auth/Firestore emulator tests, production build and 8 Playwright tests. The rate-limit transaction has sequential emulator coverage; a concurrent staging test against a non-production Firestore database remains a production gate because emulator contention is not production evidence.

No Auth provider settings, real admin accounts, IAM roles, production Firestore database, Storage bucket, billing or cloud resources are changed by repository work. The two-admin provisioning/activation and disablement scripts are not executed until owner approval and approved project identities are supplied. This is not a security certification or production-readiness claim. See the [two-admin provisioning runbook](ADMIN_PROVISIONING_RUNBOOK.md).
