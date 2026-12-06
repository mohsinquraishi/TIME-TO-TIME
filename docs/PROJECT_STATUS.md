# Time To Time — Project Status

**Last updated:** 6 December 2026  
**Target launch:** 1 January 2027  
**Overall phase:** Discovery / architecture and local environment setup.

This is a status record, not a claim that application features have been implemented.

## Verified

- Canonical repository: mohsinquraishi/TIME-TO-TIME.
- GitHub repository access and write permission are available.
- Core requirements, architecture, database schema, security baseline, roadmap, data-model review and query catalogue are committed.
- PR #4 merged to main: documentation for the implementation-focused data-model review and screen-driven query catalogue.
- Main branch head after PR #4: 308b4688c44d3f25bd739276f20e118cf7042107.
- Windows development environment has Git, Node.js, npm, VS Code, Java and Firebase CLI installed (based on the user's prior local checks).
- Dedicated Firebase project exists: time-to-time-stencil-maker.
- Firebase CLI is authenticated and recognizes the dedicated project.
- firebase init firestore completed locally.
- Local Firebase config was reported to select project alias default, database ID (default) and intended region asia-south1.
- The recorded Firestore database listing returned No databases found.
- The generated starter Firestore rules were permissive; they are replaced in the repository with default-deny rules.

## Architecture/documentation milestone

- DATA_MODEL_REVIEW.md documents proposed collection relationships, historical snapshots, immutable/versioned records, transactions, idempotency, financial-ledger safeguards, production constraints, security boundaries and unresolved owner/accountant gates.
- QUERY_CATALOGUE.md maps public, admin and later-phase screens to proposed Firestore query shapes.
- README links the architecture and data-design documents.
- ROADMAP tracks the design review and query catalogue as documented; composite-index validation remains open.
- These are proposed engineering baselines. They do not mean collections, indexes, rules or application code are deployed or tested.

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
- Firebase App Hosting deployment.
- Next.js/TypeScript application scaffold.
- Admin session handling, authorization middleware or server APIs.
- Customer, enquiry, quote, order, production or finance screens and workflows.
- DTP Studio, image processing or 3D features.
- Automated tests, CI, emulator tests, backup/restore or production security review.

## Current next sequence

1. Complete local Git synchronization and verify the local working tree.
2. Verify local Firebase project selection.
3. Continue architecture decisions for the application foundation and two-admin authentication.
4. Review Firestore region and billing implications; provision the database only after explicit owner confirmation.
5. Implement the application foundation and two-admin authentication, with emulator-tested authorization before real customer data.

## Release discipline

A target date is not permission to bypass security, accounting, accessibility, backup or acceptance gates. If mandatory gates are not complete, defer launch.
