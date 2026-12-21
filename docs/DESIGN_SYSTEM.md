# Time To Time — Design System and Visual Specification

**Status:** Phase 3 design-system baseline; owner-delegated acceptance recorded in the companion acceptance document  
**Phase:** 3 — Design system and visual specification  
**Date:** 21 December 2026  
**Repository:** `mohsinquraishi/TIME-TO-TIME`  
**Scope:** Visual tokens, component contracts, responsive rules, accessibility and implementation handoff. This document specifies the system; it does not implement components or certify an application.

## 1. Design intent and brand protection

The interface should feel clear, dependable, practical and calm for a small GI-sheet manufacturing business. Visual styling must support quick enquiry handling, production follow-up and accurate record work without looking like a generic ecommerce storefront.

**Brand constraints**
- Preserve the existing Time To Time logo exactly as supplied by the owner. Use the approved source asset; do not redraw, trace, simplify, recolour, crop through the mark, distort, add effects or replace it with a text approximation.
- Preserve the business's green identity. The primary UI green below is an accessible interface token selected for this design system; it is **not** claimed to be an exact sampled logo colour or an owner-approved official brand hex.
- Keep white and charcoal as supporting interface neutrals. Do not add decorative brand colours.
- The actual logo asset, its native colour values, clear-space and minimum-size rules must be verified against the owner-approved original before public publication (D-304).
- Do not use municipal/client stencil artwork or any unrelated logo as the Time To Time brand asset.

## 2. Token status and colour palette

The following values are the delegated Phase 3 interface baseline. They are intentionally conservative and can be replaced only if inspection of the approved original brand asset shows a materially different required green; any replacement must retain the contrast requirements below.

| Token | Value | Use |
|---|---|---|
| `color.brand.primary` | `#176B45` | Primary actions, selected navigation, links on light surfaces, key brand accents |
| `color.brand.primary-hover` | `#145A3A` | Hover/pressed primary surfaces |
| `color.brand.tint` | `#EAF4EE` | Subtle selected/brand backgrounds |
| `color.text.primary` | `#1F2937` | Main text and headings |
| `color.text.secondary` | `#475569` | Supporting text, descriptions |
| `color.text.muted` | `#64748B` | Non-essential metadata only; not placeholder-only labels |
| `color.surface.page` | `#F8FAFC` | App/page background |
| `color.surface.default` | `#FFFFFF` | Cards, dialogs, inputs |
| `color.surface.subtle` | `#F1F5F9` | Secondary panels and table headers |
| `color.border.default` | `#CBD5E1` | Standard boundaries |
| `color.border.strong` | `#94A3B8` | Strong boundaries and table separators |
| `color.focus` | `#1D4ED8` | Keyboard focus indicator |
| `color.status.success` | `#166534` | Success text/icon |
| `color.status.warning` | `#92400E` | Warning text/icon |
| `color.status.danger` | `#B42318` | Error/destructive text/icon |
| `color.status.info` | `#1D4ED8` | Informational text/icon |

### Colour and contrast rules

- Normal text must achieve WCAG 2.2 AA contrast of at least 4.5:1; large text at least 3:1. Meaningful component boundaries, icons and graphical information must achieve at least 3:1 against adjacent colours.
- Calculated reference ratios on white: primary green `#176B45` 6.51:1; charcoal `#1F2937` 14.68:1; secondary text `#475569` 7.58:1; muted text `#64748B` 4.76:1; focus blue `#1D4ED8` 6.70:1; danger red `#B42318` 6.57:1. These are static token-pair calculations, not a full application audit.
- White text on primary green `#176B45` is 6.51:1; white text on hover green `#145A3A` is 8.22:1.
- Do not use white text on the pale tint, subtle surfaces or muted status backgrounds.
- Status text/icon uses the corresponding dark status colour on white or a suitably pale neutral/tint. Verify any future tinted pairing before use.
- Never communicate status, selection, error or requiredness by colour alone. Pair colour with text, icon and/or shape.
- Placeholder text is not a substitute for a visible label. Disabled controls must remain identifiable and their disabled reason must be available where the reason is not obvious.

## 3. Typography

**Font family:** native system UI stack; no remote font download is required for the initial release. Preferred CSS stack: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`. This avoids external font loading and keeps rendering familiar across supported devices.

| Token | Size / line height | Weight | Typical use |
|---|---:|---:|---|
| `type.display` | 36 / 44 px | 700 | Public landing headline, sparingly |
| `type.h1` | 30 / 38 px | 700 | Page title |
| `type.h2` | 24 / 32 px | 650–700 | Major section |
| `type.h3` | 20 / 28 px | 600 | Card/dialog section |
| `type.h4` | 18 / 26 px | 600 | Subsection |
| `type.body.large` | 18 / 28 px | 400 | Introductory copy |
| `type.body` | 16 / 24 px | 400 | Default body and form text |
| `type.body.strong` | 16 / 24 px | 600 | Emphasis and key values |
| `type.control` | 14 / 20 px | 500–600 | Buttons, table cells, compact controls |
| `type.caption` | 12 / 16 px | 500 | Secondary metadata only |

Rules:
- Body copy and form values default to 16 px. Dense admin tables may use 14 px, never below 12 px for essential content.
- Use sentence case for navigation, buttons, headings and field labels. Avoid all-caps labels except genuine product artwork or reference data.
- Use tabular numerals for amounts, dates, quantities, reference numbers and measurement values where alignment matters.
- Do not truncate customer names, order references, balances or error messages without a way to inspect the full value.
- Maintain readable line lengths: public text blocks around 60–75 characters; admin data layouts may be wider.

## 4. Spacing, sizing and layout tokens

Use a 4 px base spacing scale. Do not introduce arbitrary one-off values without a documented need.

| Token | Value |
|---|---:|
| `space.1` | 4 px |
| `space.2` | 8 px |
| `space.3` | 12 px |
| `space.4` | 16 px |
| `space.5` | 20 px |
| `space.6` | 24 px |
| `space.8` | 32 px |
| `space.10` | 40 px |
| `space.12` | 48 px |
| `space.16` | 64 px |

- Public content max width: 1200 px; reading text max width: 720 px.
- Admin workspace uses a fluid content area with a desktop sidebar target of 256 px. Tablet collapsed navigation target: 72 px. Mobile uses the accessible navigation drawer defined in Phase 2.
- Standard page padding: 24 px desktop, 20 px tablet, 16 px mobile; compact layouts may reduce to 12 px only when content remains legible.
- Form field vertical spacing: 16 px between fields; related field groups: 24 px.
- Card padding: 20–24 px desktop and 16 px mobile.
- Avoid nested cards and excessive bordered containers. Use whitespace and hierarchy first.

## 5. Shape, border and elevation

| Token | Value | Use |
|---|---:|---|
| `radius.control` | 6 px | Inputs, compact buttons |
| `radius.card` | 8 px | Cards, menus |
| `radius.dialog` | 12 px | Dialogs and larger panels |
| `radius.pill` | 999 px | Small status chips only |
| `border.width.default` | 1 px | Standard boundaries |
| `border.width.emphasis` | 2 px | Focus/selected emphasis |
| `shadow.card` | 0 1px 2px rgba(15,23,42,.06) | Subtle separation only |
| `shadow.dialog` | 0 12px 32px rgba(15,23,42,.16) | Modal elevation |

Do not use shadows as the only boundary indicator. Prefer restrained elevation; no glassmorphism, gradients, glossy effects or decorative animation.

## 6. Responsive breakpoints and behaviour

Mobile-first layout thresholds:

| Token | Width | Behaviour |
|---|---:|---|
| `bp.sm` | 640 px | Wider mobile / compact two-column forms only where safe |
| `bp.md` | 768 px | Tablet layouts; admin sidebar may collapse |
| `bp.lg` | 1024 px | Desktop navigation and multi-column workspaces |
| `bp.xl` | 1280 px | Wide desktop content constraints |

- These are design-system implementation thresholds; components must remain fluid between them.
- Public pages stack content on narrow screens; product enquiry actions remain visible and easy to reach.
- Admin navigation: full grouped sidebar at desktop, collapsible sidebar at tablet, modal/drawer navigation on mobile. Preserve the Phase 2 information architecture.
- Dense admin tables may become labelled record cards on narrow screens. If a table must scroll horizontally, keep the scroll region local, provide an accessible name/keyboard access, and do not cause page-level horizontal overflow.
- Do not hide essential actions, customer identity, status or key record values at smaller widths.
- Dialogs become near-full-screen sheets on small screens; keep close/cancel actions reachable.
- Test at 320, 360, 390, 640, 768, 1024 and 1440 CSS px widths, plus browser zoom/reflow.

## 7. Interaction and component contracts

The following are design contracts for Phase 4 implementation. They do not imply that components currently exist.

### Buttons

| Variant | Purpose | Contract |
|---|---|---|
| Primary | One main action per region | Green fill, white label; clear verb; one visual primary per action group |
| Secondary | Supporting action | White surface, charcoal text, visible border |
| Tertiary / link | Low-emphasis navigation/action | Text treatment with clear hover/focus |
| Destructive | Delete, cancel or irreversible action | Danger colour; confirmation and consequence text for consequential actions |
| Icon-only | Space-constrained action | Accessible name, tooltip where useful, target at least 44×44 px |

Sizes: compact 36 px (dense tables only), default 44 px, large 48 px. Minimum interactive target is 44×44 CSS px as the project usability baseline. Keep adjacent targets separated. Buttons show hover, pressed, keyboard focus, disabled and pending states. Pending actions prevent duplicate submission and announce progress; never display a false success state.

### Inputs and form fields

- Every input has a persistent visible label; required/optional state is stated in text.
- Input height target 44 px; text entry uses 16 px to avoid mobile browser zoom behaviour.
- Help text is adjacent and programmatically associated. Errors identify the field and explain correction in plain language.
- Use appropriate input types, autocomplete and input modes; do not rely on placeholder-only hints.
- Group related fields with a legend; preserve entered values after recoverable server/network errors.
- Validate on submit and, after correction, provide clear inline feedback. Avoid noisy validation on every keystroke.
- Phone, dimensions, units and money must have explicit formatting/units and server-side validation later; visual formatting is not data validation.
- Never mark a form submitted until the server confirms persistence.

### Form layout and validation

- Single-column forms by default; use two columns only for short, related fields on sufficiently wide screens.
- Put the primary submit action after the form content. Keep cancel/back distinct from submit.
- Show an error summary at the top when multiple errors exist, with links/focus to invalid fields.
- Preserve safe values on recoverable errors; explain when a submission outcome is unknown and provide a safe status-check/retry path rather than inviting blind duplicate submission.
- Confirmation is required for destructive actions and actions that materially change an issued quote, order, payment or published media.

### Cards and panels

- Use cards for coherent summaries, dashboard priorities and public product groupings—not as a default wrapper for every element.
- Card heading, supporting content and action hierarchy must be clear. Avoid clickable nested controls inside a clickable card.
- Empty cards explain what belongs there and offer one relevant next action when permitted.
- Sensitive finance summaries remain hidden/disabled until the Phase 11 gate is met.

### Tables and record lists

- Use semantic table headers and captions for genuinely tabular desktop data. Provide sorting/filter labels and clear empty/no-results states.
- Row actions must be keyboard reachable and not rely on hover alone.
- On mobile, transform into labelled record cards or use an accessible local scroll region.
- Keep customer, enquiry, quote, order, payment and fulfilment identifiers distinct. Never visually imply that an enquiry is already an order.
- Highlight overdue/exception records with text and icon, not colour alone. Do not expose finance KPIs before their release gate.

### Navigation

- Public primary navigation remains Home, Products, Gallery, Contact/Enquiry.
- Admin navigation follows the Phase 2 grouped information architecture and exposes only enabled modules.
- Current location is programmatically and visually indicated. Keyboard users can reach every item; mobile drawer traps focus only while open, closes with Escape, and returns focus to its trigger.
- Navigation visibility is not an authorization boundary; server-side access control is required in later phases.

### Dialogs, drawers and popovers

- Use dialogs only for focused decisions or short tasks; do not place long multi-step workflows in a modal.
- Provide a descriptive title, accessible description, visible close/cancel control and logical focus order.
- On open, move focus into the dialog; contain focus while modal; Escape closes only when safe; return focus to the invoking control.
- Destructive or consequential dialogs name the record/action and explain the impact. Avoid ambiguous “Are you sure?” copy.
- Drawers follow the same focus and keyboard rules. Popovers must not be the only place where essential information is available.

### Status badges and notifications

- Status chips use a short text label plus optional icon; colour is supplemental.
- Do not rely on red/green alone. Distinguish pending, waiting for customer, waiting for measurement, design, production, quality/rework, ready, collection/delivery and completed using explicit text.
- Toasts are supplementary, not the only record of success/error. Important errors persist near the relevant form or record.
- Announce asynchronous status changes politely to assistive technology; reserve assertive announcements for urgent blocking errors.

### Loading, empty, error, offline and conflict states

- Loading: preserve layout to reduce shifts; use a labelled progress indicator for longer operations.
- Empty: explain why no records appear and offer a permitted next step.
- Error: explain what failed, whether data was saved, and what action is safe.
- Offline: show connection state and avoid claiming writes were saved; queue writes only if a later approved architecture explicitly supports it.
- Conflict/stale data: show that the record changed, preserve local edits where safe, and require a deliberate reload/reconcile action.
- Permission/session expiry: explain access/session state without leaking sensitive record details; provide sign-in recovery.
- Success: confirm only after server acknowledgement; consequential mutations include a reference or record context.

### Media and specialist placeholders

- Public media appears only after explicit publication approval; default is private.
- Upload controls are absent until the later security/platform gates approve accepted file types, size limits, scanning, access, retention and recovery.
- DTP, AI outline and 3D controls must not appear as enabled features before Phase 13. AI-generated outlines/models must carry a review/presentation-only distinction and must not promise cut-ready manufacturing output.

## 8. Accessibility and motion requirements

Target WCAG 2.2 AA across all public and admin surfaces.

- Semantic landmarks, heading order, accessible names, visible persistent labels and meaningful link text.
- Full keyboard operation, logical focus order, visible focus, no keyboard trap, skip link on long pages and focus restoration after dialogs/drawers.
- Contrast thresholds in §2; test actual text, icons, borders and states, not only token swatches.
- Reflow without two-dimensional page scrolling at 320 CSS px except content that inherently requires two dimensions; zoom to 200% and text resize must not hide content/actions.
- Minimum 44×44 px project target for touch controls; never below WCAG minimum target-size requirements without a documented exception and spacing safeguards.
- Error identification and correction suggestions must be textual and associated with the relevant control.
- Respect `prefers-reduced-motion`; default transitions 120–180 ms and never use motion to communicate essential state.
- Do not autoplay video/audio. Provide pause/stop for any future moving content.
- Accessible names must describe icon-only controls; decorative icons are hidden from assistive technology.
- Do not use colour as the only way to communicate meaning.

## 9. Iconography and imagery

- Use one consistent line-icon family with a common 20 px default size and 1.75–2 px stroke. Icons support labels; they do not replace labels for unfamiliar or consequential actions.
- Use the original owner-approved logo asset unchanged. Keep its aspect ratio and native colours; provide clear space based on the asset's own geometry after it is supplied. Until then, do not invent a logo lockup or minimum-size measurement.
- Product photography must be owner-approved and accurately represent the product. Do not use AI or stock imagery as if it depicts actual Time To Time products.
- Maintain image aspect ratios and provide meaningful alternative text when informative; decorative images use empty alt text.
- Do not add visual assets that imply unverified products, certifications, premises or customer testimonials.

## 10. Content and data presentation

- English is the initial confirmed interface language.
- Use direct, plain language and specific action verbs: “Save enquiry”, “Create quote”, “Record payment”. Avoid vague labels such as “Submit” where a more specific verb is possible.
- Display units with values (mm, inches, HP) and preserve source precision. Do not silently convert or round manufacturing dimensions.
- Dates and times use the approved application display conventions from Phase 1 proposals only after implementation confirms timezone behaviour. Do not use visual design to establish accounting/tax policy.
- Currency, invoice labels, tax fields and finance copy remain accountant-gated; do not add ₹, GST labels or tax calculations as confirmed requirements until D-307 is resolved.
- Do not invent product prices, lead times, warranties, certifications, address, contact details or company history.

## 11. Design-system implementation handoff

Phase 4 consumes this specification to implement tokens and primitives. The implementation must:
1. Keep tokens centralised and semantic; do not scatter raw hex values across feature code.
2. Separate brand, semantic, surface, text, border, spacing, typography, radius, elevation and breakpoint tokens.
3. Provide shared accessible components without embedding product-specific business rules.
4. Provide component variants/states defined in §7 and prevent ad-hoc inconsistent styling.
5. Add automated token/contrast checks where practical and component interaction/accessibility tests.
6. Preserve the Phase 2 UX contracts and use the Phase 3 acceptance checklist before declaring frontend foundation complete.
7. Recheck library/version compatibility during Phase 4; this document does not mandate a component library.

## 12. Explicitly unresolved gates

- **D-304 — Blocked:** approved original Time To Time logo asset and exact brand colour values have not been verified in the canonical repository. The UI token in §2 is a delegated design-system green, not a logo colour claim.
- **Owner content gate — Blocked:** approved product photos, public copy, contact details, address/map pin and commercial statements.
- **Professional gate — Blocked:** all finance/tax language and currency/tax treatment pending accountant confirmation.
- **Later security gate — Blocked:** public/admin uploads and media retention/access rules pending Phases 7–9/13.
- **Phase boundary:** no application code, component library, framework, hosting or runtime dependency is selected by this design document.

## 13. Phase 3 change control

The Phase 3 design tokens and component contracts are owned by Phase 3. Phase 4 implements them. Reopen this specification only for a demonstrated accessibility/contrast defect, inconsistency with an accepted Phase 2 journey, verified brand-asset conflict, or approved requirement change. Record the affected tokens/components, consumers, impact and regression evidence before changing a frozen contract.
