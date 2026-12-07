# Time To Time — Delivery Roadmap

**Status:** Integrated phase roadmap derived from MASTER_PROJECT_PLAN.md  
**Target launch:** 1 January 2027 (target only; no quality-gate bypass)  
**Last updated:** 7 December 2026

## Delivery rules

- MASTER_PROJECT_PLAN.md is the integrated scope, dependency, risk and acceptance baseline.
- PROJECT_REQUIREMENTS.md remains the source of confirmed business requirements.
- DATABASE_SCHEMA.md, DATA_MODEL_REVIEW.md, QUERY_CATALOGUE.md, ADMIN_AUTH_DESIGN.md and SECURITY.md remain detailed technical specifications.
- Implement one phase at a time. Do not begin a later phase by skipping an unmet dependency or acceptance gate.
- Mark a task complete only with implementation and test evidence.
- Use [~] for work authored/in progress but not yet verified; use [x] only after the acceptance evidence exists.
- Full planned scope remains in scope; later-phase work is sequenced after launch-critical foundations.
- Do not create billable cloud resources or upgrade billing without explicit owner approval.
- If mandatory release criteria cannot be met by 1 January 2027, defer launch rather than reduce security or quality.

## Phase 0 — Full planning and repository baseline

**Goal:** one coherent, reviewed project plan before application implementation.

- [x] Enumerate and inspect all tracked repository files on main.
- [x] Review business requirements, architecture, logical schema, security, Firebase setup, authentication, deployment research, query catalogue and existing roadmap/status.
- [x] Record repository inconsistencies and audit limits.
- [x] Create integrated master project plan.
- [x] Create repository-wide audit.
- [x] Create requirements traceability matrix.
- [x] Create confirmed/proposed/verified/blocked decision register.
- [x] Align remaining documentation and configuration references.
- [x] Review and merge the documentation baseline (PR #6).
- [x] Owner accepted the integrated planning baseline on 7 December 2026.

**Exit gate:** no contradictory architecture/auth/hosting/status statements; all requirements mapped to modules/phases; owner/accountant/billing gates explicit; plan reviewed. Owner acceptance recorded 7 December 2026 — Phase 0 complete.

## Phase 1 — Engineering foundation and secure admin identity (P0)

**Status:** In progress. Initial scaffold, environment validation, Firebase server/client boundaries, CSRF/session foundation and emulator port configuration have been authored on the Phase 1 branch. Executable verification is pending.

**Dependencies:** Phase 0 accepted; local repository synchronized for dependency installation and executable validation. Cloud provisioning is not required for initial local work.

**Current blockers:** package-lock.json generation and clean install; emulator verification of session/rate-limit transactions and security rules; controlled admin provisioning inputs; CI.

- [~] Next.js App Router + TypeScript scaffold authored; build verification pending.
- [~] Initial pinned dependencies, scripts, ESLint, TypeScript and test harness authored; lockfile/clean install pending.
- [~] Environment schema and safe .env.example authored; runtime validation pending.
- [~] Firebase client/server initialization authored; emulator and credential tests pending.
- [~] Firebase Auth/Firestore emulator ports configured; synthetic fixtures and rules tests pending.
- [~] Initial admin sign-in/session flow with active-admin check authored; two-account provisioning and rate-limit emulator verification pending.
- [~] Server-managed session cookies, CSRF controls and expiry authored; revocation/CSRF tests pending.
- [~] admins/{uid} active full-admin allowlist enforcement authored; controlled provisioning/disablement pending.
- [~] Firestore-transaction-backed per-admin session rate limit and unit tests authored; concurrent emulator verification pending.
- [ ] Protected server routes/domain services and typed errors.
- [ ] Default-deny Firestore/Storage rules and emulator tests.
- [~] Append-only audit writer, generic idempotency transaction helper and guarded emulator tests authored; execution, review and numbering foundation pending.
- [ ] CI workflow and dependency/secret scanning.

**Exit gate:** auth/session, inactive-admin, CSRF, actor-spoofing and rules tests pass; build/lint/type-check/unit tests pass; no secrets in client or repository.

## Phase 2 — Public website and enquiry intake (P0)

**Dependencies:** Phase 1; owner-approved public business content/contact details.

- [ ] Responsive website shell and navigation.
- [ ] Verified business introduction and three confirmed product categories.
- [ ] Product catalogue/detail pages.
- [ ] Approved product gallery and zoom.
- [ ] Phone/WhatsApp contact routes using approved details.
- [ ] Public enquiry endpoint, validation, rate limiting and abuse controls.
- [ ] Admin publication controls for products/media.
- [ ] SEO metadata, sitemap, error/empty/success states.
- [ ] Keyboard, responsive and WCAG 2.2 AA-oriented tests.

**Exit gate:** public users can access only published records; private data remains inaccessible; no unverified claims published.

## Phase 3 — CRM, enquiries and follow-ups (P0)

**Dependencies:** Phase 1 and enquiry contract from Phase 2.

- [ ] Individual/business customer records and customer numbering.
- [ ] Multiple locations and contacts, one primary contact.
- [ ] Duplicate review, explicit merge/link and history.
- [ ] Quick incomplete enquiry creation and later customer linkage.
- [ ] Enquiry sources, status, assignment, notes and files.
- [ ] WhatsApp/phone/walk-in/website communication log.
- [ ] In-app follow-ups, overdue views and reschedule lineage.
- [ ] Customer archive; controlled anonymisation remains retention-gated.

**Exit gate:** numbering concurrency/idempotency, primary contact, snapshot and duplicate-link tests pass.

## Phase 4 — Quotations, approvals, orders and production (P0)

**Dependencies:** Phases 1 and 3; owner-confirmed product/measurement/quality inputs.

- [ ] Versioned quotations, issue/revision and print/PDF output.
- [ ] Approval record tied to exact quote/specification/design version.
- [ ] Explicit enquiry/quote-to-order conversion.
- [ ] Multi-category orders and independent order items.
- [ ] Product-specific job cards and production stages.
- [ ] Chimney measurement visits and versioned measurement records.
- [ ] Quality checks, failed-check rework and reinspection.
- [ ] Cancellation reasons and specification change requests.
- [ ] Partial production and collection/delivery events.
- [ ] Transaction-safe remaining-quantity controls.

**Exit gate:** quote immutability, exact-version approval, duplicate conversion, failed-quality blocking, cancellation and concurrent fulfilment tests pass.

## Phase 5 — Core finance (P0, accountant-gated)

**Dependencies:** Phase 4 and written accountant-approved accounting/tax decisions.

- [ ] Invoices with immutable issued snapshots.
- [ ] Payments, partial allocations and unallocated advances.
- [ ] Receipts, refunds and financial adjustments.
- [ ] Expenses and optional receipt files.
- [ ] Billed/paid/balance/due/overdue views.
- [ ] Customer statements.
- [ ] Monthly reports from January 2027.
- [ ] PDF/Excel exports and reconciliation.

**Exit gate:** accountant-approved rules; allocation/refund concurrency; no duplicate receipts/payments; audit/reconciliation tests. Do not enable GST/tax issuance before approval.

## Phase 6 — Operational expansion (P1)

**Dependencies:** stable orders, production and finance foundations.

- [ ] Suppliers, purchases and goods receipts.
- [ ] Raw material and finished goods inventory.
- [ ] Stock movements, reservations, consumption, damage, returns and adjustments.
- [ ] Low-stock views.
- [ ] Complaints/after-sales.
- [ ] Porter feasibility; manual delivery fallback.

**Exit gate:** stock receipt/reservation/consumption invariants and complaint closure tests pass. Formal costing/valuation remains accountant-gated.

## Phase 7 — Product/media management and photography (P2)

**Dependencies:** secure Storage, publication workflow and asset metadata.

- [ ] Original/enhanced photo management.
- [ ] Processing jobs, retries, review and approval.
- [ ] Public/private/customer-specific visibility and downloads.
- [ ] Product/customer/order media linkage.

**Exit gate:** upload signature/size/type validation, private access tests and original preservation pass.

## Phase 8 — DTP Studio (P2)

**Dependencies:** stable media handling and approved editor requirements/test fixtures.

- [ ] Letter/number design editor.
- [ ] Picture-outline editor and manual refinement.
- [ ] Outline/physical-stencil modes and bridges.
- [ ] Sheet-first layout, margins, orientation, units and overflow warnings.
- [ ] Exact-scale PDF/SVG/PNG/JPG/DOCX export.
- [ ] DXF/EPS only if reliable.

**Exit gate:** dimensions, clipping, bridges, counters and physical print scale verified.

## Phase 9 — 3D capabilities (P2)

**Dependencies:** secure media pipeline and model metadata/access controls.

- [ ] Uploaded measured model viewer with rotate/zoom.
- [ ] AI-generated presentation-only model workflow.
- [ ] Admin visibility and download controls.

**Exit gate:** presentation-only AI label and manufacturing-reference safeguards verified.

## Phase 10 — Release readiness and launch

**Dependencies:** accepted launch-critical phases.

- [ ] Production hosting, domain and environment configuration.
- [ ] Security/privacy review; no unresolved critical/high defects.
- [ ] Accessibility, responsive and browser tests.
- [ ] End-to-end customer/admin workflow acceptance.
- [ ] Concurrency, idempotency and reconciliation tests.
- [ ] Backup and successful restore drill.
- [ ] Monitoring, incident response, rollback and deployment runbooks.
- [ ] Owner approval of public content and launch-critical workflows.

**Release gate:** launch only after all mandatory criteria pass. If any critical gate remains open, defer launch.

## Definition of done

Each feature requires documented requirements/data contracts, server authorization, validation and business invariants, audit behaviour, loading/empty/success/error states, responsive/accessibility checks, automated and manual tests, updated rules/indexes/docs, and verified deployment evidence where applicable.

## Schedule note

The target date is not a commitment to deliver the entire platform by that date. The remaining window is short and team capacity, owner content, accountant decisions and billing approval are not verified. A smaller safe P0 release may be considered only if all relevant gates pass; otherwise defer. DTP, advanced AI, inventory and 3D remain planned scope, not silently removed.
