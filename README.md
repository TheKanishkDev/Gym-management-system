# Gym Management & Automation Platform

## Project overview

A planned production-quality, configurable platform for gyms to manage members, memberships, payments, attendance, trainers, workout and diet plans, progress, expenses, reports, notifications, and routine automation. It will start with one gym and sensible editable defaults, rather than encode one gym's manual process in application logic. This repository currently contains project architecture and planning documentation; the applications have not been scaffolded yet.

## Vision

Provide gym owners and staff with a reliable operational system while giving trainers and members appropriate access to their own work and progress. The platform is designed for real gym workflows, secure financial records, clear auditability, and future support for multiple gyms. Gym-varying prices, schedules, receipt/notification content, and policies are configured as data with validated defaults and prospective effective dates.

## Technology direction

- **Backend:** Java 25, Spring Boot, Spring Security, JWT authentication, Spring Data JPA/Hibernate, PostgreSQL, Flyway, Bean Validation, OpenAPI, JUnit, Mockito, Testcontainers.
- **Frontend:** Next.js, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, Recharts, React Hook Form, Zod, TanStack Query, Lucide icons.
- **Architecture:** Modular monolith backend, separate web frontend, versioned REST API, PostgreSQL as source of truth.
- **Integrations planned:** Razorpay payments/webhooks and an email provider, behind backend adapters.

Proposed compatibility baseline: Java 25 with the supported Spring Boot 4.2.x line and Maven Wrapper; current installed Node.js 24.15.0 with npm 11.12.0 and a pinned Next.js-compatible release. Versions will be checked and pinned during Project Foundation. The installed Maven 3.9.16 satisfies the Boot 4.2 build-tool minimum; wrappers make builds reproducible. Do not infer that listed technology is already configured in this repository.

## Architecture overview

The backend is one deployable Spring Boot application with domain-oriented modules for identity/access, gyms/settings/policies, people, memberships, payments, attendance, training, expenses/reports, notifications/automation, and audit. Modules own their data changes and interact through explicit application interfaces. The Next.js frontend communicates through `/api/v1`; it never accesses the database directly. Gym scope is enforced server-side throughout. Gym policy is versioned, validated, and auditable, with historical purchases and receipts retaining their original snapshots. See [ARCHITECTURE.md](ARCHITECTURE.md), [DATABASE.md](DATABASE.md), and [API.md](API.md).

## Planned features

- Roles: ADMIN, STAFF, TRAINER, MEMBER.
- Member registration and profiles; plans, purchases, renewals, expiry, freezes, discounts, and coupons.
- Cash/UPI and Razorpay payments, server verification, idempotent processing, receipts, refunds, and webhook handling.
- Staff and trainer management; attendance with QR support; workout/diet plans and progress tracking.
- Expenses, dashboard analytics, reports, notifications, expiry/payment reminders, inactive-member and birthday automation.
- Search/filtering, settings, and audit logs.

These are plans, not implemented features.

## Repository layout

```text
gym-management-system/
├── backend/                 # Planned Spring Boot application
├── frontend/                # Planned Next.js application
├── docs/                    # Supporting design and operations documents
├── docker/                  # Planned local/deployment container definitions
├── scripts/                 # Planned repeatable helper scripts
├── .env.example             # Safe environment variable template
├── .gitignore
├── AGENTS.md
├── ARCHITECTURE.md
├── DATABASE.md
├── API.md
├── DEVELOPMENT_PLAN.md
└── README.md
```

Application directories will be added when their milestone is approved. Root architecture documents are kept visible for easy onboarding; `docs/` is reserved for additional focused materials as the project grows.

The proposed backend and frontend module/package trees are described in [ARCHITECTURE.md](ARCHITECTURE.md). They show intended boundaries, not folders already created.

## Development roadmap

The roadmap has 16 milestones, from project foundation through authentication, users, members, memberships, payments, attendance, dashboards, trainers, workout/diet, progress, automation/notifications, expenses/reports, security/audit, production hardening, and deployment/UX polish. Each milestone defines backend, frontend, database, testing, dependencies, and acceptance criteria in [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md).

## Local development prerequisites

Available and proposed for Milestone 1:

- Java 25 JDK and Maven 3.9.16 are installed; use Maven Wrapper to pin reproducible builds.
- Node.js 24.15.0 and npm 11.12.0 are installed; use a pinned npm lockfile.
- PostgreSQL via Docker Compose is the planned local development workflow. Docker/Podman were not detected in the current environment, so Docker must be made available before running the Compose database.
- Git and an editor/IDE with Java and TypeScript support.
- Provider sandbox credentials only when the relevant integration is implemented; keep them outside version control.

Spring Boot 4.2.0's official requirements include Java 25 and Maven 3.6.3+, so the installed Java/Maven versions fit. Third-party libraries still need a Boot 4 compatibility check before pinning. No application setup commands are available yet because neither application has been created.

## Environment configuration overview

`.env.example` lists variable names for application configuration, PostgreSQL, JWT, Razorpay, and email. Copy it to a local ignored environment file only after the application defines the supported configuration. Replace placeholders through a secure local/deployment secret store. Never commit credentials, signing keys, or production values. Validate required configuration at startup and keep secrets out of frontend-exposed variables.

Deployment variables configure technical runtime/secrets only. Gym settings and business policies live in validated, gym-scoped database records and authorized administration APIs. Initial editable defaults include INR currency, no overlapping active membership, freeze support without a configured maximum, manual attendance with a QR-capable extension, and disabled/unconfigured reminder schedules. Plan price/duration and notification/receipt content are data. Changes are audited, versioned when policy-affecting, and apply prospectively; historical financial and audit records are retained or privacy-anonymized where appropriate.

## Milestone 1 preparation

The next implementation stage is Project Foundation only: build wrappers and app shells, separate technical config from gym policy configuration, set up local PostgreSQL with Compose, bootstrap Flyway/OpenAPI/health checks, add CI and environment validation, and verify a clean-checkout workflow. It will not implement gym business features. Docker availability and third-party Spring Boot 4 compatibility are the only practical setup checks before its local database and integrations can run; exact gym workflows are not prerequisites. See the detailed sequence and acceptance criteria in [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md).

## Development principles

- Build a modular monolith before considering service extraction.
- Keep business rules and authorization in the backend.
- Treat gym isolation, payment correctness, privacy, and auditability as core requirements.
- Use Flyway migrations, explicit state transitions, idempotent external operations, and meaningful automated tests.
- Prefer simple, evidence-driven infrastructure and avoid speculative dependencies.
- Update documentation and API/database contracts as implementation decisions become concrete.
