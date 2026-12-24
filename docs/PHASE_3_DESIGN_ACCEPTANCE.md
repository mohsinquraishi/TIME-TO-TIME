# Time To Time — Phase 3 Design System Acceptance

**Status:** Accepted under explicit owner delegation recorded 21 December 2026  
**Phase:** 3 — Design system and visual specification  
**Related:** [Design system](DESIGN_SYSTEM.md), [UX architecture](UX_ARCHITECTURE.md), [Phase 2 acceptance](PHASE_2_UX_ACCEPTANCE.md), [requirements traceability](REQUIREMENTS_TRACEABILITY.md)

## 1. Scope and verification boundary

Phase 3 delivers the visual design system and implementation contracts for Phase 4. It is a documentation/design phase, not an application implementation or visual-conformance test.

Included:
- Semantic colour, typography, spacing, shape, elevation and responsive tokens.
- Public/admin component specifications and interaction states.
- Keyboard, focus, touch, contrast, reflow, zoom, reduced-motion and content rules.
- Brand protection and unresolved owner/professional gates.
- Phase 4 implementation handoff and freeze/change-control boundaries.

Excluded:
- Application code, CSS/token files, component-library installation or framework choice.
- Live browser rendering, screenshot comparison, screen-reader testing, usability testing with staff/customers, or WCAG conformance certification.
- Approval/publication of the original logo, product photographs, business copy, contact details or address.
- Finance/tax/currency policy, public uploads, production hosting or cloud provisioning.

## 2. Engineering acceptance

| ID | Acceptance criterion | Evidence | Result |
|---|---|---|---|
| DS-ENG-01 | Tokens are semantic, centralisable and implementable without scattered raw values | DESIGN_SYSTEM §2–6, §11 | Accepted |
| DS-ENG-02 | Shared component contracts cover focus, hover, pressed, disabled, pending, validation and error behaviour | DESIGN_SYSTEM §7 | Accepted |
| DS-ENG-03 | Consequential actions have safe pending/success/error/conflict semantics | DESIGN_SYSTEM §7 | Accepted |
| DS-ENG-04 | Phase 2 UX boundaries and server-authoritative security boundaries are preserved | DESIGN_SYSTEM §7, §11 | Accepted |
| DS-ENG-05 | No implementation or runtime verification is falsely claimed | Scope boundary and verification record | Accepted |

## 3. Product acceptance

| ID | Acceptance criterion | Evidence | Result |
|---|---|---|---|
| DS-PROD-01 | Visual system supports public discovery and enquiry without ecommerce checkout | DESIGN_SYSTEM §7, §10; Phase 2 sitemap retained | Accepted |
| DS-PROD-02 | Admin visual patterns support two equal admins and operational task prioritisation | DESIGN_SYSTEM §6–7; Phase 2 admin IA retained | Accepted |
| DS-PROD-03 | Enquiry, quote, order, payment, production, quality and fulfilment remain distinct | DESIGN_SYSTEM §7, §10 | Accepted |
| DS-PROD-04 | Finance remains gated and no unverified tax/currency wording is introduced | DESIGN_SYSTEM §10, §12 | Accepted |
| DS-PROD-05 | Media, DTP and 3D remain disabled until their owning phases and security controls are accepted | DESIGN_SYSTEM §7, §12 | Accepted |

## 4. Experience acceptance

| ID | Acceptance criterion | Evidence | Result |
|---|---|---|---|
| DS-EXP-01 | Colour pairs and contrast thresholds are documented with calculated reference ratios | DESIGN_SYSTEM §2 | Accepted as static token review |
| DS-EXP-02 | Typography hierarchy and minimum essential text sizes are specified | DESIGN_SYSTEM §3 | Accepted |
| DS-EXP-03 | Spacing, sizing, responsive breakpoints and small-screen transformations are specified | DESIGN_SYSTEM §4, §6 | Accepted |
| DS-EXP-04 | Buttons, forms, tables, cards, navigation, dialogs, status and feedback components have reusable contracts | DESIGN_SYSTEM §7 | Accepted |
| DS-EXP-05 | Keyboard, focus, touch, zoom/reflow, reduced-motion and non-colour status requirements are specified | DESIGN_SYSTEM §8 | Accepted |
| DS-EXP-06 | Existing logo is protected and no unverified brand asset or official hex is fabricated | DESIGN_SYSTEM §1, §9, §12 | Accepted; asset remains blocked |

## 5. Delegated Phase 3 decisions

| ID | Decision | Status |
|---|---|---|
| D-023 | Adopt `#176B45` as the Phase 3 primary interface green, with `#145A3A` hover and `#EAF4EE` tint. This is a UI token, not an asserted exact logo colour. | Accepted under owner delegation |
| D-024 | Use a native system UI font stack, 4 px spacing base, 6/8/12 px radii and restrained elevation. | Accepted under owner delegation |
| D-025 | Adopt mobile-first breakpoints 640/768/1024/1280 px and a 44×44 px preferred interactive target. | Accepted under owner delegation |
| D-026 | Use semantic status colours with text/icon reinforcement; never rely on colour alone. | Accepted under owner delegation |
| D-027 | Preserve the approved original logo unchanged; do not invent clear-space/minimum-size or recolour rules before the actual asset is verified. | Confirmed constraint; source asset remains blocked under D-304 |
| D-028 | Use the design-system document as Phase 4's visual contract; do not select or install a component library during Phase 3. | Accepted under owner delegation |

## 6. Static verification performed

- Reviewed the accepted Phase 2 UX architecture, wireframes and acceptance plan as inputs.
- Reviewed current decision, backlog, traceability, ownership and freeze registers before updating them.
- Inspected the canonical repository main branch and its tracked file inventory. No approved Time To Time logo asset was present in the repository tree.
- Kept D-304 open: the owner-approved original logo and its exact native colour values must be supplied/verified before public brand asset sign-off.
- Calculated contrast ratios for the specified foreground/background token pairs using the WCAG relative-luminance formula. Key text pairings exceed 4.5:1; see DESIGN_SYSTEM §2.
- Checked that the proposed palette includes accessible primary/hover green, body text, secondary/muted text, focus and status colours on white.
- No application code or executable tests were run; no browser, screen-reader, manual usability or WCAG conformance test is claimed.

## 7. Remaining verification and approval gates

| Gate | Owner | Required before |
|---|---|---|
| Supply/verify original logo and exact brand colours | Owner | Public brand asset publication; revisit only affected brand tokens if needed |
| Verify public copy, product photos, phone/WhatsApp, address/map pin | Owner | Phase 9 publication |
| Approve currency, accounting treatment and finance wording | Accountant + owner | Phase 11 finance release |
| Approve upload types, limits, scanning, access and retention | Security/platform phases | Any upload control or public file intake |
| Implement and test component behaviour, responsiveness, keyboard and assistive technology | Phase 4 and Phase 14 | Frontend/release acceptance |

## 8. Phase 3 disposition

**Engineering:** Accepted as a coherent implementation contract; no code/runtime claim.  
**Product:** Accepted; all Phase 2 workflows and release gates are preserved.  
**Experience:** Accepted as a documented design baseline with static contrast calculations; actual application accessibility remains unverified.

**Owner delegation:** The owner instructed the assistant to complete this phase and make routine decisions on their behalf. Phase 3 acceptance is recorded under that delegation. It is not a claim of owner review of each line, nor approval of blocked owner/accountant facts.

**Phase result:** Complete for design-system documentation and specification. PR #14 merged to the canonical `main` branch on 21 December 2026 at merge commit `ed6fc1c8af541ae7aad6d271cc09d9dec23bc604`. The Phase 3 design-system contract is frozen for Phase 4 consumption. Phase 4 may now begin in sequence; its own scope and acceptance gates still apply.
