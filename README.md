# Gym Management & Automation Platform

## Project overview

A planned production-quality platform for gyms to manage members, memberships, payments, attendance, trainers, workout and diet plans, progress, expenses, reports, notifications, and routine automation. This repository currently contains project architecture and planning documentation; the applications have not been scaffolded yet.

## Vision

Provide gym owners and staff with a reliable operational system while giving trainers and members appropriate access to their own work and progress. The platform is designed for real gym workflows, secure financial records, clear auditability, and future support for multiple gyms.

## Technology direction

- **Backend:** Java 25, Spring Boot, Spring Security, JWT authentication, Spring Data JPA/Hibernate, PostgreSQL, Flyway, Bean Validation, OpenAPI, JUnit, Mockito, Testcontainers.
- **Frontend:** Next.js, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, Recharts, React Hook Form, Zod, TanStack Query, Lucide icons.
- **Architecture:** Modular monolith backend, separate web frontend, versioned REST API, PostgreSQL as source of truth.
- **Integrations planned:** Razorpay payments/webhooks and an email provider, behind backend adapters.

Exact supported tool versions and dependency versions will be selected and pinned during Project Foundation. Do not infer that listed technology is already installed or configured in this repository.

## Architecture overview

The backend is one deployable Spring Boot application with domain-oriented modules for identity/access, gyms/settings, people, memberships, payments, attendance, training, expenses/reports, notifications/automation, and audit. Modules own their data changes and interact through explicit application interfaces. The Next.js frontend communicates through `/api/v1`; it never accesses the database directly. Gym scope is enforced server-side throughout. See [ARCHITECTURE.md](ARCHITECTURE.md), [DATABASE.md](DATABASE.md), and [API.md](API.md).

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

## Development roadmap

The roadmap has 16 milestones, from project foundation through authentication, users, members, memberships, payments, attendance, dashboards, trainers, workout/diet, progress, automation/notifications, expenses/reports, security/audit, production hardening, and deployment/UX polish. Each milestone defines backend, frontend, database, testing, dependencies, and acceptance criteria in [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md).

## Local development prerequisites

To be confirmed and pinned during Milestone 1:

- Java 25 JDK and a selected Maven/Gradle wrapper (one build tool only).
- A supported Node.js release and the project's selected package-manager version.
- PostgreSQL for local development; Docker Compose may be offered as a convenience, not assumed as the only option.
- Git and an editor/IDE with Java and TypeScript support.
- Provider sandbox credentials only when the relevant integration is implemented; keep them outside version control.

No application setup commands are available yet because neither application has been created.

## Environment configuration overview

`.env.example` lists variable names for application configuration, PostgreSQL, JWT, Razorpay, and email. Copy it to a local ignored environment file only after the application defines the supported configuration. Replace placeholders through a secure local/deployment secret store. Never commit credentials, signing keys, or production values. Validate required configuration at startup and keep secrets out of frontend-exposed variables.

## Development principles

- Build a modular monolith before considering service extraction.
- Keep business rules and authorization in the backend.
- Treat gym isolation, payment correctness, privacy, and auditability as core requirements.
- Use Flyway migrations, explicit state transitions, idempotent external operations, and meaningful automated tests.
- Prefer simple, evidence-driven infrastructure and avoid speculative dependencies.
- Update documentation and API/database contracts as implementation decisions become concrete.
