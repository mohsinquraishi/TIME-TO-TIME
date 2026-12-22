# Time To Time — Phase 8 Shared Business Platform Acceptance

**Status:** Accepted and closed — PR #26 merged; post-merge main CI passed  
**Phase:** 8 — Shared business platform  
**Authority:** Routine technical decisions delegated by owner; production/legal/accountant gates remain owner-controlled.

## 1. Exit requirements

A Phase 8 acceptance decision requires every required repository-scope criterion below to pass on the PR head and post-merge main CI. A documented production gate is not falsely marked complete and does not block acceptance of the repository foundation if no production resource is used.

## 2. Engineering acceptance

| ID | Criterion | Evidence required | Status |
|---|---|---|---|
| P8-ENG-01 | Admin shell and all Phase 8 pages authenticate independently | Page-guard use review and anonymous browser redirect tests | PR-head and main verified |
| P8-ENG-02 | Private data access is server-only and uses Phase 7 guard | Route review, import boundary CI and unauthenticated/inactive admin tests | PR-head and main verified |
| P8-ENG-03 | Customer/contact/location persistence is validated and transactional | Emulator tests including primary/default invariants | PR-head and main verified |
| P8-ENG-04 | Enquiries and communications preserve source/contact history and references | Emulator integration tests | PR-head and main verified |
| P8-ENG-05 | Create mutations are durable-idempotent and conflict on key reuse with different payload | Shared primitive replay/conflict tests, concurrent counter test and stable client retry-key review | PR-head and main verified |
| P8-ENG-06 | Reference counter is transaction-safe and never decrements/reuses values | Concurrent emulator allocation test plus monotonic transaction code review | PR-head and main verified |
| P8-ENG-07 | Audit and activity events are append-only and atomic with mutations | Emulator tests and code review | PR-head and main verified |
| P8-ENG-08 | Search and pagination are bounded, stable and cursor-based | Emulator cursor/search tests and bounded-query review; no offsets/unbounded reads | PR-head and main verified |
| P8-ENG-09 | Attachment metadata is private and does not expose binary/download paths | Schema/service tests; no upload/download endpoint | PR-head and main verified |
| P8-ENG-10 | Existing Phase 4–7 foundation remains stable | Full lint/type/build/unit/browser/Auth/Firestore CI | PR-head and post-merge main verified |
| P8-ENG-11 | No live cloud, secrets, region, billing, identities or customer data changed | Changed-file/environment review | Reviewed: no live cloud or business data changed |
| P8-ENG-12 | Customer-only and enquiry-linked communications are supported | Emulator tests for both relationships and customer/enquiry timelines | PR-head and main verified |
| P8-ENG-13 | Follow-up due/overdue queue, completion and reschedule lineage are transactional and timezone-safe | Emulator tests for due windows, completion, reschedule links, assignment validation, replay/conflict and Asia/Kolkata boundary | PR-head and main verified |

## 3. Product acceptance

- The administrator can create and view a customer with individual/business type without invented defaults.
- Contacts and locations are independently managed and tied to the correct customer.
- The administrator can record an enquiry before a customer is known, including source, product category and initial requirements.
- An enquiry may be linked to an existing customer without losing the original contact snapshot.
- Communications can be recorded against an existing enquiry or customer-only record and remain append-only.
- Follow-ups are assigned to an active admin, appear in a bounded upcoming/overdue dashboard queue, can be completed with an outcome, and rescheduling creates a linked new record without erasing the previous one. Reminders remain in-app only.
- Activity history is visible and actor-attributed; audit history remains private.
- No public website, public enquiry endpoint, customer login, quote, order, production or finance workflow is introduced prematurely.

## 4. Experience acceptance

- Admin shell is consistent, responsive and keyboard-operable.
- Customers, enquiries and follow-up workflows have clear empty, validation, success and error states.
- Forms retain entered values after recoverable failures and provide clear form-level validation feedback.
- Navigation shows only Dashboard, Customers and Enquiries as enabled Phase 8 modules.
- Labels, focus visibility, semantic headings, touch targets and status feedback meet the existing design-system contracts.
- No WCAG 2.2 AA conformance claim is made without Phase 14 audit.

## 5. Security and data boundaries

- Every protected API mutation requires session, active-admin check, trusted Origin and CSRF.
- All private Firestore access is server-side; Firestore client rules remain default-deny.
- Actor UID, timestamps, request ID and schema version are server-derived.
- Audit events contain no session tokens, credentials or raw request payloads.
- No automatic deletion, TTL, customer anonymisation or production backup activation.
- Attachment metadata only; upload, download and Storage bucket are deferred to Phase 13/15.
- Production Firestore region and billing remain blocked until owner approval.

## 6. Verification record

- Final PR-head CI [#51089417294](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51089417294) passed on `44e17f024bca8dea6bfdea98e7f337157cff5246`.
- PR #26 merged to canonical `main` as `02c8767ff0da7b30686f4f0ab88304a3a2ad80ef`; post-merge main CI [#51089968164](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51089968164) passed.
- Both runs passed 37 unit/component tests, 7 Playwright browser tests and 26 Auth/Firestore emulator tests. ESLint, strict TypeScript, production build, clean `npm ci`, dependency audit gates, tracked-file credential-pattern scan and server/client boundary checks passed. Emulator tests ran only against the explicit demo project and both emulator hosts.

## 7. Acceptance decision

**Phase 8 is accepted and closed for the repository shared-platform scope.** PR #26 is merged, PR-head and post-merge main CI passed, and file ownership/freeze records are complete. Production Firebase configuration, real administrator identities, region/billing approval and Storage upload/download remain owner-controlled later-phase gates; they are not represented as completed.
