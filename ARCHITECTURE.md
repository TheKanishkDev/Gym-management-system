# Architecture

## Goals and scope

The target is a secure, maintainable platform for gym operations, including members, memberships, payments, attendance, staff/trainers, plans, reporting, notifications, and automation. The design favors a modular monolith: one backend deployment with strong internal module boundaries, plus a separately deployed web frontend. This keeps transactions and operations manageable while leaving room to extract a module if evidence later supports it.

The product is general-purpose. One gym is the initial operating scope, but gym-varying behavior belongs in validated gym settings, policy records, editable catalogs, or versioned templates. Milestone 2 adds one-time environment-configured gym/admin bootstrap and fixed role/permission catalogs; configurable gym settings and business policy defaults are added by later milestones. Changing policy must not require scattered code edits or alter historical transactions.

This document describes the implemented Milestone 1–2 foundation and the intended boundaries for later business modules. A planned capability is not implemented just because it appears in a module boundary or future design section.

## High-level structure

```text
Browser
  └── Next.js / TypeScript web application
        └── HTTPS, JSON REST API (/api/v1)
              └── Spring Boot modular monolith
                    ├── Identity and access
                    ├── Gyms, settings, and policy configuration
                    ├── People (members, trainers, staff)
                    ├── Memberships
                    ├── Payments
                    ├── Attendance
                    ├── Training (workouts, diet, progress)
                    ├── Expenses and reports
                    ├── Notifications and automation
                    └── Audit
                          └── PostgreSQL
```

The backend owns business rules, authorization, data validation, and persistence. The frontend consumes API contracts and may provide fast client-side validation, but it is not a trust boundary. External providers (initially Razorpay and an email provider) are accessed through backend adapters.

## Repository and application boundaries

- `backend/`: Spring Boot application foundation. Organize packages by capability; each capability can contain API, application, domain, and infrastructure code as warranted.
- `frontend/`: Next.js application shell, with feature-oriented UI, shared design primitives, typed API client, and route-level access handling.
- `docs/`: supporting design decisions, diagrams, and operational material as needed.
- Root `compose.yaml`: local PostgreSQL service so `docker compose up -d` works from the repository root. Reserve `docker/` for future image/build or deployment-specific files if needed.
- `scripts/`: repeatable developer and operational helpers, without embedding credentials.
- Root Markdown files: contributor rules, architecture, database, API, roadmap, and onboarding overview.

Do not create a package or deployable service per business module. Module boundaries are logical and enforced in code. Avoid circular dependencies; cross-module use cases go through explicit application interfaces or domain events.

## Backend module boundaries

| Module | Owns |
|---|---|
| Identity and access | Login, credential lifecycle, sessions/refresh tokens, users, roles, permissions, authorization policies |
| Gyms and settings | Gym records, tenant configuration, operating defaults, configurable policies |
| People | Member, trainer, and staff profiles and their gym relationships |
| Memberships | Plans, member subscriptions, renewals, freezes, coupons/discounts, expiry state |
| Payments | Payment intents/attempts, provider integration, verification, refunds, receipts, webhook inbox and ledger references |
| Attendance | Check-in/out records, QR token validation, duplicate/eligibility rules |
| Training | Exercises, workout/diet plans and assignments, progress records |
| Expenses and reports | Expense records and authorized reporting/read models |
| Notifications and automation | Templates, delivery records, scheduled rules/jobs, retry state |
| Audit | Append-only security and business audit events, access-controlled queries |

Users represent login identities. A user can have gym-scoped roles and a gym-specific profile; do not duplicate credentials into member/trainer/staff tables. A person may hold more than one profile/role if product policy allows it. Keep module-owned write operations in their owning module. Reporting may use carefully designed read projections rather than bypassing ownership for writes.

## Multi-gym readiness

Milestone 2 establishes the `gyms` tenant root and gym-scoped memberships, identities, role assignments, refresh sessions, and recovery tokens. Gym-owned rows carry a non-null `gym_id` or an unambiguous gym parent. The authenticated gym is selected by gym slug at login or by an authorized context-switch command; every selection is checked against the user's active membership. Cross-gym platform administration is a separately privileged capability. A gym ID/slug in a URL or request is a selector, never proof of access. Application-level scoping remains mandatory.

## Authentication architecture

Use Spring Security as the backend enforcement point. Login accepts a gym slug and email or international phone identity; the slug only scopes the lookup. Identities are normalized and unique per `(gym, identity type, normalized value)`, separately from the user and one password credential shared across that user's gym memberships. Login types can be enabled/configured per gym in a later settings milestone without changing identity keys. Passwords use BCrypt strength 12. Access JWTs include a subject, gym ID/slug, session identifier, role/permission claims, issuer, audience, expiry, token ID, and signing-key ID. Keys are externalized Base64 secrets; one previous key can verify existing tokens during rotation. The frontend holds the short-lived access token in memory only.

Longer sessions use opaque 256-bit refresh tokens. Only SHA-256 hashes are persisted; refresh credentials are delivered in HttpOnly, SameSite=Strict cookies and rotated on every refresh. Reuse of a replaced token revokes its family. Logout and password recovery revoke all relevant sessions, and protected requests check that the session remains active. Refresh/logout require a double-submit CSRF token. Cookies are Secure when `AUTH_COOKIE_SECURE=true`. Access/refresh/recovery lifetimes and active/previous signing key IDs come from environment configuration. Password recovery tokens are hashed, single-use, expire after 30 minutes, and are delivered only to a verified email through the optional SMTP adapter.

The frontend uses a typed API client and handles 401/403 outcomes without becoming the authority for access decisions. Do not expose provider secrets or JWT signing material to browser code.

## Authorization architecture

Milestone 2 seeds fixed platform role/permission catalogs for ADMIN, STAFF, TRAINER, and MEMBER and their gym-scoped assignments. Signed access tokens carry only the selected gym's grants; `@PreAuthorize` checks permissions on protected APIs. Gym membership/session validation is enforced on the server. The current `auth:me` route exercises permission denial; resource ownership policies are added with their owning business modules. Security events are logged with request correlation and user/gym IDs only, never credentials or tokens. Role/user administration APIs are deferred to Milestone 3.

### Implemented identity module layout

```text
identity/
├── api/             # AuthController, request/response DTOs, refresh/CSRF cookies
├── application/     # login/session/recovery use cases, rate limit, safe security events
├── domain/          # identity normalization and stable authentication errors
├── infrastructure/  # scoped SQL repository and optional SMTP recovery adapter
└── security/        # JWT properties, signing, decoding and key rotation
```

The module uses `JdbcTemplate` for focused scoped SQL and Flyway-owned schema. User/gym CRUD, invitations, profile management and settings APIs remain in Milestone 3.

## Configuration and policy model

Separate three kinds of values:

1. **Technical configuration and secrets:** deployment-specific endpoints, connection strings, signing keys, provider secrets, and rollout switches. Inject through environment/secret management, never through gym settings.
2. **Gym settings:** typed operational values such as currency (seed default `INR`), IANA time zone, locale/contact data, operating hours, and enabled login, attendance, and payment methods.
3. **Gym policies, catalogs, and templates:** validated business rules such as membership overlap/freeze options, expiry eligibility, refund workflow, reminder schedules, configurable plan prices/durations, notification templates, and receipt content. Store gym-scoped values with version/effective-time and actor audit where changes affect future actions.

Implement a settings service with a registry of supported keys, type/shape validation, defaults, authorization, and update audit. Modules consume typed policy interfaces rather than reading raw keys in controllers or scattered domain code. Seed defaults as editable database configuration during setup. Do not hardcode gym prices, durations, reminder timing, opening hours, or customer-facing text. Configuration changes apply prospectively by default; purchases, payments, receipts, plans, and other historical records keep transaction-time snapshots. Membership overlap defaults to disabled; freeze is supported with no maximum duration imposed until configured; refunds are recorded without assuming approval or eligibility policy. Technical payment and entitlement transition invariants remain guarded. Avoid executable policy scripts or arbitrary expressions.

Use fixed enums only for immutable technical concepts. Use validated catalog/configuration records for gym-managed choices. Important lifecycle transitions are explicit and guarded, with an extension path for new states; never accept arbitrary status edits from clients.

## Payment architecture

The backend owns order creation and payment state. A provider-neutral payment application interface isolates Razorpay-specific SDK/API behavior. Store internal payment/order identifiers, amount in a fixed-precision decimal representation, gym-configured currency (initial default INR), provider references, status, and timestamps; never store card data or secret keys. Treat financial transaction history as durable and auditable. Model each refund separately with amount, reason/reference, actor, provider status, and timestamps so partial refunds and provider progress are represented. Gym-specific eligibility/approval rules remain configurable and are not assumed. Do not overwrite original settlement details.

For an online purchase: validate the membership quote server-side, create an internal pending payment and provider order, return only the required public checkout values, then verify client completion and/or provider webhook server-side. Verify webhook signatures over the raw body, persist an inbox/event reference, and process with a unique provider event/payment key inside a transaction. Duplicate delivery must produce no duplicate entitlement or ledger effect. Reconcile asynchronous state and make refund transitions explicit. Cash/UPI manual entries require authorized actor, receipt/reference details as appropriate, and audit records. Use an idempotency key for payment-creating commands and define key scope, payload mismatch behavior, and retention.

## Notification architecture

Business modules request notifications through an application interface. Store notification intent/status and delivery attempts; send through provider adapters outside the request transaction. Prefer a transactional outbox so a committed business event cannot be lost between database commit and delivery. Delivery is at-least-once; use stable event/message identifiers and deduplicate where supported. Track queued, sent, failed, and retry/suppression outcomes without logging secrets or unnecessary personal data. Respect gym settings, member preferences, and applicable consent rules. Reminder offsets, quiet hours, and user-facing text are gym-editable policy/template data; default reminder timing is unset until configured rather than embedded in code.

## Automation architecture

Begin with Spring-managed scheduled jobs for expiry reminders, payment reminders, inactive-member detection, and birthday notifications. Jobs query bounded batches, are gym-scoped, safe to retry, observable, and idempotent. Schedule, threshold, and quiet-hour choices are per-gym policy values; unset automation is safely inactive. Persist scheduling/delivery progress or rely on unique business/event keys so a restart does not duplicate actions. Use distributed coordination only if/when multiple application instances make overlapping execution a real concern. Keep job rules in application services and job triggers thin. Never let a scheduler silently change financial state.

## Database architecture

Use PostgreSQL with Spring Data JPA/Hibernate for persistence and Flyway for ordered, reviewed migrations. Production schema changes are migration-driven; Hibernate schema generation is limited to local validation if used at all. Use foreign keys, check/unique constraints, and indexes to reinforce important invariants. Store timestamps as UTC instants (`timestamptz`), convert at presentation boundaries using gym/user time-zone settings, and store monetary amounts as fixed precision with explicit currency. Separate mutable business state from append-only payment/audit history. Store gym settings/policies as validated records with defaults and version/effective-time semantics; environment variables are never a source for gym-specific policy. See [DATABASE.md](DATABASE.md) for the initial model.

Keep transactions within one database and module use case when possible. Avoid lazy-loading leakage into API serialization; return explicit DTOs. Plan backup, restore, retention, and migration rollback/forward-fix procedures before production.

## API and frontend architecture

Expose JSON REST endpoints under `/api/v1`, with stable DTOs, consistent validation/error envelopes, pagination, and OpenAPI documentation. The browser uses HTTPS and the API; CORS is allow-listed by environment. The Next.js UI uses TypeScript, Tailwind CSS, shadcn/ui, accessible components, React Hook Form and Zod for forms, TanStack Query for server state, Recharts for data visualization, Framer Motion for restrained transitions, and Lucide icons. Keep authorization decisions on the server and avoid duplicating business rules in UI code. See [API.md](API.md).

## Deployment architecture

Initial target: deploy the frontend and Spring Boot backend as separate artifacts, with PostgreSQL as a managed or separately operated database. Keep production deployment provider-agnostic. Root `compose.yaml` runs PostgreSQL locally so `docker compose up -d` works from the repository root; backend/frontend can run from developer tools. Keep secrets in a deployment secret manager/environment injection, use TLS, health/readiness checks, structured redacted logs, metrics, and centralized error monitoring. Run Flyway migrations in a controlled release step with backups and a forward-compatible rollout plan. Do not make a production container orchestrator or cloud vendor a prerequisite. Stateless backend instances are preferred; persistent state belongs in PostgreSQL or a deliberate managed service.

## Security architecture

Use layered controls: TLS, secure headers, narrow CORS, request size/time limits, input validation, parameterized database access, authentication, gym-scoped authorization, rate limiting for sensitive endpoints, secret rotation, and audit trails. Store minimal personal data and define access, retention, export, and deletion policies. Redact authorization headers, tokens, secrets, payment credentials, and sensitive personal values from logs. Verify provider callbacks and protect against replay. Apply dependency updates and security scanning in the delivery pipeline. Security tests must include tenant isolation, role boundaries, session lifecycle, webhook replay, and idempotency.

## Key quality attributes

- Correctness and recoverability of payment and membership state.
- Strong tenant and resource isolation.
- Traceable administrative and financial actions.
- Maintainable module ownership and API contracts.
- Operational simplicity appropriate to a single product team and deployment.
- Accessibility and responsive usability for staff and members.

## Proposed backend module structure

```text
backend/
├── pom.xml                         # Maven wrapper; Java 25; Spring Boot 4.2.x target
├── mvnw / mvnw.cmd
└── src/
    ├── main/java/.../gym/
    │   ├── GymManagementApplication.java
    │   ├── shared/                  # Small cross-cutting primitives only
    │   ├── identity/                # users, identities, credentials, sessions, RBAC
    │   ├── gyms/                    # tenant, settings, policy registry
    │   ├── people/                  # member, trainer, staff profiles
    │   ├── memberships/             # plans, entitlements, freeze/renewal policy
    │   ├── payments/                # payment/refund ledger, provider adapters, receipts
    │   ├── attendance/              # manual/QR-capable check-in and eligibility
    │   ├── training/                # exercises, workout/diet plans, progress
    │   ├── finance/                 # expenses and reporting read models
    │   ├── notifications/           # preferences, templates, delivery, outbox
    │   ├── automation/              # scheduled rules/triggers invoking use cases
    │   └── audit/                   # append-only audit capture/query
    └── main/resources/
        ├── application.yml
        └── db/migration/            # Flyway migrations
```

Modules may organize themselves by `api`, `application`, `domain`, and `infrastructure` where useful; do not impose empty layers on simple capabilities. Modules own their writes. `shared` must not become a dumping ground. Reporting reads through module-owned query ports/views and does not own payment or membership writes.

## Proposed frontend structure

```text
frontend/
├── package.json
├── next.config.ts
├── tsconfig.json
└── src/
    ├── app/                         # routes, layouts, loading/error boundaries
    ├── features/
    │   ├── auth/
    │   ├── dashboard/
    │   ├── members/
    │   ├── memberships/
    │   ├── payments/
    │   ├── attendance/
    │   ├── trainers/
    │   ├── training/                # workouts and diet
    │   ├── progress/
    │   ├── expenses/
    │   ├── reports/
    │   ├── notifications/
    │   └── settings/
    ├── components/                  # accessible shared UI composition/primitives
    ├── lib/                          # typed API client, session and env helpers
    ├── hooks/                        # only cross-feature hooks
    └── styles/
```

Feature folders own their forms, schemas, queries, and local components. Use TanStack Query for server state, React Hook Form/Zod for form UX, and shared API types generated or synchronized from OpenAPI. Frontend checks improve usability; backend validation/authorization remain authoritative. Avoid a second client-side business-rules engine.

## Java and Spring compatibility baseline

As of 2026-12-12, Spring Boot 4.2.0 is the current stable release and official system requirements include Java 25 (supported range Java 17 through 27) and Maven 3.6.3 or later. The installed Java 25 and Maven 3.9.16 therefore need no version change. Target the supported Spring Boot 4.2.x line and pin its then-current patch during Milestone 1. Before pinning, verify OpenAPI tooling, Razorpay integration, database/test libraries, and other third-party dependencies support Boot 4 / Spring Framework 7.1. Prefer a small provider REST adapter if an SDK creates avoidable compatibility coupling. Recheck requirements at implementation: [Spring Boot system requirements](https://docs.spring.io/spring-boot/system-requirements.html), [Spring Boot releases](https://docs.spring.io/spring-boot/).
