# Time To Time

Business website and operations platform for Time To Time, a GI-sheet manufacturing business in Hyderabad, Telangana, India.

**Target launch:** 1 January 2027  
**Project status:** Phase 1 engineering foundation in progress. Initial application/authentication scaffolding is authored; executable verification and cloud provisioning are not yet verified.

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

1. Discovery and architecture.
2. Application foundation, authentication and authorization.
3. Public website, product catalogue and enquiries.
4. Customer management, quotations, approvals, orders and production.
5. Core finance after accountant-approved tax and accounting configuration.
6. Operational expansion.
7. DTP Studio, media enhancement and 3D.
8. Security, accessibility, recovery and launch testing.

The complete planned scope is retained, but delivery is phased. Launch must not proceed unless mandatory acceptance and security tests pass.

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

The master plan is the integrated scope, dependency, risk and acceptance baseline. The owner accepted this baseline on 7 December 2026. Detailed requirements and domain documents remain the source specifications. Work proceeds phase by phase with verification gates.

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
- [Phase 1 engineering foundation](docs/PHASE_1_ENGINEERING_FOUNDATION.md)

The master plan, architecture, data-model, authentication and deployment documents are proposed engineering baselines. They are not evidence of deployed collections, indexes, rules, authentication or application code.

## Owner verification required

Business contact details, verified shop address/map pin, final logo/assets, administrator identities/emails, prices and quotation terms, GST registration/tax configuration, opening balances if changed, retention requirements, and measurement/quality standards must be confirmed before relevant production use or publication.
