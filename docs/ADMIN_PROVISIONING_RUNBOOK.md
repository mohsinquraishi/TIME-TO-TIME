# Time To Time — Administrator Provisioning and Disablement Runbook

**Status:** Operational procedure defined; execution blocked pending owner identities and approved Firebase environment  
**Owner:** Business owner  
**Scope:** Exactly two separate full administrator accounts; no customer accounts or public registration

## 1. Before provisioning

Do not perform this procedure until all of the following are true:

- The owner has supplied the exact email address for the owner account and the owner's father account.
- The owner has independently verified control/ownership of both email addresses.
- The Firebase project ID and environment have been checked in Firebase Console.
- The owner has approved production activation and any required billing/region decisions.
- A secure operator workstation and Application Default Credentials (ADC) with narrowly scoped IAM are available.
- No service-account JSON key is copied into the repository, a ticket, chat, shell history or a shared drive.

The two emails must be distinct after trimming and case-insensitive normalization. Do not infer either address from a GitHub profile, account metadata or previous project text.

## 2. Firebase Authentication settings

In the approved Firebase project:

1. Open Authentication → Sign-in method and enable Email/Password only.
2. Open Authentication → Settings → User actions.
3. Disable end-user self-service account creation and deletion.
4. Enable email enumeration protection.
5. Verify that a third-party user cannot register or delete their own account and that password-reset responses do not disclose whether an email exists.
6. Confirm the configured email templates, sender/domain and authorized domains before sending any reset/verification email.

Do not enable anonymous, phone, Google, social or other sign-in providers for this initial release.

## 3. Create the two identities

1. In Firebase Authentication, create exactly the two owner-supplied users. Do not set a shared/default password.
2. Verify each email address through the approved email verification process. Never set emailVerified=true merely to bypass verification.
3. Record each generated Firebase UID and canonical email.
4. Have each user set their own password through Firebase's password-reset flow. Do not communicate passwords or reset links through shared channels.
5. On the approved operator workstation, configure FIREBASE_PROJECT_ID, ADMIN_OWNER_EMAIL and ADMIN_FATHER_EMAIL as uncommitted environment variables and authenticate with Application Default Credentials (ADC).
6. Run npm run provision:admins for a dry run. The script refuses demo/emulator projects, checks that exactly two Firebase Auth users exist, verifies both emails and confirms the allowlist is empty. It does not create Auth users or passwords.
7. After reviewing the dry-run result, set OWNER_APPROVED_ADMIN_PROVISIONING=true and run npm run provision:admins -- --apply. The script transactionally creates exactly two inactive admins/{uid} records with role=admin, sessionVersion=0, server timestamps and provisionedBy=system:bootstrap, plus append-only admin.provisioned audit events.
8. Check that exactly two allowlist records exist and both map to the two verified Firebase users.

The application must reject both accounts until their allowlist record is active. A Firebase Authentication user existing by itself does not grant application access.

## 4. Activate

Only after the owner confirms the two UID/email mappings and each user has completed the required email/password setup:

1. Confirm the two Auth identities and inactive allowlist records match the owner-approved emails.
2. Set OWNER_APPROVED_ADMIN_ACTIVATION=true and run npm run provision:admins -- --activate. The script verifies exactly two inactive records, activates both in one Firestore transaction and records admin.activated events with the owner UID as actor.
3. Verify each account can sign in and reach /admin.
4. Verify an authenticated Firebase user with no allowlist record is rejected.
5. Verify an inactive admin, unverified email and mismatched email are rejected.
6. Confirm there are exactly two active admin records; no third user is created.

Activation is an owner decision. This repository change does not activate accounts or modify Firebase Console settings.

## 5. Disable or respond to compromise

For an administrator account that must be disabled:

1. Set admins/{uid}.active=false first. This immediately denies application access on the next protected request.
2. Disable the Firebase Authentication user.
3. Revoke the user's refresh tokens so existing Firebase sessions are invalidated.
4. Record the actor, target UID, reason, timestamp and request ID in the append-only audit history.
5. Verify the disabled user cannot establish a new application session and any previous session fails revocation/allowlist checks.
6. Preserve evidence and follow the incident procedure in SECURITY.md if compromise is suspected.

For an owner-approved disablement of either administrator, configure ADMIN_OWNER_EMAIL, ADMIN_FATHER_EMAIL, ADMIN_ACTOR_EMAIL, ADMIN_TARGET_EMAIL and ADMIN_DISABLE_REASON as uncommitted environment variables and authenticate with ADC. Run npm run disable:admin for a dry run. After explicit owner approval, set OWNER_APPROVED_ADMIN_DISABLEMENT=true and run npm run disable:admin -- --apply. The script verifies the exact two identities and both active allowlist records, requires distinct active actor and target accounts, transactionally sets the target active=false and increments sessionVersion, records the allowlist event, disables the target Auth user and revokes refresh tokens. Both administrators remain full administrators; there is no permanent role hierarchy. The internal server-only disableAdminAccount operation provides the same fail-closed behavior for future authorized server workflows. Neither operation is exposed as a public route. If an Auth operation fails after the allowlist is disabled, do not reactivate the record; complete the remaining operator steps and record the partial failure.

## 6. Re-enable

Reactivation requires explicit owner approval and identity re-verification. Confirm the Firebase user is enabled, email is verified, password recovery is complete and the allowlist record maps to the same UID/email. Record the reason and actor. Do not create a replacement UID to work around a disabled record.

## 7. Recovery and safety

- Passwords are never stored in Firestore or repository files.
- Never share administrator credentials.
- Do not create a public registration, invite, user-management or password-change API.
- Keep all privileged actions server-side and audit them.
- Do not disable email enumeration protection to simplify troubleshooting.
- Do not use production identities or data in emulator tests.
- If either account is lost, compromised or inaccessible, the owner must verify identity and authorize recovery before changes are made.

## 8. Verification record

Record, in a restricted owner-controlled operational record (not this public repository):
- Firebase project/environment;
- operator and owner approval;
- verified email-to-UID mapping for both admins;
- timestamp and evidence of Firebase settings verification;
- timestamp and actor for allowlist activation/disablement;
- sign-in, rejection, revocation and audit verification results.

Do not publish the actual email addresses, UIDs, reset links, passwords or other credentials in repository documentation.
