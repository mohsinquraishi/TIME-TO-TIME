# Time To Time — Application Architecture

**Status:** System architecture baseline; Phase 5 server contracts are specified in `PHASE_5_BACKEND_ARCHITECTURE.md`; implementation acceptance is tracked separately  
**Last updated:** 21 December 2026

## 1. Architecture goals

- Keep public browsing separate from private business operations.
- Make server-side business rules authoritative.
- Use Firebase Authentication and Cloud Firestore, as selected.
- Preserve immutable business and financial history.
- Support phased delivery without locking later DTP/media capabilities into the P0 critical path.
- Keep sensitive credentials and privileged Firebase access server-side.

## 2. High-level system

```text
Visitors
  |
  v
Public Next.js website ----> Public read models (published content only)
  |
  +----> Restricted enquiry endpoint ----> validation / abuse controls
                                            |
                                            v
                                      Firestore enquiry records

Two administrators
  |
  v
Admin workspace (authenticated)
  |
  v
Next.js server application layer
  |-- session verification and admin authorization
  |-- input validation and business workflows
  |-- Firestore transactions and numbering
  |-- audit events and idempotency
  |-- private Storage access
  |
  +----> Cloud Firestore
  +----> Cloud Storage
  +----> Retryable background jobs (later phases)
```

The diagram is logical, not a deployment topology. Final hosting and region choices require current pricing, availability and latency verification.

## 3. Proposed application stack

### Confirmed platform choices
- Firebase Authentication.
- Cloud Firestore as the primary database.

### Proposed services and deployment candidates
- Firebase Storage for file objects, subject to bucket-region, rules and pricing review.
- Firebase Hosting + Cloud Run in Mumbai is the current deployment candidate, blocked pending billing approval, cost review and latency/IAM tests.
- Firebase App Hosting in Singapore is an alternative managed option, also requiring Blaze billing; it is not the approved default.

### Proposed libraries/frameworks
- TypeScript.
- React and Next.js App Router.
- Tailwind CSS and shadcn/ui.
- Zod for input validation.
- Vitest for unit/integration tests.
- Playwright for browser-level tests.
- SVG/Fabric.js for 2D design editing.
- Three.js / React Three Fiber for 3D viewing.
- Sharp and/or OpenCV for image processing.

Versions and compatibility are not yet verified. Select compatible, supported versions at implementation time and pin dependencies. Do not add a library merely because it appears in this proposal.

## 4. Application boundaries

### Public application
- Serves published business and product content.
- Reads only public-approved product/gallery projections.
- Sends enquiries through a restricted server endpoint.
- Does not read internal customer, order, production, finance or audit collections.
- Does not expose private Storage paths or privileged identifiers.

### Administrator application
- Requires a valid authenticated session and active admin record.
- Uses server-side authorization for every protected operation.
- Provides CRM, enquiries, quotations, approvals, orders, production, fulfilment and finance modules according to phase.
- Shows actor identity and preserves operational history.

### Server application layer
Organise business logic into domain services, for example:
- identity/access
- customers
- enquiries/follow-ups
- quotations/approvals
- orders/order items
- production/quality
- fulfilment
- finance
- inventory
- media/design
- audit/idempotency/numbering

Route handlers should remain thin: authenticate, validate, invoke a domain service, and map a typed result to an HTTP response. Do not put authoritative business logic only in React components.

### Background processing
Use retryable jobs for work that may be slow or externally dependent: image processing, exports, monthly summaries, public projections and model processing. Jobs need idempotency, bounded retries, observability and failure handling. External side effects must not run inside Firestore transaction callbacks.

## 5. Identity and authorization

- Exactly two initial admin accounts, separately authenticated.
- No public administrator registration.
- No customer accounts.
- Admin provisioning is a controlled server-side operation.
- An admin must be active and authorized on every protected server request.
- Use admins/{uid} as the authoritative active-admin allowlist on every protected server request, as specified in ADMIN_AUTH_DESIGN.md.
- Custom claims are not required for the initial two-admin release; do not use stale token claims as the sole authorization source.
- Both initial admins are full administrators, but actor attribution remains individual.
- Disabling an admin must revoke application access promptly; session revocation strategy must be tested.

Firebase Admin SDK is privileged and bypasses Firestore Security Rules. Every server operation using it must independently verify the authenticated UID, active admin status, input and business permissions. Keep service-account credentials out of browser bundles and source control. Apply least-privilege IAM to runtime identities.

## 6. Firestore data design principles

- Use root-level collections for entities that need independent querying, lifecycle or security boundaries.
- Use subcollections only where parent-child ownership and access patterns justify them.
- Use Firestore document IDs as technical identity; human-readable business numbers are separate fields.
- Store timestamps as Firestore Timestamp; serialize API boundaries as ISO 8601.
- Store money as integer minor units plus an explicit currency code, not floating-point values. INR is the proposed default pending owner/accountant confirmation before issuing documents.
- Store explicit units with quantities; only allow fractional quantities where the product/workflow supports them.
- Use server-derived actor and authoritative timestamps.
- Add schemaVersion to durable records and versioned migration procedures.
- Avoid unbounded arrays and large documents. Store files in Cloud Storage and metadata in Firestore.
- Build queries from real screens and workflows; create only required composite indexes.

Candidate collection names and field concepts are in DATABASE_SCHEMA.md. That document is a logical model, not a final deployed schema.

## 7. Business numbering and idempotency

Human-readable numbers must be allocated on the server using transaction-safe counters. Proposed formats are documented in PROJECT_REQUIREMENTS.md. Counters must be scoped by document type and year, with concurrency-safe allocation and no reuse.

For retryable requests, accept an idempotency key for operations such as enquiry conversion, invoice issue, payment recording/allocation, refunds and fulfilment. Store request outcome sufficiently to return the original result on retry. Do not rely on browser-generated IDs or client totals.

## 8. Transaction boundaries

Use Firestore transactions or batched writes for atomic business changes where supported. Transaction callbacks may execute more than once; do not send messages, call third-party APIs or perform other external side effects inside them.

Examples:
- Number allocation + document creation + audit/idempotency record.
- Enquiry conversion + approved quote/version check + order/items + enquiry update.
- Payment allocation + available amount/outstanding checks + allocation + projections.
- Refund record + refundable-balance check + projection.
- Fulfilment quantity check + fulfilment record + item/order projections.
- Inventory movement + stock availability check + balance projection.

Review transaction size, contention and Firestore limits against current official documentation before implementation.

## 9. API conventions

Proposed route prefix: `/api/v1`.

Protected requests should:
1. Verify session.
2. Verify active administrator.
3. Parse and validate input (Zod or equivalent).
4. Apply domain invariants in server services.
5. Use transactions/idempotency where required.
6. Write audit events for sensitive/business actions.
7. Return a typed success or error response with a request ID.

Use consistent error codes (validation, unauthenticated, forbidden, not found, conflict, rate limited, internal). Never expose stack traces, secrets, raw private records or internal infrastructure details to clients.

## 10. Storage architecture

Store binary files in Cloud Storage; keep metadata and access policy in Firestore. Proposed path families:

```text
public/products/{productId}/...
public/gallery/{assetId}/...
private/customers/{customerId}/...
private/orders/{orderId}/...
private/finance/{documentId}/...
private/production/{jobCardId}/...
private/designs/{projectId}/...
private/models/{assetId}/...
processing/images/{jobId}/...
processing/outlines/{jobId}/...
processing/exports/{jobId}/...
```

Public objects require explicit publication approval. Private objects are private by default. Validate file size, allowed content type and actual file signature where appropriate. Use short-lived access mechanisms for private downloads; signed URLs are bearer links and must not be described as instantly revocable.

## 11. Deployment and environments

Proposed environments:
- Local development with Firebase Emulator Suite.
- Non-production Firebase project for integration/staging.
- Production Firebase project with separate credentials, rules and data.

Do not use real customer/financial data in local or staging environments. Do not commit secrets. Require reviewed changes, tests, rules validation and deployment approval before production release.

Firestore Mumbai (asia-south1) is the current region candidate, not an approved/provisioned database. Cloud Run Mumbai is the current runtime candidate; Firebase App Hosting's documented Asian primary regions do not include India. Cloud Run/App Hosting require billing configuration; do not associate billing, upgrade to Blaze or create billable resources without explicit owner approval and a spend budget. Review Firestore/Storage location dependencies, current availability, pricing, quotas and latency before provisioning. See DEPLOYMENT_REGION_RESEARCH.md.

## 12. Observability and recovery

- Structured server logs with request/correlation IDs.
- Audit events for important business and security actions.
- Error monitoring without logging credentials or unnecessary personal data.
- Background job status, attempts, retry schedule and diagnostic summaries.
- Backup configuration documented and verified.
- Restore drills performed before launch and periodically thereafter.
- Reconciliation tools for payment allocations, order fulfilment and inventory projections.

## 13. Quality attributes

- WCAG 2.2 AA target.
- Responsive layouts and keyboard operation.
- Strong separation between public and admin data.
- Server-authoritative financial calculations and state transitions.
- Concurrency and retry safety for critical writes.
- Maintainable domain modules and documented data contracts.
- Tests for permissions, rules, workflows, physical scale exports and recovery.

## 14. Decisions still open

- Final cookie/session settings and operational tests, based on ADMIN_AUTH_DESIGN.md.
- Hosting product/region and runtime IAM configuration.
- Firestore region and Storage bucket region.
- Exact dependency versions and package manager.
- Background job execution service.
- Backup retention, recovery objectives and cost.
- Final query/index list derived from implemented screens.
- Accountant-approved tax and financial document model.


## 15. Phase 5 server architecture contract

The implementation-level server boundary and HTTP contract are governed by [PHASE_5_BACKEND_ARCHITECTURE.md](PHASE_5_BACKEND_ARCHITECTURE.md). That document is authoritative for:
- Route Handler transport conventions and the decision not to use Server Actions for initial business mutations.
- Server-only module layout and automated client/server import-boundary enforcement.
- Bounded JSON parsing, runtime validation, request IDs, response envelopes and safe error mapping.
- Transport/application/domain/ports/infrastructure layering.
- Transaction, idempotency, retryable-job and structured logging policies.

Phase 5 intentionally does not add Firebase SDKs, Firestore repositories, authentication/session enforcement or business services. Persistence adapters belong to Phase 6; administrator authentication and authorization belong to Phase 7. No cloud resource is provisioned by this architecture contract.

The Phase 5 acceptance record is [PHASE_5_BACKEND_ACCEPTANCE.md](PHASE_5_BACKEND_ACCEPTANCE.md). Phase 5 was accepted and merged through PR #19 at `f370cada41620cd5328673e1b9bcfc48e0717fdb`; final PR-head CI run #29 and post-merge main CI run #30 passed. The accepted scope does not include Firebase persistence, authentication/session enforcement, business services or cloud provisioning.
