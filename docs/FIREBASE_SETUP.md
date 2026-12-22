# Firebase Setup and Environment Status

**Status:** Local emulator configuration is tracked. No real Firebase project ID has been supplied/approved, and no cloud project or Firestore database has been verified or provisioned.
**Last reviewed:** 22 December 2026.

## Project identity and infrastructure decisions

| Setting | Current status |
|---|---|
| Firebase project ID | **Not supplied/approved.** Use the placeholder in .env.example until the owner supplies the exact ID. |
| Firebase project display name | Not verified. |
| Firebase CLI default project alias | None. .firebaserc is intentionally absent. |
| Firestore database ID | (default) is the intended ID only; database is not verified/provisioned. |
| Firestore location | **Not selected.** The previous unapproved asia-south1 candidate was removed from firebase.json. |
| Firestore edition | Not selected; verify supported options and cost before provisioning. |
| Billing plan and spend budget | **Owner approval blocked.** No billing change is authorized. |
| Hosting product and region | Not selected. |
| Cloud Storage bucket and location | Not selected; Storage remains proposed. |

Do not infer a Firebase project ID from the repository name or create a new project without explicit owner approval. Do not run cloud commands until the owner supplies the exact project ID and approves the region/billing decisions.

## Local emulator configuration

- firebase.json contains local Auth and Firestore emulator ports (9099 and 8080), Firestore Rules/index file paths and no production project ID or location.
- .firebaserc is absent so the Firebase CLI cannot silently target a default project.
- Local emulator tests use the explicit demo project ID demo-time-to-time. This is a Firebase Emulator Suite demo ID, not a real Firebase project.
- .env.example contains placeholders only. Do not put real project IDs, secrets or credentials into committed files.
- firestore.rules denies all client reads and writes. firestore.indexes.json remains empty until implemented queries require validated indexes.

Run the automated suites from the repository root:

```sh
npm run test:rules
npm run test:emulated
```

Both commands explicitly use the demo-time-to-time project and local emulators. They do not create or access a production Firebase project.

## Owner-approved project setup — not yet performed

Before any cloud setup:

1. The owner supplies the exact Firebase project ID and confirms whether an existing project should be used or a new one created.
2. Verify project ownership, display name, project number, existing Google Cloud resources and the default resource location. Do not rely on repository placeholders or prior assistant statements.
3. Compare Firestore region options, latency to Hyderabad, hosting/Storage compatibility, data residency and current pricing. Firestore location cannot be changed after provisioning.
4. Obtain explicit owner approval for the permanent Firestore location and billing/spend budget.
5. Only then create/verify the (default) Firestore database in Production mode and record the exact project/region evidence.
6. Review and test the actual Firestore Rules and indexes before deployment. Never deploy permissive test rules.
7. Configure Firebase Authentication Email/Password as required, disable self-service account creation and deletion, enable email-enumeration protection, review authorized domains and email templates, and verify all settings in the approved project.
8. Create exactly two separate Firebase Auth users using the owner-approved email addresses. Verify both emails. Do not create customer accounts or a third admin.
9. Configure least-privilege IAM for runtime and operator Application Default Credentials. Do not create or commit service-account key files.
10. Configure backups and perform a restore drill before real customer/business data is stored.

## Two-administrator provisioning

The source repository includes a controlled runbook and operator scripts:

- Read [ADMIN_PROVISIONING_RUNBOOK.md](ADMIN_PROVISIONING_RUNBOOK.md) before running any script.
- Configure FIREBASE_PROJECT_ID, ADMIN_OWNER_EMAIL and ADMIN_FATHER_EMAIL only in an approved, uncommitted operator environment.
- Authenticate using Application Default Credentials; do not use committed service-account keys.
- npm run provision:admins performs a dry run. The script refuses demo/emulator projects, checks exactly two verified/enabled Auth users and an empty admin allowlist, and creates no Auth users or passwords.
- Only after explicit owner approval may the operator set OWNER_APPROVED_ADMIN_PROVISIONING=true and run npm run provision:admins -- --apply. This creates two inactive allowlist records and audit events.
- Activation is a separate owner-approved action using OWNER_APPROVED_ADMIN_ACTIVATION=true and npm run provision:admins -- --activate.
- Disablement uses npm run disable:admin in dry-run mode. Actual execution requires distinct active actor/target identities and explicit owner approval. It invalidates sessions, disables the Auth identity and revokes refresh tokens.

No provisioning or disablement script has been executed against a real Firebase project. The actual identities and project remain owner-blocked.

## Security and environment separation

- Keep development/emulator, staging and production environments separate.
- Never copy production customer or financial data into emulators or development.
- Firebase Admin SDK bypasses Firestore Security Rules; every privileged operation must authenticate/authorize server-side and use least-privilege IAM.
- Default-deny client Rules are not a production access policy for public catalogue/enquiry workflows. Those must be designed and tested in their owning phases.
- Storage has independent rules and remains unprovisioned.
- Do not deploy rules, indexes, hosting, functions or any cloud resource before review and explicit approval.

## Hosting and billing

No hosting product, region, Cloud Run backend, App Hosting backend, Storage bucket, billing plan or spend budget is selected. Research current official product availability, regional support, quotas and pricing at the time of a future deployment decision. Do not assume a Mumbai or Singapore deployment, no-cost hosting, or a particular billing plan.

## Outstanding gates

- [ ] Owner supplies/approves the exact Firebase project ID and project ownership.
- [ ] Owner approves permanent Firestore location after checking default Google Cloud resource location.
- [ ] Owner approves billing and spend budget.
- [ ] Firestore database is provisioned and independently verified.
- [ ] Authentication provider, account-creation, email-enumeration and authorized-domain settings are verified.
- [ ] Exactly two owner-approved Auth identities are created and verified.
- [ ] Admin allowlist provisioning and activation scripts are executed with approval.
- [ ] Least-privilege IAM is configured and reviewed.
- [ ] Concurrent session-rate-limit and disablement-race tests pass against a non-production provisioned Firestore database.
- [ ] Backup/restore is configured, cost-reviewed and successfully tested.
- [ ] Hosting and Storage product/region decisions are approved and independently verified.
