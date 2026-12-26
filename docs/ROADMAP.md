# Time To Time — Approved Master Development Roadmap

**Status:** Owner-approved development structure; individual phase specifications and acceptance remain gated  
**Approved:** 13 December 2026  
**Target launch:** 1 January 2027 (target only; quality and safety gates take priority)  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`

## Governing model

The project has **15 delivery phases (1–15), preceded by Phase 0 transition and audit**. Phase 0 is a prerequisite transition, not one of the 15 delivery phases.

Every phase is evaluated across all three dimensions:

1. **Engineering:** architecture, maintainability, persistence, security, data integrity and verification.
2. **Product:** correct business workflows, completeness and integration with other modules.
3. **Experience:** intuitive interactions, consistency, responsiveness, accessibility and recovery from errors.

A phase is not complete because code exists or screens render. It exits only when its documented deliverables, dependencies, tests and acceptance evidence pass all three dimensions.

## Phase sequence

### Phase 0 — Repository transition and audit
- Audit the canonical repository, current branches and relevant pull requests.
- Inventory files and classify them as verified, proposed, incomplete, defective, duplicated, missing or blocked.
- Map existing implementation and documents to the approved phases.
- Record dependencies, shared files and ownership boundaries.
- Identify safe constraints and files eligible for freeze; hold unverified code.
- Reconcile roadmap, status, decisions, requirements traceability and backlog.

**Exit gate:** Static inventory and code-to-phase mapping are recorded; defects and blockers are visible; no existing work is discarded without evidence.

### Phase 1 — Product requirements and system blueprint
- Consolidate confirmed business requirements and end-to-end customer/admin journeys.
- Define modules, boundaries, actors, permissions and business invariants.
- Map dependencies and cross-module data/workflow contracts.
- Define functional and non-functional requirements and acceptance criteria.
- Preserve owner, accountant, tax, contact, location and infrastructure approval gates.

**Exit gate:** Complete scope, workflows, module map, requirements traceability and dependencies are internally consistent and owner-approved.

### Phase 2 — UI/UX and experience architecture
- Public sitemap and customer journeys.
- Two-admin workspace navigation and screen inventory.
- DTP Studio and later-module workspace journeys.
- Interaction states: loading, empty, validation, error, success, offline and confirmation.
- Desktop, tablet, mobile, keyboard, touch and accessibility behaviour.
- Wireframes and usability acceptance criteria.

**Exit gate:** Screen inventory, journeys, navigation, responsive behaviour and interaction specifications are approved. A proposed UX document is not approval by itself.

### Phase 3 — Design system and visual specification
- Preserve the existing logo and green brand identity.
- Approve colour, typography, spacing, sizing and layout tokens.
- Define reusable buttons, inputs, forms, tables, dialogs, cards and navigation.
- Define focus, hover, disabled, loading, validation and error states.
- Establish component usage, accessibility and visual regression rules.

**Exit gate:** Design tokens and shared component specifications are approved and documented. Freeze stable tokens and component contracts after verification.

### Phase 4 — Frontend architecture and foundation
- TypeScript/React/Next.js App Router structure and route conventions.
- Public/admin route boundaries and layout composition.
- Feature/module folder architecture and import boundaries.
- Shared UI primitives and client state/form conventions.
- Error boundaries, responsive foundation and frontend test harness.
- Dependency/version compatibility and reproducible lockfile.

**Exit gate:** Frontend structure, conventions, build, lint, type-check and foundation tests pass. Shared files have explicit owners.

### Phase 5 — Backend and server architecture
- Server-only boundaries and API/server-action conventions.
- Domain/service/repository organisation.
- Input validation, error contracts and request handling.
- Business logic and transaction boundaries.
- Logging, request IDs, idempotency and retryable background-job strategy.
- Server-authoritative financial and state-changing operations.

**Exit gate:** Backend contracts and service boundaries are documented; server-only enforcement and automated checks pass.

### Phase 6 — Database and persistence architecture
- Cloud Firestore collections, documents and relationships.
- Field types, schemas, identifiers and historical snapshots.
- Query catalogue, indexes and pagination strategy.
- Transactions, concurrency, idempotency and immutable ledgers.
- Data validation, migration/versioning and retention.
- Storage object metadata, access patterns and backup/recovery design.

**Exit gate:** Logical data model, query/index plan, invariants, migrations and recovery strategy are reviewed and approved. Firestore is confirmed as primary database; cloud provisioning remains separately gated.

### Phase 7 — Authentication, authorization and security foundation
- Firebase Authentication for exactly two separately provisioned administrators.
- No customer accounts and no public admin registration.
- Server-side authorization and active-admin checks.
- Session lifecycle, CSRF/origin protection and account recovery.
- Firestore and Storage rules, least privilege and upload restrictions.
- Threat model, audit boundaries, secrets and security test plan.

**Exit gate:** Security architecture and admin lifecycle are approved; rules and auth tests pass in isolated emulators. Production identities/settings remain owner-controlled.

### Phase 8 — Shared business platform
- Admin shell and protected navigation.
- Customer/contact/location primitives.
- Enquiry and communication records.
- Attachments, activity history and audit events.
- Shared validation, search, pagination and notifications.
- Unique server-controlled reference numbering infrastructure.

**Exit gate:** Shared capabilities are reusable, authorized, persistent, auditable and tested without creating duplicate domain implementations.

### Phase 9 — Public website and enquiry intake
- Responsive public website and approved business information.
- Three confirmed product categories and product pages.
- Gallery and approved product media.
- Contact routes and enquiry intake.
- Search/SEO, privacy, abuse prevention and accessible forms.
- No checkout or customer login.

**Exit gate:** Customer journeys work end-to-end and only verified, owner-approved business claims and contact details are published.

### Phase 10 — CRM, quotations, orders and production
- Customer and enquiry management across WhatsApp, phone, walk-in and website.
- Quotes, immutable versions and recorded approvals.
- Orders with multiple categories and item-level specifications.
- Stencil feasibility/approval/payment-before-design workflow.
- Motor-cover collection and bulk transport recording.
- Hyderabad chimney measurement visits and versioned measurements.
- Production, quality, rework, partial fulfilment and delivery history.

**Exit gate:** Each product workflow is tested end-to-end; order, quote, production and fulfilment states remain distinct and auditable.

**Status:** Accepted and merged through PR #28; PR-head CI #51590359182 and final post-merge main CI #51592493470 passed after the Phase 7 rate-limit regression fix in PR #29. Phase 10 is frozen for repository scope. Full authenticated production smoke tests and WCAG 2.2 AA remain Phase 14/release gates.

### Phase 11 — Finance and reporting

- Internal operational bookkeeping for accepted Phase 10 orders.
- Record actual payments received against orders, including partial/full payments.
- Show order value, payments received, refunds and operational order balance.
- Record linked refunds/reversals and business expenses using approved categories.
- Provide internal customer/order activity statements and bounded management reports/exports.
- Clearly separate order value, cash received, refunds, expenses and pending work.
- Keep GST, statutory tax invoices, formal receipt issuance, tax calculations/filing, formal accounting classifications and audited profit outside current scope.

**Current scope:** [PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md](PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md). The owner states the business is not GST-registered and has no accountant. An accountant is not a blanket prerequisite for internal management records; no tax/legal conclusion is inferred. Currency code and minor-unit exponent require explicit owner confirmation before monetary persistence.

**Exit gate:** Currency/precision are explicitly configured; server-authoritative payment/refund/expense records, audit/reversal history, operational balances, reports and exports reconcile; security, concurrency, accessibility, responsive and CI checks pass across Engineering, Product and Experience. Statutory/tax features remain excluded and cannot be used to block this internal scope.

### Phase 12 — Operational expansion
- Suppliers, purchasing and goods receipt.
- Raw material and finished-goods inventory.
- Stock movement ledger, reservations, consumption, damage and adjustments.
- Complaints and after-sales.
- Delivery/Porter integration only after feasibility and terms verification; manual fallback remains.

**Exit gate:** Operational records reconcile with orders and stock movements; permissions, audit and exception paths pass.

### Phase 13 — DTP Studio, product media and 3D
- Letter/number and picture-outline design workflows.
- Spacing, individual resizing, bridges, physical-stencil mode and exact-scale exports.
- Original/enhanced photo management and visibility controls.
- Uploaded and AI-generated 3D presentation models with rotate/zoom.
- Clear distinction between presentation-only AI models and measured CAD/manual manufacturing references.

**Exit gate:** Physical dimensions, print scale, clipping, export integrity, review controls and model limitations are tested. AI-generated outlines/models are not represented as manufacturing guarantees.

### Phase 14 — Integrated quality, security and release verification
- End-to-end testing across public, admin, CRM, orders, finance and specialist modules.
- Unit, integration, emulator, browser and regression testing.
- Security/privacy, authorization, upload and audit testing.
- WCAG 2.2 AA, responsive and usability verification.
- Performance, observability, backup and restore drills.
- Data integrity, export and physical-dimension verification.
- Defect triage and owner acceptance evidence.

**Exit gate:** No unresolved release-blocking defects; required Engineering, Product and Experience evidence is approved.

### Phase 15 — Production deployment and launch
- Production environment, secrets, domain, hosting and rollback plan.
- Firebase billing, quotas, regions and spend controls verified.
- Monitoring, alerts, backup schedule and recovery ownership.
- Controlled admin onboarding and production smoke tests.
- Final content, privacy and operational readiness review.

**Exit gate:** Owner signs release acceptance and all mandatory infrastructure, security, recovery and product gates pass. The target date never overrides readiness.

## Cross-phase governance

- **Phase sequencing:** Do not start dependent implementation while prerequisite architecture or approval gates are unresolved.
- **File ownership:** Each file has one primary owning phase and a documented owner. Other phases consume its public contract rather than editing it casually.
- **Freeze management:** Files become frozen only after implementation, verification and acceptance. A frozen file may be reopened for a demonstrated defect or approved change.
- **Change control:** Before changing a shared/frozen file, record reason, dependencies, impact, regression tests and approval where required.
- **No false completion:** Plans are not implementation; authored tests are not executed tests; local configuration is not cloud provisioning.
- **Decision labels:** Confirmed / Proposed / Verified / Blocked.
- **Scope preservation:** Existing confirmed business requirements remain in force unless the owner explicitly changes them.

## Authoritative supporting documents

- [Master project plan](MASTER_PROJECT_PLAN.md)
- [Product requirements](PROJECT_REQUIREMENTS.md)
- [Requirements traceability](REQUIREMENTS_TRACEABILITY.md)
- [Repository transition audit](TRANSITION_AUDIT.md)
- [File ownership register](FILE_OWNERSHIP.md)
- [File freeze register](FILE_FREEZE_REGISTER.md)
- [Decision register](DECISIONS.md)
- [Current project status](PROJECT_STATUS.md)
- [Phase-based backlog](BACKLOG.md)
