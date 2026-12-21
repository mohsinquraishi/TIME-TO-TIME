# Time To Time — Phase 2 UX Acceptance and Verification Plan

**Status:** Accepted planning and design acceptance record — 21 December 2026  
**Owner phase:** 2 — UI/UX and experience architecture  
**Related:** [UX architecture](UX_ARCHITECTURE.md), [low-fidelity wireframes](PHASE_2_UX_WIREFRAMES.md), [requirements traceability](REQUIREMENTS_TRACEABILITY.md)

## 1. Purpose and verification boundary

This document records the Phase 2 acceptance criteria and the evidence actually available.

Phase 2 is a documentation/design-architecture phase. Its outputs are information architecture, user journeys, screen inventory, responsive interaction contracts, structural wireframes and usability/accessibility acceptance criteria.

It does **not** claim:
- A production visual design system (Phase 3).
- Implemented routes, components, forms or backend services.
- Browser, build, automated test, assistive-technology or real-user testing.
- WCAG conformance of an application that does not yet exist.
- Owner approval of unverified business content or professional decisions.

## 2. Engineering acceptance

| ID | Acceptance criterion | Evidence required in Phase 2 | Status |
|---|---|---|---|
| ENG-UX-01 | Public and admin surfaces have separate navigation and data-access boundaries | Sitemap, screen inventory and no-customer-account constraint | Accepted |
| ENG-UX-02 | Exactly two initial admins have equal full permissions; UI must not imply UI hiding is authorization | Admin journey and access model | Accepted |
| ENG-UX-03 | Public enquiry is not an automatic quote/order/payment | Public journey, form contract and success/error states | Accepted |
| ENG-UX-04 | Every mutation distinguishes pending, confirmed success, failure, offline and stale conflict | Shared state matrix and action contracts | Accepted |
| ENG-UX-05 | Retry and duplicate prevention are explicit for consequential submissions | Safe retry and idempotency UX requirements | Accepted |
| ENG-UX-06 | Quote version, order item, measurement, quality and fulfilment states remain distinct | Admin wireframes and lifecycle journeys | Accepted |
| ENG-UX-07 | Private media is private by default; public publication is explicit | Media workflow and visibility rules | Accepted |
| ENG-UX-08 | Future modules remain hidden/disabled until their owning phase/release is accepted | Navigation and release-gating rules | Accepted |
| ENG-UX-09 | Phase 2 does not make schema, API, visual token or implementation decisions owned by later phases | Phase handoff and exclusions | Accepted |

## 3. Product acceptance

| ID | Acceptance criterion | Evidence required | Status |
|---|---|---|---|
| PROD-UX-01 | Public visitor can discover only the three confirmed product categories | Public sitemap and product wireframes | Accepted |
| PROD-UX-02 | Stencil page communicates no checkout and enquiry → feasibility → quote → approval/payment → design | Stencil journey and product wireframe | Accepted |
| PROD-UX-03 | Motor-cover page shows only 0.5, 1, 1.5 and 2 HP; collection is normal; bulk transport caveat is accurate | Motor-cover journey and product wireframe | Accepted |
| PROD-UX-04 | Chimney page states Hyderabad-only and site measurement required | Chimney journey and product wireframe | Accepted |
| PROD-UX-05 | Admin can record quick enquiry without a complete customer record | Enquiry creation and detail wireframes | Accepted |
| PROD-UX-06 | Admin can follow customer → enquiry → quote version → approval → explicit order conversion | Journey and quote/order wireframes | Accepted |
| PROD-UX-07 | Multi-item orders retain independent item progress and partial fulfilment visibility | Order/job-card wireframe | Accepted |
| PROD-UX-08 | Chimney measurement is a versioned gate; failed quality check blocks readiness; production and fulfilment remain distinct | Exception paths and order/measurement wireframes | Accepted |
| PROD-UX-09 | Finance remains unavailable until accountant-approved rules and its owning phase gates pass | Navigation and finance gating | Accepted |
| PROD-UX-10 | DTP, media and 3D journeys are planned but not implemented early | Specialist workspace journeys and handoff | Accepted |

## 4. Experience acceptance

| ID | Acceptance criterion | Evidence required | Status |
|---|---|---|---|
| EXP-UX-01 | Public and admin navigation patterns are defined for desktop/tablet/mobile | UX architecture and responsive matrix | Accepted |
| EXP-UX-02 | Structural low-fidelity wireframes define hierarchy and action placement for key screens | PHASE_2_UX_WIREFRAMES.md | Accepted |
| EXP-UX-03 | Loading, empty, no-results, validation, pending, success, failure, permission, conflict, offline and confirmation states are covered | Shared interaction-state matrix | Accepted |
| EXP-UX-04 | Keyboard, focus, labels, errors, contrast, zoom/reflow, touch and reduced-motion requirements are documented | Accessibility acceptance section | Accepted |
| EXP-UX-05 | Task-based usability scenarios exist for public, admin and specialist workflows | UX_ARCHITECTURE §16 | Accepted |
| EXP-UX-06 | No visual token or component dimension is prematurely frozen | Explicit Phase 3 handoff | Accepted |

## 5. Task-based usability test plan for later execution

These scenarios are acceptance scripts for Phase 14 and product-owner review. They are **not reported as executed**.

### Public visitor tasks

1. From Home, locate stencils and identify the size range and limited design availability.
2. Explain why there is no online checkout and find the enquiry route.
3. Locate the motor-cover options and identify normal collection.
4. Locate chimney information and identify the Hyderabad/site-measurement restriction.
5. Submit a valid enquiry; then recover from a validation or network failure without believing an unconfirmed submission succeeded.
6. Navigate the gallery and operate image zoom using keyboard and touch.

**Pass condition:** each task can be completed without account creation, misleading claims, hidden required information or false submission success.

### Administrator tasks

1. Sign in as either provisioned admin and locate the current day's priorities.
2. Record a quick phone/WhatsApp/walk-in enquiry with incomplete customer details.
3. Search and filter an enquiry, add a communication note and schedule a follow-up.
4. Link an enquiry to an existing customer without losing the enquiry history.
5. Create a quote revision and record approval against the exact issued version.
6. Explicitly convert an approved quote into an order.
7. Progress one order item while another item remains in a different stage.
8. Record a failed quality check and verify readiness is blocked until rework/recheck.
9. Record partial fulfilment and verify remaining quantities remain correct.
10. Attempt to progress a chimney job without a completed measurement and verify the UI explains the blocker.
11. Recover from a stale update, network loss and session expiry without silent overwrite or duplicate creation.

**Pass condition:** both admins have equivalent capabilities; the workflow remains traceable; each consequential action is explicit and recoverable.

### Specialist workspace tasks (Phase 13)

1. Create a DTP project, choose sheet units/settings, edit an outline and review bridge/counter warnings.
2. Inspect a full-sheet preview and identify overflow, clipping or physical-scale warnings.
3. Compare original and enhanced media and verify publication remains private until explicitly approved.
4. Inspect a 3D asset and distinguish AI presentation-only output from measured CAD/manual manufacturing reference.

**Pass condition:** the operator can understand the state, provenance, units and manufacturing limitations without relying on colour alone.

## 6. Accessibility and responsive verification plan

Phase 14 must record results for:

- Keyboard-only completion of all public/admin core tasks.
- Logical focus order, visible focus, dialog/drawer focus trap where appropriate, and focus restoration.
- Screen-reader labels, instructions, error summaries, status announcements and image alternatives.
- Text contrast of at least 4.5:1 for normal text and 3:1 for large text; applicable non-text controls/focus indicators at 3:1.
- Reflow at 320 CSS px and text zoom to 200%, with no loss of essential content/actions.
- Touch target sizing; prefer 44×44 CSS px and satisfy WCAG 2.2 AA minimum/exception conditions.
- Reduced-motion preference.
- No hover-only interaction.
- Responsive tests on representative narrow mobile, wide mobile, tablet, laptop and desktop widths; no page-level horizontal overflow.
- Data-table alternatives and clear contained scrolling where two-dimensional presentation is genuinely required.

Automated accessibility scans are supplementary; manual keyboard and assistive-technology review remain required.

## 7. Phase 2 deliverable checklist

- [x] Reviewed PR #10's UX architecture against accepted Phase 1 requirements.
- [x] Corrected the stale Phase 1 label; transferred the UX work into Phase 2 ownership.
- [x] Confirmed public sitemap and product-specific enquiry journeys.
- [x] Defined two-admin navigation and functional screen inventory.
- [x] Defined admin daily tasks, record relationships and exception paths.
- [x] Defined loading, empty, validation, error, success, offline, conflict and confirmation patterns.
- [x] Defined desktop/tablet/mobile behaviour without freezing Phase 3 tokens.
- [x] Added DTP Studio, media and 3D high-level journeys.
- [x] Added structural low-fidelity wireframes for public, admin and specialist screens.
- [x] Added task-based usability scripts and WCAG 2.2 AA acceptance plan.
- [x] Preserved owner, accountant, privacy, measurement, content and security gates.
- [x] Cross-checked the deliverables against Phase 1 requirements and traceability.
- [x] Recorded Engineering, Product and Experience acceptance under delegated owner authority.
- [x] Recorded file ownership and freeze disposition.

## 8. Phase 2 acceptance record

**Decision:** Phase 2 is accepted and closed as a UX/experience architecture and structural wireframe planning phase on 21 December 2026, under the owner's explicit delegation to make decisions and complete the current phase.

**Engineering acceptance:** interaction, privacy, access, failure, retry, conflict and lifecycle boundaries are specified. Later technical contracts and implementation remain in their owning phases.

**Product acceptance:** all confirmed customer/admin workflows and future specialist journeys are represented without adding products, commercial promises or changing the accepted business process.

**Experience acceptance:** navigation, screen hierarchy, structural wireframes, responsive behaviour, accessibility requirements and task-based usability criteria are documented.

**Verification limit:** static documentation review only. No application build, browser execution, automated tests, real-user session or accessibility conformance audit was performed.

**Next phase:** Phase 3 — Design system and visual specification. Do not start Phase 4 implementation until Phase 3 is accepted. PR #8 remains unmerged and must be reviewed against the approved UX and design system before its components are reused.

## 9. Remaining release gates (not Phase 2 blockers)

- Owner-approved logo, product photos, business copy, phone/WhatsApp, address and map pin.
- Owner-defined chimney measurement fields/units, quality criteria and visit rules.
- Accountant-approved currency, tax treatment and financial-document rules.
- Legal/accounting retention and privacy notice wording.
- Phase 7 upload security and Phase 8 attachment platform before any file-upload UI is enabled.
- Phase 3 visual tokens and polished visual component specifications.
- Phase 14 actual usability, accessibility, security and integrated regression evidence.

