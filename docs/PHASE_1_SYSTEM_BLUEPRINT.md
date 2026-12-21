# Time To Time — Phase 1 Product Requirements and System Blueprint

**Status:** Phase 1 accepted planning baseline — 21 December 2026 (owner-delegated acceptance); not an implementation approval  
**Phase:** 1 — Product requirements and system blueprint  
**Last updated:** 13 December 2026  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`  
**Authority:** `PROJECT_REQUIREMENTS.md` remains the source of confirmed business requirements; this document consolidates scope and system boundaries.

> This is the accepted Phase 1 product/system planning baseline, not an implementation specification, final database schema, UI design, tax/accounting policy or deployment approval. The owner explicitly delegated Phase 1 completion decisions and acceptance on 21 December 2026. This delegation does not waive accountant/legal, unverified business-fact, permanent-region or billing gates. Proposed decisions remain proposed until approved in their owning phase.

## 1. Purpose and outcomes

Build one connected business system for Time To Time, a GI-sheet manufacturing business in Hyderabad. The system has three connected surfaces:

1. A public website for verified business/product information, approved media and enquiry intake.
2. A private workspace used by exactly two administrators, each with a separate login and full administrator permissions.
3. Later specialist capabilities for media, DTP Studio and 3D presentation, integrated with the same product/customer/order context where appropriate.

The system must support the real enquiry-to-production-to-fulfilment workflows. It is not a generic ecommerce checkout or a replacement for accountant-approved accounting software.

## 2. Scope and fixed constraints

### 2.1 Confirmed business facts

- GI-sheet stencils: 0.5–24 inches; larger sizes on request; limited designs.
- GI-sheet motor covers: 0.5, 1, 1.5 and 2 HP.
- Custom GI-sheet chimneys: site measurement required; Hyderabad only.
- Normal motor-cover fulfilment is shop collection. For bulk orders over 10, customer-paid transport/Porter delivery may be arranged; integration is not promised and manual recording is required.
- Stencils follow enquiry, requirements discussion, feasibility, quotation, approval/payment and then design. There is no online checkout.
- Chimneys require a Hyderabad site-measurement visit before quotation/manufacturing.
- No customer accounts, customer login or customer self-service order tracking.
- Exactly two initial administrators (owner and father), separate accounts, both full administrators.
- Record WhatsApp, phone, walk-in and website enquiries/orders.
- Fresh operational start: 1 January 2027. Import no 2026 customers, orders, dues, pending payments or expenses. Opening balances are zero unless the owner explicitly changes this.
- Preserve the existing logo and green brand identity. Green/white/charcoal are proposed UI colours, not approved final design tokens.
- English is the confirmed initial language.

### 2.2 Prohibited assumptions

Do not invent or publish prices, product thickness/grade, unconfirmed dimensions/tolerances, lead times, warranty, certifications, testimonials, business history, address, phone/WhatsApp, GSTIN, tax status or other unverified business claims. AI-generated DTP outlines and 3D models are not manufacturing-grade guarantees.

### 2.3 Explicit non-goals

- Customer registration, login, portal or self-service tracking.
- Online stencil checkout or automatic conversion of a public enquiry into an order.
- Automatic WhatsApp/SMS/email follow-up messaging in the initial scope.
- Unverified Porter integration or delivery promises.
- Tax calculation or formal finance issuance before accountant approval.
- Treating a quote, approval, order, invoice, payment, production completion and fulfilment as one record or one status.

## 3. Actors and access boundaries

| Actor | Access | Boundaries |
|---|---|---|
| Public visitor / prospective customer | Read explicitly published public content; submit an enquiry; use owner-approved contact routes | No account, private record reads, admin routes or order tracking |
| Administrator — owner | Full access to all enabled admin modules | Authenticated, server-authorized; sensitive actions attributed and audited |
| Administrator — owner's father | Full access to all enabled admin modules | Separate identity/session; same permissions as owner |
| Accountant / professional reviewer | No assumed application account | Provides external approval for tax/accounting rules and related finance gates |

There are exactly two initial administrator identities. Names/emails must be supplied by the owner and must not be invented. No public administrator registration. Hiding a UI control is never a substitute for server-side authorization. Both administrators have equal operational permissions unless the owner explicitly changes this requirement.

## 4. Product modules and boundaries

| Module | Responsibility | Main dependencies | Delivery phase |
|---|---|---|---:|
| Identity and security | Two-admin authentication, sessions, authorization, security rules and audit controls | Firebase Authentication; server security design | 7 |
| Shared business platform | Protected admin shell, customer/contact/location primitives, enquiry/communication primitives, attachments, activity history, shared search and reference infrastructure | Identity/security; persistence architecture | 8 |
| Public website | Approved business/product pages, gallery, contact routes, public enquiry form | Shared enquiry intake; approved content/media | 9 |
| CRM and core operations | Customer/enquiry management, follow-ups, quotations, approvals, orders, production, quality and fulfilment | Shared platform; public enquiries | 10 |
| Finance and reporting | Invoices, receipts, payments, allocations, refunds, expenses and reports | Orders/quotes; accountant-approved rules | 11 |
| Operational expansion | Suppliers, purchasing, goods receipt, inventory, complaints and delivery integrations | Orders/finance foundations; verified stock units | 12 |
| DTP, media and 3D | Photo lifecycle, outline editor, bridges, exact-scale exports and 3D presentation | Product/customer/order links; approved design system | 13 |
| Integrated verification | Cross-module, security, accessibility, data-integrity and recovery evidence | All delivered modules | 14 |
| Deployment and launch | Production hosting, configuration, monitoring, backup, rollback and launch | Owner-approved region, billing and release gates | 15 |

Cross-cutting architecture work precedes these feature phases: Phase 1 requirements/system blueprint; Phase 2 UX architecture; Phase 3 design system; Phase 4 frontend foundation; Phase 5 backend/server architecture; Phase 6 database/persistence architecture; Phase 7 identity/security.

The module boundaries are logical product boundaries. They do not prescribe final folders, Firestore collections, API routes or component architecture; those are decided in their owning phases.

## 5. End-to-end business workflows

### 5.1 Common enquiry intake

An enquiry may arrive through WhatsApp, phone, walk-in or the website. An administrator records the source, known customer/contact/location details, product need, notes, references/files and next action. A quick enquiry may exist before a full customer profile. It can later be linked to a customer without losing history.

An enquiry is not an order. Website submission does not automatically create a quote, order, customer login or payment. Follow-ups are in-app records; no automatic external messaging is included initially.

### 5.2 Stencils

Enquiry → requirements discussion → feasibility check → quotation → exact-version customer approval and required payment → design work → design approval if applicable → manufacturing → quality check → ready → collection/dispatch → completion.

No design work starts until feasibility, approval and required payment/advance conditions are recorded. Retain customer references and supplied files. No online checkout.

### 5.3 Motor covers

Enquiry/order → confirm product and quantity → order confirmation → manufacturing/preparation → quality check → ready for collection → collection or optional delivery arrangement → completion.

Shop collection is the normal path. For bulk orders over 10 units, customer-paid transport/Porter may be arranged. Do not promise API integration. A manually recorded delivery path must remain available.

### 5.4 Chimneys

Enquiry → verify Hyderabad location → site measurement visit → completed, versioned measurement record → quotation → exact-version approval/payment → manufacturing → quality check → delivery/installation arrangement → completion.

Manufacturing must be blocked until a completed measurement version exists. Measurement fields, units and quality tolerances require owner confirmation; do not invent them.

### 5.5 Cross-cutting order rules

- Enquiry, quotation, approval, order, invoice, payment, production and fulfilment are distinct records.
- Quote versions and issued commercial snapshots are immutable; approval binds to the exact version.
- Order items can span product categories and progress independently.
- Specification changes create a change record with old/new values and required customer approval.
- Failed quality checks block readiness and require recorded rework/recheck.
- Production completion is distinct from collection/delivery.
- Partial fulfilment is supported; fulfilment cannot exceed ordered quantity less cancelled quantity.
- Cancellation requires a reason and preserves prior commercial, production and payment history.

## 6. Conceptual domain information

This is a domain vocabulary, not a Firestore schema. Phase 6 must define exact collections, fields, identifiers, indexes, transactions and migrations.

| Domain concept | Purpose / relationship |
|---|---|
| Admin identity and session | Identifies one of the two administrators and the authenticated session |
| Customer, contact, location | Customer may have multiple contacts and locations; historical orders/visits retain snapshots |
| Enquiry, communication, follow-up | Captures source, need, interactions, status, files and next action |
| Quotation and quotation version | Commercial proposal with immutable issued versions and item lines |
| Approval | Records method, actor, timestamp and exact approved quotation/design/specification version |
| Order and order item | Explicitly accepted work; one order may contain multiple product categories |
| Measurement record | Versioned chimney site measurements linked to customer/location/order |
| Production event, quality check, rework | Item-level stage history, actor, timestamp, outcome and corrective action |
| Fulfilment | Separate collection/delivery events and item quantities |
| Invoice, payment, allocation, receipt, refund/adjustment | Distinct financial records with traceable relationships |
| Expense | Operating expense with category, date, amount, status, method, supplier, description and optional receipt |
| Supplier, purchase, goods receipt, stock movement | Later operational records; stock changes only through accepted movements |
| Complaint | After-sales record linked to customer/order/item; no implied warranty |
| Media asset | Original/enhanced asset, visibility, download policy and business links |
| DTP document / 3D model | Specialist design/presentation asset; AI model limitations retained |

## 7. Core business and data invariants

1. Exactly two separate full-admin accounts; no customer accounts or public admin registration.
2. Public data is explicitly published; private customer, production and finance data is never exposed through public queries.
3. Every protected admin operation is authorized server-side.
4. Human-readable reference numbers are allocated uniquely on the server; retries/concurrency cannot create duplicates or reuse issued numbers.
5. Issued quotes and financial records are not silently overwritten or permanently deleted; corrections use versioning, reversals or adjustments with history.
6. Historical transactions retain the customer/contact/location/specification snapshot used at the time.
7. Payment allocations cannot exceed available payment or invoice balance; receipts do not create a second payment.
8. Fulfilment cannot exceed active ordered quantity; cancelled quantity cannot be fulfilled.
9. Production, quality, fulfilment and payment status remain distinct.
10. Fresh-start data boundary is 1 January 2027. No 2026 customer/order/dues/expense import; opening balances remain zero unless owner-approved otherwise.
11. Financial values must avoid floating-point arithmetic. Integer minor units and explicit currency are proposed for Phase 6; currency must be confirmed before issuance.
12. All consequential changes retain actor, timestamp, reason where required and an auditable history.

## 8. Technology and architecture direction

### Confirmed

- Firebase Authentication is the selected identity provider.
- Cloud Firestore is the primary database.

### Proposed, subject to owning-phase review

- TypeScript, React and Next.js App Router.
- Firebase Admin SDK in server-only modules for privileged operations.
- Firebase Storage for binary assets, subject to region, access, pricing and backup review.
- Tailwind CSS and shadcn/ui after Phase 3 design-system approval.
- Zod for runtime validation; Vitest and Playwright for automated tests.
- Firebase Emulator Suite for isolated Auth/Firestore/Storage/rules tests.
- SVG/Fabric.js for DTP editing; Three.js/React Three Fiber for 3D viewing; Sharp/OpenCV for image processing, subject to technical spikes.

The browser is untrusted. Validate inputs and permissions on the server; never trust browser-calculated totals, user-supplied admin identity or client-side role hiding. Firestore Admin SDK bypasses Firestore Rules, so server authorization must be explicit. Keep default-deny client rules until narrowly scoped rules are designed and emulator-tested.

No final folder structure, API style, collection schema, index list, library version or hosting topology is approved by this document.

## 9. Security, privacy and operational quality

- Least privilege, secure sessions, CSRF/origin protections and account disablement/recovery for the two admins.
- No secrets or privileged keys in client bundles, repository history or public files.
- Uploads require server-side type/content/size validation, safe storage paths and private-by-default access.
- Audit sensitive mutations without recording passwords, tokens or unnecessary personal data.
- Separate environments; emulator tests must use a demo project and both required emulator hosts.
- Define backup/restore, incident response and operational ownership before production.
- Target WCAG 2.2 AA across keyboard, focus, labels, contrast, zoom, touch and responsive behaviour.
- Test loading, empty, validation, error, success, offline and confirmation states.
- Do not claim production readiness from authored tests or static review alone.

## 10. External and professional dependencies

| Dependency | Required evidence / control |
|---|---|
| Owner-provided admin identities | Exact two emails and verified ownership before provisioning |
| Owner-approved contact details and address | Verify phone/WhatsApp and shop address/map pin before publication |
| Brand and product media | Original logo and approved photographs/usage rights |
| Product/commercial facts | Owner verifies descriptions, prices, quote terms and any additional specifications |
| Manufacturing process | Owner supplies chimney measurement checklist, units and quality criteria |
| Accountant | Confirms currency, GST registration/status, tax rates/treatment, invoice requirements, retention and costing rules |
| Firebase region and billing | Permanent-region review, cost/latency/dependency analysis, explicit billing/spend approval |
| Storage and hosting | Region, pricing, IAM, backup, domain, rollback and production topology review |
| Porter/transport | Verify availability and terms before any integration; manual delivery recording remains fallback |

## 11. Unresolved decisions and approval gates

| ID | Status | Decision / evidence needed | Blocks |
|---|---|---|---|
| G-01 | Blocked | Owner supplies the two admin identities/emails | Production provisioning |
| G-02 | Blocked | Owner approves public phone/WhatsApp and verified address/map pin | Public contact/location publication |
| G-03 | Blocked | Owner supplies approved logo/media and verified product/commercial facts | Public catalogue/gallery and quotation terms |
| G-04 | Blocked | Owner defines chimney measurement fields/units and quality criteria | Manufacturing-critical forms |
| G-05 | Blocked | Accountant confirms currency, GST status/treatment, invoice/receipt and retention rules | Formal finance/tax issuance |
| G-06 | Blocked | Owner reviews Firestore permanent region, hosting, billing and spend budget | Cloud provisioning and production deployment |
| G-07 | Blocked | Storage region, access, backup and cost review | Production Storage bucket |
| G-08 | Proposed | Confirm whether any external transport/Porter integration is worth a later technical/terms review | Integration only; manual workflow remains |
| G-09 | Proposed | Confirm retention/anonymisation policy with appropriate professional advice | Customer anonymisation/deletion |

These gates do not prevent requirements analysis. They prevent dependent publication, provisioning, manufacturing assumptions or finance enablement.

## 12. Phase 1 acceptance criteria

### Engineering

- One coherent module/dependency map with no conflicting ownership or data authority.
- Confirmed and proposed technology decisions clearly separated.
- Security, persistence, transaction, audit and data-integrity invariants recorded.
- No database collections, APIs, deployment topology or implementation details are falsely marked final.
- Traceability links every requirement to an owning phase and acceptance evidence.

### Product

- All three product journeys are represented accurately.
- Enquiry, quote, approval, order, production, fulfilment and finance are distinct.
- Admin and public scope, no-customer-account rule and two-admin access are explicit.
- Fresh-start boundary and accountant/owner gates are preserved.
- No unapproved product, commercial or delivery promise is introduced.

### Experience

- Public and admin audiences have clear boundaries and next actions.
- Mobile, touch, keyboard and accessible interaction needs are captured for Phase 2.
- Empty, loading, validation, error, success, offline and confirmation states are required.
- UX architecture remains a Phase 2 deliverable and is not treated as approved merely because a draft exists.

### Required Phase 1 deliverables

- Owner-approved product requirements/system blueprint.
- Reconciled module and dependency map.
- Actor/permission matrix and business invariants.
- End-to-end workflow catalogue and exception paths.
- Updated requirements traceability matrix with approved phase numbers.
- Explicit unresolved-decision and external-approval register.
- Owner acceptance recorded before Phase 2 begins.

## 13. Phase 1 working checklist

- [x] Review confirmed requirements, master plan, approved roadmap and repository audit.
- [x] Identify stale phase mappings in the existing traceability matrix.
- [x] Reconcile traceability phase assignments to the approved Phase 0 + 15-phase roadmap on the documentation branch.
- [x] Draft module boundaries, actors, workflows, domain vocabulary and invariants.
- [x] Record technology proposals separately from confirmed choices.
- [x] Record owner, accountant, infrastructure and external dependencies.
- [x] Cross-review project requirements, master plan, architecture, proposed schema/data-model review, query catalogue, security/authentication, Firebase setup, region research, roadmap, traceability, ownership and freeze documents for contradictions and phase-boundary conflicts.
- [x] Complete the requirement-to-acceptance traceability review and add missing workflow, finance, privacy, media and experience acceptance rows.
- [x] Record owner-delegated review/approval under the explicit instruction dated 21 December 2026; preserve professional and infrastructure blockers.
- [x] Record Phase 1 acceptance across Engineering, Product and Experience before Phase 2.


## 15. Phase 1 acceptance record

**Status:** <strong>Accepted</strong> as the Phase 1 product requirements and system blueprint planning baseline on 21 December 2026.

**Authority:** The owner explicitly instructed the project assistant to continue through Phase 1, make decisions on the owner's behalf where decisions were required, and complete the phase. This is recorded as delegated owner acceptance (Decision D-012), not as a claim that the owner personally reviewed each line of the documents.

### Acceptance by dimension

| Dimension | Accepted Phase 1 outcome | Evidence and boundary |
|---|---|---|
| Engineering | Module boundaries, dependency order, trust boundaries, data invariants, audit/idempotency requirements and proposed-vs-confirmed technology are documented and cross-reviewed. | Static review of the planning documents and repository branch. No code, build, emulator, cloud or runtime verification is claimed. Final schema/API/deployment decisions remain in their owning phases. |
| Product | Three product journeys, public/admin actors, two-admin scope, enquiry-to-fulfilment lifecycle, finance boundaries, fresh-start rule and exception controls are captured and traceable. | PROJECT_REQUIREMENTS and the expanded REQUIREMENTS_TRACEABILITY matrix. Unknown business facts and accountant-dependent decisions remain blocked. |
| Experience | Public/admin boundaries, responsive/touch/keyboard requirements, WCAG 2.2 AA target and required loading/empty/error/success/offline/confirmation states are specified for Phase 2. | Experience architecture and wireframes are explicitly deferred to Phase 2; no usability or accessibility execution is claimed. |

### Phase 1 decisions resolved under delegation

- The accepted product scope and workflow constraints in PROJECT_REQUIREMENTS remain authoritative; no new product, commercial promise or customer-facing claim was invented.
- The two initial administrators remain equal full administrators with separate identities; exact emails remain owner-supplied before provisioning.
- Asia/Kolkata remains the proposed display/reporting timezone pending implementation boundary tests.
- INR remains a provisional currency proposal only; formal finance issuance and tax treatment remain accountant-gated.
- Existing technical proposals, including hosting topology, libraries, data schema, session parameters and Storage region, are not promoted to confirmed decisions in Phase 1.

### Explicitly not accepted or authorised by Phase 1

- Phase 2 UX architecture, wireframes or design-system choices.
- Application code merge, implementation or production readiness.
- Final Firestore schema, indexes, API contracts or security implementation.
- Admin account provisioning, public contact/address publication or product/commercial claims.
- GST/tax policy, invoice issuance, accounting retention or non-zero opening balances.
- Firestore/Storage region selection, billing upgrade, paid resource provisioning or deployment.

**Next phase:** Phase 2 — UI/UX and experience architecture. PR #10 remains a candidate and must be reviewed against this accepted baseline before acceptance.

## 14. Change control

Changes to confirmed business requirements, two-admin scope, customer access, product workflows, fresh-start rules, finance/tax treatment, security boundaries, permanent cloud regions or billing require the relevant owner/professional approval. Proposed technical choices may be refined in their owning phases with compatibility evidence. Preserve history; do not silently turn a proposal into a confirmed decision.
