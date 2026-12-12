# Architecture

## Goals and scope

The target is a secure, maintainable platform for gym operations, including members, memberships, payments, attendance, staff/trainers, plans, reporting, notifications, and automation. The design favors a modular monolith: one backend deployment with strong internal module boundaries, plus a separately deployed web frontend. This keeps transactions and operations manageable while leaving room to extract a module if evidence later supports it.

This document describes intended architecture, not implemented behavior.

## High-level structure

```text
Browser
  └── Next.js / TypeScript web application
        └── HTTPS, JSON REST API (/api/v1)
              └── Spring Boot modular monolith
                    ├── Identity and access
                    ├── Gym and settings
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

- `backend/`: planned Spring Boot application. Organize packages by capability; each capability can contain API, application, domain, and infrastructure code as warranted.
- `frontend/`: planned Next.js application, with feature-oriented UI, shared design primitives, typed API client, and route-level access handling.
- `docs/`: supporting design decisions, diagrams, and operational material as needed.
- `docker/`: local/deployment container definitions when implementation begins.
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

Introduce a `gyms` tenant root and gym-scoped memberships/roles early. Gym-owned tables carry a non-null `gym_id` (or an unambiguous relationship to a gym-owned parent). Enforce scope in application authorization and query construction, and use composite uniqueness/indexing where tenant-local identifiers are allowed. Cross-gym platform administration is a separately privileged capability. A gym ID in a URL or request is a selector, never proof of access. Evaluate PostgreSQL row-level security only if it can be operated and tested reliably; application-level scoping remains mandatory.

## Authentication architecture

Use Spring Security as the backend enforcement point. Password login verifies a modern adaptive password hash. A successful login issues a short-lived signed access JWT with subject, issuer, audience, expiry, token identifier, and only the claims needed for authorization. Signing keys are externalized and rotated by key identifier. Avoid embedding mutable profile data or long-lived permissions in tokens.

Use a revocable, rotated refresh-token/session mechanism for longer sessions; persist only a hash or equivalent non-replayable representation of refresh credentials, and revoke on logout, password change, suspicious reuse, or administrator action. Refresh tokens should be delivered in secure, HttpOnly, SameSite cookies when the chosen browser deployment permits it; protect cookie-authenticated state-changing requests against CSRF. Keep access tokens out of local storage where feasible. Define expiry, rotation, revocation, and recovery policies before implementation.

The frontend uses a typed API client and handles 401/403 outcomes without becoming the authority for access decisions. Do not expose provider secrets or JWT signing material to browser code.

## Authorization architecture

Start with role-based access control for ADMIN, STAFF, TRAINER, and MEMBER, and define explicit permissions/use cases rather than scattering role-name comparisons. Roles are assigned in a gym scope; platform-level operations are distinct. Combine role permissions with resource ownership and gym scope (for example, a trainer may access assigned clients, and a member only their own records). Enforce authorization in backend application/service boundaries and, where useful, method security. Test positive and negative cases for every sensitive path. Record security-sensitive changes in audit history.

## Payment architecture

The backend owns order creation and payment state. A provider-neutral payment application interface isolates Razorpay-specific SDK/API behavior. Store internal payment/order identifiers, amount in a fixed-precision decimal representation, ISO currency, provider references, status, and timestamps; never store card data or secret keys. Treat financial transaction history as durable and auditable.

For an online purchase: validate the membership quote server-side, create an internal pending payment and provider order, return only the required public checkout values, then verify client completion and/or provider webhook server-side. Verify webhook signatures over the raw body, persist an inbox/event reference, and process with a unique provider event/payment key inside a transaction. Duplicate delivery must produce no duplicate entitlement or ledger effect. Reconcile asynchronous state and make refund transitions explicit. Cash/UPI manual entries require authorized actor, receipt/reference details as appropriate, and audit records. Use an idempotency key for payment-creating commands and define key scope, payload mismatch behavior, and retention.

## Notification architecture

Business modules request notifications through an application interface. Store notification intent/status and delivery attempts; send through provider adapters outside the request transaction. Prefer a transactional outbox so a committed business event cannot be lost between database commit and delivery. Delivery is at-least-once; use stable event/message identifiers and deduplicate where supported. Track queued, sent, failed, and retry/suppression outcomes without logging secrets or unnecessary personal data. Respect gym settings, member preferences, and applicable consent rules.

## Automation architecture

Begin with Spring-managed scheduled jobs for expiry reminders, payment reminders, inactive-member detection, and birthday notifications. Jobs query bounded batches, are gym-scoped, safe to retry, observable, and idempotent. Persist scheduling/delivery progress or rely on unique business/event keys so a restart does not duplicate actions. Use distributed coordination only if/when multiple application instances make overlapping execution a real concern. Keep job rules in application services and job triggers thin. Never let a scheduler silently change financial state.

## Database architecture

Use PostgreSQL with Spring Data JPA/Hibernate for persistence and Flyway for ordered, reviewed migrations. Production schema changes are migration-driven; Hibernate schema generation is limited to local validation if used at all. Use foreign keys, check/unique constraints, and indexes to reinforce important invariants. Store timestamps as UTC instants (`timestamptz`), convert at presentation boundaries using gym/user time-zone settings, and store monetary amounts as fixed precision with explicit currency. Separate mutable business state from append-only payment/audit history. See [DATABASE.md](DATABASE.md) for the initial model.

Keep transactions within one database and module use case when possible. Avoid lazy-loading leakage into API serialization; return explicit DTOs. Plan backup, restore, retention, and migration rollback/forward-fix procedures before production.

## API and frontend architecture

Expose JSON REST endpoints under `/api/v1`, with stable DTOs, consistent validation/error envelopes, pagination, and OpenAPI documentation. The browser uses HTTPS and the API; CORS is allow-listed by environment. The Next.js UI uses TypeScript, Tailwind CSS, shadcn/ui, accessible components, React Hook Form and Zod for forms, TanStack Query for server state, Recharts for data visualization, Framer Motion for restrained transitions, and Lucide icons. Keep authorization decisions on the server and avoid duplicating business rules in UI code. See [API.md](API.md).

## Deployment architecture

Initial target: deploy the frontend and Spring Boot backend as separate artifacts, with PostgreSQL as a managed or separately operated database. Keep secrets in a deployment secret manager/environment injection, use TLS, health/readiness checks, structured redacted logs, metrics, and centralized error monitoring. Run Flyway migrations in a controlled release step with backups and a forward-compatible rollout plan. Keep local Docker Compose support optional and isolated under `docker/`; do not make a container orchestrator or cloud vendor a prerequisite for development. Stateless backend instances are preferred; persistent state belongs in PostgreSQL or a deliberate managed service.

## Security architecture

Use layered controls: TLS, secure headers, narrow CORS, request size/time limits, input validation, parameterized database access, authentication, gym-scoped authorization, rate limiting for sensitive endpoints, secret rotation, and audit trails. Store minimal personal data and define access, retention, export, and deletion policies. Redact authorization headers, tokens, secrets, payment credentials, and sensitive personal values from logs. Verify provider callbacks and protect against replay. Apply dependency updates and security scanning in the delivery pipeline. Security tests must include tenant isolation, role boundaries, session lifecycle, webhook replay, and idempotency.

## Key quality attributes

- Correctness and recoverability of payment and membership state.
- Strong tenant and resource isolation.
- Traceable administrative and financial actions.
- Maintainable module ownership and API contracts.
- Operational simplicity appropriate to a single product team and deployment.
- Accessibility and responsive usability for staff and members.
