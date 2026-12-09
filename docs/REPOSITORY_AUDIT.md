# Time To Time — Repository-Wide Audit

**Audit status:** Historical main-branch documentation/configuration audit; superseded for current repository state by [TRANSITION_AUDIT.md](TRANSITION_AUDIT.md)  
**Audit date:** 6 December 2026 (historical snapshot)  
**Audited ref:** main at 64fbd9ba628c2fe1c9b36450aca31d237fc7b543  
**Scope:** Every tracked file in the repository tree at the audited ref. This is not a code, runtime, penetration or cloud-resource audit.

## 1. Executive result

The repository contains a substantial requirements and architecture documentation foundation, plus Firebase local configuration and default-deny Firestore rules. It does not yet contain an application implementation.

The main quality issue is not missing business scope; most of the major business workflows are already captured. The issue is that decisions were added across separate documents over several steps, leaving some architecture, hosting and status statements inconsistent.

**Recommendation:** establish MASTER_PROJECT_PLAN.md as the integrated scope, dependency and release baseline; retain the detailed source documents as domain specifications; maintain one coherent roadmap and status record. Do not start implementation until the documentation baseline has been reviewed and accepted.

## 2. Files inspected

| File | Audit result | Required action |
|---|---|---|
| README.md | Useful overview; links prior architecture documents | Update links to master plan and audit; align confirmed/proposed language |
| .firebaserc | Default alias points to dedicated Time To Time Firebase project | No content change required |
| .gitignore | Ignores dependencies, secrets, Firebase state and local agent downloads | No content change required; retain |
| .vscode/extensions.json | Recommends Google Cloud Code | No content change required |
| firebase.json | Local Firestore database/rules/index configuration selects asia-south1 | Keep as local target config; do not treat as cloud provisioning evidence |
| firestore.rules | Default-deny all direct client access | Keep; add narrow rules only alongside emulator-tested features |
| firestore.indexes.json | Empty index manifest | Correct at planning stage; add indexes with real implemented queries |
| docs/PROJECT_REQUIREMENTS.md | Broad and detailed business/product requirements | Preserve as source of business requirements; link to traceability plan |
| docs/ARCHITECTURE.md | Good logical boundaries and server-authoritative principles; hosting and auth decisions lag newer docs | Align with master plan and current deployment/auth proposals |
| docs/DATABASE_SCHEMA.md | Detailed logical collection catalogue and invariants | Preserve; implementation must resolve field types, exact query shapes and migrations incrementally |
| docs/SECURITY.md | Strong baseline; admin authorization mechanism not specific enough | Align with active-admin allowlist and session-cookie design |
| docs/FIREBASE_SETUP.md | Correctly distinguishes CLI init from cloud provisioning | Add hosting/billing and region-dependency warnings |
| docs/DATA_MODEL_REVIEW.md | Good transactional, snapshot, idempotency and ledger safeguards | Retain; master plan links it |
| docs/QUERY_CATALOGUE.md | Broad screen-driven query catalogue | Retain; validate indexes only as screens are implemented |
| docs/ADMIN_AUTH_DESIGN.md | Specific two-admin session-cookie and allowlist proposal | Make this the detailed auth design source; align architecture/security |
| docs/DEPLOYMENT_REGION_RESEARCH.md | Current region/hosting comparison | Add explicit Cloud Run billing/Blaze consequence and mark deployment blocked |
| docs/ROADMAP.md | Sensible phases but not yet integrated with all deliverables/dependencies | Replace with phase plan derived from master plan |
| docs/PROJECT_STATUS.md | Accurate that no app exists, but next sequence prematurely moves to coding | Reset to planning/audit baseline and actual next gate |

## 3. Findings and corrections

### A-01 — Hosting architecture contradiction
**Severity:** High  
ARCHITECTURE.md described Firebase App Hosting as the current candidate, while DEPLOYMENT_REGION_RESEARCH.md later proposed Firebase Hosting + Cloud Run Mumbai. README and status also evolved. This creates an unclear deployment direction.

**Correction:** Keep both as researched options, set Firebase Hosting + Cloud Run Mumbai as the current technical candidate only, and mark production deployment blocked pending billing approval, cost estimate and latency/IAM tests. App Hosting Singapore remains an alternative, not a confirmed choice.

### A-02 — Billing prerequisite was under-emphasized
**Severity:** High  
The official Firebase Hosting-to-Cloud-Run guide requires a Cloud Billing account for Cloud Run. Linking billing to a Spark Firebase project upgrades it to Blaze. App Hosting also requires Blaze. Therefore the candidate server deployment is not an approved no-cost path.

**Correction:** State this prominently in the master plan, Firebase setup, deployment research and status. Do not associate billing, upgrade the project or create billable resources without explicit owner approval and a spend budget.

### A-03 — Admin authorization mechanism inconsistent
**Severity:** High  
ARCHITECTURE.md left custom claims and/or an allowlist open; ADMIN_AUTH_DESIGN.md makes admins/{uid} the authoritative active-admin allowlist and proposes server-managed session cookies.

**Correction:** Use the detailed auth design as the baseline. The active-admin record is authoritative on every protected server request. Custom claims are not required for the initial two-admin release.

### A-04 — Firebase Storage labelled as confirmed
**Severity:** Medium  
ARCHITECTURE.md listed Firebase Storage under confirmed platform choices. Project decisions confirm Firebase Authentication and Cloud Firestore; Storage is a proposed service.

**Correction:** Mark Storage as proposed and require bucket-region, access-rule, pricing and backup review before production use.

### A-05 — Plan and roadmap were separate rather than integrated
**Severity:** High  
The roadmap listed phases but lacked a single complete module/dependency/acceptance baseline and cross-project risk register.

**Correction:** Add MASTER_PROJECT_PLAN.md and derive ROADMAP.md from it. Keep requirements and detailed schema documents as linked specifications, not competing plans.

### A-06 — Project status next action was premature
**Severity:** Medium  
PROJECT_STATUS.md recommended starting the application scaffold before the user had accepted a full project-wide plan and audit.

**Correction:** Reset next action to review/accept the integrated baseline; only then proceed to implementation Phase 1.

### A-07 — Data model and query catalogue are proposals, not deployable schema
**Severity:** Medium  
The schema, index candidates and query catalogue are appropriately marked proposed. They must not be interpreted as deployed collections or final indexes.

**Correction:** Retain current logical designs; implement collections, indexes and rules incrementally with each feature and emulator tests. Do not bulk-create unused collections or every candidate index.

### A-08 — Owner/accountant facts remain blocked
**Severity:** High  
Admin emails, public contact details, verified address, product attributes/prices, chimney measurement checklist, quality criteria, tax setup, retention and opening-balance exceptions are not available as verified facts.

**Correction:** Keep these as explicit gates. Do not fabricate content or unblock dependent production/finance/publication features by assumption.

### A-09 — Local working copy not verified synchronized
**Severity:** Medium  
The last reported local pull aborted safely due to an untracked .vscode/extensions.json conflicting with the tracked repository file. The user was given a backup/compare procedure; completion was not confirmed.

**Correction:** Do not claim local sync. Ask for local pull only when local execution/testing is needed; preserve .agents and skills-lock.json as ignored local tooling.

### A-10 — No application or cloud implementation exists yet
**Severity:** High  
The audited tree contains documentation/configuration only. No package manifest, application source, tests, CI, deployed Firestore database, Auth setup, Storage bucket or hosting deployment was verified.

**Correction:** Status and roadmap must distinguish planning/configuration from implementation. Do not describe the project as partially deployed.

## 4. Requirements coverage audit

| Domain | Coverage in current requirements | Planning disposition |
|---|---|---|
| Public website and catalogue | Covered | Phase 2 |
| Three confirmed products and restrictions | Covered | Phase 2; verified content gates |
| No customer accounts | Covered | Global invariant |
| Exactly two full admins | Covered | Phase 1 |
| Customers, contacts, locations, duplicate handling | Covered | Phase 3 |
| Enquiries, communications, follow-ups | Covered | Phase 3 |
| Quotes, versions and approvals | Covered | Phase 4 |
| Multi-category orders and item-level progress | Covered | Phase 4 |
| Product-specific production and quality | Covered; measurement/quality details need owner | Phase 4 |
| Partial fulfilment/cancellation/change history | Covered | Phase 4 |
| Finance, payment allocation, refunds and expenses | Covered; tax/accounting blocked | Phase 5 |
| Monthly reports and exports | Covered | Phase 5 |
| Inventory/purchasing | Covered as later phase | Phase 6 |
| Complaints/after-sales | Covered | Phase 6 |
| Media enhancement and visibility | Covered | Phase 7 |
| DTP editor, bridges, exact-scale exports | Covered | Phase 8 |
| 3D model viewer and AI limitations | Covered | Phase 9 |
| Security, accessibility, backup/restore | Covered at baseline level | All phases; release gate |
| Hosting, billing, region and deployment | Researched; decision blocked | Phase 1 design; production only after approval |

No major confirmed business requirement was found to be intentionally removed. Detailed acceptance criteria will be expanded as each phase is designed and implemented.

## 5. Files intentionally not rewritten

The following are already useful and should remain stable unless a concrete implementation finding requires changes:
- PROJECT_REQUIREMENTS.md — source of business requirements.
- DATABASE_SCHEMA.md — logical schema source.
- DATA_MODEL_REVIEW.md — transaction and integrity review.
- QUERY_CATALOGUE.md — screen/query planning source.
- ADMIN_AUTH_DESIGN.md — detailed proposed authentication design.
- .firebaserc, .gitignore, .vscode/extensions.json, firebase.json, firestore.rules and firestore.indexes.json — current configuration is appropriate for the documented pre-provisioning state.

The default-deny Firestore rules must remain until actual feature rules are designed and tested. An empty index manifest is expected before implemented query patterns exist.

## 6. Audit limits

This historical audit inspected tracked GitHub files at the stated main-branch commit. It predates the Phase 1 working branch and must not be used as the current inventory; see [TRANSITION_AUDIT.md](TRANSITION_AUDIT.md) for the 9 December 2026 audit of main and draft PR #8. It did not inspect the user's current PC filesystem, untracked local files, Firebase Console state in real time, cloud IAM, billing account, deployed services, application runtime, test results, domain DNS, or private business assets. Those items remain unverified unless separately checked.

## 7. Audit exit result

- [x] All tracked repository paths enumerated.
- [x] All tracked documentation and configuration files inspected.
- [x] Contradictions and missing planning controls recorded.
- [x] Integrated master plan created.
- [ ] Updated documentation branch reviewed and merged.
- [ ] Owner accepts the integrated plan baseline.
- [ ] Implementation Phase 1 authorized by the plan baseline.

This audit is a documentation/repository-content audit, not a production security certification.
