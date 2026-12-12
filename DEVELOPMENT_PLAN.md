# Development Roadmap

This roadmap is a sequence of reviewable milestones. Features remain planned until implemented and accepted. Each milestone should have a working vertical slice, migrations, access rules, API/UI behavior, observability, and tests appropriate to its scope. Dependencies are sequencing guidance, not permission to skip acceptance criteria.

## Milestone 1 — Project Foundation

- **Objective:** Establish reproducible application shells and a configurable-system foundation without implementing gym workflows.
- **Features:** Separate Spring Boot and Next.js shells, Java 25/TypeScript toolchain, formatting/linting, environment loading, health/readiness, OpenAPI bootstrap, Docker Compose local PostgreSQL, CI baseline, settings/policy design registry contract.
- **Dependencies:** Repository documentation only. No gym-specific workflow or policy decision blocks this milestone. Use editable defaults and settings models to keep later feedback inexpensive.
- **Backend:** Create one Maven-wrapper Spring Boot application with package boundaries for identity, gyms/settings/policies, people, memberships, payments, attendance, training, finance/reporting, notifications, automation, and audit. Add profiles, secure config binding, readiness/liveness, redacted structured logs, Flyway baseline, API error/correlation conventions, and OpenAPI bootstrap. Define typed policy interfaces/registry and validation contract, but do not implement business rules. Keep technical environment configuration separate from gym settings.
- **Frontend:** Create the Next.js shell and feature-folder boundaries, shared accessible layout/design tokens, typed API client boundary, runtime environment validation, global error/loading states, and a placeholder settings navigation/contract only if useful. Do not implement business feature screens or duplicate policy logic.
- **Database:** Add Compose service for PostgreSQL with a named local volume and health check. Establish migration naming, UTC/tenant conventions, schema validation, and a minimal platform bootstrap only if required to start. Avoid business tables until their owning milestone; reserve settings/policy records for Milestone 2/3 foundation migrations.
- **Configuration:** Select typed gym settings versus versioned business policies; define registry key ownership, default sourcing, validation, audit/effective-date expectations, and redaction. Provide one onboarding seed for INR and overlap-disabled, while leaving reminder schedules, operating hours, freeze limits, refunds, and receipt/QR specifics unconfigured until an authorized gym administrator sets them.
- **Toolchain decision:** Use installed Java 25 and Maven 3.9.16 with Maven Wrapper and Spring Boot 4.2.0; OpenAPI compatibility is verified through springdoc-openapi 3.2.1. Use installed Node.js 24.15.0 and npm 11.12.1 with Next.js 16.5.1; pin versions in project files. Keep the frontend package manager to npm unless a concrete need warrants pnpm. Docker Compose is the local database path; Docker is available for Testcontainers verification.
- **Testing:** Establish build/format/lint/typecheck checks, backend context/health/API error contract check, frontend shell/build check, Flyway startup against PostgreSQL, and CI execution. Tests validate infrastructure only; no gym business feature tests yet.
- **Acceptance criteria:** From a clean checkout, documented prerequisites reproduce backend/frontend shells and PostgreSQL locally; CI runs required checks; configuration/secrets remain separated; defaults are editable; no gym-specific business feature is implied.
- **Implementation sequence:** (1) verify current supported Spring Boot patch and Boot 4 compatibility for OpenAPI/test/payment libraries; (2) pin Java/Node/package manager and add wrappers; (3) create backend shell and configuration/security baseline; (4) create frontend shell and API boundary; (5) add local Compose database and Flyway bootstrap; (6) add CI, docs, and environment examples; (7) review fresh-clone startup and acceptance checks.
- **Milestone 1 decisions that remain open:** exact Spring Boot maintenance patch and compatible third-party versions, Next.js maintenance patch, container image tag, CI provider, and deployment target. Resolve these during implementation from supported versions and repository capability. No gym-owner business answer is required.
- **Implementation status:** Milestone 1 foundation, CI, Compose configuration, and shell checks are implemented. PostgreSQL runtime was verified in the local environment during setup and again through Milestone 2 Testcontainers.

## Milestone 2 — Authentication & Authorization

- **Objective:** Provide secure identity access and gym-scoped authorization primitives.
- **Features:** Login/logout, password hashing/recovery policy, access and refresh lifecycle, user status, roles/permissions for ADMIN, STAFF, TRAINER, MEMBER, gym context selection.
- **Dependencies:** Milestone 1; use the gym-scoped identity model and an initial configurable tenant. Choose a safe default session and recovery flow; refine identifier preference through gym settings and later owner feedback.
- **Backend:** Spring Security configuration, auth/session use cases, token rotation/revocation, authorization policy interfaces, rate limits and audit hooks.
- **Frontend:** Sign-in/recovery flows, protected layouts, session expiry/refresh UX, role-aware navigation without trusting UI checks.
- **Database:** Users, gyms/tenant root, roles/permissions/assignments, refresh sessions; Flyway constraints/indexes.
- **Testing:** Password/session lifecycle, token expiry/revocation, CSRF if cookie-based, brute-force limits, permission denial, gym isolation.
- **Acceptance criteria:** Only valid sessions access protected routes; revoked/expired sessions fail; unauthorized gym/resource access is denied; secrets and credentials are never logged.
- **Implementation status:** Implemented. Login/logout, password recovery/reset, access/refresh lifecycle, gym context selection, database-backed role/permission assignments, gym/session authorization, bootstrap provisioning, frontend protected session UX, and authentication documentation are present. PostgreSQL and H2 integration tests pass; frontend checks/build pass. No Milestone 3 user/gym administration APIs or business workflows were started.

## Milestone 3 — Database & Core User Management

- **Objective:** Deliver gym setup and safe lifecycle management for staff identities.
- **Features:** Gym profile, core user listing/invitation/activation/deactivation, role assignment, settings foundation.
- **Dependencies:** Milestones 1–2; start with gym-scoped ADMIN provisioning and invitation defaults; platform-wide operations remain a separate, later capability.
- **Backend:** User and gym management APIs, validation, scoped role changes, audit events.
- **Frontend:** Admin user/gym settings views, forms, filters, empty/error states.
- **Database:** Finalize gyms, users, role assignments, settings and audit relationships; use forward migrations.
- **Testing:** Unique constraints, role escalation prevention, tenant isolation, invitation/revocation workflows, migration tests.
- **Acceptance criteria:** Authorized administrators manage users only within permitted scope; duplicate identities and invalid role changes are handled predictably and audited.

## Milestone 4 — Member Management

- **Objective:** Establish member records and profiles.
- **Features:** Member registration, profile view/edit, search/filtering, status lifecycle, optional portal account link.
- **Dependencies:** Milestone 3; begin with minimal profile data and privacy-conscious configurable retention/anonymization; collect additional fields only when needed.
- **Backend:** Member use cases/API, server-side search filters, authorization and audit rules.
- **Frontend:** Registration and profile screens, accessible validation, member list and detail views.
- **Database:** Members, gym-local identifiers, user link, unique/search indexes and soft-delete/anonymization policy.
- **Testing:** Validation, duplicate handling, visibility by role, tenant isolation, privacy/deletion behavior.
- **Acceptance criteria:** Staff can create and find members in their gym; members cannot access other profiles; changes are auditable and sensitive fields are minimized.

## Milestone 5 — Membership Management

- **Objective:** Offer plans and manage a member's entitlement lifecycle.
- **Features:** Membership plans, purchase/assignment, renewals, expiry tracking, freeze/unfreeze, discounts/coupons, cancellation rules.
- **Dependencies:** Milestone 4; use editable plan duration/pricing; overlap defaults off; freeze supported without a maximum until configured; other policies use explicit safe defaults and are versioned for later gym feedback.
- **Backend:** Plan/catalog and membership commands, explicit state transitions, expiry queries.
- **Frontend:** Plan administration, member membership timeline, renewal/freeze/discount workflows.
- **Database:** Plans, membership snapshots, lifecycle/status fields, coupon/redemption model only after rules are approved.
- **Testing:** State machine, boundary dates/time zones, concurrent purchase/update, pricing snapshots, tenant isolation.
- **Acceptance criteria:** Valid entitlements can be created and changed only through allowed transitions; historical terms remain accurate after plan edits; expiry is queryable reliably.

## Milestone 6 — Payments & Razorpay

- **Objective:** Record manual payments and securely process online payments.
- **Features:** Cash/UPI/manual entries, Razorpay orders, payment verification, webhooks, idempotency, receipts, refunds/reconciliation.
- **Dependencies:** Milestones 4–5; build against a provider sandbox/mockable adapter and INR default. Live Razorpay processing requires merchant credentials; configure receipt template and refund policies when owner input is available. Tax/accounting scope is kept out until required.
- **Backend:** Provider adapter, order/verification/webhook APIs, signature validation, durable inbox, refund workflows, reconciliation, idempotent entitlement activation.
- **Frontend:** Checkout initiation/completion, payment history/status, staff manual payment and refund views.
- **Database:** Payments, append-only transaction records, webhook inbox, idempotency state, receipt records if needed.
- **Testing:** Provider sandbox, invalid signatures, duplicate/out-of-order webhooks, retries/concurrency, amount tampering, refunds, no duplicate entitlement.
- **Acceptance criteria:** Only server-verified settlement marks a payment paid; retries are safe; financial history is traceable; no sensitive payment credentials are stored.

## Milestone 7 — Attendance

- **Objective:** Record and review member visits.
- **Features:** Staff check-in, QR check-in, eligibility checks, attendance history and basic summaries.
- **Dependencies:** Milestones 2, 4, 5; start with manual attendance and a pluggable QR-capable method. Use a documented configurable eligibility default; refine QR issuance/scan flow from demonstration feedback.
- **Backend:** Attendance commands, QR token validation, duplicate check-in policy, scoped history API.
- **Frontend:** Check-in desk, QR scanning/entry flow, member history and operational states.
- **Database:** Attendance records, source/actor, partial uniqueness/index strategy.
- **Testing:** Duplicate scans, invalid/expired QR, concurrent check-ins, membership eligibility, gym scoping and time boundaries.
- **Acceptance criteria:** Valid visits are recorded once with source/time attribution; unauthorized or ineligible access follows gym policy; history is queryable.

## Milestone 8 — Dashboard

- **Objective:** Give authorized users a useful operational overview.
- **Features:** Active members, today's attendance, upcoming expiries, revenue/payment status summaries, configurable date range.
- **Dependencies:** Milestones 4–7; document initial metric definitions, use paid/refunded ledger data and configured currency, and keep date basis explicit; refine presentation after feedback.
- **Backend:** Scoped aggregate/read APIs, bounded queries and cache only if measured need.
- **Frontend:** Role-aware dashboard cards/charts, date filters, responsive loading/error states.
- **Database:** Query/index review; optional read projections only if query evidence warrants them.
- **Testing:** Metric reconciliation against source records, tenant isolation, date/time-zone boundaries, performance on representative data.
- **Acceptance criteria:** Dashboard numbers are defined, permission-scoped, reproducible from source data and responsive under expected load.

## Milestone 9 — Trainer Management

- **Objective:** Manage trainers and their gym responsibilities.
- **Features:** Trainer profile, availability/specialties as approved, member assignments, role-limited access.
- **Dependencies:** Milestones 2–4; use gym-scoped assignments and least-privilege visibility defaults, which can be refined after demonstration.
- **Backend:** Trainer profile and assignment use cases/APIs.
- **Frontend:** Trainer directory/details, assignments and availability views.
- **Database:** Trainer profiles and assignment relationships, constraints/indexes.
- **Testing:** Role scope, assignment changes, cross-gym denial, concurrent assignment and profile lifecycle.
- **Acceptance criteria:** Authorized managers maintain trainers; trainers can access only assigned/authorized member information.

## Milestone 10 — Workout & Diet

- **Objective:** Let trainers create and assign individualized plans.
- **Features:** Exercise catalog, workout templates/items, member assignments, diet guidance/plans and version/history policy.
- **Dependencies:** Milestone 9; start with versioned general guidance and least-privilege access; do not collect medical/allergy data unless specifically required and reviewed.
- **Backend:** Plan authoring/assignment APIs, ownership policy and version semantics.
- **Frontend:** Plan editor, assignment workflow, member plan view with accessible presentation.
- **Database:** Exercises, workout plans/items/assignments, diet plans/assignments, snapshots or versioning.
- **Testing:** Authorization, ordering/validation, plan changes after assignment, tenant isolation and privacy.
- **Acceptance criteria:** Trainers create valid plans for authorized members; members see only their assignments; revision history matches the documented policy.

## Milestone 11 — Progress Tracking

- **Objective:** Record and present member progress over time.
- **Features:** Measurements, goals/notes only if approved, trend views, trainer/member access policy.
- **Dependencies:** Milestones 4 and 9–10; use documented measurement units, conservative visibility, and privacy-conscious retention defaults configurable per deployment/gym policy.
- **Backend:** Progress recording and scoped history APIs with validation.
- **Frontend:** Measurement entry, timeline/charts and unit-aware display.
- **Database:** Progress records with explicit metric/unit semantics and indexes.
- **Testing:** Range/unit validation, authorization, accurate conversions, privacy, tenant isolation.
- **Acceptance criteria:** Progress trends are accurate and visible only to authorized users; sensitive data is protected and changes are traceable.

## Milestone 12 — Automation & Notifications

- **Objective:** Deliver reliable, configurable reminders and operational notices.
- **Features:** Expiry/payment reminders, inactive-member detection, birthdays, templates, user preferences, email/in-app channels, retry/opt-out behavior.
- **Dependencies:** Milestones 5–6; email provider and consent/preferences/quiet-hour policies.
- **Backend:** Outbox, scheduler jobs, provider adapters, deduplication, bounded retries and observability.
- **Frontend:** Notification preferences, delivery/status views for staff, template settings where authorized.
- **Database:** Notifications, delivery attempts, outbox, deduplication keys and job progress where required.
- **Testing:** Repeated jobs, restarts, duplicate delivery, time zones, opt-out, provider failure/retry and tenant isolation.
- **Acceptance criteria:** Eligible recipients receive no duplicate logical notification; failures are visible/retryable; preferences and gym scope are respected.

## Milestone 13 — Expenses & Reports

- **Objective:** Record operating expenses and export useful operational/financial reports.
- **Features:** Expense entry/categories/approval, member/payment/attendance/expense reports, filters and controlled exports.
- **Dependencies:** Milestones 6–8; define tax/accounting scope, export formats, and report permissions.
- **Backend:** Expense workflows, aggregate/query APIs, bounded export generation and access audit.
- **Frontend:** Expense management, report filters/tables/charts, export progress and accessible data presentation.
- **Database:** Expenses, indexes/read models tuned from representative query plans.
- **Testing:** Totals reconcile with ledger/source data, date/currency handling, export authorization, large range limits and tenant isolation.
- **Acceptance criteria:** Reports have documented definitions, match source records, respect permissions, and avoid exposing other gyms' data.

## Milestone 14 — Security & Audit

- **Objective:** Close security and traceability gaps across implemented workflows.
- **Features:** Comprehensive audit coverage, account/session controls, admin review tools, abuse protections, security headers and policy refinements.
- **Dependencies:** Earlier milestones and a threat model based on actual feature flows.
- **Backend:** Audit events, permission review, rate limiting, secure configuration, retention controls and incident diagnostics.
- **Frontend:** Authorized audit views, safe confirmation flows, session/account controls.
- **Database:** Audit schema/index/retention strategy; integrity controls for financial events.
- **Testing:** Threat-model scenarios, authorization matrix, tenant escape tests, dependency scan and sensitive-log review.
- **Acceptance criteria:** Sensitive operations are attributable; access matrix is reviewed; logs contain no secrets; identified high-risk issues are resolved or explicitly tracked.

## Milestone 15 — Testing & Production Hardening

- **Objective:** Validate reliability, security, performance and recovery for production usage.
- **Features:** Critical journey automation, operational dashboards/alerts, backup/restore practice, deployment gates and performance tuning.
- **Dependencies:** Implemented product scope and agreed SLOs, traffic assumptions and retention policy.
- **Backend:** Health/readiness, metrics, tracing/correlation, safe retries/timeouts, migration rehearsal and resilience.
- **Frontend:** Accessibility/responsive audit, error recovery, browser compatibility and performance optimization.
- **Database:** Query plans, indexes, connection limits, backup/restore, migration forward-fix rehearsal.
- **Testing:** Unit/integration/API/e2e, Testcontainers PostgreSQL, load tests, security tests, backup restore, failure injection for provider edges.
- **Acceptance criteria:** Agreed quality gates and SLOs pass; restore and migration procedures are rehearsed; no unresolved critical/high security issue without approved mitigation.

## Milestone 16 — Deployment & Final UX Polish

- **Objective:** Release a maintainable production deployment and a coherent user experience.
- **Features:** Production release, environment-specific configuration, monitoring/alerts, onboarding/help polish, responsive/accessibility refinements.
- **Dependencies:** Milestone 15, operational ownership, domain, DNS/TLS, provider accounts, privacy/legal review as applicable.
- **Backend:** Deploy artifact, migration release process, secrets, health checks, rollback/forward-fix and runbooks.
- **Frontend:** Production build/deploy, API URL/security headers, final user-flow polish and documentation.
- **Database:** Managed/operated PostgreSQL, backups, restricted access, connection/TLS policy, retention.
- **Testing:** Production-like smoke tests, release verification, rollback/recovery exercise, browser and accessibility checks.
- **Acceptance criteria:** Release is observable and recoverable; secrets are managed outside source; critical journeys pass in production-like configuration; operators have runbooks and accountable ownership.
