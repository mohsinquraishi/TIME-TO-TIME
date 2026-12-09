# Time To Time

Business website and operations platform for Time To Time, a GI-sheet manufacturing business in Hyderabad, Telangana, India.

**Target launch:** 1 January 2027  
**Project status:** Phase 0 repository transition is merged into main. Phase 1 UX architecture is in progress as a reviewable proposal; initial application/auth code remains on unmerged draft PR #8 and is not yet executable-verified.

## Confirmed products

- **GI-sheet stencils:** 0.5–24 inches; larger sizes may be requested. Available designs are limited.
- **GI-sheet motor covers:** 0.5, 1, 1.5 and 2 HP.
- **Custom GI-sheet chimneys:** site measurement required; available only in Hyderabad.

Do not publish unverified prices, contact details, address/map pin, GST information, certifications, warranties, testimonials or other business claims.

## Product direction

Build an accessible, responsive public website and a secure administrator workspace. Customers do not have accounts or logins. The business team manages customer records, enquiries, quotations, orders, production, fulfilment and finance.

The two initial administrators are the owner and the owner's father, with separate accounts and full administrator permissions.

## Technology direction

**Confirmed:** Firebase Authentication and Cloud Firestore as the primary database.

**Proposed:** Firebase Storage; Firebase Hosting for public/static delivery with a Next.js server on Cloud Run in Mumbai as the current regional deployment preference. Firebase App Hosting in Singapore remains an alternative. TypeScript, React, Next.js App Router, Tailwind CSS, Zod, Vitest and Playwright remain proposed libraries/frameworks pending implementation compatibility review.

## Firebase environment status

- Firebase project ID: `time-to-time-stencil-maker`.
- Firebase CLI project alias: `default`.
- Intended Firestore database: `(default)`.
- Selected target region: `asia-south1` (Mumbai); database creation is a separate cloud action and has not been verified.
- Local Firebase configuration is tracked in the repository.
- Firestore rules are default-deny. Do not deploy permissive test rules.
- No billing upgrade, database provisioning, hosting deployment or production data migration is authorized by this documentation update.

See [Firebase setup and environment status](docs/FIREBASE_SETUP.md).

## Delivery approach

The project follows a sequential, dependency-driven roadmap. Every phase is reviewed against engineering, product and experience quality. Phase-owned files are frozen after acceptance; changes require documented impact analysis and regression tests.

0. Repository transition and requirements baseline.
1. Product discovery and UX architecture.
2. UI design system and visual specification.
3. System and software architecture.
4. Database and data architecture.
5. Security, privacy and authentication architecture.
6. Application foundation.
7. Shared platform infrastructure.
8. Public website and enquiry intake.
9. CRM and enquiry operations.
10. Quotations, orders and production.
11. Finance and reporting (accountant-gated).
12. Operational expansion.
13. Product media and photography.
14. DTP Studio.
15. 3D capabilities.
16. Full QA and release verification.
17. Production deployment and launch.

The [transition audit](docs/TRANSITION_AUDIT.md) records existing files, code-to-phase mapping, defects, dependencies and freeze decisions. The [roadmap](docs/ROADMAP.md) is the authoritative phase/exit-gate plan. Existing Phase 1 code is held in [draft PR #8](https://github.com/mohsinquraishi/TIME-TO-TIME/pull/8) pending review and verification.

## Important business workflows

- **Stencils:** enquiry and feasibility review, quotation, customer approval/payment, then design and production. No online checkout.
- **Motor covers:** normally shop collection. For bulk orders exceeding 10 units, transport may be arranged at the customer's expense.
- **Chimneys:** enquiry, Hyderabad site measurement, quotation, approval/payment, manufacturing and fulfilment.

An enquiry does not automatically become an order. Multi-category orders, item-level production progress and partial fulfilment must be supported.

## Fresh-start policy

Operational records begin on 1 January 2027. Do not import 2026 customers, orders, dues, pending payments or expenses. Opening balances are zero unless the owner explicitly changes this.

## Security principles

- No public administrator registration and no customer accounts.
- Enforce administrator authorization on the server and in Firestore/Storage rules.
- Keep Firebase Admin SDK credentials server-side.
- Server-control financial calculations, numbering and sensitive state transitions.
- Preserve audit history and use reversal/adjustment records rather than silently deleting financial history.
- Test rules, access boundaries, backups and restore procedures before using real customer or financial data.

## Project planning baseline

- [Full project master plan](docs/MASTER_PROJECT_PLAN.md)
- [Repository-wide audit](docs/REPOSITORY_AUDIT.md)
- [Requirements traceability matrix](docs/REQUIREMENTS_TRACEABILITY.md)
- [Decision register](docs/DECISIONS.md)

The master plan is the integrated scope, dependency, risk and acceptance baseline. Detailed requirements and domain documents remain the source specifications. Work proceeds phase by phase only after the planning baseline is reviewed.

## Architecture and data design

- [Application architecture](docs/ARCHITECTURE.md)
- [Firestore logical schema](docs/DATABASE_SCHEMA.md)
- [Data model and architecture review](docs/DATA_MODEL_REVIEW.md)
- [Screen and Firestore query catalogue](docs/QUERY_CATALOGUE.md)
- [Administrator authentication design](docs/ADMIN_AUTH_DESIGN.md)
- [Hosting and region research](docs/DEPLOYMENT_REGION_RESEARCH.md)
- [Security and privacy baseline](docs/SECURITY.md)
- [Delivery roadmap](docs/ROADMAP.md)
- [Current project status](docs/PROJECT_STATUS.md)
- [Repository transition audit](docs/TRANSITION_AUDIT.md)
- [Phase 1 UX architecture](docs/UX_ARCHITECTURE.md)

The master plan, architecture, data-model, authentication and deployment documents are proposed engineering baselines. They are not evidence of deployed collections, indexes, rules, authentication or application code.

## Owner verification required

Business contact details, verified shop address/map pin, final logo/assets, administrator identities/emails, prices and quotation terms, GST registration/tax configuration, opening balances if changed, retention requirements, and measurement/quality standards must be confirmed before relevant production use or publication.
