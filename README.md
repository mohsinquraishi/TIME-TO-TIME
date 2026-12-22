# Time To Time

Business website and operations platform for Time To Time, a GI-sheet manufacturing business in Hyderabad, Telangana, India.

**Target launch:** 1 January 2027  
**Project status:** Phases 0–6 are accepted and merged. Phase 7 authentication/authorization/security implementation is verified on PR #23; merge and post-merge closeout are pending. Production Firebase project identity, region and billing remain owner-approval gates.

## Current planning documents

- [Approved master roadmap](docs/ROADMAP.md)
- [Repository transition audit](docs/TRANSITION_AUDIT.md)
- [Requirements traceability](docs/REQUIREMENTS_TRACEABILITY.md)
- [Phase 1 system blueprint](docs/PHASE_1_SYSTEM_BLUEPRINT.md) — accepted planning baseline
- [UX and experience architecture](docs/UX_ARCHITECTURE.md) — accepted Phase 2 baseline
- [Phase 2 low-fidelity wireframes](docs/PHASE_2_UX_WIREFRAMES.md)
- [Phase 2 UX acceptance and verification plan](docs/PHASE_2_UX_ACCEPTANCE.md)
- [Phase 3 design system and visual specification](docs/DESIGN_SYSTEM.md)
- [Phase 3 design acceptance and verification boundary](docs/PHASE_3_DESIGN_ACCEPTANCE.md)
- [Phase 4 frontend architecture](docs/FRONTEND_ARCHITECTURE.md)
- [Phase 4 frontend acceptance and verification](docs/PHASE_4_FRONTEND_ACCEPTANCE.md)
- [Phase 5 backend/server architecture](docs/PHASE_5_BACKEND_ARCHITECTURE.md)
- [Phase 5 backend acceptance and verification](docs/PHASE_5_BACKEND_ACCEPTANCE.md)
- [Phase 6 database and persistence architecture](docs/PHASE_6_DATABASE_ARCHITECTURE.md)
- [Phase 6 database acceptance criteria](docs/PHASE_6_DATABASE_ACCEPTANCE.md)
- [Phase 7 security architecture](docs/PHASE_7_SECURITY_ARCHITECTURE.md) — implementation baseline
- [Phase 7 security acceptance](docs/PHASE_7_SECURITY_ACCEPTANCE.md) — live verification checklist
- [Administrator provisioning runbook](docs/ADMIN_PROVISIONING_RUNBOOK.md) — owner-controlled two-account setup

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

**Proposed:** Firebase Storage and the hosting/deployment product. No production hosting architecture or region is selected. TypeScript, React, Next.js App Router, Tailwind CSS, Zod, Vitest and Playwright remain subject to phase-specific implementation and release verification.

## Firebase environment status

- Firebase project ID: **not supplied or approved**. The repository contains no default project alias; .env.example uses a placeholder.
- Firestore database ID: (default) is the intended identifier only; no database is verified or provisioned.
- Firestore region: **not selected**. A previous local configuration contained asia-south1, but it was not owner-approved and has been removed from firebase.json to prevent an accidental irreversible choice.
- firebase.json contains local Firestore/Auth emulator configuration and the default-deny Rules/index file paths only.
- Local emulator tests use the explicit demo project ID demo-time-to-time; it is not a real Firebase project.
- Cloud commands must use an explicitly owner-approved project ID. Do not run cloud provisioning or deployment commands without approval.
- No billing upgrade, database provisioning, Auth user creation, IAM change, hosting deployment or production data migration is authorized by this repository work.

See [Firebase setup and environment status](docs/FIREBASE_SETUP.md).
## Delivery approach

The owner-approved roadmap contains **15 delivery phases (1–15), preceded by Phase 0 transition and audit**. Every phase must pass Engineering, Product and Experience acceptance gates. The sequence is:

0. Repository transition and audit.
1. Product requirements and system blueprint.
2. UI/UX and experience architecture.
3. Design system and visual specification.
4. Frontend architecture and foundation.
5. Backend and server architecture.
6. Database and persistence architecture.
7. Authentication, authorization and security foundation.
8. Shared business platform.
9. Public website and enquiry intake.
10. CRM, quotations, orders and production.
11. Finance and reporting (accountant-gated).
12. Operational expansion.
13. DTP Studio, product media and 3D.
14. Integrated quality, security and release verification.
15. Production deployment and launch.

Phase-owned files are frozen only after verification and acceptance. Shared/frozen files can be changed for justified defects or approved requirements, with documented impact analysis and regression testing. See [approved roadmap](docs/ROADMAP.md), [file ownership](docs/FILE_OWNERSHIP.md), and [file freeze register](docs/FILE_FREEZE_REGISTER.md).

The earlier UX proposal in [PR #10](https://github.com/mohsinquraishi/TIME-TO-TIME/pull/10) was reviewed and superseded by the accepted Phase 2 documentation in [PR #13](https://github.com/mohsinquraishi/TIME-TO-TIME/pull/13); its stale Phase 1 status files were not merged. [PR #8 engineering foundation](https://github.com/mohsinquraishi/TIME-TO-TIME/pull/8) remains an unmerged implementation candidate; review and selectively reuse its server/auth work only in Phases 5–7 after fixing its test-isolation defect and passing executable verification. Never merge it wholesale.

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
- [Phase-based backlog](docs/BACKLOG.md)
- [File ownership register](docs/FILE_OWNERSHIP.md)
- [File freeze register](docs/FILE_FREEZE_REGISTER.md)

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

The Phase 6 logical data model and query contract are accepted architecture baselines, not deployed collections, indexes, repositories, security rules, backups or production data. Authentication and deployment documents remain proposals until their owning phases pass acceptance.

## Owner verification required

Business contact details, verified shop address/map pin, final logo/assets, administrator identities/emails, prices and quotation terms, GST registration/tax configuration, opening balances if changed, retention requirements, and measurement/quality standards must be confirmed before relevant production use or publication.
