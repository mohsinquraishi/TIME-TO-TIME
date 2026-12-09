# Time To Time — Phase 1 UX Architecture

**Status:** Proposed UX baseline — owner review required  
**Phase:** 1 — Product discovery and UX architecture  
**Date:** 9 December 2026  
**Repository:** `mohsinquraishi/TIME-TO-TIME`  
**Scope:** Information architecture, journeys, screen inventory, interaction states, responsive behaviour and UX acceptance criteria. This document does not approve visual styling, technical architecture, database schema or implementation.

## 1. Purpose and governing constraints

This document translates the confirmed business requirements into a coherent experience for two audiences:

1. Public visitors and prospective customers, who browse products and contact the business without creating an account.
2. Exactly two administrators — the owner and the owner's father — who use separate logins and have the same full operational permissions.

The experience must support the actual business workflows, not force them into a generic ecommerce pattern.

### Confirmed constraints

- The business manufactures GI-sheet products in Hyderabad.
- Confirmed public product categories are GI-sheet stencils, motor covers and custom GI-sheet chimneys.
- Stencils have no online checkout. Customers discuss requirements with the business; feasibility, quotation, approval and required payment precede design work.
- Motor covers are normally collected from the shop. For bulk orders over 10, transport/Porter may be arranged at the customer's expense; integration is not promised.
- Custom chimneys require a Hyderabad site-measurement visit.
- Customers do not have accounts, logins or self-service order tracking in the initial scope.
- WhatsApp, phone, walk-in and website enquiries/orders must be recordable by administrators.
- Only owner-approved business contact details, address, map pin, photographs, claims and commercial terms may be published.
- Preserve the existing logo and green identity. Green/white/charcoal are proposed UI colours, not yet a final design system.
- English is the confirmed initial language.
- The interface must target WCAG 2.2 AA.

### Explicit non-goals

- Customer registration, login, portal or order tracking.
- Online stencil checkout or automatic order creation from a public enquiry.
- Unverified delivery promises, Porter integration promises, prices, lead times, warranties, certifications or tax claims.
- Treating an enquiry, quote approval, order, invoice, payment, production completion and fulfilment as the same event.
- Exposing internal customer, production, reference-file or finance information publicly.

## 2. Experience principles

1. **Make the next action obvious.** Every page should tell the user what they can do next.
2. **Use the real workflow.** Product pages explain how to enquire; admins explicitly progress enquiries, quotations, orders and fulfilment.
3. **Capture once, reuse carefully.** Avoid asking an admin to re-enter known customer or order details; retain historical snapshots.
4. **Never hide uncertainty.** Mark unknown values as not provided or pending verification instead of inventing defaults.
5. **Keep the customer journey lightweight.** No account creation, password, forced registration or unnecessary checkout steps.
6. **Make operational status understandable.** Distinguish waiting for customer, waiting for measurement, design, production, quality, ready, collection/delivery and completed.
7. **Protect sensitive information by default.** Public and admin experiences have separate navigation, data and access boundaries.
8. **Design for real devices.** Admin work may happen at a desk, at the shop counter or during a site visit; essential flows must work on mobile.
9. **Provide recoverable actions.** Confirm destructive or consequential actions, preserve history and explain how to correct mistakes.
10. **Accessible by design.** Keyboard, touch, screen-reader, zoom, contrast and focus behaviour are part of each interaction.

## 3. User types and access model

| User | Entry point | Capabilities | Restrictions |
|---|---|---|---|
| Public visitor / prospective customer | Public website | Browse published content, view gallery, contact by approved routes, submit an enquiry | No account, no private record access, no self-service order status |
| Administrator — owner | Admin login | Full access to all enabled admin modules and records | Must authenticate; sensitive actions are audited |
| Administrator — owner's father | Separate admin login | Same full access as owner | Must authenticate; sensitive actions are audited |

There are exactly two initial administrator identities. Their emails and identity details must be supplied by the owner and must not be invented. The UX must not introduce role-based restrictions between these two administrators unless the owner later approves a scope change.

**Access rule:** hiding a navigation item is not authorization. Every protected operation must be enforced server-side in later architecture and implementation phases.

## 4. Information architecture and sitemap

### 4.1 Public website

- Home
- Products
  - GI-sheet stencils
  - GI-sheet motor covers
  - Custom GI-sheet chimneys
- Gallery
- Contact / Enquiry
- Enquiry submission confirmation

Global public navigation should remain short: Home, Products, Gallery and Contact. Product detail pages should link to the relevant enquiry/contact action. Do not add unapproved pages such as About Us history, testimonials, pricing, FAQs with invented answers, warranty policy or delivery policy.

### 4.2 Administrator workspace

- Admin login
- Dashboard
- Enquiries
  - Enquiry list / pipeline
  - Create enquiry
  - Enquiry detail / activity history
  - Follow-up queue
- Customers
  - Customer list
  - Create / edit customer
  - Customer detail
  - Contacts and saved locations
  - Duplicate review / merge workflow
- Quotations
  - Quote list
  - Draft / edit quote
  - Quote detail and version history
  - Approval record
- Orders and production
  - Order list
  - Order detail
  - Item / job-card detail
  - Chimney measurement visit and measurement versions
  - Production timeline
  - Quality check / rework
  - Fulfilment / collection / delivery records
  - Change request and cancellation
- Finance (disabled until accountant gate passes)
  - Invoices
  - Payments and allocations
  - Receipts
  - Refunds / adjustments
  - Expenses
  - Customer statements
  - Monthly reports
- Products and media
  - Product catalogue administration
  - Media assets / review / publication
- Complaints / after-sales
- Operational expansion (later phase)
  - Suppliers, purchasing, goods receipt, inventory and stock movements
  - Delivery integration settings only after feasibility approval
- DTP Studio (later phase)
- 3D models (later phase)
- Admin account / session and logout

The sidebar should group related tasks and show only modules that are available to the current release. A module that is not ready or not approved must not appear as a working feature. Finance must remain disabled until accountant-approved tax/accounting rules and release conditions are satisfied.

## 5. Public customer journeys

### 5.1 Common browse-to-enquiry journey

1. Visitor lands on Home or a product page.
2. Visitor understands what the business makes and which product category is relevant.
3. Visitor opens the relevant product details and gallery images, where approved.
4. Visitor chooses a contact route: approved WhatsApp, approved phone, or website enquiry form.
5. If using the form, visitor provides only the information needed to route the enquiry.
6. The site validates input and displays a clear submission result.
7. The enquiry reaches the admin workflow; it does not create a customer account, quote, order or payment automatically.

**Failure paths:** validation error; network interruption; server unavailable; rate limit / abuse protection; visitor abandons form. Preserve entered values after recoverable errors where safe. Do not claim submission succeeded until the server confirms it.

### 5.2 Stencil journey

Home / Stencils page → understand available size range and limited design availability → browse approved examples → contact by WhatsApp/phone or submit enquiry → owner/admin discusses requirements → feasibility check → quotation → customer approval and required payment → design work begins.

UX requirements:
- Clearly state that there is no online checkout.
- Explain that sizes 0.5–24 inches are available and larger sizes may be requested.
- Explain that available designs are limited; do not imply unlimited catalogue availability.
- Make contact/enquiry the primary action.
- Never show a fake cart, buy-now button, price calculator or automatic design-start promise.
- If customers submit a reference image/file, explain acceptable file handling only after upload rules are designed; until then use approved contact routes rather than an unimplemented upload control.

### 5.3 Motor-cover journey

Home / Motor Covers page → select one of the confirmed HP categories (0.5, 1, 1.5 or 2 HP) → contact/enquire → admin confirms requirements and quantity → order confirmation → preparation/manufacturing → quality check → ready for collection → collection or separately arranged delivery → completion.

UX requirements:
- Show only confirmed HP categories; do not infer motor dimensions, material thickness, compatibility or other specifications.
- State shop collection as the normal fulfilment method.
- Explain cautiously that for bulk orders over 10 units, transport/Porter may be arranged at the customer's expense, subject to confirmation.
- Do not display live delivery rates, promise Porter availability or claim an integration exists.
- Admin must be able to record a manual collection/delivery event.

### 5.4 Custom chimney journey

Home / Chimneys page → understand custom nature and Hyderabad-only availability → contact/enquire → admin confirms location eligibility → arrange site measurement visit → record completed, versioned measurement → quotation → customer approval/payment → manufacture → quality check → ready for delivery/installation arrangement → completion.

UX requirements:
- Prominently state that chimneys are available only in Hyderabad and require site measurement.
- Do not offer a generic instant size selector or price calculator.
- Do not allow a manufacturing job to be represented as ready to start before a completed measurement record exists.
- Measurement fields, units, tolerances, installation scope and visit charges are not defined here; owner verification is required before designing the detailed form.
- If the address is outside Hyderabad, explain that the service is currently limited to Hyderabad without implying exceptions.

## 6. Administrator daily journeys

### 6.1 Start-of-day dashboard

The dashboard should answer:
- What needs attention today?
- Which follow-ups are due or overdue?
- Which new enquiries have not been contacted?
- Which quotes are awaiting issue, customer decision or revision?
- Which orders/items are waiting for measurement, design, production, quality or fulfilment?
- Which collections/deliveries are scheduled or need recording?
- Which exceptions need an admin decision?

Dashboard cards are navigation shortcuts, not independent sources of financial truth. Counts and totals must be traceable to underlying records. Do not show financial metrics until the finance phase is approved and implemented.

### 6.2 Capture an enquiry from any channel

1. Admin selects **New enquiry** from the dashboard or enquiry list.
2. Admin chooses source: WhatsApp, Phone, Walk-in, Website, Referral, Repeat customer or Other (configurable values remain proposed).
3. Admin enters known customer/contact details; incomplete details are allowed.
4. Admin selects product category and records the customer's request in plain language.
5. Admin optionally links an existing customer after duplicate review.
6. Admin saves and receives a visible confirmation and enquiry reference.
7. Admin records the next action / follow-up when needed.

The UI must not force creation of a complete customer profile before saving an enquiry. An enquiry is not an order. Saving an enquiry must not silently create a quote or order.

### 6.3 Work an enquiry

Enquiry list → filter/search → open enquiry → review customer and interaction history → record contact / notes / files where supported → update status → assign or schedule follow-up → optionally create a quote when ready → explicitly mark outcome.

Proposed statuses from requirements: New, Contacted, Requirements pending, Feasibility checking, Quotation pending, Quotation sent, Awaiting customer decision, Approved, Converted to order, Not proceeding. Status changes must preserve history and record actor/time; "Approved" does not auto-convert to an order.

### 6.4 Manage a customer

Customer list → search → open profile → view contacts, locations, enquiries, quotes, orders, communications and complaints → add/update contact or location → select primary contact/location where valid → review duplicate candidates → explicitly merge only with confirmation.

Customer profile edits must not rewrite the historical contact/location details on issued quotes, orders, visits or other historical records. Archival is preferred for inactive records. Anonymisation is not part of the initial UX until retention/legal rules are verified.

### 6.5 Quote and approval

Open enquiry/customer → create draft quote → add lines and charges → review totals → save draft → issue a specific version → record customer approval/rejection/expiry → explicitly convert approved version to order.

UX requirements:
- Clearly distinguish Draft, Issued, Revised, Approved, Rejected and Expired states as defined by the approved workflow.
- Show which exact version was sent and approved.
- Issued versions are read-only; changes create a new version.
- Verbal, WhatsApp and in-person approvals are recorded as such, not presented as a digital signature.
- Do not automatically issue an invoice or start production on quote approval.
- Currency, tax and quote validity defaults remain blocked/proposed until confirmed.

### 6.6 Order and item progress

Order list → open order → view customer and item snapshots → review each item's independent stage → open item/job card → record valid stage transition → add notes/files → complete quality check → record ready status → create fulfilment event when collected/delivered.

UX requirements:
- One order may contain multiple product categories; item progress is independent.
- Show order-level summary plus item-level detail.
- Production completion and fulfilment are separate.
- Partial fulfilment is visible by item and quantity.
- Prevent a fulfilment action from exceeding remaining active quantity; explain the remaining quantity.
- Cancelled items cannot advance or be fulfilled.
- Failed quality checks must show a rework path and block readiness.
- Every consequential transition requires a clear actor, timestamp and reason where required.

### 6.7 Product-specific admin exception paths

**Stencils**
- Feasibility rejected / design not available → record outcome and communicate next step; no design work starts.
- Customer changes requirements → preserve old approved details; create a change record and new approval where required.
- Payment/advance not recorded where required → design work remains blocked.

**Motor covers**
- Quantity or HP selection needs clarification → keep enquiry/order in a requirements-pending state.
- Collection delayed → preserve ready status and record later collection.
- Delivery requested → admin confirms feasibility and cost with customer; manual delivery record remains available.

**Chimneys**
- Outside Hyderabad → do not proceed to measurement/manufacturing workflow.
- Visit not completed / customer unavailable → reschedule with history.
- Measurements changed → create a new measurement version; retain old version.
- Missing completed measurement → block manufacturing readiness.

### 6.8 Finance and reporting (future, accountant-gated)

When enabled, finance UX must distinguish:
- Quote value vs invoice value.
- Invoiced sales vs cash collected.
- Payments vs receipts (receipt is evidence, not another payment).
- Allocated payments vs unallocated advances.
- Billed, paid, balance, due and overdue.
- Refunds/adjustments vs deletion.
- Expenses vs supplier purchase obligations/payments.
- Estimated profit vs formal/audited accounts.

Fresh start from 1 January 2027 must be clear in reports. Monthly dashboard begins January 2027. Do not import 2026 customer/order/dues/expense records. Opening balances are zero unless owner changes this. Finance screens remain hidden/disabled until accountant decisions are approved.

## 7. Screen inventory

This is a functional inventory, not a final visual layout. Screen names and groupings are proposed and can be refined during Phase 2.

| ID | Screen | Primary user | Main purpose / actions | Key permissions / notes |
|---|---|---|---|---|
| PUB-01 | Home | Public | Understand business, discover products, navigate to products/contact | Published, verified content only |
| PUB-02 | Product catalogue | Public | Browse three confirmed product categories | No unconfirmed products |
| PUB-03 | Stencils detail | Public | Explain size range, limited designs, contact/enquiry | No cart/checkout |
| PUB-04 | Motor covers detail | Public | Show confirmed HP categories and collection/delivery caveat | No invented compatibility/specs |
| PUB-05 | Chimneys detail | Public | Explain custom measurement and Hyderabad-only service | No instant quote/size calculator |
| PUB-06 | Gallery | Public | Browse approved product images; zoom where suitable | Published assets only |
| PUB-07 | Contact / enquiry | Public | Use approved phone/WhatsApp or submit enquiry | Contact details owner-approved |
| PUB-08 | Enquiry result | Public | Confirm successful submission or explain failure | Never imply success before server confirmation |
| ADM-01 | Admin login | Admin | Sign in to private workspace | Exactly two provisioned admins; no public signup |
| ADM-02 | Dashboard | Admin | Prioritise follow-ups, enquiries, production and exceptions | Both admins full access |
| ADM-03 | Enquiry list / pipeline | Admin | Search, filter, sort and open enquiries | Full admin |
| ADM-04 | Create enquiry | Admin | Record WhatsApp/phone/walk-in/website/referral enquiry | Incomplete customer details allowed |
| ADM-05 | Enquiry detail | Admin | View history, record communications, update status, schedule follow-up | Full admin; audit key changes |
| ADM-06 | Follow-up queue | Admin | View upcoming/overdue reminders and record outcomes | In-app only in initial scope |
| ADM-07 | Customer list | Admin | Search and filter customers | Full admin |
| ADM-08 | Customer create/edit | Admin | Maintain individual/business profile and primary contact | Preserve historical snapshots |
| ADM-09 | Customer detail | Admin | View contacts, locations and linked business history | Full admin; private data |
| ADM-10 | Duplicate review / merge | Admin | Compare candidates and explicitly link/merge | High-impact confirmation and audit |
| ADM-11 | Quote list | Admin | Find draft/issued/approved/rejected/expired quotes | Finance/tax settings gated |
| ADM-12 | Quote editor | Admin | Create or revise draft with lines, charges and discounts | Issued version immutable |
| ADM-13 | Quote detail/version history | Admin | Inspect issued versions and approval status | Exact-version traceability |
| ADM-14 | Approval record | Admin | Record method, time, actor, subject/version and evidence | Verbal approval not a signature |
| ADM-15 | Order list | Admin | Search/filter orders and operational status | Full admin |
| ADM-16 | Order detail | Admin | Review customer snapshot, items, payments summary when enabled, history | Full admin |
| ADM-17 | Item/job-card detail | Admin | Manage independent item specs, files and production stage | Valid transitions only |
| ADM-18 | Chimney measurement visit | Admin | Schedule/record visit and completed measurement version | Field schema awaits owner definition |
| ADM-19 | Production timeline | Admin | Record stage events and review delays/blockers | Actor/time/reason history |
| ADM-20 | Quality check / rework | Admin | Record pass/fail and rework outcome | Fail blocks readiness |
| ADM-21 | Fulfilment record | Admin | Record collection/delivery quantities, destination and recipient | Cannot exceed remaining quantity |
| ADM-22 | Change request / cancellation | Admin | Record old/new spec, reason, approval and cancellation | Confirm; never silently overwrite |
| ADM-23 | Invoice list/detail | Admin | Issue and review invoices | Hidden until accountant gate |
| ADM-24 | Payments / allocations | Admin | Record payments, allocate across invoices, retain advances | Server-calculated balances |
| ADM-25 | Receipt | Admin | Issue/view receipt evidence for a payment | No duplicate payment creation |
| ADM-26 | Refund / adjustment | Admin | Record auditable financial correction | Never delete issued records |
| ADM-27 | Expense list/editor/detail | Admin | Record and review expenses with optional receipt | Finance/accountant gate |
| ADM-28 | Customer statement | Admin | Review billed/paid/balance and payment history | Finance/accountant gate |
| ADM-29 | Monthly reports | Admin | View sales, collections, dues, work, refunds and expenses | Dashboard only; Jan 2027 onward |
| ADM-30 | Product catalogue admin | Admin | Maintain approved product/design content | No invented attributes |
| ADM-31 | Media library/review | Admin | Upload, review, link, publish/unpublish and control downloads | Secure private-by-default files |
| ADM-32 | Complaints / after-sales | Admin | Record, investigate, resolve and close complaints | Closure requires resolution notes |
| ADM-33 | Suppliers / purchasing | Admin | Manage supplier, purchase and goods receipt | Later operational phase |
| ADM-34 | Inventory / stock movements | Admin | Review stock, reservations, consumption and adjustments | Later phase; no unverified units |
| ADM-35 | Delivery operations | Admin | Record manual delivery and later integration outcomes | Manual fallback mandatory |
| ADM-36 | DTP Studio | Admin | Create/edit letter-number and picture-outline projects | Later phase; exact-scale QA required |
| ADM-37 | 3D model viewer/library | Admin | Upload/view/approve model visibility | AI model labelled presentation-only |
| ADM-38 | Admin account/session | Admin | View current identity, sign out, follow recovery guidance | No self-service public admin creation |

The screen inventory includes future screens so navigation and cross-feature dependencies can be planned, but listing a screen does not authorize implementation before its roadmap phase.

## 8. Shared interaction and state matrix

Every data-backed screen must define applicable states below. Do not use a single generic spinner or silent failure for all cases.

| State | Expected behaviour |
|---|---|
| Initial loading | Show page-level structure/skeleton and prevent duplicate submission |
| Partial loading | Keep existing content visible where safe; identify which section is refreshing |
| Empty | Explain why there is no data and provide a valid next action where permitted |
| Search no-results | Show query context and a clear reset action |
| Validation error | Identify field and correction in plain language; preserve safe entered values |
| Save/submission pending | Disable duplicate action and show progress |
| Success | Confirm what was saved and provide next relevant action |
| Recoverable server/network error | Explain that save was not confirmed; allow safe retry without duplicate record creation |
| Permission denied | Explain access is unavailable; do not reveal protected record details |
| Not found / archived | Explain the record is unavailable and provide a safe return route |
| Conflict / stale version | Show that another update occurred; reload/reconcile rather than silently overwriting |
| Destructive/high-impact confirmation | State exactly what will change and what history remains |
| Offline / connection lost | Show connection state; do not pretend mutations were saved; preserve draft input when safe |
| Session expired | Explain sign-in is required; return to login without exposing protected data |
| Rate-limited public enquiry | Explain retry later without disclosing abuse-control internals |

### Consequential action patterns

- Save draft: can be repeated safely; clear saved/unsaved status.
- Issue quote: show exact version and irreversible/immutable implications.
- Approve/convert quote: explicit action; conversion is not automatic.
- Stage transition: show current and next stage; reject invalid transitions with reason.
- Quality failure: show rework required; do not offer ready/completed action.
- Fulfilment: show ordered, cancelled, already fulfilled and remaining quantities before confirmation.
- Cancel item/order: require reason; explain that historical records remain.
- Merge customer: compare both profiles and linked records; require explicit confirmation.
- Issue invoice / record payment / refund: show amount and effect; use server-calculated result; no browser-trusted totals.
- Publish media: preview public visibility and associated download permissions.

## 9. Responsive behaviour

### Desktop (wide screens)

- Public: full horizontal navigation, readable content width, product/gallery grids, persistent page-level contact action where appropriate.
- Admin: persistent sidebar, top bar with current admin identity, dashboard multi-column layout, tables with clear filters and row actions.
- Dense tables may show additional columns, but key status and next action must remain easy to scan.

### Tablet

- Public: compact navigation and reduced grid columns; preserve image zoom and readable text.
- Admin: collapsible sidebar; tables may use horizontally scrollable regions only when necessary, with key customer/order/status fields kept visible or presented as summary cards.
- Forms may use two columns only where labels and field relationships remain clear.

### Mobile

- Public: single-column layout, large touch targets, concise product detail, easy call/WhatsApp actions when approved, no horizontal page overflow.
- Admin: compact navigation drawer, single-column forms, stacked record summaries, sticky primary action only where it does not obscure content, and card/list alternatives for wide tables.
- Site-visit chimney workflows must be usable on mobile; do not assume measurement entry happens at a desktop.
- Never rely on hover-only controls. Support keyboard and touch.
- Keep focus visible and preserve logical focus order when drawers/dialogs open and close.

Exact breakpoints, spacing, typography and component dimensions belong to Phase 2 UI design specification.

## 10. Navigation, search and record relationships

- Public navigation must not expose admin routes or private search.
- Admin global search should be scoped to records the admin is authorized to access and should identify result type (customer, enquiry, quote, order, item) to avoid ambiguity.
- Search/filter state should remain understandable when returning from a detail screen.
- Related-record links should be bidirectional where useful: customer ↔ enquiries/quotes/orders; enquiry → quote; quote → approval/order; order → items/jobs/measurement/quality/fulfilment; invoice ↔ payments/receipts/refunds; complaint → customer/order/item.
- Never make a customer profile the only way to find an enquiry; quick enquiries can exist before a full customer is linked.
- Use stable business references in the UI only after server-side allocation. Do not derive business numbers in the browser.

## 11. Feature dependencies and release sequencing

| UX area | Depends on | Downstream consumers |
|---|---|---|
| Public product information | Verified product facts, approved logo/images/contact | Public pages, enquiry routing |
| Enquiry intake | Public form rules, abuse protection, enquiry ownership | CRM, follow-ups, quotes |
| Customer records | Identity/duplicate rules, contacts/locations | Enquiries, quotes, orders, complaints |
| Quotes/approvals | Product requirements, customer snapshots, commercial rules | Orders, production, finance |
| Orders/items | Explicit conversion, item-level workflow | Production, quality, fulfilment, finance |
| Chimney measurement | Hyderabad eligibility, owner-defined fields/units | Quote, manufacturing readiness |
| Production/quality | Product-specific stage definitions | Ready status, fulfilment |
| Fulfilment | Item quantity invariants, delivery/collection details | Order completion, reports |
| Finance | Accountant decisions, tax/currency rules, order/quote data | Statements, reports, exports |
| Media publication | Asset ownership, visibility/download rules | Public gallery/product pages |
| Inventory | Verified material attributes and stock semantics | Purchasing, production, costing |
| DTP Studio | Canvas workflow, bridge modes, sheet-first export requirements | Design files, production reference handling |
| 3D | Model provenance, access controls, measured-vs-AI distinction | Product detail and admin review |

Do not use UX screens as a reason to pre-create database collections or APIs. Data ownership and query design are Phase 4; authorization/security design is Phase 5; visual tokens and component specifications are Phase 2.

## 12. Proposed UX acceptance criteria

### Public

- A first-time visitor can identify the three confirmed product categories and reach a contact/enquiry action without creating an account.
- Stencil pages clearly communicate no online checkout and the feasibility/quote/approval process.
- Motor-cover pages show only confirmed HP options and do not promise delivery integration.
- Chimney pages clearly communicate Hyderabad-only availability and site measurement.
- Public pages display only owner-approved copy, contact information, address, images and claims.
- Public enquiry success is shown only after server confirmation; validation and network errors are understandable.
- Public users cannot discover or retrieve private customer, order, production or finance records.
- Gallery zoom works with keyboard, touch and screen readers.

### Admin

- Both admins use separate accounts and see the same authorized modules/actions.
- An admin can save an incomplete quick enquiry without first creating a full customer.
- An admin can record WhatsApp, phone, walk-in and website enquiries.
- Enquiry status, communications and follow-up history remain visible and attributable.
- A quote approval references an exact immutable version; conversion to an order is explicit.
- One order can contain multiple items/categories with independent progress.
- Chimney manufacturing cannot progress without a completed measurement record.
- Failed quality check blocks readiness.
- Partial fulfilment cannot exceed remaining active quantity and does not incorrectly complete the whole order.
- Cancellation/change actions preserve history and require appropriate reasons/approval.
- Finance is unavailable until accountant approval and its own implementation/release gates pass.
- All major screens have loading, empty, error, success, validation and confirmation states as applicable.
- No sensitive mutation relies only on hidden controls or client-calculated totals.

### Responsive and accessible

- Core public and admin workflows work at desktop, tablet and mobile sizes without page-level horizontal overflow.
- Keyboard-only users can navigate all essential actions, forms, menus and dialogs.
- Focus is visible and restored appropriately after dialogs/drawers.
- Form labels, help text and validation errors are programmatically associated.
- Colour is not the only way to communicate status.
- Text zoom/reflow does not hide essential actions or data.
- Touch targets are comfortably usable and controls do not require hover.
- WCAG 2.2 AA review and assistive-technology testing are included in later QA.

## 13. Open owner decisions and verification gates

These items must remain unresolved until the owner supplies or approves them:

1. Final logo file and approved public product photographs.
2. Exact public business description and product copy.
3. Approved WhatsApp number, phone number, verified shop address and map pin.
4. Which gallery images may be public and whether downloads are allowed.
5. Whether public enquiry form should accept attachments in the initial public release; if yes, file types, size limits and privacy/retention copy.
6. Whether a public enquiry asks for preferred contact method and what minimum fields are required.
7. Chimney measurement form fields, units, required photographs, visit scheduling rules and any visit charges.
8. Product-specific manufacturing/quality checklists and permitted stage transitions.
9. Currency, quote validity, payment/advance rules and tax content before quote/finance document issuance.
10. Exact admin account identity and account recovery procedure.
11. Whether customer-facing downloadable quote/receipt links are required; if yes, access and expiry policy.

These are not blockers to completing the information architecture. They are blockers to publishing affected content or finalising the affected forms/workflows.

## 14. Phase 1 deliverables and exit gate

### Deliverables

- [x] User types and access boundary documented.
- [x] Public and admin sitemap proposed.
- [x] Stencil, motor-cover and chimney journeys mapped.
- [x] Admin daily and exception journeys mapped.
- [x] Screen inventory drafted across public, admin and future modules.
- [x] Shared interaction states and consequential-action patterns defined.
- [x] Desktop/tablet/mobile behaviour documented.
- [x] Feature dependencies and UX acceptance criteria mapped.
- [ ] Owner review and approval.
- [ ] Any requested corrections reconciled into the approved baseline.

### Exit gate

Phase 1 is complete only when the owner approves the customer/admin journeys, sitemap, screen inventory, state model, responsive behaviour and acceptance criteria, and no unresolved workflow contradiction remains. Phase 2 visual design work must not be treated as approved before this gate.

---

**Decision status:** This document is a proposed UX baseline. It does not change confirmed business requirements, approve new product claims, settle technical architecture, create data schemas or authorize implementation.
