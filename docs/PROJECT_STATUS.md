# Time To Time — Project Status

**Last updated:** 6 December 2026  
**Target launch:** 1 January 2027  
**Overall phase:** Discovery / architecture and application foundation planning.

This is a status record, not a claim that application features have been implemented.

## Verified

- Canonical repository: mohsinquraishi/TIME-TO-TIME.
- GitHub repository access and write permission are available.
- Core requirements, architecture, database schema, security baseline, roadmap, data-model review, query catalogue, administrator authentication design and deployment-region research are committed.
- PR #4 merged: Firestore data-model review and screen-driven query catalogue.
- PR #5 merged: two-admin authentication design and deployment-region research.
- Main branch head after PR #5: 75da0689fed0483be47d1661790bbc68aad63bc4.
- Windows development environment has Git, Node.js, npm, VS Code, Java and Firebase CLI installed (based on prior local checks).
- Dedicated Firebase project exists: time-to-time-stencil-maker.
- Firebase CLI is authenticated and recognizes the dedicated project.
- firebase init firestore completed locally.
- Local Firebase config was reported to select project alias default, database ID (default) and intended region asia-south1.
- The recorded Firestore database listing returned No databases found.
- The repository Firestore rules are default-deny.

## Architecture decisions and proposals

- Firebase Authentication and Cloud Firestore remain confirmed platform choices.
- DATA_MODEL_REVIEW.md and QUERY_CATALOGUE.md document the proposed data and query baseline; composite indexes remain pending validation against implemented query shapes.
- ADMIN_AUTH_DESIGN.md proposes Firebase session cookies, recent-auth checks, CSRF controls and admins/{uid} as the authoritative active-admin allowlist. It is not implemented or tested.
- DEPLOYMENT_REGION_RESEARCH.md records current official region/billing facts and proposes Firebase Hosting + Cloud Run Mumbai + Firestore Mumbai. Firebase App Hosting Singapore remains an alternative.
- Firestore location is permanent once provisioned. No database region has been finally approved or provisioned.
- Firebase App Hosting requires Blaze and its documented primary regions currently do not include India. No billing upgrade has been authorized.
- No hosting, Cloud Run, Storage or other billable cloud resources have been created by this work.

## Local PC synchronization

- The last reported git pull --ff-only origin main aborted safely because an untracked local .vscode/extensions.json would be overwritten by the new tracked repository file.
- Git reported .agents/, .vscode/ and skills-lock.json as untracked at that time.
- No overwrite or deletion occurred during the aborted pull.
- A safe backup/remove/pull/compare procedure was provided, but completion has not yet been confirmed. Do not assume the local working copy is synchronized.

## Not yet verified / not implemented

- Cloud Firestore database creation.
- Firebase Authentication configuration and the two administrator accounts.
- Firestore collection creation, composite-index deployment or application data access.
- Firebase Storage configuration and security rules.
- Firebase Hosting/Cloud Run or Firebase App Hosting deployment.
- Next.js/TypeScript application scaffold.
- Admin session handling, authorization middleware or server APIs.
- Customer, enquiry, quote, order, production or finance screens and workflows.
- DTP Studio, image processing or 3D features.
- Automated tests, CI, emulator tests, backup/restore or production security review.

## Current next sequence

1. Start the Next.js/TypeScript application foundation with test and lint scaffolding, without provisioning cloud services.
2. Implement Firebase Admin initialization and two-admin server session/auth boundaries behind emulator/local configuration.
3. Add Firestore/Storage emulator tests and server authorization tests before enabling real customer data.
4. Finish local Git synchronization and verify the local working tree before asking for local execution/testing.
5. Confirm permanent Firestore region and billing/deployment approach before provisioning any cloud resources.

## Release discipline

A target date is not permission to bypass security, accounting, accessibility, backup or acceptance gates. If mandatory gates are not complete, defer launch.
