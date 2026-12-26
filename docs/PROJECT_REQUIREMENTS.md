# Time To Time — Project Requirements

**Status:** Working baseline derived from confirmed project requirements  
**Target launch:** 1 January 2027  
**Business:** Time To Time, Hyderabad, Telangana, India  
**Last updated:** 6 December 2026

This document records the intended product behaviour. It is not evidence that any feature has been implemented or deployed. Requirements marked **Owner verification required** must not be treated as confirmed business facts.

## 1. Product goals

Build an accessible, responsive public website and a secure internal operations platform for a GI-sheet manufacturing business. Preserve the existing business logo and green identity. The proposed interface palette is green, white and charcoal, subject to review against the actual logo.

The platform should support customer enquiries through completion and after-sales, while keeping business and customer records under administrator control.

### Non-goals and constraints

- Customers must not need accounts or logins.
- Do not build customer self-service order tracking in the initial scope.
- Do not add online checkout for stencils.
- Do not publish invented prices, specifications, certifications, warranties, testimonials, business history, contact details, tax status or address.
- AI-generated outlines and 3D models are not manufacturing-grade guarantees.
- Do not claim formal accounting or audited profit reporting.

## 2. Confirmed business and products

### 2.1 Products

1. **GI-sheet stencils:** sizes 0.5–24 inches; larger sizes may be requested. Available designs are limited.
2. **GI-sheet motor covers:** 0.5 HP, 1 HP, 1.5 HP and 2 HP.
3. **Custom GI-sheet chimneys:** site measurement required; available only in Hyderabad.

Material is GI sheet. Do not infer thickness, grade, finish, dimensions beyond those stated, price, lead time or other specifications.

### 2.2 Owner verification before publication

- Approved WhatsApp number and phone number.
- Verified shop address and map pin. Owner's listing for verification: https://share.google/8rsDHVG7ciwbbaQQ5
- Final logo and approved product photographs.
- Product-specific descriptions, prices and quotation terms.
- Accountant-approved financial and tax configuration, if applicable to a future feature.
- Any claims about warranties, certifications, delivery or installation.

English is confirmed as the initial language. Additional languages require confirmation.

## 3. Public website

The public site should include:
- Home/business introduction using verified copy.
- Product catalogue and individual product pages.
- Product gallery with appropriate image zoom.
- Contact routes using owner-approved phone and WhatsApp details.
- Enquiry submission with abuse protection and clear success/error states.
- Responsive, accessible navigation and page layouts.

Public product and gallery content must be explicitly approved for publication. Internal notes, customer records, production files and finance records must never be exposed by public queries.

## 4. Customer and enquiry workflows

### 4.1 Customer records

Support individual and business customers. A customer can have multiple saved locations and multiple contacts, with one primary contact at a time. A location may have its own contact person and phone. Preserve the exact contact and location snapshots used for historical orders and visits.

Customer IDs are server-generated and unique: `TT/CUS/YYYY/NNN`, beginning with `TT/CUS/2027/001`. Use one sequence across individual and business customers. IDs must never be reused, including after archive or merge.

Quick enquiry creation must work when customer details are incomplete. The enquiry can later be linked to an existing customer or completed customer profile without losing its history. Avoid accidental duplicate customers.

Customer archival is the default for inactive records. Controlled anonymisation may be supported only after retention and legal requirements are verified. Preserve records that must legally remain.

### 4.2 Enquiry management

Record source, customer or temporary customer details, product category and needs, assigned admin, notes, files, status, dates and follow-up history. Enquiries are not orders.

Proposed configurable source values: WhatsApp, Phone, Walk-in, Website, Referral, Repeat customer, Other.

Proposed statuses:
- New
- Contacted
- Requirements pending
- Feasibility checking
- Quotation pending
- Quotation sent
- Awaiting customer decision
- Approved
- Converted to order
- Not proceeding

An enquiry marked approved does not automatically create an order. An administrator explicitly converts it. Record reasons for not proceeding and preserve status history.

### 4.3 Follow-ups

Provide in-app dashboard reminders for upcoming and overdue follow-ups. Display the related enquiry/customer, assigned admin, due date and notes. Admins record the outcome and schedule another follow-up. Preserve previous follow-up records and rescheduling history. No automatic WhatsApp, SMS or email reminders are included in the initial scope.

### 4.4 Customer communications and approvals

Record WhatsApp, phone/verbal, in-person and walk-in interactions as appropriate. Approval records must identify the customer, enquiry/order, exact subject approved (quotation version, price, dimensions, specifications, design or change), method, timestamp, recording admin, notes and evidence if available.

A verbal approval must not be represented as a signed document. Approval must refer to the exact quotation/design/specification version. Changes require a new approval record; prior approvals remain visible and immutable.

## 5. Product-specific customer journeys

### 5.1 Stencils

Enquiry → requirements discussion → feasibility check → quotation → customer approval/payment → design work → design approval where applicable → manufacturing → quality check → ready for collection/dispatch → completion.

There is no online checkout. The owner/admin discusses requirements, confirms feasibility, quotes, and obtains approval/payment before design work begins. Admins may record references and customer-provided files.

### 5.2 Motor covers

Order confirmation → manufacturing/preparation → quality check → ready for collection → collection or delivery arrangement → completion.

Normal fulfilment is shop collection. For bulk orders **over 10 units**, transport/Porter delivery may be arranged at the customer's expense. Porter integration is not promised; verify availability and terms before implementation. Keep manual delivery recording as fallback.

### 5.3 Chimneys

Enquiry → Hyderabad site measurement visit → measurement record → quotation → customer approval/payment → manufacturing → quality check → ready for delivery/installation arrangement → completion.

A manufacturing job must reference a completed, versioned measurement record. Chimneys are available only in Hyderabad.

## 6. Quotations, orders and production

### 6.1 Quotations

A quotation may include multiple product categories and item lines. Support quantity, unit, description, rate and amount; separate additional charge lines; item-level and overall discounts; configurable validity; and versioned revisions.

Issued quotation versions are immutable. Approval references the exact version. Expired or rejected quotations remain in history. Only an administrator converts an approved quotation into an order.

Proposed numbering: `TT/QTN/YYYY/NNN`. Owner-confirmed project currency is INR only, whole rupees (precision 0); reject paise/fractional rupee amounts. Tax configuration remains excluded from current Phase 11 scope.

### 6.2 Orders

One order can contain multiple product categories. Each item has its own category, quantity, specifications, relevant files, production stage and completion status. One overall order/payment relationship may cover the items, but item progress remains independent.

Proposed numbering: `TT/ORD/YYYY/NNN`. Enquiry, quotation, order and invoice are distinct records; conversion must be explicit and traceable.

### 6.3 Production stages

Use product-specific stage transitions, not one generic workflow.

**Stencils:** requirements received → feasibility checking → quotation/approval → design pending → designing → design approval (when required) → manufacturing → quality check → ready → completed.

**Motor covers:** order confirmed → manufacturing/preparation → quality check → ready for collection → delivery arranged (if needed) → completed.

**Chimneys:** enquiry received → measurement pending → measured → quotation/approval → manufacturing → quality check → ready for delivery → completed.

Failed quality checks block readiness and require a recorded rework path. Cancelled items cannot advance. Every transition records actor, timestamp, previous/new stage and reason where required.

### 6.4 Partial completion and fulfilment

Production completion is distinct from fulfilment. Completed items/quantities may be collected or delivered separately while other items remain in production.

Create separate fulfilment records for each event, recording item quantities, date, destination, recipient, method, administrator and proof where available. Validate quantities transactionally to prevent duplicate or excess fulfilment.

For each order item:
- Active quantity = ordered quantity − cancelled quantity.
- Remaining to fulfil = active quantity − fulfilled quantity.
- Fulfilment cannot exceed remaining active quantity.

Partial fulfilment must not mark the entire order completed.

### 6.5 Cancellations and changes

Both administrators can cancel an order or individual item. Require a reason and preserve the original order, item, quote, invoice and payment records. Record production stage and any refund/adjustment separately. Cancelled quantities cannot be fulfilled; other items continue normally.

Specification changes use a change request preserving old/new values and customer approval. Do not silently overwrite approved specifications.

## 7. Customer service and complaints

Provide a complaints/after-sales module linked to customer, order and item. Record category, description, date, source, files, assigned admin, investigation/action, status, resolution, communications and closure details.

Both admins may manage and close complaints. Closure requires resolution notes, administrator and closure timestamp. This module does not imply a warranty policy. Refunds, expenses, corrections and replacements are separate records linked to the original transaction; they are not created automatically.

## 8. Administrator access

Exactly two initial administrators: owner and owner's father, each with a separate login and full administrator permissions. No public admin registration and no customer accounts. Admin identities/emails are owner-supplied and must not be invented.

Both admins have full operational access. Record the actual actor for every action. Account provisioning and disabling are server-controlled. Do not assume that hiding UI controls provides authorization.

## 9. Finance and operational bookkeeping

**Current Phase 11 authority:** [PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md](PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md). Current implementation scope is internal order-payment tracking, partial/full payments, linked refunds/reversals, expenses, internal activity statements and management reports/exports. Do not issue statutory/tax invoices or formal receipts, calculate/file tax, or claim legal/accounting compliance. The owner states the business is not GST-registered and has no accountant; this does not establish exemption or legal status. The absence of an accountant is not a blanket blocker for internal records. Project currency is owner-confirmed as INR only, whole rupees, precision 0; no paise or fractional rupee values.

The former invoice/advance/allocation/formal-accounting requirements below are deferred and are not current implementation permission unless separately re-approved by the owner with appropriate professional review.

Support quotations, invoices, receipts, payments, allocations, advances, refunds, adjustments and expenses. Support partial and full payments, multiple payments per invoice, and a payment allocated across multiple invoices. Unallocated advances must remain visible.

Record payment date, amount, method, reference and administrator. Proposed methods: cash, UPI, bank transfer, other. Show billed, paid, balance, due and overdue figures. Financial calculations and numbering are server-controlled.

Proposed document numbering:
- Quotation: `TT/QTN/YYYY/NNN`
- Invoice: `TT/INV/YYYY/NNN`
- Receipt: `TT/REC/YYYY/NNN`
- Expense: `TT/EXP/YYYY/NNN`

Never permanently delete issued financial records. Correct errors with auditable reversals/adjustments. A receipt is evidence of payment, not a second payment transaction. Invoice issue is not automatic on quote approval.

Implement the currently approved financial document workflows only after the accountant confirms currency, required document fields, invoice eligibility/timing, payment and adjustment treatment, reporting rules and retention. Do not infer legal or tax treatment, and do not enable unapproved tax calculations.

Track expenses by category (materials, labour, transport, utilities, rent, tools/equipment, packaging, repairs/maintenance, miscellaneous/custom), date, amount, paid status, method, supplier, description and optional receipt. Avoid double-counting supplier purchase obligations and their payments.

## 10. Inventory and purchasing (operational expansion)

Proposed operational inventory includes GI sheets and other owner-approved raw materials, plus finished stock such as standard motor covers and available standard stencil designs. Do not invent sheet thickness, grade, dimensions or units; configure only verified material attributes.

Track suppliers, purchases, accepted goods receipts, stock movements, reservations, consumption, returns, damage and adjustments. A purchase does not increase physical stock until accepted goods receipt. A reservation does not reduce physical stock; actual consumption does. Available stock = physical stock − reserved stock.

Every movement records item, type, quantity/unit, date, related order/purchase/job, admin and reason. Low-stock thresholds are configurable. Formal valuation, costing and cost of goods sold are blocked pending accountant approval.

## 11. Media and DTP Studio (later phases)

### 11.1 Media

Retain original and enhanced product photographs separately. Link assets to products, orders or customers as appropriate. Control public/private/customer-specific/internal visibility and download permissions. Validate file type, size and content; use private storage by default.

Support uploaded and AI-generated 3D models with rotate/zoom. AI-generated 3D is presentation-only, not a manufacturing reference. Accurate production models require measured CAD/manual models.

### 11.2 DTP Studio

Create a touch-friendly editor for letter/number designs and picture outlines.

**Letters/numbers:** text, font/size, letter/word/line spacing, outline thickness, alignment, margins, units and page size. Resize individual letters or whole designs proportionally or independently.

**Picture outlines:** upload images, create editable black/white outlines, adjust detail/smoothness/line thickness, remove backgrounds and refine manually. AI output requires review; do not guarantee cut-ready results.

**Bridges:** support outline and physical-stencil modes; add, move, rotate, resize and remove bridges; set width in mm/inches; apply to one, selected or all shapes, including counters such as O/A/B; provide auto-suggestions and manual editing; show final preview and warnings.

**Sheet/export:** select A4/A3/standard/custom sheet size first; set margins, units and orientation; warn on overflow and show fitting sizes; preserve exact physical scale. PDF/SVG/PNG/JPG/DOCX are desired formats. DXF/EPS only if reliable. Test dimensions, clipping and print scale physically.

## 12. Reports and fresh start

Monthly dashboard reporting begins January 2027. Separate invoiced sales from cash collections. Include orders, collections, dues, product sales, pending production, pending fulfilment, refunds, expenses and customer statements. Profit is an estimate, not audited/formal accounting. Export PDF and Excel. No automatic WhatsApp/email report distribution in initial scope.

Fresh start on 1 January 2027: do not import 2026 customers, orders, dues, pending payments or expenses. Opening balances are zero unless the owner explicitly changes this.

Use Asia/Kolkata as the proposed reporting timezone; verify configuration during implementation.

## 13. Accessibility, privacy and quality

Target WCAG 2.2 AA. Test keyboard access, focus, labels, contrast, zoom, responsive layouts and understandable validation/errors.

Protect customer and financial data; minimize collection and exposure; enforce least privilege; validate uploads; secure secrets; audit sensitive actions; back up and test restores. Public queries must only return explicitly published records.

## 14. Release principles

Deliver in controlled phases. Prioritise the public website, two-admin access, customer/enquiry management, orders, production and core finance. DTP, AI photography and 3D follow later.

Do not launch merely to meet the target date. Release only after required security, privacy, operational, financial, accessibility, backup/restore and owner-acceptance gates pass.
