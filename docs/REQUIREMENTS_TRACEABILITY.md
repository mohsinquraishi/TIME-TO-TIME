# Time To Time — Requirements Traceability Matrix

**Status:** Planning baseline; acceptance tests are to be implemented with each phase  
**Source of business truth:** PROJECT_REQUIREMENTS.md  
**Integrated plan:** MASTER_PROJECT_PLAN.md  
**Last updated:** 13 December 2026

This matrix connects the agreed business scope to its design documents, delivery phase and evidence required for acceptance. It does not claim any requirement is implemented. Phase assignments have been reconciled to the approved Phase 0 + 15-phase sequence in ROADMAP.md. Phase 0 is transition governance; delivery requirements begin in Phase 1. A requirement may span multiple phases where shared foundations and feature delivery are distinct.

| ID | Requirement / outcome | Source specification | Module | New phase(s) | Acceptance evidence / gate |
|---|---|---|---|---|---|
| PUB-01 | Responsive public business website with verified content | PROJECT_REQUIREMENTS §3 | Public website | 9 | Responsive browser tests; owner approves all published claims |
| PUB-02 | Three confirmed GI-sheet product categories only; no invented specs/prices | PROJECT_REQUIREMENTS §2 | Catalogue | 9 | Catalogue content reviewed against owner-approved facts |
| PUB-03 | Product pages, gallery, image zoom | PROJECT_REQUIREMENTS §3 | Catalogue/media | 9, 13 | Keyboard/touch zoom tests; media approval and visibility tests |
| PUB-04 | Approved phone/WhatsApp contact routes | PROJECT_REQUIREMENTS §2.2–3 | Contact | 9 | Owner verifies numbers before publication |
| PUB-05 | Public enquiry intake with abuse protection | PROJECT_REQUIREMENTS §3 | Enquiries | 9 | Validation, rate-limit, abuse and privacy tests |
| PUB-06 | No customer accounts, login or self-service tracking | PROJECT_REQUIREMENTS §1, §8 | Global constraint | All | Route/API and rules tests prove no customer auth/tracking access |
| ADM-01 | Exactly two separate full-admin accounts | PROJECT_REQUIREMENTS §8 | Identity | 7 | Only two owner-provisioned admin identities active; separate actor audit |
| ADM-02 | No public admin registration; controlled provisioning/disablement | PROJECT_REQUIREMENTS §8; ADMIN_AUTH_DESIGN | Identity | 7 | No sign-up route; provisioning/disablement integration tests |
| ADM-03 | Server authorization on every protected operation | SECURITY; ADMIN_AUTH_DESIGN | Security | 7 | Unauthenticated/non-admin/inactive-admin/revoked-session tests |
| ADM-04 | Session expiry, CSRF, logout and revocation | ADMIN_AUTH_DESIGN | Security | 7 | Cookie attributes, CSRF and revocation tests |
| CRM-01 | Individual and business customer records | PROJECT_REQUIREMENTS §4 | CRM | 10 | Customer CRUD and type validation tests |
| CRM-02 | Unique customer IDs TT/CUS/YYYY/NNN | PROJECT_REQUIREMENTS §4.1 | CRM/numbering | 10 | Concurrent allocation, retry and no-reuse tests |
| CRM-03 | Multiple customer locations and contacts; one primary contact | PROJECT_REQUIREMENTS §4.1 | CRM | 10 | Transaction/invariant tests for primary contact and location |
| CRM-04 | Location-specific contact and historical snapshots | PROJECT_REQUIREMENTS §4.1 | CRM/orders | 10 | Change current profile; historical order/visit snapshot unchanged |
| CRM-05 | Duplicate prevention, quick enquiry and later customer linking | PROJECT_REQUIREMENTS §4.1–4.2 | CRM/enquiries | 10 | Duplicate suggestions; explicit link/merge; history preserved |
| CRM-06 | Archive by default; controlled anonymisation after retention review | PROJECT_REQUIREMENTS §4.1 | CRM/privacy | 10 | Archive tests; anonymisation disabled until retention approval |
| ENQ-01 | Record WhatsApp, phone, walk-in, website and other sources | PROJECT_REQUIREMENTS §4.2–4.4 | Enquiries | 8, 10 | Source capture and communication history tests |
| ENQ-02 | Enquiry can exist before full customer details | PROJECT_REQUIREMENTS §4.1–4.2 | Enquiries | 8, 10 | Quick-enquiry create/link workflow test |
| ENQ-03 | Enquiry status, assignment, notes, files and closure reason | PROJECT_REQUIREMENTS §4.2 | Enquiries | 8, 10 | Pipeline filters, authorization and event history |
| ENQ-04 | Upcoming/overdue in-app follow-ups with reschedule history | PROJECT_REQUIREMENTS §4.3 | Follow-ups | 8, 10 | Due/overdue query, reschedule lineage and no external auto-message |
| APR-01 | Record approvals by WhatsApp, verbal phone or in-person | PROJECT_REQUIREMENTS §4.4 | Approvals | 10 | Method, actor, time, evidence and notes recorded |
| APR-02 | Approval binds exact quotation/design/specification version | PROJECT_REQUIREMENTS §4.4, §6 | Approvals | 10 | Attempt to approve changed version rejected; history immutable |
| QTN-01 | Multi-line/multi-category quotations and commercial calculations | PROJECT_REQUIREMENTS §6.1 | Quotations | 10 | Calculation tests for quantities, charges and discounts |
| QTN-02 | Versioned quotations and unique TT/QTN/YYYY/NNN numbers | PROJECT_REQUIREMENTS §6.1 | Quotations | 10 | Concurrent numbering; issued versions immutable |
| ORD-01 | Explicit enquiry/quote conversion; distinct records | PROJECT_REQUIREMENTS §6.2 | Orders | 10 | Duplicate conversion prevented; source references retained |
| ORD-02 | Multi-category order with independent item progress | PROJECT_REQUIREMENTS §6.2 | Orders | 10 | Item stage changes do not incorrectly advance other items |
| ORD-03 | Unique TT/ORD/YYYY/NNN numbering | PROJECT_REQUIREMENTS §6.2 | Orders | 10 | Concurrency, idempotency and no-reuse tests |
| ORD-04 | Both admins can cancel order/item with reason | PROJECT_REQUIREMENTS §6.5 | Orders | 10 | Reason required; prior quote/order/payment history preserved |
| ORD-05 | Specification change request with old/new values and approval | PROJECT_REQUIREMENTS §6.5 | Orders | 10 | No silent overwrite; exact change approval and audit event |
| PRD-01 | Product-specific stencil, motor-cover and chimney workflows | PROJECT_REQUIREMENTS §5–6.3 | Production | 10 | State-transition tests per product category |
| PRD-02 | Chimney jobs require completed versioned Hyderabad measurement | PROJECT_REQUIREMENTS §5.3 | Production | 10 | Manufacturing transition blocked without valid measurement version |
| PRD-03 | Quality failure blocks readiness and requires rework/recheck | PROJECT_REQUIREMENTS §6.3 | Quality | 10 | Failed check blocks ready; accepted reinspection required |
| PRD-04 | Preserve actor, timestamp, previous/new stage and reason | PROJECT_REQUIREMENTS §6.3 | Production/audit | 10 | Append-only production event tests |
| FUL-01 | Production completion distinct from fulfilment | PROJECT_REQUIREMENTS §6.4 | Fulfilment | 10 | Completed job does not imply collection/delivery |
| FUL-02 | Partial collection/delivery by item and quantity | PROJECT_REQUIREMENTS §6.4 | Fulfilment | 10 | Multiple fulfilment events and item-level remaining quantity tests |
| FUL-03 | Cancelled quantity excluded; no over-fulfilment | PROJECT_REQUIREMENTS §6.4–6.5 | Fulfilment | 10 | Concurrent fulfilment transaction tests |
| FUL-04 | Motor cover collection default; >10 bulk transport optional/customer-paid | PROJECT_REQUIREMENTS §5.2 | Fulfilment | 10 | UI defaults to collection; delivery manually recorded; no unverified Porter promise |
| FIN-01 | Invoice separate from quote approval; immutable issued snapshot | PROJECT_REQUIREMENTS §9 | Finance | 11 | Issue action explicit; invoice snapshot immutable |
| FIN-02 | Unique TT/INV/YYYY/NNN invoice numbers | PROJECT_REQUIREMENTS §9 | Finance | 11 | Concurrency/idempotency/no-reuse tests |
| FIN-03 | Partial/multiple payments and payment allocation across invoices | PROJECT_REQUIREMENTS §9 | Finance | 11 | Allocation and outstanding-balance tests |
| FIN-04 | Unallocated advances remain visible | PROJECT_REQUIREMENTS §9 | Finance | 11 | Unallocated amount appears in customer account view |
| FIN-05 | Receipts evidence payments; do not create duplicate cash entries | PROJECT_REQUIREMENTS §9 | Finance | 11 | Receipt/payment reconciliation test |
| FIN-06 | Refunds and adjustments preserve original records | PROJECT_REQUIREMENTS §9 | Finance | 11 | Reversal/adjustment trail; refund limit tests |
| FIN-07 | GST/non-GST workflows with accountant-approved settings | PROJECT_REQUIREMENTS §9 | Finance | 11 | Accountant sign-off and test invoice set required |
| FIN-08 | Expenses with category/date/amount/status/method/supplier/description/receipt | PROJECT_REQUIREMENTS §9 | Finance | 11 | Expense validation, report and duplicate cashflow checks |
| FIN-09 | Customer billed/paid/balance/due/overdue and statements | PROJECT_REQUIREMENTS §9 | Finance | 11 | Reconciliation against source invoices/payments/allocations |
| RPT-01 | Monthly reports from Jan 2027; invoiced sales separate from cash | PROJECT_REQUIREMENTS §12 | Reports | 11 | Reconcile monthly totals to source records |
| RPT-02 | Orders, collections, dues, product sales, pending work, refunds, expenses | PROJECT_REQUIREMENTS §12 | Reports | 11 | Metric definitions and test fixtures |
| RPT-03 | PDF/Excel export; profit estimate only | PROJECT_REQUIREMENTS §12 | Reports | 11 | Export content/total checks; no audited-profit claim |
| INV-01 | Supplier, purchase and accepted goods receipt | PROJECT_REQUIREMENTS §10 | Inventory | 12 | Purchase does not increase stock before accepted receipt |
| INV-02 | Stock movement, reservation, consumption, returns, damage and adjustment | PROJECT_REQUIREMENTS §10 | Inventory | 12 | Physical/reserved/available quantity invariants |
| INV-03 | Configurable low-stock thresholds; costing gated | PROJECT_REQUIREMENTS §10 | Inventory | 12 | Low-stock tests; valuation disabled pending accountant |
| CS-01 | Complaints/after-sales linked to customer/order/item | PROJECT_REQUIREMENTS §7 | After-sales | 12 | Complaint lifecycle and relationship tests |
| CS-02 | Closure requires resolution, actor and timestamp | PROJECT_REQUIREMENTS §7 | After-sales | 12 | Closure validation test; no implied warranty policy |
| MED-01 | Preserve original and enhanced photographs | PROJECT_REQUIREMENTS §11.1 | Media | 13 | Original asset remains retrievable and unchanged |
| MED-02 | Link assets and control visibility/downloads | PROJECT_REQUIREMENTS §11.1 | Media | 13 | Public/private/customer access matrix tests |
| MED-03 | Validate uploads; private by default | SECURITY §5 | Media/security | 7, 13 | File signature/type/size/path and access tests |
| DTP-01 | Touch-friendly letter/number editor | PROJECT_REQUIREMENTS §11.2 | DTP | 13 | Interaction and editor acceptance suite |
| DTP-02 | Editable picture outlines and manual refinement | PROJECT_REQUIREMENTS §11.2 | DTP | 13 | Output remains editable; AI review required |
| DTP-03 | Outline and physical stencil modes; bridges/counters | PROJECT_REQUIREMENTS §11.2 | DTP | 13 | Bridge editing and O/A/B counter tests |
| DTP-04 | Sheet-first exact-scale export with warnings | PROJECT_REQUIREMENTS §11.2 | DTP | 13 | File dimension inspection and physical print test |
| DTP-05 | PDF/SVG/PNG/JPG/DOCX; DXF/EPS only if reliable | PROJECT_REQUIREMENTS §11.2 | DTP | 13 | Format-specific validation; unsupported formats omitted |
| 3D-01 | Rotate/zoom uploaded and approved 3D models | PROJECT_REQUIREMENTS §11.1 | 3D | 13 | Supported format and access tests |
| 3D-02 | AI 3D presentation-only; measured CAD/manual for manufacture | PROJECT_REQUIREMENTS §11.1 | 3D | 13 | UI labels and manufacturing workflow rejects AI model as authority |
| SEC-01 | Default-deny rules, least privilege and server-side Admin SDK auth | SECURITY; ARCHITECTURE | Security | 5, 7, 14 | Emulator and server authorization test suites |
| SEC-02 | Audit critical actions without secrets/unnecessary personal data | SECURITY §10 | Audit | 7, 8, 14 | Event coverage and redaction review |
| SEC-03 | Separate environments, secrets and dependency scanning | SECURITY §9 | Delivery | 4, 5, 7, 14, 15 | CI scan; no production secrets in repo/client |
| SEC-04 | Backup, restore and incident response | SECURITY §11–13 | Operations | 6, 14, 15 | Successful non-production restore drill and runbook |
| A11Y-01 | WCAG 2.2 AA target, keyboard/contrast/zoom/responsive | PROJECT_REQUIREMENTS §13 | All UI | 2, 3, 4, 8–14 | Automated and manual accessibility review |
| DATA-01 | Fresh start 1 Jan 2027; no 2026 customer/orders/dues/expenses | PROJECT_REQUIREMENTS §12 | Data setup | 1, 6, 8, 10, 11 | No import path; zero opening balance unless owner authorizes change |
| INF-01 | Permanent Firestore region, Storage region, hosting and billing gates | FIREBASE_SETUP; DEPLOYMENT_REGION_RESEARCH | Infrastructure | 6, 7, 15 | Owner-approved region and budget before provisioning |
| REL-01 | Launch only after security, finance, accessibility, backup and owner gates | MASTER_PROJECT_PLAN §10–12 | Release | 14, 15 | Signed release checklist; defer if any mandatory gate fails |

## Traceability maintenance

- Add a row when a new requirement is approved.
- Do not delete a row when scope is deferred; update its status/phase with a recorded decision.
- Link implementation PRs and test evidence to the relevant IDs when features are built.
- A requirement is not complete because it is documented or a screen exists; the acceptance evidence must pass.
