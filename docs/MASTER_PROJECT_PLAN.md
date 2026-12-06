# Time To Time — Full Project Master Plan

**Plan status:** Proposed integrated delivery baseline, pending owner review  
**Target launch:** 1 January 2027 (target only; not a promise to bypass release gates)  
**Business:** Time To Time, Hyderabad, Telangana, India  
**Plan revision:** 1.0 — 6 December 2026

## 1. Executive direction

Build one connected business platform for Time To Time: a public product and enquiry website, a private two-administrator operations workspace, and later-phase DTP, media and 3D capabilities.

The platform must reflect the real business workflows rather than force the business into generic ecommerce or accounting software patterns.

The delivery method is:
1. Plan the complete product and technical system.
2. Audit the canonical repository and consolidate the plan.
3. Baseline the plan and record owner/accountant gates.
4. Implement in dependency order, one phase at a time.
5. Verify each phase with automated and manual evidence.
6. Release only when all mandatory gates pass.

The complete scope is retained. The launch-critical foundation is prioritized; DTP, advanced media and 3D follow after the core operating platform is stable.

## 2. Product outcomes

### 2.1 Public customer experience

Visitors can understand the verified business and its three confirmed product categories; browse approved product information and photographs; zoom suitable imagery; submit an enquiry or contact the business through owner-approved phone/WhatsApp routes; and understand that stencils are enquiry/quotation-led, not online checkout.

Visitors cannot create accounts or log in, access customer records or private files, view internal order tracking/production/finance/admin information, or purchase stencils through online checkout.

### 2.2 Administrator experience

Exactly two initial administrators (owner and father), each with a separate account and full administrator access, can manage:
- Customers, multiple contacts and multiple locations.
- Enquiries, communication history and follow-up reminders.
- Quotations, versions and customer approvals.
- Orders with multiple categories and item-level progress.
- Production, measurements, quality checks, rework and fulfilment.
- Complaints and after-sales.
- Invoices, receipts, payments, allocations, refunds, adjustments and expenses, after accountant approval.
- Product catalogue, media, visibility and downloads.
- Later inventory, DTP Studio, image processing and 3D.
- Reports, exports and audit history.

No public administrator registration and no customer accounts.

### 2.3 Business outcomes

- Record every WhatsApp, phone and walk-in order/enquiry.
- Preserve who did what and when.
- Prevent duplicate numbering, payments, allocations, fulfilments and stock movements.
- Preserve approved commercial/specification history.
- Distinguish production completion from collection/delivery.
- Start operations fresh on 1 January 2027 with no 2026 customer/order/dues/expense import and zero opening balances unless owner changes this.
- Provide monthly dashboard reports from January 2027, separating invoiced sales from cash collections.

## 3. Confirmed facts, proposals and gates

### 3.1 Confirmed business facts

- Time To Time manufactures GI-sheet products in Hyderabad.
- GI-sheet stencils: 0.5–24 inches; larger sizes on request; limited designs.
- GI-sheet motor covers: 0.5, 1, 1.5 and 2 HP.
- Custom GI-sheet chimneys: site measurement required; available only in Hyderabad.
- English is the initial confirmed language.
- Existing logo and green identity must be preserved.
- No customer login/account.
- Exactly two initial full administrators, separate accounts.
- Fresh operational start 1 January 2027.

Do not invent prices, thickness/grade, tolerances, lead times, warranty, certification, address, contact details, GSTIN, tax status, testimonials or history.

### 3.2 Confirmed technology

- Firebase Authentication.
- Cloud Firestore as primary database.

### 3.3 Proposed technical defaults

- TypeScript, React and Next.js App Router.
- Firebase Admin SDK in server-only modules.
- Firebase Storage for asset objects, with separate rules.
- Tailwind CSS and shadcn/ui after design-system review.
- Zod for runtime input validation.
- Vitest for unit/domain tests and Playwright for browser tests.
- Firebase Emulator Suite for Auth, Firestore, Storage and Rules testing.
- SVG/Fabric.js candidate for DTP 2D editing; Three.js/React Three Fiber candidate for 3D viewing.
- Sharp/OpenCV candidate for image processing.
- Server-managed Firebase session cookies and an active-admin Firestore allowlist.
- Firestore-generated technical IDs; separate human-readable business numbers.
- Integer minor currency units and explicit quantity units.
- Append-only business/audit events and rebuildable projections.
- Firebase Hosting + Cloud Run in Mumbai is a deployment candidate only, not approved.

Dependencies and versions must be selected for compatibility at implementation time and pinned. Do not adopt every proposed library automatically.

### 3.4 Owner, accountant and infrastructure gates

| Gate | Evidence needed | Work blocked until resolved |
|---|---|---|
| Admin identities | Exact two admin names/emails and verified account ownership | Production account provisioning |
| Business contacts | Approved phone and WhatsApp numbers | Public contact publication |
| Business location | Owner-verified shop address and map pin | Public address/map |
| Brand/media | Approved logo files, product photos and publication rights | Public gallery |
| Product facts | Verified descriptions, dimensions, prices and terms | Detailed catalogue/quotes |
| Manufacturing | Owner-defined chimney measurement checklist, units and quality criteria | Production-critical forms |
| Finance | Accountant-confirmed currency, GST status, tax treatment, invoice/receipt fields and retention | Tax invoice and formal finance enablement |
| Opening balances | Explicit owner confirmation if not zero | Any opening balance import |
| Retention | Applicable record retention/anonymisation guidance | Customer anonymisation/deletion |
| Firestore region | Owner confirmation after permanence/latency/cost review | Database provisioning |
| Billing | Explicit approval of billing account/Blaze and a spend budget | Cloud Run/App Hosting and paid resources |
| Storage region | Verify availability, compatibility, dependency and cost | Production bucket creation |
| Hosting topology | Cost, latency, domain, IAM and rollback tests | Production hosting |
| Launch | Owner acceptance and mandatory QA/security/recovery evidence | Public launch |

## 4. End-to-end business workflows

### 4.1 Stencils

Enquiry (WhatsApp/phone/walk-in/website) → requirements discussion → feasibility check → quotation → exact-version customer approval/payment → design work → design approval if required → manufacturing → quality check → ready → collection/dispatch → completion.

No online checkout. Do not begin design work until feasibility, approval and required payment/advance conditions are recorded. Keep customer references and supplied files linked to the enquiry/order.

### 4.2 Motor covers

Enquiry/order → confirm product and quantity → order confirmation → manufacturing/preparation → quality check → ready for collection → collection or delivery arrangement → completion.

Normal fulfilment is shop collection. For bulk orders over 10 units, transport/Porter may be arranged at the customer's expense. Do not promise a Porter API integration; verify terms and capability. Manual delivery entry is mandatory fallback.

### 4.3 Chimneys

Enquiry → confirm Hyderabad location → site measurement visit → versioned measurement record → quotation → exact-version approval/payment → manufacturing → quality check → delivery/installation arrangement → completion.

A manufacturing job cannot start without a completed, versioned measurement record. Do not invent measurement fields, units or quality tolerances.

### 4.4 Cross-cutting rules

- Enquiry, quotation, approval, order, invoice and payment are distinct records.
- Conversion is explicit, server-controlled and idempotent.
- One order can contain multiple categories; item progress is independent.
- Customer/contact/location details used in historical records are snapshots.
- Partial production and partial fulfilment are supported.
- Fulfilment cannot exceed active ordered quantity less cancelled quantity.
- Both admins may cancel orders/items; reason and history are mandatory.
- Specification changes require a change record and appropriate customer approval.
- Complaints/after-sales do not imply a warranty policy.

## 5. Functional scope and module plan

### Module A — Public website
- Verified home/business content.
- Product catalogue and product details for the three confirmed categories.
- Product gallery, zoom and approved downloads.
- Contact routes and enquiry form.
- SEO metadata, sitemap, robots, canonical URLs and social previews.
- Responsive navigation and accessible content.
- Admin publication workflow for product/media content.
- Abuse prevention and privacy-safe enquiry processing.

### Module B — Identity and administrator workspace
- Exactly two pre-provisioned Firebase Auth users.
- No public sign-up.
- Server session creation, verification, expiry, revocation and logout.
- Active-admin allowlist record checked on each protected server request.
- Account disablement and recovery procedure.
- Admin dashboard shell, navigation, account identity and audit attribution.
- No role granularity beyond full admin in initial release.

### Module C — CRM and enquiries
- Individual/business customer profiles.
- Unique customer number TT/CUS/YYYY/NNN.
- Multiple contacts and locations, one active primary contact.
- Duplicate review and explicit merge/link process.
- Quick enquiry before full customer registration.
- Enquiry sources, status, assignment, files and notes.
- WhatsApp/phone/walk-in/website communication log.
- In-app upcoming/overdue follow-ups with history.
- Archive by default; anonymisation only after retention review.

### Module D — Quotes, approvals and orders
- Quote number TT/QTN/YYYY/NNN.
- Versioned draft/issued/revised quotations.
- Multi-category lines, quantity/unit, rate, charges and discounts.
- Exact-version approval via WhatsApp, phone/verbal or in-person record.
- Explicit enquiry/quote-to-order conversion.
- Order number TT/ORD/YYYY/NNN.
- Multiple order items with independent specs/files/stages.
- Change requests, cancellation reasons and immutable history.

### Module E — Production, quality and fulfilment
- Product-specific stage definitions.
- Job cards linked to order items.
- Chimney measurement visits and versioned measurement data.
- Production timeline, assigned admin and target date only where agreed.
- Quality checks, failure, rework and reinspection.
- Item/quantity-level partial completion.
- Separate collection/delivery events and recipients/destination snapshots.
- Remaining quantity validation and order completion calculation.

### Module F — Core finance (accountant-gated)
- Invoice number TT/INV/YYYY/NNN.
- Receipt number TT/REC/YYYY/NNN.
- Expense number TT/EXP/YYYY/NNN.
- Invoice issue as a separate administrator action.
- Partial/multiple payments, payment allocation across invoices and unallocated advances.
- Receipts as evidence of payments, not duplicate payments.
- Refunds and adjustments as separate records.
- Expenses with category, date, amount, paid status, method, supplier, description and optional receipt.
- Due/overdue, billed/paid/balance and customer statements.
- GST/non-GST only after accountant-approved rules.
- Separate invoiced sales and cash collection reporting.
- Estimated profit only; no audited-accounting claims.

### Module G — Reports and exports
- Monthly dashboard beginning January 2027.
- Sales/invoices, collections, dues, orders, product sales, pending production, pending fulfilment, refunds, expenses and statements.
- PDF and Excel exports.
- Server-generated figures with reconciliation.
- No automated WhatsApp/email report delivery in initial release.

### Module H — Operations expansion
- Supplier and purchase records.
- Goods receipts and acceptance.
- Raw material and finished-goods stock.
- Stock movement ledger, reservations, consumption, damage, returns and adjustments.
- Configurable low-stock levels.
- Complaints and after-sales.
- Porter integration feasibility; manual fallback remains.
- Costing/valuation only after accountant approval.

### Module I — Product and media management
- Product/variant/design catalogue with verified attributes only.
- Original and enhanced photos stored separately.
- Asset linkage to product, customer or order.
- Public/private/customer-specific/internal visibility.
- Admin review and approval before publication.
- Secure upload validation and private download permissions.
- Processing job state, retry and error handling.

### Module J — DTP Studio
- Touch-friendly canvas and project/version model.
- Letter/number composition, typography, spacing, outline, alignment and units.
- Individual and whole-design resizing.
- Image upload and editable black/white outline generation.
- Detail/smoothness/line thickness/background removal/manual refinement.
- Outline and physical-stencil modes.
- Manual and suggested bridges, including counters O/A/B.
- Sheet-first workflow: A4/A3/standard/custom, margins, orientation and units.
- Exact-scale exports and overflow/clipping warnings.
- PDF/SVG/PNG/JPG/DOCX; DXF/EPS only if reliability tests pass.
- Physical print-scale acceptance tests.
- AI output requires human review; no cut-ready guarantee.

### Module K — 3D
- Upload and display approved 3D models with rotate/zoom.
- AI-generated 3D as presentation-only.
- Measured CAD/manual model required for manufacturing reference.
- Admin visibility and download controls.
- Model processing, version and storage controls.

## 6. Data and domain architecture

### 6.1 Authoritative records

Keep authoritative source entities in Firestore root collections where independently queried:
- admins, customers, customerContacts, customerLocations
- enquiries, followUps, communications, approvals
- quotations, quotationVersions
- orders, orderItems, orderStatusEvents, orderChangeRequests
- jobCards, productionEvents, qualityChecks, measurementVisits
- fulfilments, fulfilmentItems
- invoices, payments, paymentAllocations, receipts, refunds, financialAdjustments, expenses
- suppliers, purchases, goodsReceipts, stockItems, stockMovements, stockReservations
- complaints, complaintEvents
- products, productVariants, productDesigns
- mediaAssets, mediaProcessingJobs
- designProjects, designVersions, designExports
- numberCounters, idempotencyRecords, auditEvents, backgroundJobs

Create a collection only when its feature is implemented and its access/query contract is ready. Do not pre-create every proposed collection.

### 6.2 Historical integrity

Snapshot customer/contact/location, product, specification and commercial facts into issued or historical records. Issued quote versions, issued invoices, approvals, payment receipt/events, refund events, stock movements, fulfilment events and audit events are immutable through normal operations. Corrections create a version, reversal, adjustment or superseding event with actor, time and reason. Operational current-state fields may change through validated server workflows, with corresponding history events.

### 6.3 Projections

Paid totals, outstanding balances, order progress, fulfilment totals, stock balances and dashboard summaries are rebuildable projections. Source records remain authoritative. Reconciliation detects drift.

### 6.4 Technical conventions

- Firestore document ID is technical identity; business numbers are separate.
- Persist Firestore Timestamp; serialize API dates as ISO 8601.
- Use explicit timezone for reporting/display; Asia/Kolkata is proposed.
- Money uses integer minor units plus currency; INR is a proposed default pending confirmation before document issuance.
- Quantities include explicit units and precision rules.
- Durable records carry schemaVersion.
- Avoid unbounded arrays, oversized documents and binary files in Firestore.
- Large files reside in Cloud Storage; Firestore stores metadata and policy.

## 7. Security and privacy architecture

- Firebase Auth identifies the user.
- admins/{uid} active allowlist is the authoritative application authorization check.
- Use server-managed HttpOnly, Secure (production), SameSite=Lax session cookies, with CSRF protections.
- Verify sessions and active admin status on every protected server operation.
- Proposed 12-hour session lifetime and recent-auth requirement are defaults to test.
- Revoke sessions on admin disablement; record the action.
- Never trust client-supplied actor UID, role, permissions, totals, timestamps or status.
- Firestore client rules remain default-deny until narrow rules are written with each feature and emulator-tested.
- Admin SDK bypasses Firestore rules; server domain services must authorize independently.
- Public reads expose only intentionally published projections.
- Public enquiry creation uses a restricted server endpoint, rate limiting, input limits and abuse controls.
- Storage has independent rules; private by default.
- Signed URLs are bearer links, short-lived and not instantly revocable.
- Keep secrets in approved runtime secret management; no service account keys in Git.
- Separate development/staging/production environments and credentials.
- Record actor, action, entity, timestamp, request ID and reason where applicable for sensitive and business-critical changes. Redact secrets and unnecessary personal data.

## 8. Technical architecture and deployment

### Application
- Next.js App Router application with public and protected admin route groups.
- Server-only domain services for business logic.
- Thin route handlers/actions: authenticate, validate, invoke service, map result.
- Shared schemas/types for API boundaries and domain invariants.
- Firebase Admin SDK initialized only server-side.
- Client SDK limited to explicitly approved client use cases (e.g. sign-in); private business data uses server endpoints.

### Testing and developer workflow
- Unit tests for calculations, state transitions, validation and domain services.
- Emulator integration tests for Auth, Firestore, Storage and Security Rules.
- API authorization tests for every protected operation.
- Playwright end-to-end tests for core customer/admin journeys.
- CI: formatting, lint, type-check, unit tests, build, emulator tests where feasible, dependency/secret scanning.
- Pull request review, reproducible lockfile and migrations/indexes/rules changed with the feature.
- No direct production edits without reviewed change and rollback plan.

### Hosting decision

**Blocked pending cost approval.** Current candidate is Firebase Hosting CDN + containerized Next.js on Cloud Run in Mumbai + Firestore Mumbai. Firebase App Hosting in Singapore is a simpler managed alternative, but not an India region. Cloud Run and App Hosting require billing configuration/Blaze; do not provision either until owner approves budget and billing.

A no-billing/static-only option cannot be assumed to satisfy the full dynamic Next.js/admin API architecture. Re-evaluate alternatives only with verified feature support, security and cost.

### Environments
- Local: Next.js + Firebase Emulator Suite, synthetic data.
- Staging: separate Firebase project, no copied real customer/finance data.
- Production: dedicated project/resources, restricted access, backups and release approvals.
- Production region and Storage bucket location must be reviewed before provisioning.

## 9. Delivery phases and dependencies

### Phase 0 — Full planning and repository baseline
**Goal:** one coherent approved plan before implementation.

Deliverables: master plan, repository audit, requirements, architecture, schema, query catalogue, security design, deployment decision record, roadmap, status and decision log; requirements traceability matrix; risk register and release acceptance checklist; confirmed/proposed/blocked decision register; cross-linked consistent project documentation.

Exit criteria:
- No contradictory architecture/security/hosting statements.
- Every requirement mapped to a module, data entity, phase and acceptance test.
- All owner/accountant/billing gates explicitly recorded.
- User accepts the baseline; later changes are recorded.

### Phase 1 — Engineering foundation and secure admin identity (P0)
**Dependencies:** Phase 0; local repo synchronized; no cloud provisioning required for local implementation.

Deliverables:
- Next.js/TypeScript scaffold, pinned dependencies, scripts and lint/type/test setup.
- Environment variable schema and safe .env.example.
- Firebase client/server initialization modules.
- Emulator configuration and fixtures.
- Admin sign-in, session creation/verification/logout/revocation.
- Active-admin allowlist, provisioning/disablement scripts or protected workflow.
- Server authorization middleware/helpers and typed errors.
- Default-deny Firestore/Storage rules with emulator tests.
- Audit and idempotency primitives.
- CI workflow and secure branch/PR workflow.

Exit tests:
- Unauthenticated, non-admin, inactive-admin, expired and revoked sessions rejected.
- CSRF/session protections pass.
- Actor identity cannot be spoofed.
- No secrets in client bundle or repository.
- Emulator rule tests pass.
- Build, lint, type-check and unit tests pass.

### Phase 2 — Public website and enquiry intake (P0)
**Dependencies:** Phase 1; owner-approved content/contact details for public launch.

Deliverables: responsive public site, navigation, product catalogue/detail pages, approved media gallery and zoom, enquiry endpoint with validation/rate limits/abuse controls, admin product/media publication controls (minimum viable), SEO metadata, sitemap, error states and privacy-safe logging.

Exit tests:
- Public users see only published records.
- Enquiry creation cannot read private customer records or create admin access.
- Mobile/desktop, keyboard, contrast, zoom and WCAG 2.2 AA-oriented tests.
- No unverified claims or contact/address data published.

### Phase 3 — CRM, enquiries and follow-ups (P0)
**Dependencies:** Phase 1; public enquiry contract from Phase 2.

Deliverables: customers, contacts, locations, IDs and duplicate review; quick enquiries, source/status/assignment, communications; follow-up reminders, reschedule lineage and history; customer archive and merge history; customer detail and enquiry pipeline screens.

Exit tests:
- Customer numbering concurrency/idempotency.
- One active primary contact and default location invariants.
- Enquiries can exist before customer linkage.
- Historical snapshots survive profile changes.
- Merge/link actions are explicit and audited.

### Phase 4 — Quotations, approvals, orders and production (P0)
**Dependencies:** Phases 1 and 3; owner-confirmed product/measurement/quality fields as applicable.

Deliverables: quote drafting, versioning, issuance and print/PDF output; approval capture tied to exact version; explicit conversion to order; multi-category order and independent items; product-specific job cards/stages; chimney measurement visits/versioning; quality/rework, cancellations/change requests; partial fulfilment and collection/delivery records.

Exit tests:
- Numbering concurrency and retry.
- Issued quote versions immutable.
- Exact-version approval enforced.
- Duplicate conversion blocked.
- Failed quality check blocks readiness.
- Cancelled quantity cannot be produced/fulfilled.
- Partial fulfilment and concurrent fulfilment cannot exceed remaining quantity.
- Production completion is not treated as delivery.

### Phase 5 — Core finance (P0, accountant-gated)
**Dependencies:** Phase 4 and accountant-approved accounting/tax decisions.

Deliverables: invoice issue and immutable snapshots; payments, allocations and unallocated advances; receipts, refunds, adjustments and expenses; due/overdue, balances and customer statements; monthly summaries and PDF/Excel exports.

Exit tests:
- Concurrent allocations cannot over-allocate.
- Refunds cannot exceed refundable balance.
- Receipts do not duplicate payment entries.
- Financial correction history is append-only.
- GST calculations/document fields match accountant-approved written rules.
- Reconciliation distinguishes invoiced sales and cash received.
- Finance remains disabled until accountant gate passes.

### Phase 6 — Operational expansion (P1)
**Dependencies:** core order/production/finance foundations.

Deliverables: suppliers, purchases, goods receipts; raw material and finished goods inventory; stock movement ledger, reservations, consumption and adjustments; low-stock views; complaints/after-sales; delivery workflow improvements and Porter feasibility review.

Exit tests:
- Purchases do not increase stock until accepted receipt.
- Reservation and consumption semantics are correct.
- Concurrent stock movements do not produce negative/incorrect balances.
- Complaint closure requires resolution notes and actor.
- Manual delivery remains available.

### Phase 7 — Product/media management and photography (P2)
**Dependencies:** secure Storage and publication workflow.

Deliverables: original/enhanced image asset management; processing jobs, retry, review and approval; visibility/download permissions; product/customer/order linkage.

Exit tests:
- File signature, size, type and access validation.
- Private files cannot be retrieved by public users.
- Original files remain preserved.
- AI-enhanced media is reviewed before publication.

### Phase 8 — DTP Studio (P2)
**Dependencies:** stable media/file handling and requirements/test fixtures.

Deliverables: letter/number editor; image-outline editor and refinement; bridges and physical-stencil mode; sheet layout and exact-scale export; export history/versioning.

Exit tests:
- Exact dimensions verified in exported files and physical prints.
- Clipping, overflow, margins, orientation and units tested.
- Bridges/counters remain editable and preview warnings work.
- Unsupported formats are not offered as reliable.

### Phase 9 — 3D capabilities (P2)
**Dependencies:** secure media pipeline and model metadata/access controls.

Deliverables: uploaded measured model viewer; AI-generated presentation models; rotation/zoom and visibility/download controls.

Exit tests:
- AI-generated models are labelled presentation-only.
- Manufacturing reference requires measured CAD/manual model.
- Large files, model formats and access are validated.

### Phase 10 — Release readiness and launch
**Dependencies:** all launch-critical phases and release gates.

Deliverables: production hosting and domain configuration; security/privacy review; accessibility, responsive and browser testing; backup/restore and rollback drill; monitoring, incident response and support procedures; owner acceptance and verified public content; deployment runbook and recovery documentation.

Exit criteria:
- All mandatory P0 workflows pass.
- No unresolved critical/high security defects.
- No financial/accounting blockers for enabled finance features.
- Successful restore test and documented recovery objectives.
- Accessibility and performance acceptance thresholds documented and passed.
- Owner signs off on public content and launch-critical workflows.
- If gates fail, defer launch.

## 10. Schedule and scope control

1 January 2027 is the target, not a reason to reduce quality. As of 6 December 2026, the remaining calendar window is short relative to the complete scope. There is no verified team capacity, content readiness, accountant response or billing approval in this plan. Therefore:
- Do not promise the full platform by the target date.
- Prioritize a secure, limited P0 release only if all gates pass.
- DTP, advanced AI, 3D and P1 inventory may follow later without being silently dropped.
- If the public website/admin/CRM/order/production/finance acceptance criteria cannot safely pass, move the launch date rather than bypass tests.
- Track scope changes in a decision log with impact on cost, schedule, security and support.

## 11. Risk register

| Risk | Level | Mitigation / response |
|---|---|---|
| Launch window is short for full scope | High | Phase delivery; release only accepted P0 scope; defer safely |
| Billing/hosting choice unresolved | High | No billable provisioning before explicit budget approval |
| Permanent Firestore region decision | High | Confirm region and resource dependencies before database creation |
| Admin account identities unavailable | Medium | Build provisioning workflow; do not invent emails |
| GST/accounting rules unknown | High | Accountant-approved written configuration before finance issuance |
| Unverified business content/contact/address | High | Keep placeholders/internal until owner approval |
| Manufacturing measurement/quality criteria unknown | High | Owner defines actual checklist and units before production forms |
| Data model/index mismatch | Medium | Query-driven implementation, emulator tests, indexes alongside features |
| Admin SDK bypasses Firestore rules | High | Server authorization on every operation and API tests |
| Duplicate/retried financial operations | High | Transactions, idempotency, append-only records and reconciliation |
| File leakage or malicious uploads | High | Private-by-default Storage, validation, scanning and access tests |
| Projection drift | Medium | Rebuildable projections and reconciliation |
| Backup not restorable | High | Restore drills before live data and periodically |
| AI output mistaken for manufacturing truth | High | Label presentation-only; human review and measured CAD requirement |
| Physical DTP export scale/clipping errors | High | Automated dimensional checks and physical print tests |
| Porter API/terms unavailable | Medium | Manual fulfilment fallback |

## 12. Cross-project definition of done

A feature is complete only when its requirement and user journey are documented; its data contract, query and indexes are documented; its authorization and privacy boundary are implemented; server-side validation and business invariants are enforced; audit/history behaviour is correct; loading, empty, success and failure states exist; keyboard, responsive and accessibility checks pass; appropriate unit/integration/e2e tests pass; emulator/rules tests pass where Firebase access is involved; documentation and deployment configuration are updated; manual acceptance evidence is recorded; and it is verified in the target environment before being labelled deployed.

## 13. Traceability and decision control

- REQUIREMENTS_TRACEABILITY.md maps requirements to modules, phases and acceptance evidence.
- DECISIONS.md is the authoritative register of confirmed, proposed, verified and blocked decisions.
- Update the matrix and decision register whenever scope or architecture changes.

## 14. Project operating rules

- Canonical repository: mohsinquraishi/TIME-TO-TIME.
- Work directly against the canonical repository through reviewed branches and PRs.
- Keep the local PC as the developer/test environment; synchronize only when local execution or user-visible verification is required.
- Never claim local files are synchronized unless verified.
- Keep one coherent set of docs; update status and roadmap with implementation evidence.
- Label decisions Confirmed, Proposed, Verified or Blocked.
- Routine implementation choices may use the proposed defaults. Pause for irreversible infrastructure, billing, legal/tax/financial, security-sensitive or owner-specific decisions.
- Never invent business details or fabricate test results.
- Do not mark planned work as implemented.
