# Time To Time — Phase 9 Public Website and Enquiries Acceptance

**Status:** Criteria defined; implementation and verification pending  
**Phase owner:** 9 — Public website and enquiries  
**Architecture:** [Phase 9 public website architecture](PHASE_9_PUBLIC_WEBSITE_ARCHITECTURE.md)  
**Base:** `main` at `f2a4e8c349e8fd45e607239aa49be86ffbc1a823`

## 1. Engineering acceptance

| ID | Criterion | Required evidence | Status |
|---|---|---|---|
| P9-ENG-01 | Public route set exists and is independent from protected admin routes | Route/browser tests for home, products, three detail pages, gallery and contact | Pending |
| P9-ENG-02 | Public product copy is typed, bounded and limited to confirmed facts | Unit assertions for every public catalogue field and route copy review | Pending |
| P9-ENG-03 | Public POST is same-origin, JSON-only and bounded to 8 KiB | Route tests for missing/wrong Origin, content type and oversized body | Pending |
| P9-ENG-04 | Public schema rejects unknown/invalid fields and enforces contact/category/message requirements | Zod unit and route tests | Pending |
| P9-ENG-05 | Trusted client address is selected only from a configured proxy chain | Parser tests for forged prefix, hop count, invalid IP, missing config and malformed chain | Pending |
| P9-ENG-06 | Per-client rate limiting is durable and atomic, with no raw IP persisted | Concurrent and boundary emulator tests plus persisted document inspection | Pending |
| P9-ENG-07 | Public idempotency prevents duplicate writes and rejects key/payload mismatch | Emulator replay/conflict tests | Pending |
| P9-ENG-08 | Enquiry, activity and audit commit atomically with server-derived source/status/actor | Emulator transaction tests | Pending |
| P9-ENG-09 | No public API exposes private enquiry records; Firestore Rules remain default-deny | Route inventory, Rules emulator tests and changed-file review | Pending |
| P9-ENG-10 | Rate-limit documents have an explicit TTL policy and deployment gate | Firestore index JSON validation and documentation review | Pending |
| P9-ENG-11 | No secrets, live cloud resources, contact data or unapproved media added | Credential scan and changed-file/environment review | Pending |
| P9-ENG-12 | Existing Phase 4–8 contracts remain stable | Full unit, browser, Auth/Firestore emulator CI and shared-file regression review | Pending |

## 2. Product acceptance

| ID | Criterion | Required evidence | Status |
|---|---|---|---|
| P9-PROD-01 | Home and catalogue accurately describe only the three confirmed GI-sheet product categories | Owner-fact traceability review; no prices or unsupported specs | Pending |
| P9-PROD-02 | Stencil journey clearly explains size range, limited designs, larger-size request and enquiry-led workflow | Browser/content test; no cart or checkout | Pending |
| P9-PROD-03 | Motor-cover page lists only 0.5, 1, 1.5 and 2 HP | Browser/content test | Pending |
| P9-PROD-04 | Chimney page states site measurement and Hyderabad-only scope | Browser/content test | Pending |
| P9-PROD-05 | Website enquiry is recorded in the existing admin enquiry workflow as Website | Emulator persistence test and protected admin list/detail browser check | Pending |
| P9-PROD-06 | Submission creates no customer, quote, order, payment or assignment | Emulator customer-count assertion, absent assignment/foreign-key assertions and service write-set review | Pending |
| P9-PROD-07 | Unapproved phone, WhatsApp, address, logo and product images are not published | Static content/media review | Pending |
| P9-PROD-08 | Gallery provides a clear empty state until approved photos are available | Browser/content test | Pending |
| P9-PROD-09 | Form explains the actual enquiry-recording purpose without unsupported legal/privacy promises | Content review and browser assertion | Pending |

## 3. Experience acceptance

| ID | Criterion | Required evidence | Status |
|---|---|---|---|
| P9-UX-01 | Navigation works with keyboard, touch and narrow-screen layout | Playwright keyboard, touch and mobile viewport tests | Pending |
| P9-UX-02 | All public routes are responsive at narrow, tablet and desktop widths | Playwright viewport tests; no horizontal overflow | Pending |
| P9-UX-03 | Form labels, required fields, hints, errors and success announcement are accessible | Testing Library and Playwright accessibility assertions | Pending |
| P9-UX-04 | Recoverable failure preserves user input; busy state prevents accidental double submit | Browser tests with intercepted failure/retry | Pending |
| P9-UX-05 | Focus, contrast, zoom/reflow and reduced-motion behaviour meet WCAG 2.2 AA target | Automated checks plus manual checklist; do not claim full certification from automation alone | Pending |
| P9-UX-06 | No essential information depends on photos, colour or animation | Content and keyboard review | Pending |
| P9-UX-07 | Form includes a concise data-use note and warning not to submit sensitive identity/payment details | Browser/content test | Pending |

## 4. Required verification commands

- `npm ci --no-audit --no-fund`
- `npm run lint`
- `npm run typecheck`
- `npm run check:server-boundaries`
- `npm run test:unit`
- `npm run build`
- `npm run test:e2e`
- `npm run test:emulated`
- `npm audit --audit-level=high`
- `npm audit --omit=dev --audit-level=moderate`
- Tracked-file credential-pattern scan from CI.

## 5. Phase 9 acceptance decision

**Phase 9 is not accepted until** all repository-scope Engineering, Product and Experience criteria pass on PR head, changed-file ownership is recorded, the PR merges to canonical `main`, and post-merge main CI passes. Owner-controlled content and production ingress/secret/TTL configuration remain explicit release gates and must be listed separately rather than falsely marked complete.
