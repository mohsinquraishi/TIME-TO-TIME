# Time To Time — Delivery Roadmap

**Status:** Planned roadmap; no implementation status is implied  
**Target launch:** 1 January 2027  
**Last updated:** 6 December 2026

## Delivery principles

- Retain the complete planned scope but deliver in controlled phases.
- Prioritise the launch-critical website and business operations.
- Security, accessibility, tests and documentation are part of every phase.
- Do not use real customer or financial data before the relevant security gate passes.
- Do not launch an unsafe or incomplete finance workflow merely to meet the target date.
- Mark each task verified only after inspecting the actual implementation and test evidence.

## Phase 0 — Discovery and architecture

**Goal:** settle the requirements, domain model, trust boundaries and delivery plan before coding.

- [x] Confirm product scope and core customer journeys in project requirements.
- [x] Confirm no customer accounts/logins.
- [x] Confirm two separate full-admin accounts.
- [x] Confirm Firebase Authentication and Cloud Firestore.
- [x] Establish initial repository README.
- [x] Complete implementation-focused architecture/data-model review; proposed baseline and unresolved gates documented.
- [x] Draft screen-driven query catalogue for public, admin and later-phase workflows.
- [ ] Validate composite indexes against implemented query shapes and Firebase Emulator/Firestore feedback.
- [ ] Verify Firebase regions, pricing, quotas, billing and hosting fit.
- [ ] Confirm owner-specific facts and accountant-dependent finance settings.

## Phase 1 — Application foundation and security (P0)

**Goal:** safe, testable base before real business data.

- [ ] Next.js App Router + TypeScript foundation.
- [ ] Environment configuration and secret handling.
- [ ] Firebase project/environment setup.
- [ ] Firebase Authentication for exactly two administrators.
- [ ] Secure server session and admin authorization.
- [ ] Admin provisioning/disablement workflow.
- [ ] Firestore and Storage rules, emulator tests.
- [ ] Server validation, request IDs, typed errors.
- [ ] Audit event foundation.
- [ ] Transaction-safe numbering and idempotency foundation.
- [ ] CI checks, unit tests and browser-test baseline.
- [ ] Initial deployment rehearsal to non-production.

**Gate A:** security and access tests pass before real customer data is entered.

## Phase 2 — Public website and enquiries (P0)

- [ ] Responsive public site shell and navigation.
- [ ] Verified business information and contact routes.
- [ ] Product catalogue for the three confirmed product categories.
- [ ] Approved product gallery and zoom.
- [ ] Public enquiry form and restricted server endpoint.
- [ ] Rate limiting/abuse controls and App Check evaluation.
- [ ] Public content approval and visibility management.
- [ ] Responsive, keyboard and accessibility tests.

## Phase 3 — CRM and enquiry operations (P0)

- [ ] Individual/business customer records.
- [ ] Customer IDs and duplicate prevention.
- [ ] Multiple locations and contacts.
- [ ] Historical contact/location snapshots.
- [ ] Quick incomplete enquiry creation.
- [ ] Enquiry assignment, status and source.
- [ ] Follow-up reminders and history.
- [ ] Communications and approval records.
- [ ] Customer archive and controlled merge baseline.

## Phase 4 — Quotations, orders and production (P0)

- [ ] Versioned quotations and immutable issued versions.
- [ ] Approval records tied to exact versions.
- [ ] Explicit enquiry-to-order conversion.
- [ ] Multi-category orders and item-level tracking.
- [ ] Product-specific production stages.
- [ ] Chimney measurement records.
- [ ] Quality checks and rework.
- [ ] Order/item cancellation and change requests.
- [ ] Partial collection/delivery and quantity safeguards.
- [ ] Production dashboard and overdue work views.

## Phase 5 — Core finance (P0, accountant-gated)

- [ ] Confirm accountant-approved GST/non-GST operating configuration.
- [ ] Invoice issue and immutable invoice snapshots.
- [ ] Payments and allocations, including advances.
- [ ] Receipts.
- [ ] Refunds and adjustments.
- [ ] Expense tracking.
- [ ] Customer statements and due/overdue views.
- [ ] Reconciliation and concurrency tests.
- [ ] PDF/Excel financial exports.

**Gate B:** operational workflows pass acceptance tests before live orders.  
**Gate C:** finance remains disabled until accountant-approved tax and document rules are configured and tested.

## Phase 6 — Operational expansion (P1)

- [ ] Supplier records and purchasing.
- [ ] Goods receipts.
- [ ] Raw material and finished stock tracking.
- [ ] Stock movements, reservations and consumption.
- [ ] Low-stock alerts.
- [ ] Complaints and after-sales management.
- [ ] Advanced operational reports and export centre.
- [ ] Customer merge/anonymisation controls after retention review.
- [ ] Porter/manual delivery workflow review and integration feasibility.

## Phase 7 — DTP Studio (P2)

- [ ] DTP project and version foundation.
- [ ] Letter/number layout editor.
- [ ] Picture-outline editor and manual refinement.
- [ ] Bridge editing and stencil modes.
- [ ] Sheet layout, overflow and exact-scale export.
- [ ] PDF/SVG/PNG/JPG/DOCX exports.
- [ ] DXF/EPS only if reliable and testable.
- [ ] Physical print-scale and clipping test suite.

## Phase 8 — Photography and 3D (P2)

- [ ] Original/enhanced media management.
- [ ] Image processing pipeline and review workflow.
- [ ] Public/private/customer-specific visibility.
- [ ] 3D viewer for uploaded measured models.
- [ ] AI-generated 3D as presentation-only capability.
- [ ] Model processing and access controls.

## Phase 9 — Release readiness

- [ ] Verify all public business claims, products, prices/contact routes and assets.
- [ ] Complete privacy and security review.
- [ ] Complete WCAG 2.2 AA-oriented accessibility review.
- [ ] Complete responsive and cross-browser tests.
- [ ] Test enquiries, CRM, quotes, orders, production, fulfilment and finance end-to-end.
- [ ] Test concurrency, idempotency and audit trails.
- [ ] Complete backup and successful restore drill.
- [ ] Complete deployment and rollback rehearsal.
- [ ] Owner acceptance of launch-critical workflows.
- [ ] Confirm support/incident procedure.

**Gate D:** launch only when mandatory release criteria pass. If they do not, defer launch rather than bypassing controls.

## Definition of done

A feature is not complete merely because a screen exists. Each feature requires:
- documented data contract and invariants;
- server-side validation and authorization;
- audit behaviour where appropriate;
- loading, empty, success and error states;
- responsive and accessible UI;
- automated tests and relevant manual acceptance evidence;
- documentation and migration/index/rules updates;
- verified deployment where applicable.

## Current verified implementation status

- Repository README committed and fetched back from GitHub.
- No application code, Firebase resources, authentication, database schema deployment, rules, tests or hosting have been verified as implemented.
