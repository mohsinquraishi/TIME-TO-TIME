# Time To Time — Phase 8 Shared Business Platform Architecture

**Status:** Accepted and merged — PR #26 squash merge `02c8767ff0da7b30686f4f0ab88304a3a2ad80ef`; post-merge main CI #51089968164 passed  
**Phase:** 8 — Shared business platform  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`  
**Base:** `main` at `ef970daad02128d6766b159a0d81015b953a7991`  
**Inputs:** Accepted Phase 1 requirements, Phase 2 UX architecture, Phase 4 frontend foundation, Phase 5 server contracts, Phase 6 Firestore logical model and Phase 7 authentication/security implementation.

## 1. Scope and boundaries

Phase 8 builds reusable protected capabilities consumed by Phases 9–13. It does not build the public website/enquiry form, full CRM/quotation/order workflow, finance, inventory, binary uploads, DTP or 3D.

Included:
- Protected admin workspace shell and navigation for modules available in this phase.
- Server-only Firestore persistence access and reusable platform service contracts.
- Customer, contact and location base records and invariants.
- Internal administrator-created enquiries and communication records; website submissions remain Phase 9.
- Append-only activity timeline events and append-only audit events for privileged mutations.
- Attachment metadata contract and private association/access checks; binary upload, download, Storage bucket and public media remain Phase 13/15.
- Generic server-controlled, transaction-safe reference counter primitive; no owner-unapproved document-number format is enabled by default.
- Durable actor/operation/key idempotency for create commands.
- Shared bounded cursor pagination, safe validation/error contracts and in-app status feedback.
- Enquiry follow-up scheduling, due/overdue queue, completion outcomes and append-only reschedule lineage; reminders are in-app only.
- Emulator integration tests for persistence, transactions, authorization boundaries, idempotency, audit and reference counters.

Excluded:
- Public pages, public enquiry intake, public Firestore access or customer accounts (Phase 9).
- Full CRM duplicate merge, quotations, approvals, orders, production and fulfilment (Phase 10).
- Invoices, tax, payments, expenses or finance reporting (Phase 11).
- Binary file upload, storage provisioning, signed URLs or external sharing (Phase 13/15).
- Production Firestore creation, permanent region selection, billing, IAM/service-account changes, real customer data or live admin identities.

## 2. Architecture

All private data operations use Next.js Node.js Route Handlers → Phase 7 `withAdminApi` → Phase 5 bounded JSON/request context → Zod schema → Phase 8 application service → Firebase Admin Firestore. The Phase 5 HTTP wrapper forwards optional Next.js route context so dynamic resource IDs remain outside caller-controlled JSON; its request-ID, no-store and safe-error behavior is unchanged. The browser never imports Firebase Admin or accesses private Firestore collections directly. Firestore Rules remain default-deny; Admin SDK bypasses Rules, so every server route must authenticate the session and active-admin record before calling a service.

Domain and application services remain independent of React/Next request objects. Routes stay thin. Server pages authenticate independently before reading data. Client components submit to protected APIs and render safe API errors.

## 3. Collection ownership and records

Phase 8 introduces only the collections needed by this phase:
- `customers`: customerType, displayName, optional businessName, normalizedName, primaryPhone, normalizedPhone, optional email, status, schemaVersion and server-owned metadata.
- `customerContacts`: customerId, name, phone, optional email, relationship, optional locationId, isPrimary, active and server-owned metadata.
- `customerLocations`: customerId, label, locationType, partial address fields, isDefault, active and server-owned metadata.
- `enquiries`: optional customerId, original contact snapshot, source, productCategories, initialRequirements, status, optional assignee and server-owned metadata.
- `communications`: optional customerId/enquiryId, channel, summary, occurredAt, recordedBy, requestId and schemaVersion.
- `followUps`: enquiryId, optional customerId, assignedAdminUid, dueAt (UTC Firestore Timestamp), timeZone (`Asia/Kolkata` display convention), notes, status, completion outcome fields and reschedule lineage fields.
- `activityEvents`: append-only user-visible event summaries linked to entityType/entityId.
- `auditEvents`: existing Phase 7 audit collection; append-only security/administrative record. Never include passwords, session cookies, ID tokens, raw attachment URLs or unnecessary customer PII.
- `numberCounters`: transactionally allocated counter per series/year.
- `idempotencyRecords`: actor/operation/key digest, request hash and original result; no TTL/automatic cleanup until retention approval.
- `attachmentMetadata`: private metadata and entity association only. No binary or download URL is stored or served in Phase 8.

Technical document IDs are Firestore-generated IDs. Do not activate customer/enquiry human-readable numbering in Phase 8; the generic counter primitive accepts an explicit series/year and later phases must use only owner-approved formats. Never allocate financial references in this phase.

## 4. Invariants

- All records are private and accessed through server routes guarded by Phase 7 active-admin verification.
- Server derives actor UID, created/updated timestamps, request ID, schemaVersion and normalized search fields. Caller-supplied actor IDs and audit metadata are ignored.
- Customer display names are required; customer type is individual or business. Business name is optional and never inferred.
- Contacts and locations must belong to the route's customer. A customer may have at most one active primary contact and one active default location. Transactions clear the prior primary/default only after validating the new record; all reads occur before writes.
- Historical communication/enquiry contact snapshots are preserved when linked to a customer. Linking does not erase original contact details.
- Enquiries can exist without a customer. Source is explicit: WhatsApp, phone, walk-in, website or other. Phase 8 admin UI may record website-originated contacts manually; no public endpoint is introduced.
- Communications require at least one existing customer or enquiry reference. Customer-only and enquiry-linked communications are supported. A communication record is append-only; corrections are additional records, not silent edits.
- Follow-ups are scheduled against an existing enquiry and assigned to the creating admin by default; optional reassignment is validated against an active admin record. Due instants are stored as Firestore Timestamps (UTC) and displayed in the proposed Asia/Kolkata business timezone.
- Follow-up queue includes scheduled records overdue or due within a bounded 1–30 day window. Completion changes status and records outcome/actor/time. Rescheduling marks the old record `rescheduled` and creates a new scheduled record with `rescheduledFromId`; the old record stores `rescheduledToId`. Never overwrite the old due date or delete history.
- Follow-up reminders are in-app dashboard/detail views only. No WhatsApp, SMS, email, cron or external auto-message is triggered.
- Activity and audit events are created atomically with the mutation. They contain safe summaries and actor/request attribution, not secrets or unnecessary raw payloads.
- Create commands require an Idempotency-Key. Same actor + operation + key + same canonical request hash returns the original result. Reuse with a different hash is HTTP 409. Keys are hashed before storage.
- Reference counter increments occur in the same Firestore transaction as the target record when used. Counters are never reset or decremented. No sequence format is activated for customer/enquiry until its owning phase approves it.
- List endpoints use stable order + document ID tie-breaker, cursor pagination, default 25 and hard maximum 100. No unbounded reads or offset pagination.
- Search is server-side exact normalized-phone or normalized-name prefix only; no collection download or broad substring scan.
- No delete/anonymise/TTL behavior is enabled. Archive/deactivation is reversible and retention remains blocked pending owner/legal review.

## 5. API contracts

Protected routes:
- `GET/POST /api/admin/customers`
- `GET/PATCH /api/admin/customers/[customerId]`
- `GET/POST /api/admin/customers/[customerId]/contacts`
- `GET/POST /api/admin/customers/[customerId]/locations`
- `GET/POST /api/admin/customers/[customerId]/communications`
- `GET/POST /api/admin/enquiries`
- `GET/POST /api/admin/enquiries/[enquiryId]/communications`
- `GET /api/admin/enquiries/[enquiryId]/activity`
- `GET/POST /api/admin/enquiries/[enquiryId]/follow-ups`
- `GET /api/admin/follow-ups`
- `POST /api/admin/follow-ups/[followUpId]/complete`
- `POST /api/admin/follow-ups/[followUpId]/reschedule`
- `GET /api/admin/attachments?ownerType=customer|enquiry&ownerId=...`

Mutations require exact trusted Origin, CSRF double-submit and active-admin session through `withAdminApi`; POST/PATCH additionally require Idempotency-Key. JSON is bounded by the Phase 5 parser. All responses use the common no-store/request-ID/error contract. All list APIs accept pageSize (1–100) and an opaque cursor. Customer lists additionally accept bounded normalized name-prefix or exact-phone q and optional status; enquiry lists accept optional status; follow-up queue accepts a bounded 1–30 day window. Nested contact/location/history/metadata lists are cursor-paginated. API responses never expose raw Firestore documents or storage paths.

## 6. Attachment and activity policy

Phase 8 stores metadata/associations only. Upload bytes, file scanning, MIME sniffing, size limits, object lifecycle, download authorization and signed URL generation are Phase 13/15. No public visibility is permitted. Activity timelines are read-only projections of append-only activity events; security audit records remain separately queryable and append-only.

## 7. Admin experience

The protected shell provides a consistent header, workspace navigation, current administrator context and logout. Dashboard includes a paginated upcoming/overdue follow-up queue. Enquiry detail includes follow-up scheduling, completion, rescheduling and immutable history. Enabled navigation is limited to Dashboard, Customers and Enquiries. Finance, Products, Orders, DTP, Media and Inventory must not appear as active modules before their owning phases. Lists show empty/error states, search and pagination affordances, and responsive mobile navigation. Create forms validate before submission and retain user input after recoverable failures. All controls have labels, visible focus and keyboard operation.

## 8. Security, privacy and operations

- Never expose Admin SDK or private Firestore access to Client Components.
- All Route Handlers explicitly use Node.js runtime.
- Firestore Rules remain default-deny; do not add client read/write grants.
- No arbitrary object paths, download URLs or public attachments.
- Audit and activity writes are append-only and atomic with source mutations.
- PII is excluded from logs and audit payloads except fields strictly required for actor/record attribution.
- No production credentials, live identities, project changes, region decisions, billing, bucket or data imports.
- No customer data is seeded into the emulator except synthetic test fixtures that are cleaned after each suite.

## 9. Verification plan

Engineering:
- TypeScript/lint/build/server-boundary CI.
- Unit tests for normalization, cursor encoding/decoding, request hashing and reference formatting.
- Auth + Firestore emulator integration tests for protected access, customer/contact/location invariants, enquiry/communication linking, audit/activity atomicity, idempotent replay/conflict, concurrent counters, follow-up due windows, completion/reschedule lineage and timezone boundaries.
- Firestore Rules remain default-deny and existing Phase 7 tests continue to pass.
- Test cleanup removes synthetic records and test users.

Product:
- Admin can record an unknown-customer enquiry, later link it to an existing customer without losing original contact snapshot, and record communications. Follow-ups appear in the in-app due/overdue queue, can be completed with an outcome and rescheduled without erasing prior records; no external messages are sent.
- Customer contact/location records remain correctly related; primary/default invariants hold.
- No quote/order/payment/production/checkout/public enquiry workflows are introduced.

Experience:
- Responsive admin shell and usable list/create workflows on mobile and desktop.
- Accessible labels, keyboard focus, status/error feedback and empty states.
- No disabled future module is presented as a working feature.

## 10. Approval and owner-controlled gates

Routine engineering decisions in this document are delegated for implementation. This does not approve permanent Firestore region, billing, storage bucket, retention period, legal/privacy policy, customer data import, public content, commercial numbering formats or production identities. These remain explicit owner/professional gates.
