# Time To Time — Project Status

**Last updated:** 6 December 2026  
**Target launch:** 1 January 2027  
**Overall phase:** Discovery / architecture and local environment setup.

This is a status record, not a claim that application features have been implemented.

## Verified

- Canonical repository: mohsinquraishi/TIME-TO-TIME.
- GitHub repository access and write permission are available.
- Core requirements, architecture, database schema, security baseline and roadmap documents are committed.
- Windows development environment has Git, Node.js, npm, VS Code, Java and Firebase CLI installed.
- Dedicated Firebase project exists: time-to-time-stencil-maker.
- Firebase CLI is authenticated and recognizes the dedicated project.
- firebase init firestore completed locally.
- Local Firebase config selects project alias default, database ID (default) and intended region asia-south1.
- The recorded Firestore database listing returned No databases found.
- The generated starter Firestore rules were permissive; they are replaced in this repository with default-deny rules.

## Documentation work on the architecture/data-model review branch

- Added DATA_MODEL_REVIEW.md with proposed collection, snapshot, event, transaction, idempotency, financial-ledger, production and security conventions.
- Added QUERY_CATALOGUE.md mapping public, admin and later-phase screens to proposed Firestore query shapes.
- Updated README and roadmap to link and track the design work.
- These changes are on a review branch until the pull request is merged. They do not mean the model, indexes or security rules are deployed or tested.

## Not yet verified / not implemented

- Cloud Firestore database creation.
- Firebase Authentication configuration and the two administrator accounts.
- Firestore collection creation, indexes deployment or application data access.
- Firebase Storage configuration and security rules.
- Firebase App Hosting deployment.
- Next.js/TypeScript application scaffold.
- Admin session handling, authorization middleware or server APIs.
- Customer, enquiry, quote, order, production or finance screens and workflows.
- DTP Studio, image processing or 3D features.
- Automated tests, CI, emulator tests, backup/restore or production security review.

## Current next sequence

1. Complete review of the architecture/data-model documentation changes and merge them to main.
2. Finish local Git synchronization with the merged changes.
3. Verify local Firebase project selection and working tree.
4. Review Firestore region and billing implications; provision the database only after explicit owner confirmation.
5. Implement application foundation and two-admin authentication, with emulator-tested authorization before real customer data.

## Release discipline

A target date is not permission to bypass security, accounting, accessibility, backup or acceptance gates. If mandatory gates are not complete, defer launch.
