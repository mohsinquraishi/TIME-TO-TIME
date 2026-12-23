# Time To Time — Phase 9 Public Website and Enquiries Architecture

**Status:** Accepted and merged through PR #27 (`6201580fb8aef7aac289cfa3d4dd30a5bcb9c56a`); owner-delegated technical decisions recorded in `docs/DECISIONS.md`  
**Phase:** 9 — Public website and enquiries  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`  
**Base:** `main` at `f2a4e8c349e8fd45e607239aa49be86ffbc1a823`  
**Date:** 23 December 2026

## 1. Phase objective

Replace the Phase 4 internal development preview at the public root with a real, responsive, accessible business website that presents only verified business/product facts and captures public enquiries into the existing Phase 8 enquiry workflow.

The website is not an ecommerce checkout. It does not create customer accounts, quotes, orders, payments or customer records automatically.

## 2. Confirmed facts allowed in public copy

- Time To Time manufactures GI-sheet products in Hyderabad, Telangana, India.
- GI-sheet stencils: sizes 0.5–24 inches; larger sizes may be requested; available designs are limited.
- GI-sheet motor covers: 0.5, 1, 1.5 and 2 HP.
- Custom GI-sheet chimneys: site measurement is required; chimney service is limited to Hyderabad.

Do not publish unverified prices, thickness/grade/finish, lead times, warranties, certifications, testimonials, business history, installation/delivery promises, tax claims, address, map pin, phone or WhatsApp numbers.

The prior user-supplied business-history statement is not treated as publication approval. Marketing claims such as "best quality" or "better prints" are excluded unless the owner approves exact wording.

## 3. Content and asset publication boundary

- Product information is a small, typed, source-controlled public catalogue owned by Phase 9. It contains only the confirmed facts above; it is not an admin CMS.
- No product photo or logo file is present in the verified Phase 9 base tree. Until the owner-approved original logo and photographs are supplied, the header may show the plain business name as text (not a recreated logo) and the gallery must show a neutral empty state. Do not use AI, stock, scraped, generated or placeholder product imagery.
- The empty gallery explains that approved photographs are not available for display yet; it must not imply product unavailability.
- Phone, WhatsApp, street address and map links are omitted until owner-approved values are supplied. The website enquiry form remains the available contact route.
- Static public content is published from the codebase; public visitors cannot write or publish catalogue/gallery content.

## 4. Routes and information architecture

| Route | Purpose |
|---|---|
| `/` | Verified business introduction, three product categories, enquiry CTA |
| `/products` | Three-category catalogue index |
| `/products/stencils` | Stencil facts and enquiry route |
| `/products/motor-covers` | Motor-cover HP options and enquiry route |
| `/products/chimneys` | Custom chimney facts, Hyderabad-only scope and enquiry route |
| `/gallery` | Approved product gallery; neutral empty state until owner-approved images exist |
| `/contact` | Public enquiry form and safe submission states |

Global public navigation: Home, Products, Gallery and Contact. No customer login, tracking, cart, checkout, pricing, admin links or unapproved business pages.

## 5. Public enquiry form contract

Required: contact name, contact phone, one or more product categories, and a concise requirements/message field. Optional: email and city/area. Do not collect address, identity documents, attachments, financial data or unnecessary personal information.

The browser submits JSON to `POST /api/public/enquiries`. The server:
1. Enforces exact same-origin `Origin` matching configured `APP_ORIGIN`; rejects absent or mismatched origins.
2. Requires `application/json` and enforces an 8 KiB body limit.
3. Validates a strict Zod schema; derives `source = website`, status `new`, timestamps, actor and request ID on the server.
4. Uses a visually hidden honeypot and a minimum form-completion interval as supplementary bot signals. Bot-like submissions are rejected with a generic validation response and are not persisted.
5. Resolves the client address only from a configured trusted proxy chain. The exact trusted hop count is deployment-specific; in production, if it is missing, malformed or insufficient, the endpoint fails closed. Non-production only may use zero trusted hops and a loopback fallback for local development. Never trust an arbitrary leftmost `X-Forwarded-For` value or a caller-provided IP header.
6. Applies a durable Firestore transaction rate limit of 5 accepted submissions per client address per 15-minute window. The client address is HMACed with a server-only secret; raw IP addresses are never stored. Idempotent retries do not consume another quota slot.
7. Uses an idempotency key so a network retry cannot create duplicate enquiries. Reusing a key with a different payload returns conflict.
8. Atomically creates an `enquiries` record, activity event and audit event. The record uses the existing Phase 8 enquiry collection and schema conventions; source is always `website`; actor is the explicit non-admin sentinel `public:website`. No customer record, assignment, quote or order is created.
9. Returns a generic success state without exposing internal Firestore IDs or private record data.

The rate-limit key is HMAC-SHA256 of the resolved address with a server-only `PUBLIC_ENQUIRY_RATE_LIMIT_SECRET` (minimum 32 characters). Window documents contain only the digest, count and expiry; configure Firestore TTL for `publicRateLimits.expiresAt`. Do not store raw addresses or full request bodies in logs.

### Required runtime configuration

- `APP_ORIGIN`: existing exact public origin configuration.
- `PUBLIC_ENQUIRY_TRUSTED_PROXY_HOPS`: integer 1–5, set only after verifying the actual production ingress/proxy chain and preventing direct untrusted access to the origin.
- `PUBLIC_ENQUIRY_RATE_LIMIT_SECRET`: server-only secret, minimum 32 characters, supplied via the approved secret manager at deployment; never committed or exposed to the browser.
- `PUBLIC_ENQUIRY_TTL_READY=true`: production-only readiness flag set only after both Firestore TTL policies are verified `ACTIVE`; otherwise public intake returns 503. TTL deletion is cleanup, while application expiry checks preserve correctness.

The route returns 503 and does not write if the trusted proxy configuration or HMAC secret is unavailable. This allows the code and tests to be delivered without pretending the unverified production hosting topology is ready.

## 6. Data ownership and integration

- Phase 9 owns public route components, public catalogue copy, form schemas/client interactions, public API route and public submission service.
- Phase 8 remains the owner of customer/enquiry shared data contracts. Phase 9 adds a public intake command which writes the existing `enquiries` collection with `source: website`, `contactSnapshot` and `initialRequirements`.
- The admin Enquiries list and detail remain protected by Phase 7. A website enquiry appears in the same list as internal enquiries and is clearly labelled Website.
- Admin detail displays submitted name, phone, optional email and optional city/area. The internal detail page never links back to public record access.
- Firestore Rules remain default-deny. Public browsers never access Firestore directly. The server uses Firebase Admin only after validating the public request contract.
- Public rate-limit documents are separate from customer/enquiry records. TTL is configured by a query-independent field override; no production deployment is part of Phase 9.

## 7. Security, privacy and reliability

- No public read/write Firestore rules are introduced.
- The public endpoint is the only anonymous write path; no public GET endpoint returns enquiry data.
- Enforce same-origin POST, bounded body, strict schema, trusted-proxy client-address resolution, HMAC rate limit, honeypot, minimum dwell heuristic and durable idempotency.
- Do not log contact values, message body, IP, HMAC secret, idempotency key or raw request body.
- Keep Admin SDK imports in server-only modules; no server code enters client bundles.
- Use safe generic errors, request IDs and no-store response headers.
- The public pages may be indexed; admin and API routes remain noindex/disallowed. Do not set canonical URLs or sitemap host until the domain is owner-verified.
- No third-party analytics, advertising, remote fonts, embedded maps, CAPTCHA provider, external image host or tracking scripts are introduced in this phase. The form states the actual enquiry-recording purpose; a comprehensive privacy notice, retention schedule and any legal disclosures require owner/legal approval before public launch.
- No uploads are offered; attachment support remains a later approved phase.

## 8. Experience and accessibility

- Mobile-first responsive layout with keyboard-accessible navigation and a mobile menu that exposes the same links without hiding content from assistive technology.
- Semantic landmarks, one page H1, visible labels, field hints/errors, focus management, status announcements and clear success/error recovery.
- Respect reduced-motion preferences; no essential content in animation or carousels.
- Product cards and gallery empty state remain understandable without imagery.
- Form values remain available after recoverable server/network errors; submit button has a clear busy/disabled state.
- Target WCAG 2.2 AA, including keyboard operation, focus visibility, contrast, zoom/reflow and accessible names. Public form input and selectable category boundaries use a darker neutral border so non-text control boundaries exceed 3:1 contrast; the green primary action and secondary text also exceed 4.5:1 against their surfaces.

## 9. Phase 9 scope exclusions

- Product/admin CMS, product publication workflow and asset management.
- Actual logo/photo publishing until owner-approved assets exist.
- Phone, WhatsApp, address and map publication until owner approval.
- Pricing, quote generation, checkout, customer login/tracking, payments and order creation.
- Binary upload, Storage bucket and reference-file handling.
- External email/SMS/WhatsApp notifications.
- Domain, live Firebase provisioning, secret creation, proxy topology, production TTL deployment, billing and hosting rollout (Phase 15).

## 10. Verification plan

- Unit tests for public schema, exact-origin check, trusted proxy chain parser, HMAC window-key derivation, rate-limit thresholds, honeypot/minimum dwell and product-content invariants.
- Emulator integration tests for persisted website enquiry, forced source/status/actor, idempotent replay/conflict, atomic activity/audit, per-client rate limiting and no duplicate writes.
- Browser tests for every public route, responsive navigation, product facts, no unapproved contact/media, form labels/errors/busy/success/retry behaviour and admin noindex isolation.
- CI: clean `npm ci`, full-tree and production dependency audits, credential scan, lint, strict TypeScript, server/client boundary checks, unit/component tests, production build, Playwright Chromium, Auth/Firestore emulator suite.
- Review exact changed-file ownership, all Phase 4/5/6/7/8 shared-file reopenings and documentation consistency before merge.

## 11. Technical references reviewed

- [MDN — X-Forwarded-For security and parsing](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For): forwarded client addresses are security-sensitive and must be selected only from headers appended by a known, correctly configured trusted proxy chain. The production hop count is intentionally a deployment gate, not guessed in code.
- [Firebase App Hosting — configure backends and secrets](https://firebase.google.com/docs/app-hosting/configure): supports server-side Secret Manager references for runtime secrets; the HMAC key must remain server-only.
- [Firestore — TTL policies](https://firebase.google.com/docs/firestore/ttl): TTL deletion is asynchronous (typically within 24 hours) and incurs delete operations. Application logic checks expiry itself; TTL is cleanup, not the idempotency/rate-limit correctness mechanism.
- [Firestore — configure indexes in JSON](https://firebase.google.com/docs/firestore/query-data/configure-indexes-json): `fieldOverrides` supports TTL and an empty `indexes` array; TTL timestamp fields are exempted from unnecessary single-field indexing.

## 12. Acceptance and release boundary

Phase 9 is accepted as a repository implementation through PR #27 (`6201580fb8aef7aac289cfa3d4dd30a5bcb9c56a`); PR-head CI #51351801895 and post-merge `main` CI #51352324740 passed. Missing owner-controlled assets/contact details, legal privacy notice and deployment-specific trusted proxy/secret/TTL configuration remain explicit publication/deployment gates; they are not represented as completed. The enquiry endpoint remains fail-closed in production until its required verified configuration is present.
