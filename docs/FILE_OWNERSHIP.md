# Time To Time — File Ownership and Change-Control Register

**Status:** Proposed governance baseline under the owner-approved roadmap  
**Applies to:** Canonical repository `mohsinquraishi/TIME-TO-TIME`

## Purpose

Reduce avoidable rework by assigning every file or file group one primary owner phase. Other phases should consume stable interfaces rather than repeatedly rewriting shared files.

This register defines intended ownership. It does not claim that proposed directories or files already exist. Exact path-level assignments must be completed against the implementation tree when Phase 0 audit is refreshed and Phase 4 frontend / Phase 5 backend architecture are approved.

## Ownership principles

1. Every tracked file has one primary owning phase.
2. Shared files have one designated contract owner, even when many modules consume them.
3. Feature-specific UI, schemas, services and tests live with the owning feature where practical.
4. Shared components contain no domain-specific business rules.
5. Server-side business logic does not live in page components.
6. Other phases consume stable interfaces rather than duplicating or casually altering implementations.
7. Ownership does not prohibit necessary fixes; it requires documented impact analysis and regression verification.

## Phase ownership map

| Phase | Primary ownership | Examples / boundaries |
|---|---|---|
| 0 | Transition governance | Audit, inventory, file ownership and freeze registers |
| 1 | Product requirements | Workflows, business rules, module map, acceptance criteria and traceability |
| 2 | UX architecture | Sitemap, journeys, screen inventory, interaction states and responsive behaviour |
| 3 | Design system | Design tokens, typography, reusable visual components and accessibility patterns |
| 4 | Frontend foundation | App Router, route composition, layouts, frontend configuration and shared client patterns |
| 5 | Backend foundation | Server entrypoints, API contracts, service boundaries, validation and job conventions |
| 6 | Data architecture | Firestore schemas, repositories/data access contracts, indexes and migrations |
| 7 | Identity/security | Auth/session, authorization, rules, security middleware and security tests |
| 8 | Shared business platform | Admin shell, shared CRM primitives, audit, references, attachments and common operations |
| 9 | Public website | Public pages, product presentation, gallery and enquiry intake |
| 10 | Core operations | Customers, enquiries, quotes, orders, production, quality and fulfilment |
| 11 | Finance | Invoices, receipts, payments, expenses, statements and reports |
| 12 | Operational expansion | Suppliers, purchasing, stock, complaints and delivery integrations |
| 13 | Specialist studio/media | DTP, exports, image enhancement and 3D presentation |
| 14 | Quality/release verification | Test suites, regression, accessibility, security and recovery evidence |
| 15 | Deployment/operations | Deployment workflows, production configuration, monitoring and rollback |

## Shared-file contracts

| Shared file/group | Contract owner | Consumers | Change requirements |
|---|---|---|---|
| Root app layout and global styles | Phase 4; visual tokens governed by Phase 3 | All routes | Design-system review and broad visual/accessibility regression |
| Shared UI primitives | Phase 3 specification; Phase 4 implementation | All features | Preserve API; add variants deliberately; component tests |
| Route tree and admin/public layouts | Phase 4 | Public/admin modules | Route/security review and navigation regression |
| Server environment validation | Phase 5 | All server modules | Config schema and deployment tests |
| Firebase Admin initialization | Phase 5/7 boundary | Server services | Server-only and emulator isolation tests |
| Firestore schema/query contracts | Phase 6 | All persisted features | Migration, query/index and emulator review |
| Auth/session/authorization guard | Phase 7 | Every admin route and mutation | Security review; never rely on UI-only hiding |
| CSRF/origin/request validation | Phase 5/7 | State-changing endpoints | Security regression suite |
| Audit and request ID contracts | Phase 8 platform; security policy Phase 7 | Sensitive mutations | Actor attribution and append-only verification |
| Idempotency/numbering primitives | Phase 5/8 platform | Orders, finance and state transitions | Concurrency, replay and conflict tests |
| Firestore/Storage rules | Phase 7 | All client access | Default-deny baseline; feature-specific emulator tests |
| Test harness and CI | Phase 4 foundation; Phase 14 acceptance | All phases | Separate unit/integration/e2e scopes and CI verification |

## Expected feature structure (proposed)

The following is an architectural direction, not an existing-tree claim:

- `src/app/**`: routing, layouts and page-level composition.
- `src/features/<domain>/**`: domain UI, schemas, types and feature-specific client logic.
- `src/components/ui/**`: reusable presentation primitives only.
- `src/components/shared/**`: cross-feature composition, no domain policy.
- `src/lib/firebase/**`: SDK initialization only.
- `src/lib/auth/**`, `src/lib/security/**`: shared identity/security primitives.
- `src/server/**`: server-only domain services, authorization-aware data access and transactions.
- `src/types/**`, `src/config/**`: genuinely cross-cutting contracts/configuration.
- `tests/**` or colocated tests: explicit unit, integration and end-to-end boundaries.

Final directories, aliases, import restrictions and module contracts are approved in Phases 4–5 before broad feature development.

## File lifecycle

| State | Meaning | Required evidence |
|---|---|---|
| Planned | Ownership and intended contract assigned | Requirements and dependencies identified |
| In progress | Current owner phase is implementing | Scope and acceptance criteria recorded |
| Implemented | Code or document exists | Reviewable change and linked tests |
| Verified | Required checks pass | Test/build/security/UX evidence appropriate to file |
| Frozen | Accepted stable contract | Owner/phase acceptance and freeze-register entry |
| Reopened | Necessary change to frozen file | Reason, impact analysis, approval and regression plan |

## Change procedure for shared or frozen files

1. Identify the file owner and all known consumers.
2. Explain the defect or required change; avoid speculative refactoring.
3. Record API/schema/behaviour compatibility impact.
4. Identify migration, rollback and regression risks.
5. Obtain owner approval if confirmed requirements, security, finance, tax, billing or infrastructure gates change.
6. Update the file and its tests in one coherent change.
7. Run all affected checks and update this register/freeze register.
8. Re-freeze only after acceptance.
