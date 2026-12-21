# Time To Time — Frontend Architecture and Foundation

**Status:** Phase 4 implementation baseline; acceptance pending executable verification  
**Phase owner:** 4 — Frontend architecture and foundation  
**Consumers:** Phases 8–14  
**Canonical repository:** mohsinquraishi/TIME-TO-TIME

## 1. Scope and boundaries

Phase 4 establishes the frontend runtime, App Router composition, shared accessible UI primitives, TypeScript conventions and frontend test harness.

Included: Next.js App Router, React/TypeScript, public route-group boundary, reserved admin boundary, root metadata/global tokens, error/loading/not-found states, generic UI primitives, local state conventions, unit/component/browser tests, CI and reproducible npm installation.

Excluded: Firebase SDK/Admin SDK, database, Storage, server actions, API routes and business services (Phases 5–6); authentication/session/authorization (Phase 7); admin workspace and CRM shell (Phase 8); public product/gallery/contact/enquiry features (Phase 9); orders, finance, DTP, media, 3D and deployment.

The root page is an internal development preview with noindex/nofollow. It is not the public business website.

## 2. Delegated technology decisions

| Area | Decision | Reason / boundary |
|---|---|---|
| Framework | Next.js App Router, React 19, strict TypeScript | Aligns with approved proposed stack and route composition |
| Runtime | Node.js 24 LTS, pinned by .nvmrc | Keep local and CI runtimes consistent |
| Package manager | npm, exact direct dependency pins, committed package-lock.json | Reproducible npm ci installs |
| Styling | CSS Modules plus semantic CSS custom properties | Native Next support, component scoping and direct mapping to Phase 3 tokens |
| UI primitives | Small first-party components | Avoid premature component-library lock-in |
| Unit/component tests | Vitest + Testing Library + jsdom | Test accessible shared component contracts |
| Browser smoke | Playwright Chromium against production build | Validate route, headers, keyboard and narrow viewport |
| Client state | Local React state by default; URL state only when navigable/shareable | No global state package until a demonstrated need exists |
| Forms | Native semantic controls and visible labels | Schema/server validation belongs to Phase 5 and feature phases |
| Icons | No icon package selected | Add only when actual screen inventory needs it |

Tailwind/shadcn are not adopted in this foundation. CSS Modules and semantic tokens are the delegated styling choice.

## 3. Route and layout architecture

App Router route groups separate URL structure from layout ownership.

- src/app/layout.tsx: document, metadata and global styles.
- src/app/globals.css: semantic tokens and base rules.
- src/app/error.tsx, loading.tsx and not-found.tsx: safe system states.
- src/app/(public)/layout.tsx: public skip link and layout boundary.
- src/app/(public)/page.tsx: temporary internal preview only.
- src/app/(admin)/ is reserved; no administrator route is exposed in Phase 4.
- src/components/ui/ contains generic reusable primitives.
- src/features/ is introduced by the phase that owns each business feature.
- src/lib/ contains small shared utilities; server-only code is governed by Phase 5.
- src/test/ contains unit/component test setup; e2e/ contains browser smoke tests.

Public pages are implemented in Phase 9. Phase 7 owns sign-in, sessions, authorization and protected route enforcement. Phase 8 owns the admin shell and shared business workspace. Phase 4 creates no login, admin dashboard or public business page.

## 4. Module and import boundaries

Allowed dependency direction:
1. App Router files compose layouts and feature entry points.
2. Feature folders own domain UI, client state and presentation contracts in their owning phase.
3. Shared UI primitives contain reusable visual behaviour only and never import features.
4. Shared utilities stay small and domain-neutral.

Rules:
- No circular imports or default feature-to-feature imports.
- No business rules, totals, permissions or data access inside visual components.
- No server-only module may be imported into a client component.
- Default to React Server Components. Add use-client boundaries only where browser interaction/state requires them.
- Client state is local by default. Do not add Redux, Zustand or another global state library without a documented cross-feature need.
- Keep page components thin and avoid barrel exports that obscure server/client boundaries.

## 5. Shared UI primitive contracts

Phase 4 implements generic Button, TextField, Card and Notice primitives.

- Button: primary, secondary, tertiary and destructive variants; small/default/large sizes; native disabled state; default type=button to prevent accidental form submission.
- TextField: persistent visible label, explicit required/optional state, associated hint/error text, aria-invalid and aria-describedby.
- Card: neutral presentational article container without domain-specific interactions.
- Notice: explicit info/success/warning/error text, semantic status/alert role and live announcement.

Primitives use Phase 3 tokens and component states. They are not the complete Phase 8/9 component library.

## 6. Error, loading and recovery patterns

- Loading state announces progress and preserves a stable page structure.
- Generic error boundary does not render raw exception text, stack traces, tokens or record details.
- Not-found state provides a safe return path.
- No data mutation or success state exists in Phase 4.
- Offline mutation recovery, request IDs, server validation and idempotency belong to Phase 5 and later.

## 7. Styling and responsive rules

- CSS Modules scope component styles; global CSS contains semantic tokens, base typography, focus and reduced-motion behaviour.
- Tokens mirror docs/DESIGN_SYSTEM.md: primary green #176B45, hover #145A3A, tint #EAF4EE, text/surface/border/focus/status colours, 4 px spacing scale and 6/8/12 px radii.
- System UI font stack; no external font request.
- No logo is drawn, substituted or recoloured. The approved original asset remains owner-gated.
- Breakpoints follow Phase 3: 640/768/1024/1280 px. Components remain fluid between thresholds.
- Browser smoke tests include 320 CSS px. Full zoom/reflow checks remain in Phase 14.

## 8. Security and privacy boundaries

- No Firebase configuration, API key, Admin SDK, auth cookie, business record, customer data or financial value is present in Phase 4 client code.
- The temporary root preview is noindex/nofollow and contains no unapproved commercial claims.
- Baseline headers: X-Content-Type-Options: nosniff, X-Frame-Options: DENY, strict-origin referrer policy and restrictive permissions policy.
- CSP, HSTS, CSRF, auth/session, server validation and deployment headers require their owning security/deployment phases and a verified hosting model.
- Browser-visible route structure is not an access-control boundary.
- Dependency install/build must not require service-account keys or production credentials.

## 9. Verification contract

Required automated CI:
1. npm ci from committed lockfile.
2. ESLint.
3. Strict TypeScript check.
4. Vitest component suite.
5. Next.js production build.
6. Playwright Chromium smoke tests against the production build.
7. Browser checks for security header, noindex preview, skip link, 404 and 320 px overflow.

Phase 14 adds full keyboard/screen-reader/manual accessibility, multi-browser, responsive, performance, security and recovery verification. Phase 4 CI is not a WCAG conformance certificate.

## 10. Official technical references reviewed

- Node.js release schedule: https://github.com/nodejs/Release — Node 24 is in LTS maintenance on the reviewed schedule.
- Next.js version 16 guide: https://nextjs.org/docs/app/guides/upgrading/version-16.
- Next.js React support: https://nextjs.org/docs/messages/react-version — React 19 is recommended for Next.js 16.
- Next.js ESLint configuration: https://nextjs.org/docs/app/api-reference/config/eslint — Next.js 16.4+ supports ESLint 10; bundled plugin peer metadata may still generate npm warnings.
- Tailwind theme documentation reviewed; CSS Modules selected instead: https://tailwindcss.com/docs/theme.
