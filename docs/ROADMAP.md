# Time To Time — Sequential Delivery Roadmap

**Status:** Phase 0 transition baseline merged and accepted; Phase 1 UX architecture proposal in progress, owner approval pending  
**Target launch:** 1 January 2027 (target only; mandatory quality gates take priority)  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`  
**Last updated:** 9 December 2026

## Governing method

The project is delivered in dependency order. Each phase must pass its exit gate before the next phase begins. The three permanent review dimensions are:

1. **Engineering:** architecture, persistence, security, data integrity, maintainability and testability.
2. **Product:** real business value, connected workflows, accurate business rules and coherent data.
3. **Experience:** intuitive journeys, consistency, accessibility, responsiveness and clear system feedback.

The repository transition audit in [TRANSITION_AUDIT.md](TRANSITION_AUDIT.md) records existing work, gaps, defects, dependencies and freeze decisions.

### File and change-control rules

- Plan the full set of responsibilities and dependencies before implementation.
- Identify the files to create/change and assign each a single primary responsibility.
- Keep business logic out of route components and shared presentation components.
- Keep Firebase Admin SDK and privileged operations server-only.
- Do not scatter database access or authorization checks across UI pages.
- Freeze phase-owned files after acceptance. A later change requires a reason, impact analysis, owner approval where scope/behaviour changes, and regression tests.
- Security fixes and correctness fixes are never blocked by a freeze; they require documented impact and regression evidence.
- Do not create placeholder files or speculative Firestore collections without an approved consumer.
- Keep detailed domain specifications as source documents; do not create competing plans.
- No cloud billing upgrade or billable resource creation without explicit owner approval.

## Phase 0 — Repository transition and requirements baseline

**Status:** Complete — transition audit and dependency-first roadmap merged into main through PR #9.

- [x] Audit main and the Phase 1 working branch inventories.
- [x] Inspect the Phase 1 scaffold, authentication, security utilities, tests and configuration.
- [x] Map existing files/features to the new phase structure.
- [x] Identify gaps, duplicated test scope, shared dependencies and defects.
- [x] Record immediate freeze/hold decisions.
- [x] Reconcile master plan, roadmap, status, README, decisions and traceability to this sequence.
- [x] Owner authorized and completed acceptance of the reordered baseline; PR #9 merged into main.

**Exit gate:** one authoritative phase sequence, repository status reflects main versus unmerged PR work, existing files have ownership/disposition, and the P0 test-isolation issue is recorded as a mandatory correction.

## Phase 1 — Product discovery and UX architecture

**Status:** In progress — draft UX architecture created; owner review pending.

**Dependencies:** Phase 0 accepted.

**Working document:** [UX_ARCHITECTURE.md](UX_ARCHITECTURE.md).

- Map all customer and administrator journeys.
- Define product-specific workflows: stencils, motor covers and Hyderabad-only custom chimneys.
- Define the admin's daily operational journeys and exception paths.
- Create sitemap, navigation model, information architecture and screen inventory.
- Specify each screen's purpose, users, actions, inputs, outputs and permissions.
- Specify loading, empty, error, success, confirmation, validation and offline/network-failure states.
- Define responsive behaviour for desktop, tablet and mobile.
- Define customer communication and no-customer-login boundaries.
- Map each feature to upstream/downstream modules and data ownership.
- Create UX acceptance criteria and clickable/wireframe review artifacts.

**Deliverables:** approved journeys, sitemap, screen inventory, workflow diagrams, state matrix and UX acceptance criteria.

**Exit gate:** every launch-critical workflow and screen is accounted for; no unresolved workflow contradiction; owner approves the UX baseline.

## Phase 2 — UI design system and visual specification

**Dependencies:** Phase 1 approved.

- Preserve the existing logo and green brand identity.
- Approve palette, typography, spacing, sizing, elevation, borders and icon rules.
- Specify reusable buttons, fields, forms, tables, dialogs, drawers, navigation, alerts, cards and empty states.
- Define responsive breakpoints and interaction states.
- Define accessibility rules targeting WCAG 2.2 AA.
- Produce screen-level visual specifications and component inventory.
- Review visual consistency and content hierarchy across public and admin experiences.

**Deliverables:** approved design tokens, component catalogue, responsive rules and screen designs.

**Exit gate:** public/admin screen designs are consistent, responsive and accessibility-reviewed; owner approves the visual baseline.

## Phase 3 — System and software architecture

**Dependencies:** Phases 1 and 2 approved.

- Confirm application boundaries and rendering strategy.
- Define frontend, server, API and domain-service responsibilities.
- Approve folder structure and file ownership.
- Define module boundaries and dependency direction.
- Define shared types, schemas, API contracts, error model and logging.
- Define background/retryable job architecture where required.
- Review framework/library compatibility and pin only justified dependencies.
- Define deployment topology candidates and operational constraints without provisioning resources.

**Deliverables:** approved architecture, module map, dependency graph, folder/file ownership map, API contracts and technical decision records.

**Exit gate:** no circular dependencies, no unclear data ownership, server/client boundaries and error/logging contracts are explicit.

## Phase 4 — Database and data architecture

**Dependencies:** Phase 3 approved.

- Review and approve Firestore collections/documents and ownership.
- Define identifiers, references, snapshots, subcollections and deletion/archive semantics.
- Define every launch-critical query and required index.
- Define transaction boundaries, concurrency rules and idempotency scope.
- Define numbering allocation and immutable issued-document snapshots.
- Define data validation, migration/versioning, retention and rebuildable projections.
- Define data lifecycle and backup/restore implications.
- Map each screen and service to its reads/writes.

**Deliverables:** approved logical/physical data model, query/index catalogue, transaction contracts, migration approach and data invariants.

**Exit gate:** every planned query is supported; critical invariants and transaction boundaries are testable; no unnecessary collections/indexes.

## Phase 5 — Security, privacy and authentication architecture

**Dependencies:** Phases 3 and 4 approved.

- Threat-model public, admin, API, database, file and deployment boundaries.
- Define exactly two separate full-admin accounts and controlled provisioning/disablement.
- Define Firebase Authentication, session lifecycle, expiry, revocation and recovery.
- Define centralized page/API/domain authorization.
- Define Firestore and Storage access rules.
- Define CSRF, origin, rate limiting, upload validation and abuse prevention.
- Define audit attribution, append-only semantics, secrets, IAM and least privilege.
- Define personal/financial data minimization, retention and incident response.

**Deliverables:** approved threat model, auth/session specification, access matrix, rules plan and security test matrix.

**Exit gate:** every sensitive operation has an authorization owner and test; no public customer/admin registration; high-risk threats have mitigations.

## Phase 6 — Application foundation

**Dependencies:** Phases 1–5 approved; PR #8 reviewed and corrected.

- Synchronize a clean local checkout.
- Pin a compatible runtime and exact dependencies.
- Generate and commit the lockfile.
- Establish Next.js/TypeScript configuration and environment validation.
- Establish Firebase client/server initialization and safe emulator configuration.
- Establish lint, format, type-check and unit-test commands.
- Add CI build/test and dependency/secret scanning.
- Correct default unit-test isolation so it cannot execute emulator integration tests.
- Keep Firestore default-deny and add only tested configuration.

**Deliverables:** reproducible application scaffold, safe environment templates, verified Firebase emulator setup and CI baseline.

**Exit gate:** clean install, lint, formatting, type-check, unit tests and production build pass; CI is green; no secrets; no accidental production Firebase test path.

## Phase 7 — Shared platform infrastructure

**Dependencies:** Phase 6 accepted.

- Build shared application layouts and navigation from approved UI specifications.
- Centralize admin route and API protection.
- Complete admin provisioning/disablement and session lifecycle.
- Complete CSRF/origin/request validation and bounded body parsing.
- Establish typed service boundaries, domain errors and logging.
- Verify audit writer, request IDs, idempotency and transaction primitives.
- Build reusable forms, tables, dialogs, notifications and state handling.
- Verify emulator rules and Auth/Firestore integration tests.

**Deliverables:** secure admin shell and reusable platform services/components.

**Exit gate:** admin access boundaries, inactive-admin rejection, CSRF, revocation/logout policy, idempotency, audit and emulator tests pass.

## Phase 8 — Public website and enquiry intake

**Dependencies:** Phases 2, 6 and 7; owner-approved public business facts and contact details.

- Homepage and business introduction.
- Three confirmed product categories and product details.
- Approved gallery and image zoom.
- Approved phone/WhatsApp routes.
- Enquiry submission with validation, rate limiting and abuse controls.
- Publication controls and SEO.
- Responsive and accessible public experience.

**Exit gate:** only approved content is published; no customer accounts or checkout; private data remains inaccessible.

## Phase 9 — CRM and enquiry operations

**Dependencies:** Phase 7 and Phase 8 enquiry contract.

- Customers, contacts and multiple locations.
- Duplicate detection and explicit merge/link history.
- Quick enquiry capture and customer linkage.
- Source, status, notes, files and communications.
- WhatsApp, phone, walk-in and website order/enquiry recording.
- Follow-ups, reminders and overdue views.

**Exit gate:** unique numbering, duplicate handling, snapshots, permissions and enquiry-to-customer tests pass.

## Phase 10 — Quotations, orders and production

**Dependencies:** Phase 9; owner-approved product, measurement and quality details.

- Versioned quotations and exact-version approval.
- Explicit quote/enquiry-to-order conversion.
- Multi-category orders and independent item progress.
- Stencil feasibility/approval/payment-before-design workflow.
- Motor-cover collection and bulk transport workflow.
- Chimney site measurement, quote and manufacturing workflow.
- Job cards, production, quality, rework and partial fulfilment.

**Exit gate:** conversion idempotency, quote immutability, approval matching, quality blocking, cancellation and concurrent fulfilment tests pass.

## Phase 11 — Finance and reporting

**Dependencies:** Phase 10 and written accountant-approved accounting/tax configuration.

- Invoices, receipts, payments and allocations.
- Partial payments, advances, refunds and adjustments.
- Expenses and optional receipt files.
- Billed/paid/balance/due/overdue and statements.
- Monthly reports from January 2027, separating invoiced sales and collections.
- PDF/Excel exports and reconciliation.
- GST/non-GST only after accountant approval.

**Exit gate:** accountant approval, transaction/concurrency, audit, reconciliation and export tests pass. Profit remains an estimate.

## Phase 12 — Operational expansion

**Dependencies:** stable orders, production and finance.

- Suppliers, purchases and goods receipts.
- Raw-material and finished-goods inventory.
- Stock movement, reservations, consumption, damage, returns and adjustments.
- Low-stock views.
- Complaints and after-sales.
- Porter feasibility; manual delivery remains available.

**Exit gate:** stock invariants and complaint/delivery workflows pass.

## Phase 13 — Product media and photography

**Dependencies:** approved Storage architecture, security rules and publication workflow.

- Upload validation and private/public visibility.
- Original and enhanced image versions.
- Processing jobs, retry, review and approval.
- Product/customer/order media linkage.
- Admin-controlled downloads and publication.

**Exit gate:** originals are preserved; unauthorized access is denied; upload and processing failure tests pass.

## Phase 14 — DTP Studio

**Dependencies:** approved editor UX and media infrastructure.

- Letter/number design and typography controls.
- Picture outline generation and manual refinement.
- Outline and physical-stencil modes.
- Bridge placement, including counters.
- Sheet-first layout, margins, units and orientation.
- Exact-scale PDF/SVG/PNG/JPG/DOCX exports; DXF/EPS only if reliable.

**Exit gate:** dimension, spacing, clipping, bridge, counter and physical print-scale tests pass.

## Phase 15 — 3D capabilities

**Dependencies:** secure media pipeline and model metadata.

- Uploaded model viewer with rotate/zoom.
- Measured CAD/manual models for manufacturing reference.
- AI-generated models labelled presentation-only.
- Admin visibility and download controls.

**Exit gate:** model access controls work and AI presentation models cannot be mistaken for manufacturing references.

## Phase 16 — Full QA and release verification

**Dependencies:** all release-scope phases complete.

- Unit, integration, emulator and end-to-end tests.
- Security, authorization and privacy testing.
- WCAG 2.2 AA-oriented accessibility review.
- Responsive/browser/performance testing.
- Concurrency, idempotency, data integrity and reconciliation.
- Backup and successful restore drill.
- Monitoring, incident response and rollback rehearsal.
- Owner acceptance of actual business workflows.

**Exit gate:** no unresolved critical/high defects; all mandatory evidence recorded. Defer launch if gates fail.

## Phase 17 — Deployment and launch

**Dependencies:** Phase 16 accepted; owner approval of hosting, billing, region, domain and operational budget.

- Provision approved production resources.
- Configure secrets, IAM, domain, TLS and monitoring.
- Deploy with rollback and migration procedures.
- Verify production smoke tests, backups and alerts.
- Owner approves public content and operational readiness.

**Exit gate:** production verification and owner acceptance complete. 1 January 2027 remains a target, not permission to bypass any gate.

## Definition of done

A phase is complete only when its requirements, file ownership, dependencies, implementation, security, data integrity, UI states, accessibility, tests, documentation and acceptance evidence are recorded. A page rendering or code compiling is not sufficient.
