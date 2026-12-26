# Time To Time — Full Project Master Plan

> **Phase 11 current-scope clarification (26 December 2026):** The owner-directed [operational bookkeeping scope](PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md) is authoritative for current implementation. The owner states the business is not GST-registered and has no accountant; internal management records do not require a blanket accountant gate. GST/statutory/tax documents, tax calculations/filing, formal accounting classifications and audited profit are excluded. Earlier accountant-gated formal-finance material is deferred context only. Currency is owner-confirmed project-wide as INR only, whole rupees, precision 0; paise/fractional rupees are unsupported. D-322 requires a controlled Phase 10 currency compatibility reopening.


**Plan status:** Owner-approved business baseline; dependency-driven transition roadmap governs delivery  
**Target launch:** 1 January 2027 (target only; not a promise to bypass release gates)  
**Business:** Time To Time, Hyderabad, Telangana, India  
**Plan revision:** 2.0 — 9 December 2026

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

Do not invent prices, thickness/grade, tolerances, lead times, warranty, certification, address, contact details, tax status, testimonials or history.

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
- Whole-rupee INR integer amounts (precision 0) for current Phase 11 operational records; explicit quantity units.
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
| Finance | Accountant-confirmed currency, accounting treatment, invoice/receipt fields and retention | Formal finance enablement |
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

### Module F — Core finance (historical formal-accounting design; deferred)

Current Phase 11 implementation is limited to internal operational bookkeeping as defined in PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md. The invoice numbering, formal receipts, allocations across invoices, accounting and accountant-dependent bullets below are retained as future design context only; they are not current implementation permission.
- Invoice number TT/INV/YYYY/NNN.
- Receipt number TT/REC/YYYY/NNN.
- Expense number TT/EXP/YYYY/NNN.
- Invoice issue as a separate administrator action.
- Partial/multiple payments, payment allocation across invoices and unallocated advances.
- Receipts as evidence of payments, not duplicate payments.
- Refunds and adjustments as separate records.
- Expenses with category, date, amount, paid status, method, supplier, description and optional receipt.
- Due/overdue, billed/paid/balance and customer statements.
- Financial document workflows only after accountant-approved rules.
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
- Current Phase 11 operational money uses INR whole-rupee integer amounts (precision 0); reject fractional rupees. No statutory document issuance is in scope.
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
- Thin Route Handlers: authenticate, validate, invoke an application/domain service, and map its typed result to HTTP. Initial business mutations use Route Handlers, not Server Actions, so request validation, correlation, authorization, rate limits and idempotency share one boundary.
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

The owner-approved authoritative phase sequence is maintained in [ROADMAP.md](ROADMAP.md): **Phase 0 transition/audit, followed by 15 delivery phases (1–15)**. This replaces earlier 18-phase and other numbering schemes in historical audit snapshots. Do not combine old phase numbers with the approved sequence.

The delivery order is:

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
11. Finance and reporting (internal operational bookkeeping; statutory/tax features excluded; see PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md).
12. Operational expansion.
13. DTP Studio, product media and 3D.
14. Integrated quality, security and release verification.
15. Production deployment and launch.

The detailed phase deliverables, dependencies and exit gates are in ROADMAP.md. The actionable phase backlog is in [BACKLOG.md](BACKLOG.md). File ownership and change-control rules are in FILE_OWNERSHIP.md; actual freeze/hold decisions are in FILE_FREEZE_REGISTER.md.

Phase-owned files should be implemented and verified within their owning phase, then frozen after acceptance. A frozen file may be reopened for a demonstrated defect or necessary approved change, with impact analysis and regression evidence.

Existing work is preserved, not automatically accepted: draft PR #8 contains candidate frontend/backend/auth/security work mapped across Phases 4–8; draft PR #10 contains a proposed UX baseline mapped to Phase 2. Neither draft is merged or production-ready.
 
## 10. Schedule and scope control

1 January 2027 is the target, not a reason to reduce quality. As of 9 December 2026, the remaining calendar window is short relative to the complete scope. There is no verified team capacity, content readiness, accountant response or billing approval in this plan. Therefore:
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
| Accounting rules unknown | High | Accountant-approved written configuration before finance issuance |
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


## Phase 3 design-system baseline — accepted 21 December 2026

Phase 3 design-system specification and delegated acceptance are recorded in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) and [PHASE_3_DESIGN_ACCEPTANCE.md](PHASE_3_DESIGN_ACCEPTANCE.md). The accepted baseline defines semantic colour, typography, spacing, shape, elevation, responsive breakpoints, component contracts and accessibility behaviour for Phase 4.

The primary UI green `#176B45` is an accessible interface token, not a verified sampling of the original logo. The logo must be used unchanged; its approved source asset and native colour values remain blocked pending owner verification (D-304). Phase 3 does not select a component library, create application code or certify WCAG conformance.

**Phase 4 handoff:** implement the centralised tokens and shared component contracts without changing accepted Phase 2 journeys. Verify component behaviour, keyboard/focus, responsive layouts and contrast in the actual application. Phase 3 acceptance is merged; Phase 4 may proceed in sequence.


## Phase 4 frontend foundation — accepted, merged and closed

The current Phase 4 implementation branch is phase-4/frontend-foundation. The accepted Phase 2 UX and Phase 3 design system are treated as frozen inputs. Phase 4 establishes Next.js App Router, React/strict TypeScript, Node 24 LTS, CSS Modules and semantic token integration, generic accessible primitives, route/layout boundaries and automated frontend verification.

The Phase 4 architecture and acceptance records are FRONTEND_ARCHITECTURE.md and PHASE_4_FRONTEND_ACCEPTANCE.md. The exact npm lockfile is committed; PR #16 merged at `d7568eff95429f5b71bd79de55ec47e57313c62e`. Final PR-head CI run #18 and main CI run #19 passed: npm ci, ESLint 10.16.0, TypeScript, 5 component tests, production build and 4 Playwright smoke tests. The read-only CI workflow is verified and frozen. PR #8 remains an unmerged candidate; only frontend foundation patterns are reused, while authentication, Firebase and server-side utilities stay deferred to their owning phases.

Phase 5 — backend and server architecture — is next. It must first define server-only boundaries, service contracts, dependencies, file ownership, security controls and tests before implementation. PR #8 remains an unmerged candidate; do not merge it wholesale.


## Phase 5 backend/server architecture contract

The Phase 5 server implementation follows [PHASE_5_BACKEND_ARCHITECTURE.md](PHASE_5_BACKEND_ARCHITECTURE.md): Next.js Route Handlers are the common mutation/API boundary; route handlers delegate through application/domain services and repository ports; server-only imports are enforced; request bodies are bounded and validated; errors are mapped to safe typed responses; and request IDs correlate responses/logs.

Durable persistence, Firestore transactions, repository adapters and schema/index work remain Phase 6. Administrator authentication, session/CSRF and authorization guards remain Phase 7. Phase 5 does not implement business features, financial calculations, or cloud resources. The detailed acceptance evidence is [PHASE_5_BACKEND_ACCEPTANCE.md](PHASE_5_BACKEND_ACCEPTANCE.md).
