# Time To Time — Decision Register

**Status:** Living decision record  
**Last updated:** 26 December 2026  
**Authority:** Project owner for business/infrastructure gates; accountant for tax/accounting decisions.

Use these labels consistently:
- **Confirmed:** explicitly established by the owner or existing project agreement.
- **Proposed:** recommended default; can be refined through normal planning.
- **Verified:** independently checked against a current source or repository/environment evidence.
- **Blocked:** cannot proceed until the named evidence or approval exists.

## Confirmed decisions

| ID | Decision | Status / evidence |
|---|---|---|
| D-001 | Business is Time To Time, GI-sheet manufacturing in Hyderabad, India | Confirmed project requirement |
| D-002 | Products are GI-sheet stencils (0.5–24 in; larger on request; limited designs), motor covers (0.5/1/1.5/2 HP), and custom GI-sheet chimneys (site measurement; Hyderabad only) | Confirmed project requirement |
| D-003 | No customer accounts, logins or customer self-service tracking | Confirmed |
| D-004 | Exactly two initial administrators, owner and father, separate logins, both full administrators | Confirmed |
| D-005 | Fresh operational start 1 January 2027; no 2026 customers/orders/dues/pending payments/expenses imported; opening balances zero unless owner changes this | Confirmed |
| D-006 | Firebase Authentication is selected | Confirmed |
| D-007 | Cloud Firestore is the primary database | Confirmed |
| D-008 | Preserve existing logo and green brand identity; green/white/charcoal are proposed UI colours | Confirmed brand constraint; palette proposed |
| D-009 | Full scope is retained and delivered in controlled phases, with public site/admin/CRM/orders/production/core finance prioritized ahead of DTP/AI/3D | Owner-approved delivery direction |
| D-010 | Adopt the owner-directed dependency-first transition: audit the repository, map and freeze sound work, reconcile documentation, then execute phases sequentially | Confirmed by owner instruction on 9 December 2026 |
| D-011 | Adopt Phase 0 transition/audit followed by 15 delivery phases (1–15), governed by Engineering, Product and Experience acceptance and file ownership/freeze controls | Confirmed by owner approval on 13 December 2026 |
| D-012 | Owner explicitly delegated Phase 1 completion decisions and acceptance to the project assistant on 21 December 2026. Routine product/technical choices may be resolved within confirmed requirements; unverified business facts and accountant/legal, tax, retention, permanent-region and billing decisions remain blocked. | Confirmed by direct owner instruction in the project conversation, 21 December 2026 |

## Phase 1 accepted planning decisions

| ID | Decision | Status / evidence |
|---|---|---|
| D-013 | Accept Phase 1 requirements/system blueprint as the planning baseline; do not treat it as implementation, UX, final schema, tax policy, cloud provisioning or release approval. | Accepted under D-012 delegation on 21 December 2026 after cross-document review; PR #12 |
| D-014 | Keep Asia/Kolkata as the proposed application/reporting timezone pending implementation date-boundary tests; it is not a tax or accounting policy. | Proposed default retained; no change to confirmed business requirements |
| D-015 | Keep INR as a provisional display/entry proposal only; formal financial documents remain blocked until currency and document rules are confirmed. | Proposed only; accountant gate D-307 remains in force. |

## Phase 2 accepted UX decisions

| ID | Decision | Status / evidence |
|---|---|---|
| D-016 | Public navigation is Home, Products, Gallery and Contact/Enquiry; public visitors have no account, cart, checkout or order tracking. | Accepted under delegated owner instruction, 21 December 2026; UX_ARCHITECTURE §4–5 |
| D-017 | Initial public enquiry form uses name, reachable phone/contact number, product category and request description; preferred call/WhatsApp is optional; chimney enquiries include Hyderabad locality/area. No public attachments or exact street address at first contact. | Accepted UX default under delegated authority; UX_ARCHITECTURE §14.1. Uploads remain gated by later security/platform phases. |
| D-018 | Public form success requires server confirmation; reference numbers are server-generated; recoverable errors preserve safe form values and retries must not duplicate records. | Accepted UX contract; UX_ARCHITECTURE §14.1, §14.3 |
| D-019 | Admin navigation uses grouped sidebar on desktop, collapsible sidebar on tablet and accessible drawer on mobile; future modules are hidden until enabled. | Accepted UX default; UX_ARCHITECTURE §14.2 |
| D-020 | Admin dashboard prioritises follow-ups, enquiries, quote decisions, production/quality and fulfilment exceptions; finance KPIs stay hidden until Phase 11 release gates pass. | Accepted UX default; UX_ARCHITECTURE §14.2 |
| D-021 | Media assets default private; publication is an explicit review/approval step. AI 3D assets are presentation-only and cannot be treated as manufacturing CAD. | Accepted UX contract; UX_ARCHITECTURE §15 |
| D-022 | Responsive layout patterns and accessibility interactions are defined in Phase 2; exact visual tokens, typography, breakpoints and component dimensions remain Phase 3 decisions. | Accepted phase boundary; UX_ARCHITECTURE §9, §16 |

## Phase 3 accepted design-system decisions

| ID | Decision | Status / evidence |
|---|---|---|
| D-023 | Adopt `#176B45` as the Phase 3 primary interface green, `#145A3A` hover and `#EAF4EE` tint. This is an accessible UI token, not an assertion of the original logo's exact colour. | Accepted under owner's explicit Phase 3 delegation; DESIGN_SYSTEM §2 |
| D-024 | Use the native system UI font stack, 4 px spacing base, 6/8/12 px radii and restrained elevation. | Accepted under delegation; DESIGN_SYSTEM §3–5 |
| D-025 | Adopt mobile-first breakpoints 640/768/1024/1280 px and 44×44 px preferred interactive targets. | Accepted under delegation; DESIGN_SYSTEM §6–8 |
| D-026 | Use semantic status colours with text/icon reinforcement; never rely on colour alone. | Accepted under delegation; DESIGN_SYSTEM §2, §7–8 |
| D-027 | Preserve the approved original logo unchanged. Do not invent clear-space, minimum-size or recolouring rules until the source asset is verified. | Confirmed constraint; asset remains blocked under D-304 |
| D-028 | Phase 3 design-system specification is the visual contract for Phase 4; no component library is selected or installed in Phase 3. | Accepted under delegation; DESIGN_SYSTEM §11 |

## Phase 4 accepted frontend foundation decisions

| ID | Decision | Status / evidence |
|---|---|---|
| D-029 | Use Next.js App Router, React 19, strict TypeScript and Node.js 24 LTS with a pinned local/CI runtime. | Accepted under owner delegation; Phase 4 CI run #17 passed |
| D-030 | Use CSS Modules and semantic CSS custom properties mapped to Phase 3 tokens; do not adopt Tailwind/shadcn in this foundation. | Accepted under owner delegation; production build passed |
| D-031 | Use npm, exact direct dependency pins and a committed package-lock.json; CI installs with npm ci. | Accepted under owner delegation; committed lockfile and clean npm ci verified |
| D-032 | Use Vitest/Testing Library for component tests and Playwright Chromium for production-build smoke tests. | Accepted under owner delegation; 5 unit/component and 4 browser tests passed |
| D-033 | Keep Phase 4 domain-neutral; no Firebase SDK/Admin SDK, authentication/session, server APIs, domain schemas or business features. | Accepted under owner delegation; static dependency/source review |
| D-034 | Default to React Server Components; use local client state only when interaction requires it; no global state library until justified. | Accepted under owner delegation; architecture review |
| D-035 | Use current ESLint 10.16.0 with eslint-config-next 16.5.3. Next.js officially supports ESLint 10; some bundled plugin peer ranges remain stale and emit npm override warnings, but the lint job passes. Do not downgrade to EOL ESLint 9 or suppress warnings with legacy peer resolution. | Accepted under owner delegation; official Next.js ESLint documentation and CI run #17 |

## Proposed technical decisions

| ID | Decision | Rationale / constraint |
|---|---|---|
| D-101 | TypeScript + React + Next.js App Router | Proposed maintainable full-stack web foundation; verify versions/compatibility at implementation |
| D-102 | Server-only Firebase Admin SDK for privileged operations | Admin SDK bypasses Firestore Rules; enforce server authorization independently |
| D-103 | Firebase session cookies for admin workspace; admins/{uid}.active is authoritative allowlist | Clear server boundary and immediate active-admin check; see ADMIN_AUTH_DESIGN.md |
| D-104 | No custom claims required for initial two-admin release | Avoid relying on potentially stale token claims as sole authorization |
| D-105 | Firestore-generated technical IDs; separate human-readable numbers | Keep identity independent from business numbering |
| D-106 | Server transaction + idempotency for numbering, conversion, allocations, refunds and fulfilment | Prevent duplicates and over-allocation under retries/concurrency |
| D-107 | Integer minor-unit money and explicit currency code; INR proposed | Avoid floating-point errors; confirm currency before financial issuance |
| D-108 | Asia/Kolkata reporting/display timezone proposed | Matches business location; verify configuration and date-boundary tests |
| D-109 | Firebase Emulator Suite, Vitest and Playwright proposed test stack | Test domain, Firebase rules and browser journeys before production |
| D-110 | Firebase Storage proposed for binary assets | Region, access rules, pricing and retention must be reviewed before bucket provisioning |
| D-111 | Firebase Hosting + Cloud Run Mumbai is current hosting candidate; App Hosting Singapore alternative | Current regional research; both require billing/Blaze and owner budget approval |
| D-112 | DTP SVG/Fabric.js, 3D Three.js/R3F, image Sharp/OpenCV are candidates | Select only after technical spikes and compatibility review |
| D-113 | Feature-owned files, shared-service boundaries and phase freeze/change-control are required | Proposed implementation governance; approve folder ownership in Phases 4–5 |

## Phase 5 accepted backend/server decisions

| ID | Decision | Status / boundary |
|---|---|---|
| D-114 | Use Next.js Route Handlers as the common mutation/API boundary; keep handlers thin and do not use Server Actions for initial business mutations. | Accepted and implemented in Phase 5; PR #19 merged and CI runs #29/#30 passed |
| D-115 | Use transport → application service → domain → ports → infrastructure layering; keep domain logic independent of Next.js and Firebase. | Accepted under owner delegation |
| D-116 | Enforce server/client separation with a runtime guard and CI static import-graph checker; do not add a dependency solely for a marker import. | Accepted and implemented; alias, relative and transitive checks passed in CI runs #29/#30 |
| D-117 | JSON body default is 64 KiB; per-route limits may not exceed 1 MiB and must enforce both declared length and streamed bytes. | Accepted under owner delegation |
| D-118 | Use typed API errors, generic unknown-error responses, server-generated request IDs, `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`. | Accepted and implemented; server HTTP tests and CI runs #29/#30 passed |
| D-119 | Define runtime validation through a `safeParse`-compatible schema interface; concrete schemas are added by their owning feature phases. | Accepted under owner delegation |
| D-120 | Require durable actor/operation-scoped idempotency for non-idempotent commands; define at-least-once, idempotent job semantics without selecting a queue provider. | Accepted under owner delegation; persistence implementation belongs to Phase 6+ |
| D-121 | Keep Firebase SDK/persistence in Phase 6 and authentication/authorization/CSRF/session enforcement in Phase 7. | Confirmed phase boundary |
| D-122 | Any Next.js Route Handler using Node APIs explicitly declares the Node.js runtime. | Accepted under owner delegation; checked in route-level review when endpoints are introduced |


## Phase 6 accepted database and persistence decisions

| ID | Decision | Status / evidence |
|---|---|---|
| D-123 | Use Cloud Firestore as the only primary operational database. Independently queried/lifecycle-managed entities use root collections and explicit references; do not embed unbounded histories. | Accepted under owner delegation; PHASE_6_DATABASE_ARCHITECTURE §2–4 |
| D-124 | Use Firestore-generated document IDs as technical identifiers. Human-readable business numbers are separate fields and allocated transactionally; never use them as authorization identifiers. | Accepted under owner delegation; schema and numbering review |
| D-125 | Preserve historical snapshots and exact-version references. Issued/approved records and event ledgers are corrected through new versions, reversals or adjustments, not silent overwrites. | Accepted under owner delegation; DATA_MODEL_REVIEW §3–6 |
| D-126 | Store instants as Firestore Timestamp (UTC) and date-only values as ISO YYYY-MM-DD. Asia/Kolkata remains the proposed display/business-day timezone, subject to boundary tests. | Accepted storage convention; timezone proposal D-014 retained |
| D-127 | Store money as integer minor units plus explicit currency code. Currency exponent and formal finance semantics remain accountant-gated. | Accepted storage convention; D-307 remains blocked |
| D-128 | Store exact quantities as integer value + decimal scale + explicit unit code; precision is defined by the owning product/workflow and must not be invented. | Accepted under owner delegation; PHASE_6_DATABASE_ARCHITECTURE §4.3 |
| D-129 | Authoritative source records and append-only events are distinct from rebuildable projections; projections require reconciliation and rebuild procedures. | Accepted under owner delegation; data-model review |
| D-130 | Use bounded server-side Firestore transactions for read-dependent invariants. All reads precede writes; callbacks are deterministic, side-effect-free and safe to rerun. | Accepted under owner delegation; official Firestore transaction guidance reviewed |
| D-131 | Durable idempotency is scoped by server-verified actor context, operation and caller key. Admin commands use the verified admin UID; anonymous public enquiries use a server-issued submission scope. Same key/hash returns original result; different hash conflicts. No TTL until retention is approved. | Accepted under owner delegation; Phase 5 contract refined for public enquiry retries |
| D-132 | Composite indexes are query-driven and minimal. Keep the index manifest empty until implemented screen queries require and validate indexes; emulator success is not index proof. | Accepted under owner delegation; official Emulator limitations reviewed |
| D-133 | Version durable documents and use expand/backfill/validate/contract migrations with dry-run, checkpoints, bounded concurrency and recovery. | Accepted under owner delegation; PHASE_6_DATABASE_ARCHITECTURE §8 |
| D-134 | Archive business records by default. Do not apply TTL or automatic deletion to customer, order, financial, approval or audit records until retention is approved. | Accepted safe default; D-309 retention approval remains blocked |
| D-135 | Require scheduled backups and a successful restore drill before real data; daily cadence is the proposed minimum. Retention duration, activation and spend require approval. | Proposed operational target; D-311/D-309 remain blocked |
| D-136 | The asia-south1 value in local firebase.json is only a candidate config value, not an approved permanent region or proof of a deployed database. Do not provision until D-310/D-311 are resolved. | Accepted status clarification; permanent region/billing remain blocked |
| D-137 | Separate public catalogue/gallery projections from private source records. Public reads remain disabled until Phase 7 rules and Phase 9 publication tests pass. | Accepted under owner delegation |
| D-138 | All privileged Firestore access is server-only. Admin SDK bypasses Firestore Rules; protected data access requires Phase 7 authentication/authorization first. | Confirmed phase boundary; official Firebase Admin/Rules guidance reviewed |


## Phase 7 delegated security decisions

| ID | Decision | Status / evidence |
|---|---|---|
| D-139 | Use Firebase Email/Password for exactly two pre-provisioned admins; disable end-user self-service account creation/deletion and enable email enumeration protection. No public registration or customer accounts. | Accepted under owner delegation, 22 December 2026; live settings must be verified before production login. |
| D-140 | `admins/{uid}` is the authoritative allowlist; require active=true, role=admin, verified token email matching stored email, and server-side checks on every protected request. | Accepted under owner delegation; implementation and current-route emulator verification passed in PR-head run #51054460649. |
| D-141 | Session-cookie maximum 12 hours; five-minute recent-auth window; production HttpOnly/Secure/SameSite=Strict/Path=/ host-only `__Host-` cookie; exact Origin and double-submit CSRF on state-changing auth routes. | Accepted under owner delegation; implementation and emulator/browser checks passed in PR-head run #51054460649. |
| D-142 | Ordinary logout clears current browser cookie without revoking all devices. Disablement deactivates allowlist, disables Auth user and revokes refresh tokens; each request checks revocation and active status. | Accepted under owner delegation; logout, revocation and fail-closed disablement tests passed in PR-head run #51054460649. |
| D-143 | Keep direct Firestore client reads/writes default-deny throughout Phase 7; public catalogue reads require a separate Phase 9 decision and tests. | Accepted under owner delegation; all three default-deny rules tests passed in PR-head run #51054460649. |
| D-144 | Emulator integration/rules tests never run in default unit suite; explicit demo-project Auth/Firestore emulator config with fail-closed guard only. | Accepted under owner delegation; default-suite isolation and 12 emulator tests passed in PR-head run #51054460649. |
| D-145 | Do not create real admin identities, change live Firebase settings, provision cloud resources or enable billing as part of delegated code work. | Confirmed owner-controlled boundary. |
| D-146 | Keep 10 session exchanges per admin UID per 15 minutes only as secondary session endpoint control, not password brute-force protection. | Accepted under owner delegation; durable concurrent rate-limit test passed in PR-head run #51054460649. |
| D-147 | Pin Firebase CLI 16.0.1 for emulator tooling and use JDK 25 or newer for Firestore emulator execution. | Repository dependency pin is 16.0.1; JDK 25 and Auth/Firestore emulator execution verified in PR-head run #51054460649. |
| D-148 | Retain Firebase CLI 16.0.1 rather than applying an unverified `npm audit fix --force` downgrade. The full dependency graph has seven moderate findings in development-only Firebase CLI transitive dependencies; production dependencies pass the moderate-or-higher audit. Reassess when a compatible patched CLI release is available. | Accepted under owner delegation, 22 December 2026; PR-head CI run #51054460649 verified the production dependency audit and high/critical full-tree gate. No production dependency vulnerability was reported by the separate production audit. |


## Phase 8 — shared business platform decisions

| ID | Decision | Status |
|---|---|---|
| D-149 | Private business records are accessed only through Node.js Route Handlers guarded by the Phase 7 active-admin session wrapper; browser clients never query Firestore directly. Firestore Rules remain default-deny. | Accepted under owner delegation for Phase 8; verify every route and emulator test. |
| D-150 | Use root collections for independently queried customer, contact, location, enquiry, communication, activity, attachment-metadata, idempotency and counter records; keep histories/events append-only and avoid unbounded arrays. | Accepted under owner delegation, aligned with Phase 6 logical model. |
| D-151 | Require an actor/operation/Idempotency-Key digest and canonical request hash for every Phase 8 create mutation. Same key/hash replays original result; same key/different hash returns conflict. No TTL/cleanup until retention approval. | Accepted under owner delegation; verify transaction replay/conflict tests. |
| D-152 | Implement a generic transaction-scoped reference counter with explicit caller-supplied series and year. Do not activate customer, enquiry or financial number formats until the owning phase has approved them. | Accepted under owner delegation; verify concurrent emulator allocation and no decrement/reuse. |
| D-153 | Write an append-only activity event and audit event atomically with each Phase 8 business mutation. Keep audit payloads free of credentials, session material and unnecessary PII. | Accepted under owner delegation; verify atomicity and append-only behavior. |
| D-154 | Phase 8 admin navigation exposes only Dashboard, Customers and Enquiries as enabled modules. Future modules are omitted/clearly unavailable until their owning phase. | Accepted under owner delegation; verify route guards and responsive browser tests. |
| D-155 | Phase 8 implements private attachment metadata/associations only. Binary upload, scanning, download URLs and Storage provisioning remain Phase 13/15. | Accepted safe boundary; no arbitrary object path or URL exposed. |
| D-156 | Shared list APIs use default page size 25, maximum 100, stable cursor pagination and normalized exact-phone/name-prefix search; never use offsets or unbounded collection reads. | Accepted under owner delegation; verify cursor and query tests. |
| D-157 | Contacts and locations are separate customer-owned documents. Server transactions enforce at most one active primary contact and one active default location; no automatic customer deduplication/merge in Phase 8. | Accepted under owner delegation; full duplicate review/merge remains Phase 10. |
| D-158 | Extend the shared API wrapper to forward optional Next.js dynamic route context to guarded handlers. Keep authentication, CSRF, request IDs and safe errors unchanged; add regression coverage. | Accepted under owner delegation; Phase 5/7 shared-file reopening recorded and tested. |
| D-159 | Follow-up due instants are stored as UTC Firestore Timestamps and displayed in the business timezone `Asia/Kolkata`; browser date-time inputs are interpreted with the fixed India offset. | Accepted under owner delegation; business operates in Hyderabad; boundary test required. |
| D-160 | Rescheduling a follow-up is append-only: mark the prior record `rescheduled`, link `rescheduledToId`, and create a new scheduled record with `rescheduledFromId`; never overwrite dueAt or erase history. | Accepted under owner delegation; transaction and lineage tests required. |
| D-161 | Follow-up reminders are in-app dashboard/detail queue items only in Phase 8; do not send automatic WhatsApp, SMS, email or external notifications. | Accepted; external messaging remains out of scope and requires later explicit approval. |

| D-162 | Phase 9 public catalogue content is typed and source-controlled; no public CMS or dynamic publication workflow is introduced. Publish only the three confirmed product categories and facts. | Accepted under owner delegation; content invariant tests required. |
| D-163 | Until owner-approved assets/details are supplied, do not publish a recreated logo, stock/AI/placeholder product images, phone/WhatsApp links, address or map. Render the business name as plain text (not a logo) and show an honest gallery empty state; the enquiry form is the available contact route. | Accepted safe publication boundary; logo/photos/contact details remain blocked by D-302–D-304. |
| D-164 | Public website enquiries use a separate server-only intake command that writes the existing Phase 8 `enquiries` collection with source forced to `website`, status `new` and actor sentinel `public:website`. Do not create customer, quote, order, payment or assignment records automatically. | Accepted under owner delegation; emulator tests verify data contract and atomic audit/activity. |
| D-165 | Public intake requires exact same-origin Origin, JSON-only bounded body, strict validation, durable idempotency, honeypot and minimum dwell heuristic. Use durable per-client 5 submissions / 15-minute rate limit with HMAC address digest; never persist raw IP or request body in logs. | Accepted security default; tests required. |
| D-166 | Client IP is resolved only from the explicitly configured trusted proxy chain; configure `PUBLIC_ENQUIRY_TRUSTED_PROXY_HOPS` only after production ingress topology and direct-origin access are verified. Production fails closed with 503 if configuration/address is unavailable or malformed; non-production alone may use a loopback fallback. Never trust arbitrary XFF/forwarded values. | Accepted fail-closed approach; production proxy topology remains Phase 15 gate. |
| D-167 | HMAC rate-limit secret is server-only `PUBLIC_ENQUIRY_RATE_LIMIT_SECRET` (minimum 32 characters); rate-limit records use TTL expiry. Do not commit the secret. Configure secret and Firestore TTL only during approved deployment; production intake remains disabled until TTL policies are verified active and `PUBLIC_ENQUIRY_TTL_READY=true`. | Accepted security/privacy control; live secret/TTL deployment remains Phase 15 gate. |
| D-168 | Phase 9 does not add external analytics, tracking, CAPTCHA provider, remote fonts/images, public Firestore rules, file upload, customer login or order checkout. | Accepted scope boundary; any addition requires a later reviewed decision. |


## Verified repository/environment facts

| ID | Fact | Evidence / limitation |
|---|---|---|
| D-201 | Canonical GitHub repository is mohsinquraishi/TIME-TO-TIME | Repository verified |
| D-202 | GitHub write access is available | Repository permissions and current documentation branch operations verified |
| D-203 | Dedicated Firebase project ID is time-to-time-stencil-maker | Previously verified in Firebase CLI/Console |
| D-204 | Local Firebase CLI initialization selected default database and asia-south1 | Local config and prior user CLI output; not proof of cloud DB |
| D-205 | Last recorded Firestore database listing returned no databases | Prior CLI output; recheck before provisioning |
| D-206 | Repository Firestore rules are default-deny | Current tracked rules file inspected |
| D-207 | Main contains the accepted Phase 4 frontend foundation and Phase 5 generic backend/server foundation; PR #8's Firebase/auth/server scaffold remains unmerged and unverified | PR #16 and PR #19 merges; Phase 5 PR-head CI #29 and post-merge main CI #30 passed; no Firebase persistence/authentication or business modules are merged |
| D-208 | PR #8 is an open draft with 56 changed files and no reported CI checks | PR metadata and head status inspected 9 December 2026 |

## Blocked owner/accountant/infrastructure decisions

| ID | Decision needed | Why blocked |
|---|---|---|
| D-301 | Exact owner/father admin identities and emails | Must not invent account identities |
| D-302 | Public phone and WhatsApp numbers | Owner must approve publication |
| D-303 | Verified shop address/map pin | Owner's listing must be checked before publishing |
| D-304 | Final logo and approved product photographs | Need original approved assets/usage permission |
| D-305 | Product prices, descriptions, quotation terms and additional specifications | Owner-supplied facts required |
| D-306 | Chimney measurement checklist, units and quality criteria | Manufacturing-critical; must reflect actual shop process |
| D-307 | Required finance configuration: currency/exponent, document requirements, rounding, receipt/advance/allocation/refund/expense treatment, reporting dates/semantics, numbering and retention | Accountant/owner confirmation required feature by feature. |
| D-308 | Any non-zero opening balances | Owner must explicitly override zero-opening baseline |
| D-309 | Customer record retention/anonymisation policy | Legal/accounting retention review required |
| D-310 | Permanent Firestore region and default Google Cloud resource-location dependency | Verify live Firestore database list, App Engine/default-resource location dependency, latency, availability, Storage/hosting compatibility and regional pricing; database location cannot be changed after provisioning |
| D-311 | Billing account/Blaze upgrade and spend budget | Cloud Run/App Hosting require billing configuration; no paid resources without approval |
| D-312 | Storage bucket location and backup/retention | Region dependency, cost and recovery review |
| D-313 | Final production hosting topology/domain | Latency, cost, IAM, deployment and rollback tests needed |
| D-314 | Recovery point objective (RPO) and recovery time objective (RTO) | Owner must approve acceptable data-loss and downtime targets before production use; do not infer from a proposed daily backup schedule |

## Change control

- Do not silently turn a Proposed decision into Confirmed.
- Routine library/version choices may be made during implementation after compatibility review.
- Any change to confirmed business workflows, customer access, two-admin scope, financial/tax behaviour, permanent region, billing, security boundary or data-retention policy requires explicit owner/professional approval as appropriate.
- Every material decision change must update this register, MASTER_PROJECT_PLAN.md and affected detailed documents.

| D-169 | The public form displays a factual data-use note: submitted contact details are recorded as an enquiry for the team to review/respond. Do not invent retention, third-party sharing, legal rights or privacy-policy claims; a formal privacy notice requires owner/legal review before public launch. | Accepted safe-copy boundary; formal notice remains a release gate. |

## Phase 10 delegated technical decisions (accepted for implementation)

| ID | Decision | Status / boundary |
|---|---|---|
| D-170 | Phase 10 remains finance-free: quotation values are commercial quote data only; no invoice, receipt, payment allocation, refund, expense or financial reporting is created. | Accepted scope boundary; Phase 11 owns finance. |
| D-171 | Every quote requires an explicit three-letter currency code entered by an admin; no default currency is assumed. Quote amounts use decimal-safe server arithmetic and no tax calculation. | **Superseded by owner decision D-322:** project-wide currency is INR only, whole rupees, precision 0. Phase 10 compatibility update is required; see backlog and freeze register. |
| D-172 | Issued quote versions and approval/rejection records are immutable; revision creates a new version; every decision identifies the exact version. | Accepted technical integrity control. |
| D-173 | Conversion from an approved quote version to an order is explicit, idempotent and one-time. | Accepted and verified by concurrent conversion emulator tests. |
| D-174 | Stencil design cannot start until the exact quote version is approved and an admin records payment confirmation. This is an operational attestation only, not a payment ledger or receipt. | Accepted workflow guard; Phase 11 records actual payments. |
| D-175 | Chimney manufacturing requires a completed, versioned site measurement whose recorded city is Hyderabad. | Accepted enforcement of confirmed Hyderabad-only workflow; no dimensions/tolerances are invented. |
| D-176 | Motor-cover transport for orders above 10 units is optional, manually recorded and customer-paid; collection remains normal. No Porter integration or availability promise. | Accepted implementation of confirmed workflow. |
| D-177 | Fulfilment records are immutable and quantity-based; transactions reject quantities above ordered less cancelled less already fulfilled. | Accepted data-integrity control. |
| D-178 | Customer merge requires preview and explicit confirmation, is audited and limited to 100 related references in one transaction. Larger or unsupported cases fail closed for reviewed migration. | Accepted safe technical bound; source customer remains a merged tombstone. |
| D-179 | Human-readable customer, quote and order references, quote validity and legal terms have no defaults until approved. Use internal Firestore IDs only; do not activate any reference counter for business records before owner approval. | Accepted safe default; D-152 governs counter non-activation. |
| D-180 | Product-specific production stage graphs and quality rework are enforced on the server; clients cannot set aggregate order status. | Accepted and verified by transition and quality/rework emulator tests. |
| D-181 | No manufacturing dimensions, tolerances, material grades, quality checklist or chimney measurement checklist are invented; admins record actual measured/verified values. | Confirmed constraint from master project scope. |
| D-182 | Production completion and fulfilment are distinct. Partial fulfilment is recorded independently and does not complete unfinished items/orders. | Accepted enforcement of confirmed workflow. |

These decisions delegate routine technical implementation within the confirmed project requirements. They do not approve prices, currency defaults, commercial/legal text, tax, finance, retention, infrastructure, customer consent or unverified manufacturing specifications.


## Phase 11 planning decisions (proposed/safe constraints; no finance activation)

| ID | Decision | Status / boundary |
|---|---|---|
| D-183 | Phase 11 may complete requirements, architecture, workflow, data-contract, security, query and test planning before accountant confirmation; implementation and final acceptance remain blocked until the written accountant/owner configuration is recorded. | Accepted safe sequencing decision; no finance code or issuance authorized. |
| D-184 | Do not assume INR, tax registration, rates, place-of-supply, tax treatment, tax-inclusive pricing, rounding or legal invoice fields. | Confirmed no-invention constraint; accountant/owner gate. |
| D-185 | Preserve the 1 January 2027 financial start and zero opening balances; import no 2026 financial/customer/order/dues/expense records unless the owner explicitly changes the policy. | Confirmed baseline; any change requires explicit owner approval and migration design. |
| D-186 | Finance numbering formats TT/QTN/YYYY/NNN, TT/INV/YYYY/NNN, TT/REC/YYYY/NNN and TT/EXP/YYYY/NNN remain proposed and must not be activated before owner approval and server-side uniqueness controls. | Proposed formats; not activated. |
| D-187 | Treat issued invoices, recorded payments, allocations, receipts, refunds and adjustments as immutable source records; use linked reversals/adjustments and rebuildable projections. | Proposed Phase 11 integrity baseline, aligned with Phase 6 logical schema; implementation tests required. |
| D-188 | A receipt evidences an existing payment and never creates a second cash event; invoice sales and cash collections are separate report measures. | Proposed Phase 11 accounting-integrity baseline; accountant must confirm report semantics. |

## Phase 11 delegated owner decision — finance document formats (24 December 2026)

| ID | Decision | Status / boundary |
|---|---|---|
| D-318 | Approve the proposed human-readable formats `TT/QTN/YYYY/NNN`, `TT/INV/YYYY/NNN`, `TT/REC/YYYY/NNN` and `TT/EXP/YYYY/NNN` under the owner's explicit delegation to resolve routine project decisions. This approves format shape only; it does not activate numbering or approve sequence gaps, reset rules, cancellation handling, retention, legal document fields or accounting treatment. Server-side unique allocation and accountant confirmation of sequence/retention rules remain mandatory before issuance. | **Withdrawn by the owner on 24 December 2026; superseded by D-319. This approval is no longer valid and must not be relied upon.** |
| D-319 | Withdraw D-318's delegated approval of the proposed finance document-number format shapes. The formats `TT/QTN/YYYY/NNN`, `TT/INV/YYYY/NNN`, `TT/REC/YYYY/NNN` and `TT/EXP/YYYY/NNN` are proposed only, are not owner-approved and must not be activated or represented as approved. Obtain explicit owner approval before implementation/activation; accountant confirmation of sequence gaps, cancellation, retention and applicable document rules remains separately required. | **Confirmed owner instruction, 24 December 2026.** |

## Phase 11 owner clarification — GST deferred until needed (24 December 2026)

| ID | Decision | Status / boundary |
|---|---|---|
| D-317 | Defer GST-specific functionality and tax-rule configuration as an optional, separately activatable capability until the business actually needs to use GST. Keep the architecture extensible for later enablement. Do not assume GST registration, GSTIN, tax rates, HSN/SAC, place-of-supply treatment or legal invoice fields. When activation is requested, obtain the accountant's written rules and owner approval, configure and test them before issuing any GST-bearing document. | Confirmed owner direction, 24 December 2026. This defers GST-specific functionality; it does not approve tax calculations or override accountant approval for any financial rule needed by the currently scoped finance features. |


## Phase 11 owner clarification — operational bookkeeping scope (26 December 2026)

| ID | Decision | Status / evidence |
|---|---|---|
| D-320 | The owner states Time To Time is a small business, is not GST-registered and has no accountant. The absence of an accountant is not a blanket blocker for internal operational bookkeeping. Current Phase 11 scope is limited to order values, actual order-linked payments (partial/full), refunds/reversals, expenses, internal activity statements and management reports/exports. GST, statutory/tax invoices, formal receipt issuance, tax calculations/filing, accounting classifications and audited profit remain excluded. This statement is not independent legal/tax verification or an exemption determination. | Confirmed owner statement and scope direction, 26 December 2026. See PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md. |

D-320 does not approve a currency or minor-unit exponent. The owner subsequently confirmed INR only, whole rupees, precision 0 and no paise/fractional rupee amounts under D-321. D-322 extends this currency decision to Phase 10 quotations and order snapshots. D-319 remains in force; no proposed financial document-number format is approved or active.

| D-321 | Use Indian rupees (INR) only for Phase 11 operational bookkeeping, with whole-rupee amounts and zero decimal places. Paise and fractional rupee values are unsupported; reject them at validation boundaries and never silently round. No multi-currency support in the current scope. | Confirmed owner decision, 26 December 2026 (“only rupees”). |
| D-322 | Apply the owner-confirmed INR-only, whole-rupee (precision 0) rule project-wide to quotations, accepted order snapshots and Phase 11 operational monetary records. Do not offer per-record currency selection or accept paise/fractional rupees. This supersedes D-171's per-quote currency entry rule. Reopen Phase 10 currency-dependent implementation and tests minimally; preserve all unrelated accepted Phase 10 behaviour and run full regression. | Confirmed owner decision, 26 December 2026; implementation compatibility work required and not yet verified. |
