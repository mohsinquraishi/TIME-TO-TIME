# Time To Time — Phase 2 Low-Fidelity Wireframe Specification

**Status:** Accepted structural wireframe baseline — 21 December 2026  
**Owner phase:** 2 — UI/UX and experience architecture  
**Related:** [UX architecture](UX_ARCHITECTURE.md), [Phase 2 acceptance](PHASE_2_UX_ACCEPTANCE.md)  
**Scope:** Page hierarchy, content order, action placement, responsive composition and information priority. These are low-fidelity structural specifications, not final visual mockups, design tokens, pixel measurements or implementation instructions.

## 1. Wireframe rules

- Preserve the existing logo and green brand identity. Do not invent a replacement logo.
- No colour, font family, exact breakpoint, radius, shadow or spacing token is fixed here; Phase 3 owns them.
- Use real content only when owner-approved. Use clearly labelled content placeholders in prototypes; never publish placeholder text.
- Public and administrator surfaces have separate navigation and access boundaries.
- A screen only appears as enabled when its owning feature/release is enabled.
- Desktop table layouts must have mobile card/list alternatives; never shrink dense tables until text becomes unreadable.
- Keep the primary action visible without covering content. Avoid sticky controls when they obstruct reading, keyboard focus or mobile safe areas.
- Every screen has a page title, a clear current context, a primary action (where applicable), and a route back to its parent/list.

## 2. Public website wireframes

### PUB-01 — Home

**Wide layout**
```text
┌──────────────────────────────────────────────────────────────┐
│ Existing logo       Home   Products   Gallery   Contact     │
├──────────────────────────────────────────────────────────────┤
│ Verified business introduction               Approved image  │
│ Short explanation of GI-sheet manufacturing                  │
│ [Explore products]  [Enquire]                                 │
├──────────────────────────────────────────────────────────────┤
│ Products                                                      │
│ [Stencil card]       [Motor cover card]     [Chimney card]   │
├──────────────────────────────────────────────────────────────┤
│ Approved product/gallery preview                              │
├──────────────────────────────────────────────────────────────┤
│ Contact section: approved routes or enquiry form link         │
├──────────────────────────────────────────────────────────────┤
│ Footer: verified business details and policy links only       │
└──────────────────────────────────────────────────────────────┘
```

**Content order:** identity → verified introduction → three product categories → approved gallery preview → contact route → verified footer.

**Mobile:** compact header with accessible menu; single-column sections; product cards stacked; no carousel-only access to essential product information.

### PUB-02 — Product detail template

```text
┌──────────────────────────────────────────────────────────────┐
│ Header / breadcrumb                                           │
├──────────────────────────────────────────────────────────────┤
│ Product name                         Approved product image  │
│ Verified description                 (accessible zoom)       │
│ Confirmed facts only                                          │
│ Product-specific process / limitations                        │
│ [Make an enquiry]                                             │
├──────────────────────────────────────────────────────────────┤
│ Related approved examples / gallery                           │
├──────────────────────────────────────────────────────────────┤
│ Contact / enquiry next step                                   │
└──────────────────────────────────────────────────────────────┘
```

Product-specific content:
- **Stencils:** 0.5–24 inches; larger sizes may be requested; limited designs; no cart or checkout; enquiry → feasibility → quote → approval/payment → design.
- **Motor covers:** only 0.5, 1, 1.5 and 2 HP; collection is normal; transport for bulk orders over 10 may be arranged at customer's expense subject to confirmation.
- **Chimneys:** custom GI-sheet chimney; Hyderabad only; site measurement required before quote/manufacturing.

### PUB-03 — Gallery

```text
┌──────────────────────────────────────────────────────────────┐
│ Gallery                         Optional category filter     │
├──────────────────────────────────────────────────────────────┤
│ [Approved image] [Approved image] [Approved image]            │
│ [Approved image] [Approved image] [Approved image]            │
├──────────────────────────────────────────────────────────────┤
│ Accessible image viewer: image, meaningful alt text,          │
│ close, previous/next where available, keyboard/touch support  │
└──────────────────────────────────────────────────────────────┘
```

Only approved public assets appear. Do not expose internal/customer-specific files or enable downloads unless explicitly approved.

### PUB-04 — Enquiry form

```text
┌──────────────────────────────────────────────────────────────┐
│ Enquire about a product                                       │
│ Step/context: product (preselected only when safely known)    │
├──────────────────────────────────────────────────────────────┤
│ Name *                                                        │
│ Phone/contact number *                                       │
│ Preferred response: Call / WhatsApp (optional)                │
│ Product category *                                            │
│ Hyderabad locality/area * (chimney enquiries only)            │
│ What do you need? *                                           │
│ Approved privacy notice                                       │
│ [Submit enquiry]                                              │
├──────────────────────────────────────────────────────────────┤
│ Validation / network / pending / server-confirmed result      │
└──────────────────────────────────────────────────────────────┘
```

Do not request a full street address, email, budget, password or attachment in the initial form. If approved business phone/WhatsApp details are absent, the form remains the contact route. A success page appears only after server confirmation and may show a server-generated reference.

### PUB-05 — Enquiry result

- Success: clear confirmation, server-generated reference if supplied, expected next action without invented response-time promise.
- Recoverable failure: explain submission was not confirmed; retain safe input and offer retry.
- Validation failure: focus the error summary/first invalid field and associate each error with its control.
- Rate limit: explain that the visitor should retry later without revealing abuse-control internals.

## 3. Administrator workspace wireframes

### ADM-01 — Admin login

```text
┌──────────────────────────────────────────────────────────────┐
│ Existing logo / Time To Time                                  │
│                                                              │
│                    Administrator sign in                     │
│                    Email                                     │
│                    Password                                  │
│                    [Sign in]                                 │
│                    Recovery guidance                         │
│                                                              │
│ No public sign-up                                            │
└──────────────────────────────────────────────────────────────┘
```

Do not expose account-existence information in recovery responses. Exact identities are provisioned outside public signup.

### ADM-02 — Workspace shell

**Wide**
```text
┌──────────────────┬───────────────────────────────────────────┐
│ Logo             │ Page title / breadcrumbs   Admin / Logout │
│ Dashboard        ├───────────────────────────────────────────┤
│ Enquiries        │                                           │
│ Follow-ups       │ Main page content                         │
│ Customers        │                                           │
│ Quotations       │                                           │
│ Orders           │                                           │
│ Products/Media   │                                           │
│ (enabled only)   │                                           │
└──────────────────┴───────────────────────────────────────────┘
```

**Tablet:** collapsible navigation; content retains readable width.  
**Mobile:** navigation drawer with labelled open/close control; current page title and primary action remain visible; one-column content.

Finance, inventory, complaints, DTP and 3D are not displayed as working modules until enabled by their owning phases.

### ADM-03 — Dashboard

```text
┌──────────────────────────────────────────────────────────────┐
│ Dashboard                              [New enquiry]         │
├──────────────────────────────────────────────────────────────┤
│ Due follow-ups        New enquiries        Quote decisions   │
│ [count + link]        [count + link]       [count + link]    │
├──────────────────────────────────────────────────────────────┤
│ Production attention: measurement / design / production      │
│ Quality and rework attention                                 │
│ Ready for collection / delivery exceptions                   │
├──────────────────────────────────────────────────────────────┤
│ Recent activity / assigned next actions                      │
└──────────────────────────────────────────────────────────────┘
```

Counts link to source records. Do not display finance totals before Phase 11. Empty dashboard states explain how to create or record work.

### ADM-04 — Enquiry list / pipeline

- Page title and **New enquiry** primary action.
- Search; filters for source, status, product category, assigned admin and follow-up due state.
- Rows/cards show enquiry reference, customer/contact summary, product, source, status, last activity and next follow-up.
- Empty and no-results states are distinct.
- Mobile cards show the same key fields and one clear open action.

### ADM-05 — Enquiry detail

```text
┌──────────────────────────────────────────────────────────────┐
│ Enquiry reference / status             [Update status]       │
│ Customer summary / source / assigned admin                    │
├──────────────────────────────────────────────────────────────┤
│ Customer request and product requirements                    │
│ Notes / communication timeline                               │
│ Follow-ups: due date, outcome, reschedule history             │
│ Linked customer (optional) / duplicate review                 │
│ Related quotes / orders (only when they exist)                │
├──────────────────────────────────────────────────────────────┤
│ [Add note] [Record contact] [Schedule follow-up] [Create quote]│
└──────────────────────────────────────────────────────────────┘
```

A quick enquiry can exist without a complete customer profile. Creating an enquiry does not silently create a quote or order.

### ADM-06 — Customer detail

- Customer identity and primary contact/location summary.
- Separate tabs/sections for contacts, locations, enquiries, quotations, orders, communications and complaints.
- Historical order/quote/visit snapshots remain visible and unchanged when current profile details are edited.
- Duplicate merge is a separate high-impact compare-and-confirm workflow; never hide it inside ordinary edit.

### ADM-07 — Quote editor and version detail

```text
┌──────────────────────────────────────────────────────────────┐
│ Quote draft / version / status                               │
│ Customer + source enquiry                                    │
├──────────────────────────────────────────────────────────────┤
│ Line items: description, quantity, unit, rate, amount        │
│ Additional charges / discounts                               │
│ Totals (server-authoritative once implemented)               │
│ Terms/validity only when approved                             │
├──────────────────────────────────────────────────────────────┤
│ Preview of exact version                                     │
│ [Save draft] [Issue version]                                 │
│ Approval history: method, time, admin, exact version         │
└──────────────────────────────────────────────────────────────┘
```

Issued versions are read-only. Revision creates a new version. Quote approval and order conversion are separate explicit actions. Invoice issue is not automatic.

### ADM-08 — Order and item detail

- Order header: reference, customer snapshot, source, overall status and activity.
- Item list: product category, quantity, item-specific specification summary and independent stage.
- Item/job-card detail: relevant files, current stage, permitted next action, notes, production history and quality/rework.
- Fulfilment section: completed quantity, cancelled quantity, fulfilled quantity and remaining quantity per item.
- A collection/delivery event is separate from production completion.
- Confirmation shows remaining quantity and prevents over-fulfilment.

### ADM-09 — Chimney measurement visit

- Visit status: planned / rescheduled / not completed / completed.
- Customer and site location summary; exact site details remain private.
- Measurement form is not finalised until owner supplies measurement fields, units, tolerances and checklist.
- Completed measurement is versioned; prior versions remain accessible.
- A missing/incomplete measurement shows a blocking status, not a false ready state.

### ADM-10 — Media library (Phase 13)

- Asset list with thumbnail, original/enhanced version relationship, linked record, provenance, visibility and publication status.
- Asset detail shows preview, compare original/enhanced, metadata, linked entities and download policy.
- Upload creates a private draft. Publication requires preview and explicit approval.
- Public/customer/internal visibility is explicit; private is the default.

### ADM-11 — DTP Studio workspace (Phase 13)

```text
┌──────────────────────────────────────────────────────────────┐
│ Project name   Save state   Undo/Redo   Export               │
├───────────────┬──────────────────────────────┬───────────────┤
│ Tools         │ Sheet/canvas preview         │ Properties    │
│ Text          │                              │ Selected item │
│ Picture       │                              │ Size / units  │
│ Select        │                              │ Outline       │
│ Bridges       │                              │ Spacing       │
│ Sheet setup   │                              │ Bridge width  │
├───────────────┴──────────────────────────────┴───────────────┤
│ Warnings: overflow / clipping / islands / scale / export     │
└──────────────────────────────────────────────────────────────┘
```

On touch devices, panels become labelled drawers/sheets; the canvas remains usable without hover. Exact tool geometry and visual controls belong to Phase 13 after design-system approval.

### ADM-12 — 3D model viewer (Phase 13)

- Model viewport with rotate, zoom, reset view and accessible non-3D summary.
- Provenance and status panel: uploaded/manual/measured CAD or AI-generated presentation-only.
- Visibility/publication controls are separate from model upload.
- AI-generated model must be visibly labelled presentation-only and never passed as manufacturing CAD.

## 4. Cross-screen responsive contracts

| Pattern | Wide desktop | Tablet | Mobile |
|---|---|---|---|
| Public navigation | Horizontal | Compact menu | Accessible menu |
| Admin navigation | Persistent sidebar | Collapsible sidebar | Navigation drawer |
| Data lists | Table with filters | Reduced columns or contained scroll | Record cards/list |
| Forms | One/two columns when logical | One/two columns where readable | Single column |
| Record detail | Main content + contextual panel | Stacked/secondary panel | Single-column sections |
| Dialogs | Dialog where appropriate | Dialog or full-height panel | Full-screen/near-full-screen when needed |
| Primary actions | Page header/action area | Remain discoverable | Never obscure content or focus |
| DTP tools | Side panels around canvas | Collapsible panels | Tool/property drawers |

No exact breakpoints or visual tokens are set here. Layout changes are content-driven and must be validated at representative viewport sizes in Phase 14.

## 5. Screen-state annotations

Every data-backed wireframe must annotate applicable states:
- Initial loading and section refresh.
- Empty dataset and search no-results (separate).
- Field validation and error summary.
- Pending submission with duplicate-action prevention.
- Server-confirmed success.
- Recoverable network/server failure with safe retry.
- Permission denied and not found/archived.
- Stale/conflict requiring reload/reconciliation.
- Offline state with no false claim that a mutation was saved.
- High-impact confirmation with exact record and effect.
- Session expired and reauthentication.

## 6. Phase 2 handoff

Phase 3 receives:
- Public and admin information architecture.
- Page composition and content priority.
- Responsive navigation/layout behaviour.
- Action placement and interaction/state contracts.
- Accessibility requirements and component state inventory.

Phase 3 must decide visual tokens, typography, component dimensions, reusable component variants, iconography and polished visual examples. It must not alter business workflows without a recorded requirement change.

Phase 4 receives approved route/layout concepts only after Phase 3. These wireframes do not authorize implementation or database/API design.
