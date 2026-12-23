# Time To Time — Phase 9 Public Website and Enquiries Acceptance

**Status:** Accepted and closed — PR #27 merged; post-merge main CI passed  
**Phase owner:** 9 — Public website and enquiries  
**Architecture:** [Phase 9 public website architecture](PHASE_9_PUBLIC_WEBSITE_ARCHITECTURE.md)  
**Base:** `main` at `f2a4e8c349e8fd45e607239aa49be86ffbc1a823`

## 1. Engineering acceptance

| ID | Criterion | Required evidence | Status |
|---|---|---|---|
| P9-ENG-01 | Public route set exists and is independent from protected admin routes | Route/browser tests for home, products, three detail pages, gallery and contact | PR-head and post-merge main verified |
| P9-ENG-02 | Public product copy is typed, bounded and limited to confirmed facts | Unit assertions for every public catalogue field and route copy review | PR-head and post-merge main verified |
| P9-ENG-03 | Public POST is same-origin, JSON-only and bounded to 8 KiB | Route tests for missing/wrong Origin, content type and oversized body | PR-head and post-merge main verified |
| P9-ENG-04 | Public schema rejects unknown/invalid fields and enforces contact/category/message requirements | Zod unit and route tests | PR-head and post-merge main verified |
| P9-ENG-05 | In production, client address is selected only from a configured trusted proxy chain | Parser tests for forged prefix, hop count, invalid IP, missing config and malformed chain | PR-head and post-merge main verified |
| P9-ENG-06 | Per-client rate limiting is durable and atomic, with no raw IP persisted | Concurrent and boundary emulator tests plus persisted document inspection | PR-head and post-merge main verified |
| P9-ENG-07 | Public idempotency prevents duplicate writes and rejects key/payload mismatch | Emulator replay/conflict tests | PR-head and post-merge main verified |
| P9-ENG-08 | Enquiry, activity and audit commit atomically with server-derived source/status/actor | Emulator transaction tests | PR-head and post-merge main verified |
| P9-ENG-09 | No public API exposes private enquiry records; Firestore Rules remain default-deny | Route inventory, Rules emulator tests and changed-file review | PR-head and post-merge main verified |
| P9-ENG-10 | Rate-limit documents have an explicit TTL policy and deployment gate | Firestore index JSON validation and documentation review | PR-head and post-merge main verified |
| P9-ENG-11 | No secrets, live cloud resources, contact data or unapproved media added | Credential scan and changed-file/environment review | PR-head and post-merge main verified |
| P9-ENG-12 | Existing Phase 4–8 contracts remain stable | Full unit, browser, Auth/Firestore emulator CI and shared-file regression review | PR-head and post-merge main verified |

## 2. Product acceptance

| ID | Criterion | Required evidence | Status |
|---|---|---|---|
| P9-PROD-01 | Home and catalogue accurately describe only the three confirmed GI-sheet product categories | Owner-fact traceability review; no prices or unsupported specs | PR-head and post-merge main verified |
| P9-PROD-02 | Stencil journey clearly explains size range, limited designs, larger-size request and enquiry-led workflow | Browser/content test; no cart or checkout | PR-head and post-merge main verified |
| P9-PROD-03 | Motor-cover page lists only 0.5, 1, 1.5 and 2 HP | Browser/content test | PR-head and post-merge main verified |
| P9-PROD-04 | Chimney page states site measurement and Hyderabad-only scope | Browser/content test | PR-head and post-merge main verified |
| P9-PROD-05 | Website enquiry is recorded in the existing admin enquiry workflow as Website | Emulator persistence test, protected admin list/detail source review and anonymous page-guard browser check | PR-head and post-merge main verified |
| P9-PROD-06 | Submission creates no customer, quote, order, payment or assignment | Unique-marker emulator customer query, absent assignment/foreign-key assertions and service write-set review | PR-head and post-merge main verified |
| P9-PROD-07 | Unapproved phone, WhatsApp, address, logo and product images are not published | Static content/media review | PR-head and post-merge main verified |
| P9-PROD-08 | Gallery provides a clear empty state until approved photos are available | Browser/content test | PR-head and post-merge main verified |
| P9-PROD-09 | Form explains the actual enquiry-recording purpose without unsupported legal/privacy promises | Content review and browser assertion | PR-head and post-merge main verified |

## 3. Experience acceptance

| ID | Criterion | Required evidence | Status |
|---|---|---|---|
| P9-UX-01 | Navigation works with keyboard, touch and narrow-screen layout | Playwright keyboard, touch and mobile viewport tests | PR-head and post-merge main verified |
| P9-UX-02 | Every public route reflows at narrow, tablet and desktop widths | Playwright viewport tests for every public route at 320, 768 and 1280 CSS px; no horizontal overflow | PR-head and post-merge main verified |
| P9-UX-03 | Form labels, required fields, hints, errors and success announcement are accessible | Semantic form source review and Playwright labels, error/success assertions | PR-head and post-merge main verified |
| P9-UX-04 | Recoverable failure preserves user input; busy state prevents accidental double submit | Browser tests with intercepted failure/retry | PR-head and post-merge main verified |
| P9-UX-05 | Public controls implement WCAG 2.2 AA foundations; full conformance audit is a Phase 14 release gate | Source-level accessibility checklist, contrast calculation and keyboard/touch/reflow browser tests; full assistive-technology and real-device review remains Phase 14 | PR-head and post-merge main verified for implemented scope; full WCAG verification remains Phase 14 |
| P9-UX-06 | No essential information depends on photos, colour or animation | Content and keyboard review | PR-head and post-merge main verified |
| P9-UX-07 | Form includes a concise data-use note and warning not to submit sensitive identity/payment details | Browser/content test | PR-head and post-merge main verified |

## 4. PR-head verification record

- PR #27 head `6ee53a9c49d6b538001578872db69f644a5bf5de` passed CI run [#51351801895](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51351801895).
- PR #27 merged to canonical `main` as `6201580fb8aef7aac289cfa3d4dd30a5bcb9c56a`; post-merge main CI [#51352324740](https://github.com/mohsinquraishi/TIME-TO-TIME/actions/runs/51352324740) passed.
- 65 unit/component tests, 15 Playwright browser tests and 30 Auth/Firestore emulator tests passed.
- Clean `npm ci`, ESLint, strict TypeScript, production build, high/critical full-tree dependency audit, production dependency audit at moderate severity, tracked-file credential scan and server/client boundary checks passed.
- Seven moderate findings remain in development-only Firebase CLI transitive dependencies; production dependency audit passed. No new dependency was added.
- Accessibility source review: semantic header/navigation/main/footer, skip link, visible keyboard focus, labelled controls, fieldset/legend, associated help text, alert/status announcements, and reduced-motion support were checked. Contrast calculations: primary green/white 6.51:1; body text/white 7.58:1; public control border/white 4.76:1; footer text/charcoal 11.91:1; error text/background 8.24:1; success text/background 8.71:1; focus blue/white 6.70:1. Full assistive-technology, 200% zoom and real-device QA remain Phase 14 gates.

## 5. Required verification commands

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

## 6. Phase 9 acceptance decision

**Phase 9 is accepted and closed for the repository implementation scope.** PR #27 is merged, PR-head and post-merge main CI passed, and changed-file ownership/freeze records are complete. This does not mean production launch readiness: owner-controlled logo/photos/contact details/address/domain, legal privacy notice, production proxy topology, HMAC secret, verified Firestore TTL activation and Phase 14 assistive-technology/WCAG review remain explicit gates.
