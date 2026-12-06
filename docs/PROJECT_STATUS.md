# Time To Time — Project Status

**Last updated:** 6 December 2026  
**Target launch:** 1 January 2027  
**Current phase:** Phase 0 — Full planning and repository baseline.

This status distinguishes documented plans from implemented and deployed software.

## Verified repository state

- Canonical repository: mohsinquraishi/TIME-TO-TIME.
- GitHub repository access and write permission are available.
- Main branch at the audit point contained the business requirements, architecture, logical schema, security baseline, Firebase setup, data-model review, query catalogue, administrator authentication design, deployment research, roadmap, status and Firebase configuration files.
- PR #4 and PR #5 are merged.
- Firebase project exists: time-to-time-stencil-maker.
- Firebase CLI authentication and local Firestore initialization were previously verified by the user.
- Local configuration selects the default Firestore database ID and asia-south1 as intended region.
- The last recorded Firestore database list returned No databases found.
- Repository Firestore rules deny all client reads/writes.
- GitHub documentation work has not provisioned cloud resources.

## Phase 0 work in progress

- [x] Enumerated all tracked repository files at the audited main commit.
- [x] Inspected all tracked documentation and configuration.
- [x] Identified hosting/auth/status inconsistencies and billing prerequisite risk.
- [x] Added integrated full-project master plan.
- [x] Added repository-wide audit.
- [ ] Align architecture, security, Firebase setup, deployment research, README, roadmap and status.
- [ ] Verify all cross-document links and decision labels.
- [ ] Open, review and merge the consolidated documentation baseline.
- [ ] Owner accepts the plan baseline before implementation begins.

## Confirmed platform and proposed decisions

- Firebase Authentication and Cloud Firestore are confirmed.
- Firebase Storage is proposed, not yet provisioned.
- Next.js/TypeScript and associated libraries remain proposed until implementation compatibility review.
- admins/{uid} active allowlist and server-managed Firebase session cookies are the proposed two-admin authorization baseline.
- Firebase Hosting + Cloud Run Mumbai is the current hosting candidate; App Hosting Singapore is an alternative.
- Cloud Run/App Hosting require billing configuration/Blaze. No billing upgrade or paid resource creation is authorized.
- Firestore database region asia-south1 is a candidate in local configuration, not a cloud database creation record.

## Not implemented / not verified

- Cloud Firestore database creation.
- Firebase Authentication provider configuration and two admin accounts.
- Firebase Storage bucket and rules.
- Next.js/TypeScript application source.
- Server sessions, admin authorization and API routes.
- Customer, enquiry, quote, order, production, finance and public website features.
- CI, automated tests, emulator tests and deployment.
- Hosting, custom domain, backups, restore drills and production monitoring.
- DTP Studio, photography enhancement and 3D.

## Local PC synchronization

The last reported local pull aborted safely because an untracked local .vscode/extensions.json would be overwritten by the now-tracked repository file. A backup/remove/pull/compare procedure was provided, but completion was not confirmed. Do not assume the local copy is synchronized. The ignored .agents and skills-lock.json local tooling should be retained.

## Next action

Complete and merge the full-project plan/audit documentation baseline. Only after that baseline is reviewed should Phase 1 implementation begin. Local synchronization and execution instructions will be requested when the local PC is actually needed.

## Release discipline

1 January 2027 remains a target, not permission to bypass security, accounting, accessibility, recovery or acceptance gates. If mandatory launch criteria are not complete, defer launch.
