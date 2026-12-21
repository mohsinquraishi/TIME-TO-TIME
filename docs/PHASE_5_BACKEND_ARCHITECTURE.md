# Time To Time — Phase 5 Backend and Server Architecture

**Status:** Proposed implementation and contract baseline; acceptance pending CI verification  
**Phase owner:** 5 — Backend and server architecture  
**Canonical repository:** `mohsinquraishi/TIME-TO-TIME`  
**Inputs:** Accepted Phase 1 requirements, Phase 2 UX architecture, Phase 3 design system and Phase 4 frontend foundation

## 1. Purpose and scope

Phase 5 establishes the reusable server foundation and contracts that later business and persistence phases must consume. It does not implement a business module or provision a cloud resource.

Included:
- Server/client import boundary and runtime guard.
- Next.js Route Handler conventions and a common HTTP wrapper.
- Request context and server-generated correlation IDs.
- Bounded JSON request reading and runtime-schema validation contract.
- Stable public API error mapping and safe response headers.
- Domain/service/repository layering rules.
- Transaction, idempotency, retry and background-job contracts.
- CI and unit tests for server/client boundaries and HTTP primitives.

Excluded:
- Firebase client/Admin SDK, Firestore repositories, collections, indexes and transactions (Phase 6).
- Firebase Authentication, session cookies, admin allowlist, CSRF/session lifecycle, protected route enforcement and security rules (Phase 7).
- Customer, enquiry, quote, order, production, finance or other business services (Phases 8–12).
- Upload/storage services, DTP, media and 3D (Phase 13).
- Hosting, billing, cloud provisioning, production secrets and deployment (Phase 15).

No existing Phase 4 UI component, route or design token is changed.

## 2. Architecture decisions

### 2.1 Transport boundary

**Accepted for this phase:** Use Next.js Route Handlers as the standard HTTP mutation/API boundary. Keep handlers thin: create request context, apply the owning authorization guard when one exists, validate the request, invoke one application/domain service, and map the result to the common HTTP contract.

- Do not place authoritative business rules in React components or route handlers.
- Do not use Server Actions for business mutations in the initial architecture. A single explicit HTTP boundary gives later phases one place for request IDs, body limits, authentication, CSRF, rate limits, idempotency and error mapping.
- Server Components may call server-side query services directly; they must not import browser modules or bypass the same domain/service rules.
- Route Handlers are public HTTP endpoints. Treat every endpoint as reachable by an untrusted caller; each protected operation must apply the Phase 7 authorization guard before invoking a service.
- Routes importing Node APIs (including the request-ID generator) must explicitly declare `export const runtime = "nodejs"` so they cannot be moved to an incompatible Edge runtime by configuration.
- Public and administrator endpoints remain separate route namespaces and data policies. Public callers never receive administrator session privileges.

### 2.2 Server module ownership and layering

```text
src/app/api/**                 HTTP route composition only
        |
        v
src/server/http/**             Request parsing, context, response/error mapping
        |
        v
src/server/application/**       Use-case orchestration (introduced by owning feature phase)
        |
        v
src/server/domain/**             Domain invariants and pure business rules
        |
        v
src/server/ports/**              Repository, clock, job and transaction interfaces
        |
        v
Infrastructure adapters          Phase 6/7/15; no adapter is added in Phase 5
```

Rules:
- `src/server/**` is server-owned and may use Node APIs.
- Client Components must never import from `src/server/**`, directly or through an alias.
- Shared visual components must not import server code.
- Domain code must not depend on Next.js request/response objects, Firebase SDKs or infrastructure providers.
- Application services coordinate domain rules and ports; repository implementations own persistence details.
- Route Handlers translate transport concerns only. A route handler must not contain business calculations, Firestore queries or financial state transitions.
- Do not add empty feature/service/repository scaffolds. Introduce them with their owning business or persistence phase.

### 2.3 Server-only enforcement

Phase 5 uses two complementary controls:
1. `assertServerRuntime()` fails if a guarded server module is evaluated where the browser `window` exists.
2. `scripts/check-server-boundaries.mjs` scans source files and fails CI if a module marked `"use client"` imports a path under `src/server` through an alias, relative import, re-export or literal dynamic import.

The scanner traverses the local source import graph from every Client Component, including re-exports and literal dynamic imports. It intentionally does not attempt to resolve computed import paths; do not use computed/dynamic import paths to evade the boundary. The runtime guard is defence in depth, not a substitute for the CI graph check. Next.js also documents an optional `server-only` marker package; this phase uses the tested static checker and runtime guard without adding another dependency.

## 3. HTTP contract

### 3.1 Request handling

- JSON endpoints accept `application/json` only. Multipart uploads require a separate later contract and are not enabled here.
- Default maximum JSON body: **64 KiB**.
- Configurable per-route limit may not exceed the hard cap of **1 MiB**.
- Enforce both a declared Content-Length check and a streaming byte count; never rely on Content-Length alone.
- Reject malformed UTF-8, malformed JSON, unsupported media types and schema-invalid payloads.
- Runtime validation uses a `safeParse`-compatible interface. A later schema library can implement this contract without changing route handlers.
- Validation errors returned to callers must not include parser internals, stack traces or raw submitted values.
- Do not trust caller-supplied actor IDs, roles, prices, totals, status, timestamps or request IDs.

### 3.2 Request context

Each request receives a fresh server-generated UUID and receive timestamp. The server does not treat an incoming `X-Request-ID` as authoritative. The request ID is:
- Returned in the `X-Request-ID` response header.
- Included in success/error JSON envelopes.
- Available to structured logs and audit events in later phases.

Do not log request bodies, credentials, tokens, full phone numbers, addresses or financial payloads by default.

### 3.3 Response envelopes

Success:

```json
{
  "data": {},
  "requestId": "server-generated-uuid"
}
```

Error:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "One or more request fields are invalid.",
    "requestId": "server-generated-uuid"
  }
}
```

Common status mapping:
- 400 invalid request or malformed JSON
- 401 unauthenticated
- 403 forbidden
- 404 not found
- 409 conflict
- 413 payload too large
- 415 unsupported media type
- 422 validation failed
- 429 rate limited
- 500 unexpected internal error

Unknown exceptions always become a generic 500 response. Do not return exception messages, stack traces, database details or secrets.

All API responses default to `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`. A future public read endpoint may opt into caching only through an explicit reviewed contract.

## 4. Domain and service contracts

- Domain functions are deterministic where possible and do not perform I/O.
- Application services expose use cases, not generic CRUD endpoints.
- Repository interfaces express the required domain operation; they do not expose raw Firestore query builders.
- Persistence adapters are injected behind ports and are owned by Phase 6.
- Identity/actor context is supplied by the Phase 7 authorization layer, never by request JSON.
- Use discriminated result/error types or typed domain errors; do not use string matching on exception messages.
- Keep transport errors distinct from domain conflicts and validation failures.
- No service in Phase 5 is allowed to create or mutate customer, order, financial or production data.

## 5. Transaction and state-change boundaries

A state-changing use case must:
1. Validate the complete command at the server boundary.
2. Obtain the verified actor from the authorization boundary (Phase 7).
3. Read authoritative current state through repository ports.
4. Check business invariants inside the persistence transaction where concurrency can invalidate a prior read.
5. Commit the state change and durable audit/outbox records atomically where required.
6. Return a stable result that can be safely retried.

Do not perform network calls, send messages, upload files or enqueue external jobs inside a retryable database transaction callback. Use a durable outbox/after-commit dispatch pattern when persistence is implemented.

All financial totals, document numbers, payment allocations, refunds, fulfilment quantities and other consequential state transitions must be server-authoritative. Their concrete implementations belong to Phases 6, 8, 10 and 11; Phase 5 does not implement finance.

## 6. Idempotency and retry policy

For non-idempotent commands (create/convert/issue/allocate/refund/fulfil or other irreversible state changes), later endpoints must require an idempotency key.

The persistence contract must:
- Scope a key to the authenticated actor and operation.
- Store a canonical request-payload hash.
- Return the original completed result for a same-key/same-payload retry.
- Return 409 when a key is reused with a different payload.
- Prevent concurrent duplicate execution.
- Record pending/completed/failed state and support safe recovery of abandoned work.
- Retain keys for a documented business-appropriate period; the period is not chosen in Phase 5.

Phase 5 defines this contract only. Durable key storage, transaction integration and concurrency tests belong to Phase 6 and the relevant business phases. Never claim an in-memory map is sufficient for multi-instance production idempotency.

## 7. Background-job contract

No queue provider or billable service is selected in Phase 5. Future jobs use a versioned envelope containing:
- Unique job ID and job type.
- Payload schema version.
- Stable idempotency/deduplication key.
- Created/available timestamps.
- Minimal validated payload and trace/request correlation.

Required execution semantics:
- At-least-once delivery is assumed.
- Handlers must be idempotent.
- Bounded retries with exponential backoff and jitter.
- Explicit timeout and maximum-attempt policy.
- Failed jobs become inspectable dead-letter/terminal records.
- Job state, attempt count, last safe error code and timestamps are observable.
- External side effects happen after durable state commit.
- No credentials or unnecessary personal data in job payloads/logs.

Select a queue/worker product only when a concrete job and hosting model exist; cost, region, retry semantics and operational ownership must be reviewed first.

## 8. Logging and observability

Use structured events with a request ID, event name, route template, method, status, duration and safe error code. Logs are diagnostic, not an audit ledger. Sensitive business actions require durable actor-attributed audit records in the owning phase.

Do not add an external telemetry vendor, analytics SDK or paid monitoring resource in Phase 5. Never log secrets, cookies, authorization headers, full request bodies or unnecessary personal/financial data.

## 9. Security and product boundaries

- The browser is untrusted; all validation and business invariants execute on the server.
- Phase 5 does not grant access to any protected administrator operation. Phase 7 must add and test the session/active-admin guard before protected routes exist.
- Firebase Admin SDK is not added until the Phase 6/7 boundaries and emulator strategy are accepted.
- Firestore default-deny rules remain unchanged.
- No public enquiry endpoint is created; Phase 9 owns it and must add abuse controls.
- No public checkout, customer account, payment collection or order tracking is introduced.
- No Firebase project, database, Storage bucket, billing plan, hosting service, production identity or data is provisioned or modified.

## 10. Verification and acceptance

Phase 5 implementation verification requires:
- Strict TypeScript and ESLint pass.
- Production build passes.
- Unit tests cover body media type, byte limits, malformed JSON, schema rejection, safe error mapping, request ID and response headers.
- Boundary tests prove client imports of server modules fail for alias and relative paths, while server-to-server imports remain allowed.
- CI runs the boundary check on every pull request and main push.
- Existing Phase 4 component and Playwright smoke tests remain green.
- Static review confirms no Firebase/Auth/business/finance/persistence implementation entered Phase 5.

Manual WCAG, full security assessment, Firebase emulator, auth lifecycle, backup/restore and production verification remain in their owning phases. Passing Phase 5 tests is not a claim of production readiness or a guarantee of zero defects.

## 11. Official framework references

- Next.js Route Handlers: https://nextjs.org/docs/app/getting-started/route-handlers
- Next.js Route Handler runtime configuration: https://nextjs.org/docs/app/api-reference/file-conventions/route
- Next.js Server and Client Components: https://nextjs.org/docs/app/getting-started/server-and-client-components
- Next.js data security guidance: https://nextjs.org/docs/app/guides/data-security

Review these references again when framework versions or runtime deployment change.
