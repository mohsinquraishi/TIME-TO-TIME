# Time To Time — Decision Register

**Status:** Living decision record  
**Last updated:** 21 December 2026  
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
| D-015 | Keep INR as a provisional display/entry proposal only; formal financial documents and tax calculations remain blocked until accountant confirmation. | Proposed only; accountant gate D-307 remains in force |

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
| D-111 | Hosting product, architecture and region are not selected. Earlier Mumbai Cloud Run and Singapore App Hosting suggestions were not owner-approved. | **Invalidated as a current preference.** Research options and pricing only when deployment phase begins and obtain owner approval. |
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
| D-127 | Store money as integer minor units plus explicit currency code. Currency exponent, GST and formal finance semantics remain accountant-gated. | Accepted storage convention; D-307 remains blocked |
| D-128 | Store exact quantities as integer value + decimal scale + explicit unit code; precision is defined by the owning product/workflow and must not be invented. | Accepted under owner delegation; PHASE_6_DATABASE_ARCHITECTURE §4.3 |
| D-129 | Authoritative source records and append-only events are distinct from rebuildable projections; projections require reconciliation and rebuild procedures. | Accepted under owner delegation; data-model review |
| D-130 | Use bounded server-side Firestore transactions for read-dependent invariants. All reads precede writes; callbacks are deterministic, side-effect-free and safe to rerun. | Accepted under owner delegation; official Firestore transaction guidance reviewed |
| D-131 | Durable idempotency is scoped by server-verified actor context, operation and caller key. Admin commands use the verified admin UID; anonymous public enquiries use a server-issued submission scope. Same key/hash returns original result; different hash conflicts. No TTL until retention is approved. | Accepted under owner delegation; Phase 5 contract refined for public enquiry retries |
| D-132 | Composite indexes are query-driven and minimal. Keep the index manifest empty until implemented screen queries require and validate indexes; emulator success is not index proof. | Accepted under owner delegation; official Emulator limitations reviewed |
| D-133 | Version durable documents and use expand/backfill/validate/contract migrations with dry-run, checkpoints, bounded concurrency and recovery. | Accepted under owner delegation; PHASE_6_DATABASE_ARCHITECTURE §8 |
| D-134 | Archive business records by default. Do not apply TTL or automatic deletion to customer, order, financial, approval or audit records until retention is approved. | Accepted safe default; D-309 retention approval remains blocked |
| D-135 | Require scheduled backups and a successful restore drill before real data; daily cadence is the proposed minimum. Retention duration, activation and spend require approval. | Proposed operational target; D-311/D-309 remain blocked |
| D-136 | The previously tracked asia-south1 value was an unapproved candidate, not a selected region or proof of a database. It has been removed from firebase.json. No permanent region is selected; do not provision until D-310/D-311 are resolved. | Corrected configuration; permanent region/billing remain blocked |
| D-137 | Separate public catalogue/gallery projections from private source records. Public reads remain disabled until Phase 7 rules and Phase 9 publication tests pass. | Accepted under owner delegation |
| D-138 | All privileged Firestore access is server-only. Admin SDK bypasses Firestore Rules; protected data access requires Phase 7 authentication/authorization first. | Confirmed phase boundary; official Firebase Admin/Rules guidance reviewed |


## Verified repository/environment facts

| ID | Fact | Evidence / limitation |
|---|---|---|
| D-201 | Canonical GitHub repository is mohsinquraishi/TIME-TO-TIME | Repository verified |
| D-202 | GitHub write access is available | Repository permissions and current documentation branch operations verified |
| D-203 | The previously tracked Firebase project ID time-to-time-stencil-maker has no owner approval or independently verified source in the project record. | **Invalidated.** Removed from .firebaserc, README and Firebase setup docs; do not use. |
| D-204 | The prior claim that local Firebase CLI initialization selected (default) and asia-south1 is not independently evidenced. | **Invalidated.** No default project alias or Firestore region remains configured. |
| D-205 | A prior document claimed a Firestore database listing returned no databases, but the underlying CLI output is not available for verification. | **Unverified historical claim.** Perform a fresh listing only after the owner supplies an approved project ID. |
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
| D-307 | Currency, GST registration/status, rates, place of supply, invoice/credit/debit note requirements and retention | Accountant confirmation required |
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


## Phase 7 security decisions

| ID | Decision | Status / boundary |
|---|---|---|
| D-139 | Firebase Authentication Email/Password is the only initial administrator sign-in provider; no public registration or customer accounts. | Confirmed project direction; provider enablement remains a manual owner-controlled Firebase setting |
| D-140 | Use Firebase session cookies, verify with revocation checking, and re-read `admins/{uid}` on every protected request. | Accepted Phase 7 architecture default; implementation and tests pending |
| D-141 | Require `active=true`, `role=admin`, verified token email and case-insensitive email match to the allowlist record. | Accepted Phase 7 authorization contract; exact two identities remain owner-blocked |
| D-142 | Use exact Origin validation plus constant-time synchronizer-token CSRF protection for session exchange, logout and later mutations. | Accepted Phase 7 architecture default; implementation/tests pending |
| D-143 | Proposed session maximum 12 hours, recent-auth window five minutes and SameSite=Strict; require Secure production host-only cookies. | Proposed application defaults; owner approval required before production activation |
| D-144 | Default unit tests must exclude all emulator integration suites; dedicated emulator commands require a demo project and both Auth/Firestore emulator hosts. | Required Phase 7 test-isolation invariant; implementation/tests pending |
| D-145 | Keep Firestore client rules default-deny during Phase 7; privileged server access is separately guarded because Admin SDK bypasses Rules. | Confirmed security boundary; emulator proof required before any later rule change |
| D-146 | Do not create, activate, disable or recover the two real admin accounts without owner-supplied verified identities and environment approval. | Blocked owner-controlled action; no credentials or identities inferred |
| D-147 | Do not provision Storage, deploy rules, change IAM, enable billing or create cloud resources as part of repository implementation. | Confirmed phase boundary and owner approval gate |

| D-148 | Pin Firebase Web SDK 13.5.1 and Firebase Admin Node SDK 14.7.0; use exact lockfile dependencies. | Verified against official Firebase release notes dated 14–15 Dec 2026; clean install, build and Auth/Firestore emulator CI passed |
| D-149 | Use Firebase CLI 16.0.1 and Java 25 for Auth/Firestore emulator CI. | Verified against official Firebase CLI 16.0.1 release (17 Dec 2026); emulator CI passed on the pinned toolchain |
| D-150 | Use Zod 4.6.7 and Firebase Rules Unit Testing 6.0.0 for request validation and emulator rules tests. | Accepted implementation dependency choice; exact versions pinned and exercised by passing unit, emulator and production-build CI |

| D-151 | Add `admins.sessionVersion`, hashed per-session records under `admins/{uid}/sessions`, and transactional session-exchange rate-limit fields on the existing admin document. Logout revokes one session; disablement increments the version to invalidate all sessions. | Accepted Phase 7 security design; minimal controlled reopen of Phase 6 `DATABASE_SCHEMA.md`; emulator verification passed |

| D-152 | Both administrator accounts retain equal full-admin roles; no permanent role hierarchy is introduced. Disabling either account requires explicit owner approval and the other active admin as actor. | Confirmed by preserving the two-equal-admin project requirement; operator workflow is implemented but not executed |
| D-153 | Bootstrap, activation and disablement operator scripts are dry-run/approval-gated, use ADC, refuse demo/emulator projects and never create passwords or public routes. | Accepted security implementation; actual execution remains owner-blocked |

| D-154 | Gate CI on `npm audit --audit-level=moderate` after clean lockfile installation. | Verified in CI run #51039826176; npm audit --audit-level=moderate reported 0 vulnerabilities |

| D-155 | Override only `archiver-utils.glob` and `exegesis.glob` to patched `glob` 14.0.6; retain Archiver 7 and the Firebase CLI API surface. | Verified in CI run #51039826176; lockfile resolved patched versions, npm audit reported 0 vulnerabilities and emulator tests passed |

| D-156 | Keep the rate limiter as a Firestore transaction on the existing admin document; verify sequential boundaries in the emulator and require a 25+ request concurrent staging test before production. | Accepted because the parallel emulator test did not provide reliable serialization evidence; a 25+ request non-production Firestore staging test remains mandatory |

| D-157 | Extend the Phase 5 static boundary checker to recognize explicit `server-only` module markers and test transitive client imports. | Accepted minimal Phase 5 file reopen; CI boundary regression passed |

| D-158 | Remove the unsupported Firebase project ID and unapproved Firestore region from tracked configuration. Keep no default CLI alias; require an explicit owner-approved project ID for cloud operations. | Accepted safe correction; no cloud access or provisioning performed |
