# Time To Time — Requirements Traceability Matrix

**Status:** Planning baseline; acceptance tests are to be implemented with each phase  
**Source of business truth:** PROJECT_REQUIREMENTS.md  
**Integrated plan:** MASTER_PROJECT_PLAN.md  
**Last updated:** 24 December 2026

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
| FIN-07 | Financial document workflows use accountant-approved settings | PROJECT_REQUIREMENTS §9 | Finance | 11 | Accountant sign-off and representative document tests required |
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

| ENQ-05 | Enquiry source, status, assignment, closure reason and communication history are retained independently from customer/order records | PROJECT_REQUIREMENTS §4.2–4.4 | Enquiries | 8, 10 | Create/update/close and source-history tests; enquiry is not an order |
| FUP-01 | In-app follow-ups support due/overdue states, completion and rescheduling lineage without automatic external messaging | PROJECT_REQUIREMENTS §4.3 | Follow-ups | 8, 10 | Due-date, timezone-boundary and reschedule-history tests |
| STN-01 | Stencil feasibility, quote, exact approval and required payment/advance are recorded before design begins | PROJECT_REQUIREMENTS §5.1 | Stencils | 10 | Workflow tests reject design start before required recorded gates; amount/advance policy remains configurable and owner-defined |
| MOT-01 | Motor-cover variants are limited to confirmed 0.5, 1, 1.5 and 2 HP values; normal fulfilment is collection | PROJECT_REQUIREMENTS §2.1, §5.2 | Catalogue/fulfilment | 9, 10 | Catalogue validation and collection-default tests; no unverified variant/specification |
| CHM-01 | Chimney enquiry is limited to Hyderabad and requires completed, versioned site measurements before quotation/manufacture | PROJECT_REQUIREMENTS §5.3 | Chimneys | 10 | Location and measurement-state transition tests; measurement fields/units require owner input |
| QTN-03 | Quotations support validity, additional charge lines, item/overall discounts and immutable issued versions | PROJECT_REQUIREMENTS §6.1 | Quotations | 10 | Calculation/version tests; commercial values and terms are owner-supplied |
| ORD-06 | Orders preserve customer/contact/location/specification snapshots and allow item-level changes with explicit approval | PROJECT_REQUIREMENTS §6.2, §6.5 | Orders | 10 | Historical snapshot and change-approval tests |
| FIN-10 | Payment records include date, amount, method, reference and recording admin; supported methods are configurable | PROJECT_REQUIREMENTS §9 | Payments | 11 | Required-field, actor attribution and method validation; no financial issuance before accountant gate |
| FIN-11 | Expenses support approved categories, supplier, description, payment status/method and optional receipt without duplicate cashflow | PROJECT_REQUIREMENTS §9 | Expenses | 11 | Category/field validation and supplier-payment/expense reconciliation tests |
| FIN-12 | Refund history and statements remain linked to original payments/invoices; corrections are reversible/auditable | PROJECT_REQUIREMENTS §9 | Finance | 11 | Refund ceiling, reversal lineage and statement reconciliation tests |
| MED-04 | Media retains original/enhanced versions and links assets to products, orders or customers with explicit visibility/download policy | PROJECT_REQUIREMENTS §11.1 | Media | 13 | Original hash/retention, relationship and public/private access tests |
| MED-05 | Uploaded/AI 3D assets support rotate/zoom; AI-generated models remain presentation-only | PROJECT_REQUIREMENTS §11.1 | 3D | 13 | Format/access tests and manufacturing-authority rejection/label tests |
| DTP-06 | DTP controls include letter/word/line spacing, alignment, outline thickness, units, page settings and proportional/independent resizing | PROJECT_REQUIREMENTS §11.2 | DTP | 13 | Dimension and interaction acceptance suite for each required control |
| DTP-07 | Picture-outline refinement includes detail/smoothness/thickness/background removal and manual editing | PROJECT_REQUIREMENTS §11.2 | DTP | 13 | Editable output and manual-refinement tests; AI output reviewed, not guaranteed cut-ready |
| DTP-08 | Bridge tools support add/move/rotate/resize/remove, selected/all shapes and counters, with final warnings/preview | PROJECT_REQUIREMENTS §11.2 | DTP | 13 | Geometry, counter and bridge-width tests in mm/inch |
| EXP-01 | Customer, admin and public journeys expose loading, empty, validation, success, error, offline and confirmation states | PROJECT_REQUIREMENTS §3, §13; PHASE_1_SYSTEM_BLUEPRINT §12 | Experience | 2, 9, 10, 14 | Screen-state inventory and manual/automated accessibility/usability review |
| EXP-02 | Responsive/touch/keyboard and WCAG 2.2 AA are required across all UI surfaces | PROJECT_REQUIREMENTS §13 | Experience | 2, 3, 4, 8–14 | Keyboard-only, zoom, contrast, touch-target and responsive tests |
| AUD-01 | Sensitive/business-critical mutations retain actor, timestamp, request correlation and reason where required without secrets/unnecessary personal data | SECURITY §10; PHASE_1_SYSTEM_BLUEPRINT §7, §9 | Audit | 5, 7, 8, 14 | Event coverage, append-only and redaction tests |
| DATA-02 | Issued commercial/financial records and historical customer/location/specification snapshots are not silently overwritten | PROJECT_REQUIREMENTS §4, §6, §9 | Data integrity | 6, 8, 10, 11 | Mutation/reversal and historical snapshot tests |
| PRIV-01 | Public content and media require explicit publication approval; private business data and assets remain private by default | PROJECT_REQUIREMENTS §3, §11.1; SECURITY §4–5 | Privacy | 7, 9, 13, 14 | Public/private query, rules and storage access matrix tests |
| INF-02 | No permanent database/Storage region, paid hosting or billing upgrade without owner review and spend approval | DEPLOYMENT_REGION_RESEARCH §1–6 | Infrastructure | 6, 15 | Recorded region/budget approval before provisioning; no provisioning from local config alone |

| UXA-01 | Public sitemap and navigation expose only verified product/business content and approved contact routes | PROJECT_REQUIREMENTS §2.2–3; UX_ARCHITECTURE §4 | Public UX | 2, 9 | Sitemap/content review; owner verifies all published claims/contact routes |
| UXA-02 | Public product journeys accurately explain stencil, motor-cover and chimney requirements without checkout or unverified promises | PROJECT_REQUIREMENTS §5; UX_ARCHITECTURE §5 | Public UX | 2, 9 | Task-based visitor test for all three categories |
| UXA-03 | Public enquiry form minimises personal data and does not accept files in initial scope | PROJECT_REQUIREMENTS §3–4; UX_ARCHITECTURE §14.1 | Enquiry UX | 2, 9 | Required-field/privacy review; upload control absent until security approval |
| UXA-04 | Admin navigation and dashboard support exactly two equal full admins and priority-based daily work | PROJECT_REQUIREMENTS §8; UX_ARCHITECTURE §3–4, §6 | Admin UX | 2, 8 | Equivalent task completion by both admin identities; no role-specific UI restriction |
| UXA-05 | Admin quick enquiry, customer linking, quote-version approval and explicit order conversion are understandable and distinct | PROJECT_REQUIREMENTS §4–6; UX_ARCHITECTURE §6–7 | CRM/quote UX | 2, 8, 10 | Task-based flow test; exact quote version and no implicit conversion |
| UXA-06 | Order item progress, chimney measurement, quality/rework and partial fulfilment are separately represented | PROJECT_REQUIREMENTS §5–7; UX_ARCHITECTURE §6 | Production UX | 2, 10 | Scenario test for independent items, measurement block, quality failure and partial fulfilment |
| UXA-07 | Shared loading, empty, validation, pending, success, error, offline, conflict, permission and confirmation states are specified | PHASE_1_SYSTEM_BLUEPRINT §12; UX_ARCHITECTURE §8, §14 | Shared experience | 2, 4, 8–14 | Screen-state coverage review and safe retry/conflict tests |
| UXA-08 | Desktop/tablet/mobile navigation and data-list transformations preserve essential actions and avoid page-level overflow | UX_ARCHITECTURE §9; PHASE_2_UX_WIREFRAMES §4 | Responsive UX | 2, 3, 4, 8–14 | Responsive viewport tests and keyboard/touch task completion |
| UXA-09 | DTP Studio journey includes sheet settings, outline editing, bridges, warnings and exact-scale preview | PROJECT_REQUIREMENTS §11.2; UX_ARCHITECTURE §15.1 | DTP UX | 2, 13 | Specialist task test and dimension/export validation in Phase 13/14 |
| UXA-10 | Media workflow preserves originals, defaults private and requires explicit publication approval | PROJECT_REQUIREMENTS §11.1; UX_ARCHITECTURE §15.2 | Media UX | 2, 7, 13 | Visibility/download matrix and original/enhanced lifecycle tests |
| UXA-11 | 3D workflow records provenance and visibly distinguishes AI presentation-only assets from measured CAD/manual models | PROJECT_REQUIREMENTS §11.1; UX_ARCHITECTURE §15.3 | 3D UX | 2, 13 | Model provenance/label and manufacturing-authority rejection tests |
| UXA-12 | WCAG 2.2 AA interaction requirements and task-based usability scenarios are defined for later implementation/release verification | PROJECT_REQUIREMENTS §13; PHASE_2_UX_ACCEPTANCE §5–6 | Accessibility/usability | 2, 3, 4, 8–14 | Keyboard, screen reader, contrast, reflow, zoom, touch and manual usability evidence |

| DS-01 | Shared visual tokens are semantic and centralised, with accessible colour pairings and no invented official logo colour | DESIGN_SYSTEM §1–2 | Design system | 3, 4, 9 | Token review; contrast calculations; owner verifies original logo colours before publication |
| DS-02 | Typography, spacing, sizing, shape, elevation and responsive breakpoints are consistent and documented | DESIGN_SYSTEM §3–6 | Design system | 3, 4 | Token audit and responsive viewport verification |
| DS-03 | Shared controls specify labels, keyboard/focus, hover, pressed, disabled, pending, validation and error states | DESIGN_SYSTEM §7–8 | Design system | 3, 4, 8–14 | Component tests and keyboard/screen-reader review |
| DS-04 | Tables, record lists, cards and navigation preserve essential information/actions at narrow widths | DESIGN_SYSTEM §6–7 | Responsive design | 3, 4, 8–14 | Responsive tests at defined viewport widths; no page-level overflow |
| DS-05 | Status, errors, selection and requiredness are never communicated by colour alone | DESIGN_SYSTEM §2, §7–8 | Accessibility | 3, 4, 8–14 | Contrast and non-colour cue review |
| DS-06 | Original Time To Time logo is used unchanged; actual asset and native colour values are owner-verified before publication | DESIGN_SYSTEM §1, §9, §12; DECISIONS D-304 | Brand governance | 3, 9 | Owner verifies source asset, aspect ratio, native colours and publication approval |
| DS-07 | Public/admin UI avoids unverified commercial, tax, contact, address and product claims; gated modules remain unavailable | DESIGN_SYSTEM §7, §10–12; UX_ARCHITECTURE §4–5 | Product experience | 3, 4, 9, 11, 13 | Content and release-gate review |

| FE-01 | Frontend routes and layouts separate public and admin ownership without exposing admin functions before authorization phase | FRONTEND_ARCHITECTURE §3 | Frontend routing | 4, 7, 8, 9 | Route inventory and unauthenticated route tests |
| FE-02 | Shared UI primitives remain generic, accessible and aligned with Phase 3 tokens | FRONTEND_ARCHITECTURE §5, §7 | Shared UI foundation | 4, 8, 9, 13 | Component tests for labels, states, disabled behaviour and announcements |
| FE-03 | Frontend dependency graph is pinned and reproducible | FRONTEND_ARCHITECTURE §2, §9 | Build/reproducibility | 4, 14 | Committed lockfile and clean npm ci |
| FE-04 | Frontend code uses strict TypeScript, lint and explicit import boundaries | FRONTEND_ARCHITECTURE §4 | Maintainability | 4, 5, 8–14 | CI lint and typecheck |
| FE-05 | Generic error, loading and not-found states do not leak internal details | FRONTEND_ARCHITECTURE §6 | Recovery/privacy | 4, 5, 8–14 | Build and browser route tests |
| FE-06 | Public preview contains no unapproved business claims and remains noindex until Phase 9 approval | FRONTEND_ARCHITECTURE §1, §8 | Public release gate | 4, 9 | Metadata and browser smoke checks |
| FE-07 | Frontend CI runs unit/component tests, production build and browser smoke tests | FRONTEND_ARCHITECTURE §9 | Quality automation | 4, 14 | Successful GitHub Actions run on merged commit |
| FE-08 | Frontend baseline supports keyboard access, reduced motion and narrow-screen reflow | FRONTEND_ARCHITECTURE §5, §7, §9 | Accessibility foundation | 4, 14 | Keyboard/viewport Playwright tests; full WCAG verification in Phase 14 |

| BE-01 | Client Components cannot import server-only modules | PHASE_5_BACKEND_ARCHITECTURE §2.3 | Server boundary | 5 | Runtime guard plus static checker; alias/relative negative tests and CI pass |
| BE-02 | API requests receive server-generated request IDs and safe response headers | PHASE_5_BACKEND_ARCHITECTURE §3.2–3.3 | Server HTTP | 5 | Success/error wrapper tests for request ID, no-store and nosniff |
| BE-03 | JSON request bodies have bounded streamed size and runtime schema validation | PHASE_5_BACKEND_ARCHITECTURE §3.1 | Server HTTP | 5 | Content type, Content-Length, streamed byte cap, malformed JSON and schema rejection tests |
| BE-04 | API errors use stable status/code/message envelopes and do not leak internals | PHASE_5_BACKEND_ARCHITECTURE §3.3 | Server HTTP | 5 | Known/unknown error mapping tests; no stack or exception detail in response |
| BE-05 | Route handlers remain thin and domain logic is isolated from Next.js and persistence | PHASE_5_BACKEND_ARCHITECTURE §2, §4 | Backend architecture | 5 | Architecture review; no Firebase/business adapter introduced in Phase 5 |
| BE-06 | Non-idempotent commands and background jobs have retry-safe, durable contracts | PHASE_5_BACKEND_ARCHITECTURE §6–7 | Backend reliability | 5, 6, 8, 10, 11, 12 | Phase 5 policy review; durable persistence/concurrency tests in owning phases |
| BE-07 | Financial/state-changing operations remain server-authoritative | PHASE_5_BACKEND_ARCHITECTURE §5, §9 | Business integrity | 5, 6, 8, 10, 11 | No client-authoritative implementation; owning feature phases test transaction invariants |
| DATA-03 | Durable records have schema versions and safe, restartable migrations | PHASE_6_DATABASE_ARCHITECTURE §8 | Persistence | 6 | Dry-run, checkpoint/restart, validation and recovery evidence in isolated environment |
| DATA-04 | Critical mutations use transactions and actor/operation-scoped idempotency | PHASE_6_DATABASE_ARCHITECTURE §7 | Persistence integrity | 6, 8, 10, 11 | Concurrent retry tests: same key/same hash returns same result; different hash conflicts; no duplicate numbers |
| DATA-05 | Projections are rebuildable and reconcile to authoritative source records | PHASE_6_DATABASE_ARCHITECTURE §5 | Data integrity/reporting | 6, 8, 10, 11 | Rebuild and reconciliation tests match source records |
| DATA-06 | Composite indexes are query-driven and validated outside emulator limitations | QUERY_CATALOGUE §12; PHASE_6_DATABASE_ARCHITECTURE §6 | Query performance | 6, 8–13 | Every deployed composite index maps to a shipped query and passes non-production Firestore validation |
| DATA-07 | Backup and restore are operational prerequisites before real business data | PHASE_6_DATABASE_ARCHITECTURE §10 | Recovery | 6, 14, 15 | Successful isolated restore drill, reconciliation and documented recovery evidence |
| DATA-08 | Archive is default; deletion/TTL follows approved retention and legal/accounting policy | PHASE_6_DATABASE_ARCHITECTURE §9 | Privacy/data lifecycle | 6, 7, 14 | No unapproved TTL/deletion; retention approval and lifecycle tests |
| DATA-09 | Public catalogue/gallery projections are isolated from private source records | PHASE_6_DATABASE_ARCHITECTURE §4.1, §6 | Public data boundary | 6, 7, 9, 13 | Projection minimisation and public/private Rules tests |

## Traceability maintenance

- Add a row when a new requirement is approved.
- Do not delete a row when scope is deferred; update its status/phase with a recorded decision.
- Link implementation PRs and test evidence to the relevant IDs when features are built.
- A requirement is not complete because it is documented or a screen exists; the acceptance evidence must pass.

## Phase 11 finance requirements — current operational scope precedence

**Current authority:** [PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md](PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md). The older formal-invoice/accountant-gated rows below are retained as historical/deferred traceability and are not current implementation permission. Current acceptance must trace order value, order-linked actual payments, partial/full payments, refunds/reversals, expenses, internal statements, management reports/exports, explicit currency/precision, server security and reconciliation. GST/statutory documents/tax calculations/formal accounting are excluded. Owner-stated no-GST/no-accountant status is not a legal conclusion.

| ID | Requirement / outcome | Source specification | Module | New phase(s) | Acceptance evidence / gate |
|---|---|---|---|---|---|
| FIN-01 | Financial operations start 1 January 2027 with zero opening balances by default; no 2026 ledger/customer/order/dues/expense import | PROJECT_REQUIREMENTS; PHASE_11_ARCHITECTURE §2, §4 | Finance start policy | 11 | Test date boundary and zero opening state; owner approval required for any exception |
| FIN-02 | Invoice is issued from an eligible order snapshot and remains immutable; corrections use approved linked documents | DATABASE_SCHEMA §4.1; PHASE_11_ARCHITECTURE §3.1 | Invoicing | 11 | Accountant-approved eligibility/tax rules; immutable snapshot and correction-link tests |
| FIN-03 | Record each payment once; receipt evidences payment; allocations link payments to invoices and support reversals | DATABASE_SCHEMA §4.2–4.3; PHASE_11_ARCHITECTURE §3.2 | Payments/receipts | 11 | No duplicate cash event; partial/split allocation, reversal and reconciliation tests |
| FIN-04 | Prevent over-allocation, over-refund and duplicate concurrent financial mutations | DATA-04; PHASE_11_ARCHITECTURE §4 | Financial integrity | 11 | Concurrent emulator tests and stable idempotent replay/conflict tests |
| FIN-05 | Record expenses with category/date/amount/status/method/supplier/description and optional receipt | PROJECT_REQUIREMENTS; PHASE_11_ARCHITECTURE §3.4 | Expenses | 11 | Expense validation, payment-state and duplicate cash-outflow tests; accountant-approved classifications |
| FIN-06 | Monthly reporting separates invoiced sales, cash collections, dues, refunds, expenses and operational work | PROJECT_REQUIREMENTS; PHASE_11_ARCHITECTURE §3.5 | Reporting | 11 | Accountant-approved date bases; report totals reconcile to source records |
| FIN-07 | Customer statements and PDF/Excel exports are authorized, bounded and reconciled | QUERY_CATALOGUE §8; PHASE_11_ARCHITECTURE §3.5, §5 | Statements/exports | 11 | Access, range/row bounds, export integrity and source-to-output reconciliation tests |
| FIN-08 | Financial calculations, numbering, allocations, refunds and exports are server-authoritative and audited | SECURITY; DATA-04; PHASE_11_ARCHITECTURE §5 | Finance security | 11 | Active-admin, CSRF/Origin, idempotency, transaction, audit and no-client-authority tests |
| FIN-09 | Tax treatment, legal document fields, currency and rounding are not assumed | PHASE_11_ARCHITECTURE §8; DECISIONS D-184 | Accountant gate | 11 | Dated accountant configuration and owner confirmation recorded before implementation |
| FIN-10 | Estimated profit is explicitly labelled and only shown with documented cost inputs/methodology | PROJECT_REQUIREMENTS; PHASE_11_ARCHITECTURE §3.5 | Management reporting | 11 | Formula/input/period shown; UI and export labelling tests; no audited-profit claim |


### Current operational bookkeeping requirements (26 December 2026)

| ID | Requirement / outcome | Source specification | Module | Phase | Acceptance evidence / gate |
|---|---|---|---|---|---|
| FIN-11 | Record accepted order value from the immutable Phase 10 commercial snapshot; do not call it invoiced sales | PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE §3 | Order value | 11 | Source snapshot reference and amount/currency consistency tests |
| FIN-12 | Record each actual payment once against one order; support partial and full payments | PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE §4 | Order payments | 11 | Idempotency, concurrency, actor attribution and payment/order reconciliation |
| FIN-13 | Link refunds to original payment/order; prevent aggregate refunds exceeding the unreversed payment amount | PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE §4 | Refunds | 11 | Concurrent refund cap, reversal lineage and audit tests |
| FIN-14 | Record expenses with approved categories, expense date, amount, currency and optional paid-date/method/reference | PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE §4 | Expenses | 11 | Category/field validation and duplicate cash-outflow prevention |
| FIN-15 | Derive an operational order balance from order value and linked payment/refund events; do not label it a statutory receivable | PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE §3–4 | Order balance | 11 | Exact integer arithmetic and source-to-balance reconciliation |
| FIN-16 | Reports distinguish order value, payments received, refunds, expenses and pending operational work; cash movement is not profit | PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE §4 | Management reports | 11 | Date-boundary, formula, export and reconciliation tests |
| FIN-17 | Internal statements/exports are authorized, bounded and explicitly non-statutory | PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE §5–6 | Statements/exports | 11 | Active-admin, no-store, range/row-bound and label tests |
| FIN-18 | Use INR only and whole-rupee integer amounts (precision 0); reject paise/fractional rupee values without rounding | PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE §3, §9; DECISIONS D-321 | Monetary configuration | 11 | API/schema reject fractional values; exact integer arithmetic and INR-only invariant tests |

GST, statutory/tax invoices, formal receipt issuance, tax calculations/filing, formal accounting classifications and audited profit are excluded from current scope. FIN-01 fresh-start policy remains applicable. The older FIN-02–FIN-10 formal-accounting requirements remain deferred until separately requested and reviewed.
