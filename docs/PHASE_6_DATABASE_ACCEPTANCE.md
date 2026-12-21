# Time To Time — Phase 6 Database and Persistence Architecture Acceptance

**Status:** Accepted and closed for the documented architecture scope on 21 December 2026  
**Phase:** 6 — Database and persistence architecture  
**Owner authority:** Routine technical decisions delegated by the owner on 21 December 2026  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`

## 1. Acceptance boundary

Phase 6 accepts the logical data model and persistence architecture only. It does not claim that Firestore is provisioned, that repositories or business features are implemented, that security rules authorize any access, or that a production backup/restore drill has run.

Cloud database region, billing, retention, owner identities, tax/accounting, RPO/RTO and production data remain gated.

## 2. Engineering acceptance

| ID | Criterion | Required evidence | Status |
|---|---|---|---|
| DB-ENG-01 | Collection catalogue has clear ownership and relationship boundaries | Phase 6 architecture and reviewed schema | Verified — static cross-document review |
| DB-ENG-02 | Technical IDs, business numbers, snapshots and schema versions are defined | Schema and architecture cross-review | Verified — static cross-document review |
| DB-ENG-03 | Money, quantities, dates and timestamps have exact storage conventions | Data-model review and acceptance decisions | Verified — explicit representations; currency/tax gates retained |
| DB-ENG-04 | Immutable source records, append-only events and rebuildable projections are distinguished | Entity lifecycle and invariant review | Verified — static lifecycle/invariant review |
| DB-ENG-05 | Query catalogue maps screens to bounded queries and index governance | Query catalogue review; empty index manifest justified | Verified — bounded cursor/query and index governance reviewed |
| DB-ENG-06 | Transactions, counters, concurrency and idempotency have safe retry contracts | Transaction design and Firebase documentation review | Verified — official transaction/serializability guidance reviewed |
| DB-ENG-07 | Schema versioning and restartable migrations are specified | Migration runbook and failure/recovery cases | Verified — migration and recovery design reviewed |
| DB-ENG-08 | Retention avoids unsafe automatic deletion | Explicit archive default; TTL/legal gates | Verified — archive default; TTL/retention remain blocked |
| DB-ENG-09 | Backup, restore and recovery procedure is defined without unapproved spend | Runbook; schedule/retention approval remains blocked | Verified — runbook defined; cadence/activation and RPO/RTO remain proposed/blocked |
| DB-ENG-10 | Emulator limitations and production verification boundary are explicit | Emulator strategy and official Firebase references | Verified — official emulator limitation guidance reviewed |
| DB-ENG-11 | No cloud resource or production data is changed | Changed-file review and environment boundary | Verified — documentation-only; no cloud/data action |
| DB-ENG-12 | Existing Phase 4/5 application foundation remains stable | CI: npm ci, lint, typecheck, boundary check, unit/component tests, production build and Playwright smoke tests | Verified — PR #21 head CI run #45 and post-merge main CI run #46 passed all 11 workflow steps |

## 3. Product acceptance

- Data relationships preserve the customer → enquiry → quotation/approval → order/item → production → fulfilment workflow.
- Stencil, motor-cover and Hyderabad chimney requirements remain intact; no invented product attributes are introduced.
- Payments, allocations, receipts, refunds, expenses and reports remain separate, reconcilable concepts; accountant gates are preserved.
- The 1 January 2027 fresh start is explicit: no 2026 customers, orders, dues, pending payments or expenses are imported; opening balances remain zero unless the owner changes this.
- Public projections are separate from private source records; no public account, checkout or order tracking is introduced.
- No business feature is implemented ahead of its owning phase.

## 4. Experience acceptance

- Screen-driven queries use bounded cursor pagination, deterministic ordering and explicit empty/filter states.
- Historical records retain the customer/location/specification snapshot relevant at the time.
- Data design supports responsive admin lists and future reconciliation without unbounded reads.
- No UI or manual usability/accessibility conformance is claimed in this architecture phase.

## 5. Required verification

- Cross-review `DATABASE_SCHEMA.md`, `DATA_MODEL_REVIEW.md`, `QUERY_CATALOGUE.md`, `PROJECT_REQUIREMENTS.md`, `REQUIREMENTS_TRACEABILITY.md`, `ARCHITECTURE.md` and the Phase 5 server contract.
- Validate JSON configuration syntax and preserve default-deny Firestore Rules and empty composite-index manifest.
- Verify all referenced relative documentation paths.
- Run the existing full CI workflow on the PR head and after merge to main.
- Review the changed-file list for scope creep, credentials, production data, rule relaxation or premature indexes.
- Do not claim emulator, production database, backup or restore execution unless separately evidenced.

## 6. Acceptance decision

Complete this section only after:
1. Phase 6 documents and decisions are cross-reviewed for internal consistency.
2. PR-head CI passes and changed-file review confirms the phase boundary.
3. The documentation/architecture PR is merged to canonical `main`.
4. Post-merge main CI passes.
5. Merge SHA and CI evidence are recorded here and in `PROJECT_STATUS.md`.

**Acceptance decision: ACCEPTED.** Phase 6 is accepted under the owner's delegated technical authority for the logical database/persistence architecture scope. PR #21 was merged to canonical main as `fedbb8a24bcc014e2094725af2d212ac81ae8c9d`. Final PR-head CI run [#45](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/50821252798) passed; post-merge main push CI run [#46](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/50821488106) also passed. Both runs completed clean install, lint, strict TypeScript, server/client boundary enforcement, unit/component tests, production build, Chromium installation and Playwright browser smoke tests.

This acceptance is for architecture and documentation only. It does not claim deployed Firestore collections/indexes, persistence adapters, emulator integration, authentication/authorization, Firestore Rules authorization, production backup/restore execution, production readiness or zero defects. Region, billing, retention, RPO/RTO, accountant and owner approval gates remain open. Firestore provisioning and implementation are deliberately deferred to their owning phases and approval gates.
