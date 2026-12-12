# REST API Conventions

This document defines API conventions and the Milestone 2 authentication endpoints implemented by the backend. Business endpoints described elsewhere remain planned until their milestone is implemented. OpenAPI is served by the backend at `/v3/api-docs` and Swagger UI at `/swagger-ui.html`.

## Base URL and versioning

- Use HTTPS outside local development.
- Prefix endpoints with `/api/v1`, for example `/api/v1/members`.
- Keep a version stable for compatible additions. Introduce a new major path version for breaking contract changes; publish deprecation and migration periods.
- Use nouns and resource-oriented paths, plural collection names, and HTTP methods for standard operations. Use explicit action subresources only for meaningful commands or state transitions (for example, `/memberships/{id}/freeze`).
- Return JSON using UTF-8. Dates/times are ISO 8601 with offsets; represent instants in UTC. Monetary values are decimal strings or JSON numbers with documented precision and an explicit currency; never use floating-point arithmetic in clients for totals.

## Authentication

- Public routes are limited to deliberate flows such as login, token refresh, password recovery, and provider callbacks/webhooks.
- Protected requests use `Authorization: Bearer <access-token>` unless the browser session design uses a secure cookie. Never put credentials or tokens in query strings.
- Access tokens are short-lived. Refresh credentials are rotated and revocable; browser cookie use requires CSRF protection for state-changing requests.
- Logout/revocation invalidates the refresh session. Define behavior for expired tokens and password changes consistently.
- The browser keeps access tokens in memory. Refresh credentials use an HttpOnly, SameSite=Strict cookie scoped to `/api/v1/auth`; state-changing cookie-authenticated refresh/logout requests require the matching `gym_csrf` cookie and `X-CSRF-Token` header. Secure cookies are enabled in deployed environments.
- Payment provider webhooks use provider signature verification, not user JWT authentication; isolate and rate-limit those routes appropriately.

## Implemented Milestone 2 authentication endpoints

All routes use the `/api/v1` prefix. Sign-in requests select a gym by `gymSlug`; this selects the identity lookup scope but is never authorization by itself. Email identities are trimmed and lowercased. Phone identities accept international E.164 form (formatting separators are normalized). The identifier is unique per `(gym_id, identity_type, normalized_value)`.

| Method and path | Access | Behavior |
|---|---|---|
| `POST /api/v1/auth/login` | Public, rate limited | Accepts `{ "gymSlug", "identifier", "password" }`; returns short-lived access token, user/gym context, roles and permissions; sets refresh and CSRF cookies. Invalid user, password, gym, or inactive status share a generic 401 response. |
| `POST /api/v1/auth/refresh` | Public with refresh cookie + CSRF | Rotates the opaque refresh token, persists only its SHA-256 hash, and returns a fresh access token. Reuse of a replaced token revokes its whole session family. |
| `POST /api/v1/auth/logout` | Public with refresh cookie + CSRF when present | Revokes the refresh-token family and clears both cookies; returns 204. |
| `GET /api/v1/auth/me` | Bearer token + `auth:me` permission | Returns the authenticated user, currently selected gym, role/permission set, and access expiry. |
| `GET /api/v1/auth/gym-contexts` | Bearer token + `auth:me` permission | Lists only active gym memberships belonging to the authenticated user. |
| `POST /api/v1/auth/gym-contexts/select` | Bearer token + `auth:me` permission | Accepts `{ "gymSlug" }`; verifies active membership server-side, revokes the old session family, and issues credentials scoped to the selected gym. |
| `POST /api/v1/auth/password/recovery` | Public, rate limited | Accepts `{ "gymSlug", "identifier" }`, always responds 202 with the same generic message, and sends a one-time link only when SMTP recovery is enabled and the account has a verified email. |
| `POST /api/v1/auth/password/reset` | Public, one-time recovery token | Accepts `{ "token", "newPassword" }`; consumes the token, updates the adaptive password hash, and revokes all of the user's refresh sessions. Returns 204. |

Successful sign-in/session responses contain `accessToken`, `tokenType`, `expiresAt`, `csrfToken`, `userId`, `gym` (`id`, `slug`, `name`), `roles`, and `permissions`. Refresh tokens are never returned in JSON. The configured access-token default is 15 minutes; refresh-token default is 30 days; recovery tokens expire after 30 minutes. Access signing keys are Base64-encoded secrets of at least 32 bytes with an active `kid` and optional previous key for rotation. These are technical deployment settings, not gym settings.

Passwords require 12–128 characters and are hashed with BCrypt strength 12. Login and recovery limits default to 10 per minute and 5 per hour respectively, per client address, with login also bounded by a hash of the normalized identifier. The current limiter is per application instance; a multi-instance production deployment must additionally enforce a shared edge/API-gateway limit. SMTP delivery is disabled by default; set `EMAIL_PROVIDER=smtp` and configure the mail environment values to enable actual recovery delivery. Recovery remains non-enumerating when delivery is unavailable.

The initial gym and first ADMIN identity can be provisioned once with `AUTH_BOOTSTRAP_ENABLED=true` and explicit gym/admin values in the ignored `.env`. The bootstrap fails fast on incomplete or invalid settings and does not overwrite an existing gym. Routine gym/user administration and invitations are Milestone 3 work and are not exposed here.

## Authorization and tenant scope

- Every protected operation is authenticated and authorized on the server.
- Gym-scoped resources are resolved within the caller's authorized gym context. The server must not treat a `gymId` supplied by the caller as authorization.
- Enforce roles/permissions and resource-level rules (ownership, trainer assignment, staff scope) for every operation. Return 403 for authenticated callers lacking permission; avoid disclosing whether inaccessible cross-tenant resources exist where that could leak information.
- Frontend visibility and route guards are presentation only.

## Request and response conventions

- Use explicit request/response DTOs, not persistence entities. Ignore or reject unknown fields consistently; never allow clients to set server-owned fields such as tenant scope, audit actor, payment status, or timestamps unless the use case explicitly permits it.
- Use `201 Created` and a `Location` header for successful creation; `200 OK` for reads/updates returning a representation; `204 No Content` for successful operations with no body.
- Use PATCH for partial updates only with clearly documented semantics; use PUT only for complete replacement where safe.
- Represent state changes as validated commands. Do not allow arbitrary status assignment in generic update requests.
- Use a request/correlation ID (accept a validated caller ID or generate one) and return it in responses for support tracing.
- Resolve the active gym from the authenticated context or an explicitly selected authorized gym. A route/body gym ID is only a selector and must be checked against the caller's memberships.

## Validation and error format

Use a consistent Problem Details-style JSON response (RFC 9457-compatible shape) with stable extensions:

```json
{
  "type": "about:blank",
  "title": "Validation failed",
  "status": 400,
  "detail": "One or more fields are invalid.",
  "instance": "/api/v1/members",
  "code": "VALIDATION_ERROR",
  "traceId": "server-generated-correlation-id",
  "fieldErrors": [
    { "field": "email", "code": "INVALID_FORMAT", "message": "Enter a valid email address." }
  ]
}
```

Do not expose stack traces, SQL, secrets, provider credentials, or internal implementation details. Field messages should be safe for display; stable codes support clients and localization. Bean Validation handles boundary checks, while domain/application rules enforce business invariants.

## HTTP status conventions

| Status | Use |
|---|---|
| 200 | Successful read/update/command with response body |
| 201 | Resource created |
| 202 | Accepted asynchronous processing where completion is pending |
| 204 | Successful operation with no body |
| 400 | Malformed request or validation failure |
| 401 | Missing, invalid, expired, or unusable authentication |
| 403 | Authenticated caller lacks required authority |
| 404 | Resource absent or intentionally concealed by access policy |
| 409 | Duplicate/conflicting state or idempotency key reused with different request |
| 422 | Semantically invalid command when distinguished from basic request validation |
| 429 | Rate limit exceeded; include `Retry-After` where useful |
| 500 | Unexpected server failure, with correlation ID only |
| 502/503 | Upstream provider unavailable or service temporarily unavailable, where appropriate |

## Pagination, filtering, sorting, and search

- Use bounded page-based pagination for administrative collections: `page` is zero-based and `size` has a safe default and maximum. Return a stable envelope with `items`, `page`, `size`, `totalItems`, and `totalPages` when count cost is acceptable.
- For high-volume/event data, prefer cursor/keyset pagination using an opaque cursor and deterministic ordering.
- Allow-list filter and sort fields per endpoint. Reject unsupported sort/filter parameters; never interpolate raw user strings into SQL/order clauses.
- Use ISO dates/times and documented inclusive/exclusive range semantics for date filters.
- Keep search scoped to the caller's gym and authorized fields. Define case normalization and avoid leaking personal data through broad search.
- Use stable tie-breakers (typically ID) in sort order to avoid pagination drift.

## Idempotency and payment operations

- Require an `Idempotency-Key` header for operations that create a charge/order or otherwise risk duplicate financial effects. Define key format, caller/gym/action scope, retention, and maximum length.
- Persist the key, normalized request fingerprint, resulting resource/reference, and outcome atomically. Repeating the same key and payload returns the original logical result; the same key with a different payload returns `409 Conflict`.
- A client timeout does not imply failure. Clients should retry with the same key and query the resulting payment state.
- Verify provider callbacks/webhooks server-side, persist and deduplicate provider event IDs, and make processing safe under concurrent or repeated delivery.
- Never mark a payment paid based solely on a browser redirect/callback. Entitlement activation follows trusted verified settlement and one transactional/idempotent transition.
- Use explicit refund commands, authorization, idempotency, provider reconciliation, and audit history.

## Settings and configurable policies

- Expose typed, authorized gym administration resources, for example `GET/PATCH /api/v1/gym/settings`, `GET /api/v1/gym/policies`, and draft/validate/activate policy commands under `/api/v1/gym/policies/{version}`. Final route names can be refined with the OpenAPI contract.
- Settings APIs expose supported keys, types, validation constraints, defaults, and effective timing. Never accept arbitrary executable expressions, undocumented keys, secrets, or a client-supplied tenant context without authorization checks.
- Changes that affect future business operations are versioned, attributed to the acting user, and effective prospectively. Return the active policy version and effective time so clients can explain behavior.
- Maintain dedicated resources for editable catalogs and templates (plans, payment methods, attendance methods, notification templates, receipt templates) rather than stuffing all business data into a generic settings endpoint.
- API responses must not suggest that frontend validation enforces a policy; every command is revalidated against the current authorized gym settings on the server.

## Authentication identifier contract

- Login accepts an explicit gym slug/context and an identifier whose type may be email or phone, plus credentials. Identifier normalization and verification are backend responsibilities.
- Uniqueness is scoped by `(gym, identifier type, normalized value)`. The same email/phone may exist in a different gym scope. Gym login settings control enabled identifier types; do not make email globally mandatory.
- Gym selection does not authorize access. After authentication, enforce the user's gym membership and resource permissions on every request.

## Configurable lifecycle and attendance

- Membership commands such as freeze/resume, renewal, cancel, or refund use explicit endpoints and validated transitions; freeze/overlap rules come from the active gym policy. The overlap default is disabled; no maximum freeze duration or refund policy is assumed until configured.
- Attendance creation uses a supported configured method code (initial manual and QR-capable adapters). Record the method and actor; exact QR issuance and scanning mechanics can change behind the same attendance command/API boundary.
- Payment method availability, currency, receipt template, operating hours, reminder schedule, and notification text are read from gym settings/catalogs, not fixed in frontend logic.

## OpenAPI and compatibility

Generate and review OpenAPI documentation from the implemented contract. Document authentication schemes, permissions, validation, examples, rate limits, pagination, idempotency, webhook signatures, and error codes. Treat schema/contract changes as reviewed changes and keep frontend types generated or synchronized through a deliberate process.

## Compatibility and configuration defaults

Configuration is gym-scoped and loaded from validated settings/policies, not browser constants or deployment environment variables. Initial demonstration defaults are INR display currency, overlapping active memberships disabled, freeze capability supported with no configured maximum, manual attendance enabled with a QR-capable extension, and no reminder schedule until configured. These values are editable by an authorized gym administrator. Business operations can identify the policy version used where that helps explain a result. Gym-specific answers do not block foundation work.
