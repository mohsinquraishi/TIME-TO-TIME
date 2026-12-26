# Time To Time — Phase-Based Backlog

**Status:** Reorganised under the owner-approved roadmap; item-level implementation status remains subject to verification  
**Last updated:** 24 December 2026  
**Rule:** A backlog item is not complete until its owning phase acceptance evidence is recorded.

## Phase 0 — Repository transition and audit
- [x] Confirm canonical repository identity and connected write permissions.
- [x] Inspect current main tree and relevant draft pull requests.
- [x] Preserve the earlier static audit and known findings.
- [x] Establish approved roadmap, file ownership and freeze/hold registers.
- [x] Reconcile phase references and verify relative links in the nine updated planning/governance documents.
- [x] Correct the requirements traceability matrix's stale phase assignments to match the approved Phase 0 + 15-phase roadmap.
- [x] Verify relative Markdown links across all current project documents; historical audit documents remain explicitly historical.
- [x] Map every tracked main file and every changed path in PR #8 and PR #10 to one primary owning phase.
- [x] Record shared-file dependencies; static audit found no duplicate business feature implementations (no business modules exist yet).
- [x] Owner-directed review/acceptance and merge of documentation-only transition PR #11 (`ca7f0f17625735e7018a7bc7852813b61b37dec2`).
- [ ] Confirm local checkout synchronization before any local runtime test work (environment prerequisite for later runtime verification; not a Phase 0 static-audit acceptance item).

## Phase 1 — Product requirements and system blueprint
- [x] Reconcile all confirmed business requirements into one traceable product baseline.
- [x] Define actors, permissions, module boundaries and cross-module workflows.
- [x] Define domain invariants and acceptance criteria for each module.
- [x] Map public, admin and specialist product journeys to the module plan.
- [x] Record owner/accountant/infrastructure gates and unresolved facts.
- [x] Cross-review detailed requirements, architecture, schema, query, security/authentication and deployment research documents for contradictions.
- [x] Extend requirement-to-acceptance traceability for missing workflow, finance, privacy, media and experience requirements.
- [x] Correct literal newline formatting defects in the planning documents.
- [x] Record delegated owner acceptance and Phase 1 Engineering/Product/Experience planning gates.
- [x] Freeze accepted Phase 1 planning outputs; preserve later-phase documents as proposals until their owning phases.

## Phase 2 — UI/UX and experience architecture
- [x] Review PR #10 UX architecture proposal against accepted Phase 1 requirements; exclude its stale Phase 1 status/roadmap updates.
- [x] Adopt the UX architecture under Phase 2 ownership and correct its phase/status metadata.
- [x] Define public sitemap, product enquiry journeys and minimal public enquiry-form behaviour.
- [x] Define two-admin navigation, functional screen inventory, daily workflows and exception paths.
- [x] Specify DTP Studio, media and 3D high-level interaction journeys without implementing them early.
- [x] Specify loading, empty, validation, error, success, offline, conflict and confirmation states.
- [x] Specify responsive navigation/layout behaviour and WCAG 2.2 AA interaction requirements.
- [x] Create structural low-fidelity wireframes for public, admin and specialist screens.
- [x] Define task-based usability scenarios and later accessibility verification criteria.
- [x] Record Phase 2 decisions, file ownership/freeze and delegated Engineering/Product/Experience acceptance.

## Phase 3 — Design system and visual specification
- [x] Review Phase 2 UX architecture, wireframes and acceptance criteria as design inputs.
- [x] Inspect canonical repository for the approved Time To Time logo; preserve D-304 as blocked because no approved source asset/native colour reference is present.
- [x] Define semantic green/neutral/status colour tokens and calculate key contrast ratios.
- [x] Define typography, spacing, sizing, layout, shape, elevation and responsive breakpoint tokens.
- [x] Specify public/admin buttons, inputs, forms, cards, tables, navigation, dialogs/drawers, status, notifications and feedback states.
- [x] Specify keyboard/focus, touch targets, contrast, zoom/reflow, reduced motion and non-colour status cues.
- [x] Define implementation handoff and Phase 3 file ownership/freeze boundaries.
- [x] Record delegated decisions D-023–D-028 and Phase 3 Engineering/Product/Experience acceptance.
- [x] Complete static documentation/consistency review; no application code or runtime conformance is claimed.
- [ ] Verify original logo/native brand colours with owner before public brand asset publication (D-304; blocked owner input, not a Phase 3 specification blocker).


## Phase 4 — Frontend architecture and foundation
- [x] Review PR #8 scaffold against accepted Phase 2/3 contracts; retain it as an unmerged candidate and do not merge as-is.
- [x] Reuse only the frontend foundation direction; exclude Firebase/auth/session/server and business feature code from Phase 4.
- [x] Define App Router public route group and reserve the admin route boundary for Phases 7–8.
- [x] Define feature/component/lib import boundaries and Server Component default.
- [x] Select Node 24 LTS, Next.js App Router, React 19, strict TypeScript and CSS Modules with Phase 3 tokens.
- [x] Establish generic Button, TextField, Card and Notice primitives with accessible contracts.
- [x] Establish Vitest/Testing Library component tests and Playwright production-build smoke tests.
- [x] Add GitHub Actions frontend CI workflow for install, lint, typecheck, unit, build and browser checks.
- [x] Generate and commit exact dependency lockfile; clean npm ci verified.
- [x] Verify ESLint, TypeScript, five component tests and production build in CI.
- [x] Verify Chromium and four Playwright browser smoke tests in CI.
- [x] Review CI findings and resolve the ESLint major-version/peer-range choice; use supported ESLint 10 with the known Next plugin peer metadata warnings documented.
- [x] Simplify CI to read-only permissions and npm ci only; final PR-head checks passed in CI run #18 and post-merge main checks passed in CI run #19.
- [x] Record Phase 4 Engineering/Product/Experience acceptance under delegated owner authority; merge PR #16 and verify main SHA `d7568eff95429f5b71bd79de55ec47e57313c62e` with passing main CI run #19.


## Phase 5 — Backend and server architecture
- [x] Define Route Handler, service/domain/ports and server-only boundaries.
- [x] Reconcile the duplicate Cloud Firestore bullet in `docs/ARCHITECTURE.md`.
- [x] Define bounded JSON validation, typed error contracts and request-size limits.
- [x] Define request IDs, safe structured logging fields, idempotency and retry/job contracts.
- [x] Define server-authoritative state changes and financial boundaries without implementing finance early.
- [x] Implement common server request context, JSON parsing, error mapping and Route Handler wrapper.
- [x] Add static client/server import-boundary check and negative/positive tests.
- [x] Add the server-boundary check to CI without changing dependencies or the lockfile.
- [x] Pass final PR-head lint, typecheck, unit tests, production build and Playwright smoke tests (PR #19 CI run #29).
- [x] Merge PR #19 to canonical `main` as `f370cada41620cd5328673e1b9bcfc48e0717fdb` and verify post-merge main CI run #30.
- [x] Record Phase 5 Engineering/Product/Experience acceptance under delegated owner authority; freeze Phase 5 implementation files after merge and CI verification.

## Phase 6 — Database and persistence architecture
- [x] Review and accept Firestore logical schema, collection ownership and relationship model; keep deployed schema status explicitly separate.
- [x] Define historical snapshots, immutable/versioned records, append-only events and rebuildable projections.
- [x] Define money, exact quantity, timestamp and date-only field representations without inventing currency/tax/manufacturing precision.
- [x] Review the screen-driven query catalogue, bounded cursor pagination and index governance; retain an empty composite-index manifest until implemented queries require indexes.
- [x] Define transaction read/write order, retry-safe callbacks, sequential counters, actor/operation-scoped idempotency and concurrency handling.
- [x] Define schemaVersion and restartable expand/backfill/validate/contract migrations.
- [x] Define archive-first retention and keep TTL/deletion blocked pending legal/accountant/owner approval.
- [x] Define scheduled-backup target, restore runbook and non-production restore-drill gate; do not activate paid features without approval.
- [x] Reconcile local asia-south1 config with blocked permanent-region decision; no database, billing, indexes, backups or production data provisioned.
- [x] Cross-review schema, data-model, query, requirements, traceability, decision, ownership and freeze records.
- [x] Pass Phase 6 PR-head CI run #45, complete changed-file review, merge PR #21 and verify post-merge main CI run #46; record formal acceptance.

## Phase 7 — Authentication, authorization and security
- [x] Inspect main, Phase 6 boundary, Firestore rules, CI and PR #8 candidate files/metadata.
- [x] Reconcile admin identity/session design with current Firebase and Next.js official guidance.
- [x] Define threat boundaries, allowlist checks, session/CSRF/Origin, logout/revocation, provisioning and Storage security boundaries.
- [x] Record delegated technical defaults D-139–D-148 and retain owner-controlled identity/live-cloud gates.
- [x] Define Engineering/Product/Experience acceptance and emulator isolation requirements.
- [x] Fix emulator test isolation in the Phase 7 implementation: default suite excludes integration/rules tests; explicit suite has a fail-closed demo-project guard.
- [x] Pin Firebase CLI 16.0.1 and Firebase/Auth dependencies; generate and commit exact package lock; clean npm ci, high/critical audit and production moderate-or-higher audit passed in PR-head run #51054460649. Seven moderate findings remain in development-only Firebase CLI transitive dependencies; no forced downgrade applied.
- [x] Implement lazy server-only Firebase Auth/Admin initialization and bounded session exchange; verified in final PR-head CI.
- [x] Implement shared active-admin guard, protected admin page and reusable protected API wrapper with mutation CSRF/Origin checks.
- [x] Implement CSRF/Origin, secure cookies, logout, recent-auth/revocation checks, admin disablement and audit.
- [x] Pass 12 isolated Auth/Firestore emulator tests for rules, provisioning cap, session lifecycle, protected API, concurrent rate limit and disablement on run #51054460649.
- [x] Add bounded read-only emulator CI job; pass clean install, lint, strict typecheck, server/client boundary checks, 36 unit/component tests, production build, 6 Playwright tests and 12 Auth/Firestore emulator tests on run #51054460649.
- [x] Add tracked-file credential-pattern scan; pass production dependency audit at moderate severity. Temporary write-enabled lockfile bootstrap workflow was removed after lock generation.
- [x] Mark PR #25 ready, merge as `d4a9c5427fba73a7c10c377cd39e31d177d7531e`, pass post-merge main CI run #51055180328 and record formal Phase 7 acceptance evidence.
- [ ] Verify live Firebase Auth settings and provision the two real identities under owner control before production login (owner-controlled production setup gate; not a blocker to repository Phase 7 acceptance).

## Phase 8 — Shared business platform
- [x] Audit canonical main, Phase 5/6/7 boundaries, schema/query contracts and Phase 8 ownership before implementation.
- [x] Define Phase 8 architecture, collection ownership, API boundaries, invariants and acceptance criteria.
- [x] Record delegated technical decisions D-149–D-161; preserve region, billing, retention and storage approval gates.
- [x] Implement protected admin shell and navigation (Dashboard, Customers, Enquiries only).
- [x] Implement server-only Firestore customer/contact/location services and guarded APIs.
- [x] Implement internal enquiry and customer/enquiry communication records; no public intake.
- [x] Implement append-only activity/audit history with atomic attribution.
- [x] Implement durable retry-stable idempotency and generic transaction-safe reference counters.
- [x] Implement private attachment metadata contract only; no binary upload/download.
- [x] Implement bounded cursor pagination for customer/enquiry lists, nested histories and attachment metadata; normalized customer search.
- [x] Implement in-app follow-up scheduling, due/overdue dashboard queue, completion outcomes, Asia/Kolkata time handling and immutable reschedule lineage; no external messages.
- [x] Final PR-head CI #51089417294 passed: 37 unit/component, 7 Playwright and 26 Auth/Firestore emulator tests; lint, strict typecheck, production build, clean install, dependency audits, credential scan and server/client boundary checks passed.
- [x] Merge PR #26 as `02c8767ff0da7b30686f4f0ab88304a3a2ad80ef`; post-merge main CI #51089968164 passed.
- [x] Complete Phase 8 file ownership/freeze records and formal acceptance.

## Phase 9 — Public website and enquiry intake
- [x] Audit the merged Phase 4–8 route, data, server, auth and design foundations before implementation.
- [x] Define public routes, content source, product facts, public/private data boundary and enquiry command contract.
- [x] Record delegated decisions D-162–D-169; keep unapproved assets/contact details and deployment-specific ingress/secret/TTL as explicit gates.
- [x] Define Engineering, Product and Experience acceptance criteria and verification matrix.
- [x] Implement responsive home, product index and three product detail pages using one typed public catalogue.
- [x] Implement gallery route with an honest empty state until approved assets are available.
- [x] Implement accessible contact/enquiry form with category preselection, data-use note, validation, busy, success and recoverable error states.
- [x] Implement server-only public intake into Phase 8 enquiries, forced Website source, public actor, atomic activity/audit and durable idempotency.
- [x] Implement same-origin, bounded JSON, strict validation, trusted-proxy client IP resolution, HMAC durable rate limit, honeypot and minimum-dwell controls.
- [x] Require verified production trusted-proxy, server-only HMAC secret and Firestore TTL readiness before enabling intake.
- [x] Show website-submitted contact details in protected admin enquiry list/detail without exposing private data publicly.
- [x] Add public route, schema, catalogue, rate-limit, emulator and browser regression tests; preserve Firestore default-deny.
- [x] Pass PR-head CI #51351801895: 65 unit/component, 15 Playwright and 30 Auth/Firestore emulator tests; lint, strict typecheck, production build, clean install, dependency audit gates, credential scan and server/client boundary checks passed.
- [x] Merge PR #27 to canonical main as `6201580fb8aef7aac289cfa3d4dd30a5bcb9c56a`; post-merge main CI #51352324740 passed.
- [x] Complete Phase 9 acceptance, ownership and freeze records.

**Current phase:** Phase 11 — operational bookkeeping. Planning scope is clarified; implementation is not started. Currency is confirmed as INR whole rupees (precision 0); payment-method and reporting date/timezone defaults remain open. Phase 10 is accepted and frozen.

## Phase 10 — CRM, quotations, orders and production

- [ ] **Owner-approved currency change D-322:** reopen Phase 10 currency-dependent quote/order implementation and tests; remove per-quote currency entry; enforce INR whole-rupee amounts (precision 0); reject fractional values without rounding; verify order snapshots and Phase 11 interoperability; run full Phase 10 regression. Preserve all unrelated accepted Phase 10 behaviour.
- [x] Audit Phase 8/9 customer, enquiry, admin, persistence, audit and security contracts before extension.
- [x] Define Phase 10 architecture, domain boundaries, lifecycle invariants, API families and Engineering/Product/Experience acceptance.
- [x] Record delegated technical decisions D-170–D-182; keep currency defaults, commercial terms, manufacturing facts and finance/tax outside assumptions.
- [x] Implement explicit customer duplicate review and bounded, auditable merge.
- [x] Implement enquiry linking, assignment, status transition graph and closure reasons with append-only history.
- [x] Implement versioned quotations, manual currency entry, decimal-safe line/discount/charge arithmetic, issue/expiry and exact-version approval/rejection.
- [x] Implement explicit idempotent approved-quote-to-order conversion with immutable customer/specification snapshots.
- [x] Implement mixed-category order items, cancellation and versioned specification change requests.
- [x] Implement stencil feasibility and approval/payment-attestation gate before design.
- [x] Implement motor-cover HP validation, collection default and manual customer-paid bulk transport recording above 10 units.
- [x] Implement Hyderabad chimney site visits and immutable versioned measurements; gate manufacturing on completed measurement.
- [x] Implement product-specific production transitions, actor/reason history, quality checks and rework.
- [x] Implement transaction-safe partial fulfilment and prevent over-fulfilment under concurrent requests.
- [x] Add protected CRM, Quotes, Orders and Production screens and responsive progressive forms.
- [x] Add unit, Auth/Firestore emulator and browser regression tests for every workflow and invariant.
- [x] Complete Phase 10 ownership/freeze records, PR #28 squash merge and successful post-merge main CI.

## Phase 11 — Finance and reporting (operational bookkeeping)

- [x] Audit main and verify no finance application source, API, screens, finance tests, collections or indexes exist.
- [x] Record the owner's statement that the business is not GST-registered and has no accountant; do not infer exemption or legal compliance.
- [x] Define current internal operational bookkeeping scope and explicit statutory/tax exclusions in PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md.
- [x] Preserve 1 January 2027 fresh start, zero opening balances and no 2026 ledger imports.
- [x] Preserve Phase 7 server-side authorization, Firestore default-deny, idempotency and append-only audit requirements.
- [x] Obtain owner confirmation of currency and precision: INR only, whole rupees, precision 0; paise/fractional rupees unsupported.
- [ ] Confirm operational payment methods and reporting timezone/date-boundary defaults.
- [ ] Reconcile the Phase 11 data model/query contracts with Phase 6 ownership and document any minimal shared-file reopening.
- [ ] Implement order-linked payments, partial/full settlement and operational order balances.
- [ ] Implement linked refunds/reversals and expenses.
- [ ] Implement protected internal activity statements, management reports and bounded PDF/Excel exports.
- [ ] Add unit, emulator, concurrency, authorization, responsive/accessibility, export and reconciliation tests.
- [ ] Complete PR-head and post-merge CI; record Engineering/Product/Experience acceptance and freeze Phase 11 files.

**Current disposition:** Owner-directed scope is clarified; implementation is not started. INR whole-rupee currency is confirmed. Remaining setup decisions are payment methods and reporting date/timezone defaults, followed by Phase 6 data-contract reconciliation. GST/statutory/tax/accounting features are excluded; do not skip to Phase 12.

## Phase 12 — Operational expansion
- [ ] Implement suppliers, purchasing and goods receipt.
- [ ] Implement raw-material and finished-goods stock records.
- [ ] Implement stock movement ledger, reservations, consumption and adjustments.
- [ ] Implement complaints and after-sales.
- [ ] Verify Porter feasibility/terms; retain manual delivery fallback.

## Phase 13 — DTP Studio, media and 3D
- [ ] Implement letter/number editor and spacing/resizing controls.
- [ ] Implement editable picture outlines and review workflow.
- [ ] Implement bridge tools and physical-stencil mode.
- [ ] Verify page size, margins, exact scale and export dimensions.
- [ ] Implement original/enhanced product photo lifecycle and visibility controls.
- [ ] Implement 3D rotate/zoom and distinguish presentation models from manufacturing CAD.

## Phase 14 — Integrated quality, security and release verification
- [ ] Execute unit, integration, emulator and end-to-end suites.
- [ ] Verify access control, privacy, upload handling and audit integrity.
- [ ] Verify WCAG 2.2 AA, responsive behaviour and usability.
- [ ] Verify finance, reports, exports and data reconciliation.
- [ ] Verify DTP physical dimensions, clipping and print scale.
- [ ] Verify performance, backup and restore.
- [ ] Resolve all release-blocking defects and collect owner acceptance.

## Phase 15 — Production deployment and launch
- [ ] Verify production topology, domain, secrets, IAM and rollback.
- [ ] Obtain explicit billing and spend-budget approval before billable provisioning.
- [ ] Verify Firebase regions, quotas, monitoring and backups.
- [ ] Provision exactly two approved administrator identities.
- [ ] Run production smoke tests and owner acceptance.
- [ ] Launch only when every mandatory gate passes.

## Known current blockers / review candidates

- **P0:** PR #8 default Vitest configuration can include emulator integration tests without the emulator-only guard.
- **High:** PR #8 has no verified clean install/lockfile, lint, type-check, unit run, production build, emulator run or Playwright evidence.
- **High:** PR #8 is a draft and currently reported non-mergeable; it must not be merged as-is.
- **Resolved:** PR #10's UX proposal was reviewed, superseded by Phase 2 PR #13 and closed without merging stale Phase 1 status changes.
- **Blocked:** exact admin identities, public contact details, shop address/map pin, product commercial details, chimney measurement/quality standards, retention, permanent cloud region and billing budget.
- **Unverified:** local checkout synchronization and live Firebase Console/cloud resource state.

## Backlog rules

- Keep this backlog grouped by the approved roadmap phases.
- Every implementation item must link to its requirements, owning files, dependencies and acceptance evidence.
- Do not mark work complete based solely on authored code or documentation.
- A blocked item must name the missing decision/evidence.
- Re-scope only through the decision register and owner approval where required.
