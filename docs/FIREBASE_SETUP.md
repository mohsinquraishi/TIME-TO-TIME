# Firebase Setup and Environment Status

**Status:** Local CLI initialization verified; cloud Firestore database not yet provisioned.  
**Last reviewed:** 6 December 2026.

## Project identity

| Setting | Value | Status |
|---|---|---|
| Firebase project ID | `time-to-time-stencil-maker` | Verified in Firebase CLI |
| Project display name | Time To Time | Verified in Firebase Console/CLI |
| Project alias | `default` | Tracked in `.firebaserc` |
| Firestore database ID | `(default)` | Intended |
| Firestore location | `asia-south1` (Mumbai) | Selected during local CLI initialization; cloud database creation not verified |
| Firestore edition | Standard | Intended; verify during provisioning |
| Billing plan | No upgrade authorized | Must be checked before enabling paid services |

Do not change or delete unrelated Firebase projects. This project is dedicated to Time To Time.

## Local configuration

- `firebase.json` points to the default Firestore database, rules file and index manifest.
- `.firebaserc` selects `time-to-time-stencil-maker` as the default project.
- `firestore.rules` denies all client reads and writes until explicit access rules are designed and emulator-tested.
- `firestore.indexes.json` starts empty. Add indexes only from documented query requirements and verified emulator/deployment feedback.
- `.gitignore` excludes local dependencies, build output, Firebase state/logs and common secret files.

The configuration files contain project identifiers, not service-account credentials. Never commit service account keys, private keys, production secrets or populated `.env` files.

## Important distinction: init vs provisioning

Running `firebase init firestore` initializes local project configuration and rules/index files. It does **not** by itself prove that a Cloud Firestore database exists.

The latest recorded command `firebase firestore:databases:list --project time-to-time-stencil-maker` returned `No databases found.` Therefore database provisioning remains a separate, unverified cloud action.

## Provisioning checklist (not yet completed)

1. In Firebase Console, open project `time-to-time-stencil-maker`.
2. Create Cloud Firestore database `(default)`.
3. Select Standard edition and `asia-south1` (Mumbai), after reviewing the region and its permanence.
4. Select Production mode. Do not select Test mode.
5. Review current Spark/Blaze requirements, quotas, pricing and billing before enabling any paid feature. Do not upgrade billing without explicit owner approval.
6. Verify database existence with:

   ```powershell
   firebase firestore:databases:list --project time-to-time-stencil-maker
   ```

7. Before deploying any rules or indexes, run Firestore Emulator tests for public, unauthenticated, non-admin, active-admin and inactive-admin cases.
8. Deploy only reviewed rules and indexes after the test evidence is recorded.

**Region decision:** Firestore database location is a one-time infrastructure decision. The selected `asia-south1` value in local configuration is not proof that the cloud database was created there. Confirm the console selection before final creation.

## Security model

The current rules intentionally deny every client read and write. This is a safe starting point, not the final application authorization design.

- No public client reads are allowed yet, including catalogue reads.
- Public enquiries must go through a validated, rate-limited server endpoint.
- Admin access must authenticate the user, verify active admin authorization server-side and enforce least privilege.
- Firebase Admin SDK bypasses Firestore Security Rules; privileged server code must perform its own authorization and validation.
- Never rely on hidden UI controls or client-provided roles, actor IDs, totals or statuses.
- Add narrowly scoped public published-catalogue reads only after the collection schema and publication workflow are defined.
- Keep financial, customer, production, audit, counters and private media records inaccessible to public clients.

## Authentication configuration gate

Authentication is not yet configured in the Firebase project. Before enabling the application login route:

1. In Firebase Console, open Authentication and enable only the Email/Password sign-in provider required by the administrator login flow.
2. Open Authentication → Settings → User actions. Disable end-user self-service account creation and deletion. Firebase documents that this setting prevents end users from creating/deleting accounts while administrators can provision users through the Admin SDK or Firebase Console: https://firebase.google.com/docs/auth/users.
3. In the same User actions settings, enable email enumeration protection. Firebase recommends this to reduce account discovery through sign-in and password-reset endpoints: https://firebase.google.com/docs/auth/web/password-auth.
4. Verify the settings by testing that end-user registration/deletion is rejected and password reset responses do not disclose whether an email exists.
5. Only after the owner supplies and verifies the two administrator email identities should the owner create exactly those two accounts and their matching inactive/active allowlist records through the controlled provisioning process.
6. Do not create customer accounts, public registration routes or extra admin users. The application session endpoint additionally requires an active role=admin record and a verified email matching that record.

No Firebase Authentication provider, self-service setting, email enumeration setting or real administrator account has been changed/configured by this repository work.

## Environment separation

Before production use, define separate development/staging and production environments. Do not copy real customer or financial data into development. Document project IDs, hosting targets, secrets and deployment approvals for each environment without committing secret values.

## Operational verification commands

Run from the repository root:

```powershell
firebase --version
firebase projects:list
firebase use
firebase firestore:databases:list --project time-to-time-stencil-maker
git status --short
```

Do not run `firebase deploy` until rules and indexes have been reviewed and tested.

## Hosting and billing dependency

The current deployment candidate is Firebase Hosting + Cloud Run in asia-south1 (Mumbai), with Firestore in Mumbai. This is not a no-cost deployment assumption: the official Firebase Hosting-to-Cloud-Run guide requires a Cloud Billing account, and associating billing with a Spark Firebase project upgrades it to Blaze. Firebase App Hosting also requires Blaze and currently has no documented India primary region. Do not attach billing, upgrade the project, create Cloud Run/App Hosting backends, or provision billable resources without explicit owner approval and a reviewed spend budget.

Cloud Storage bucket location is a separate provisioning decision and may have dependencies on other default Google Cloud resource locations. Review the current Firebase project location guidance and verify bucket compatibility/cost before creation. Do not assume the Firestore location automatically proves the Storage location.

## Outstanding decisions and gates

- [ ] Cloud database creation and actual region verified.
- [ ] Billing plan and current quotas reviewed before paid features.
- [ ] Firestore collection/query catalogue finalized.
- [ ] Indexes derived from real query requirements.
- [~] Admin authentication/session code and allowlist enforcement authored on the Phase 1 branch; Firebase provider/user-action settings, two identities, provisioning workflow and executable verification remain pending.
- [~] Default-deny Firestore rules test cases authored; emulator execution and full authorization coverage remain pending.
- [ ] Storage rules and upload validation implemented.
- [ ] Backup/restore plan and cost approved.
- [ ] Hosting region, product, pricing and deployment design verified.
- [ ] Explicit owner approval for billing/Blaze and a spend budget obtained before Cloud Run/App Hosting provisioning.
