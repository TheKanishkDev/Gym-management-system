# Gym Management & Automation Platform

## Project overview

A planned production-quality, configurable platform for gyms to manage members, memberships, payments, attendance, trainers, workout and diet plans, progress, expenses, reports, notifications, and routine automation. It will start with one gym and sensible editable defaults, rather than encode one gym's manual process in application logic. The Milestone 1 technical foundation is in place; business features remain planned and are not implemented yet.

## Vision

Provide gym owners and staff with a reliable operational system while giving trainers and members appropriate access to their own work and progress. The platform is designed for real gym workflows, secure financial records, clear auditability, and future support for multiple gyms. Gym-varying prices, schedules, receipt/notification content, and policies are configured as data with validated defaults and prospective effective dates.

## Technology direction

- **Backend:** Java 25, Spring Boot, Spring Security, JWT authentication, Spring Data JPA/Hibernate, PostgreSQL, Flyway, Bean Validation, OpenAPI, JUnit, Mockito, Testcontainers.
- **Frontend:** Next.js, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, Recharts, React Hook Form, Zod, TanStack Query, Lucide icons.
- **Architecture:** Modular monolith backend, separate web frontend, versioned REST API, PostgreSQL as source of truth.
- **Integrations planned:** Razorpay payments/webhooks and an email provider, behind backend adapters.

Foundation versions: Java 25.0.3, Spring Boot 4.2.0, Maven Wrapper 3.9.16, Node.js 24.15.0, npm 11.12.1, Next.js 16.5.1, React 19.3.1, TypeScript 6.0.3, Tailwind CSS 4.3.5, and ESLint 9.39.5. The ESLint version matches the current Next config plugin peer range; npm currently marks ESLint 9.39.5 as unsupported, so revisit this when the Next ESLint plugins declare ESLint 10 compatibility. These versions are pinned in the manifests and lockfiles.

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
├── backend/                 # Spring Boot technical foundation and tests
├── frontend/                # Next.js application shell
├── compose.yaml              # Local PostgreSQL service
├── .github/workflows/       # CI validation
├── docs/                    # Reserved for supporting design/operations material
├── scripts/                 # Reserved for repeatable helper scripts
├── .env.example             # Safe environment variable template
├── .gitignore
├── AGENTS.md
├── ARCHITECTURE.md
├── DATABASE.md
├── API.md
├── DEVELOPMENT_PLAN.md
└── README.md
```

Root architecture documents are kept visible for onboarding; `docs/` remains reserved for additional focused material as the project grows.

The proposed backend and frontend module/package trees are described in [ARCHITECTURE.md](ARCHITECTURE.md). They show intended boundaries, not folders already created.

## Development roadmap

The roadmap has 16 milestones, from project foundation through authentication, users, members, memberships, payments, attendance, dashboards, trainers, workout/diet, progress, automation/notifications, expenses/reports, security/audit, production hardening, and deployment/UX polish. Each milestone defines backend, frontend, database, testing, dependencies, and acceptance criteria in [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md).

## Local development prerequisites

Available and proposed for Milestone 1:

- Java 25 JDK and Maven 3.9.16 are installed; use Maven Wrapper to pin reproducible builds.
- Node.js 24.15.0 and npm 11.12.1 are installed; use a pinned npm lockfile.
- PostgreSQL via Docker Compose is the planned local development workflow. Docker/Podman were not detected in the current environment, so Docker must be made available before running the Compose database.
- Git and an editor/IDE with Java and TypeScript support.
- Provider sandbox credentials only when the relevant integration is implemented; keep them outside version control.

Spring Boot 4.2.0's official requirements include Java 25 and Maven 3.6.3+, so the installed Java/Maven versions fit. The frontend pins Next.js 16.5.1 and Node 24.15.0. Docker Desktop or another Docker Compose-compatible engine must be running before starting PostgreSQL; Docker/Podman were not detected in the inspected environment.

## Environment configuration overview

`.env.example` lists variable names for application configuration, PostgreSQL, JWT, Razorpay, and email. The backend reads the root `.env` when started from `backend/`; Docker Compose reads it from the repository root. The frontend reads only `frontend/.env.local`, with a separate one-variable `frontend/.env.example`. Replace placeholders with local values as needed. Never commit real credentials, signing keys, or production values. The foundation does not use JWT, Razorpay, or email secrets yet. Keep secrets out of frontend-exposed variables.

Deployment variables configure technical runtime/secrets only. Gym settings and business policies live in validated, gym-scoped database records and authorized administration APIs. Initial editable defaults include INR currency, no overlapping active membership, freeze support without a configured maximum, manual attendance with a QR-capable extension, and disabled/unconfigured reminder schedules. Plan price/duration and notification/receipt content are data. Changes are audited, versioned when policy-affecting, and apply prospectively; historical financial and audit records are retained or privacy-anonymized where appropriate.

## Milestone 1 preparation

Milestone 1 technical shells are implemented: Maven wrapper, Spring Boot configuration/security boundary, Flyway, OpenAPI, health and error response foundation; Next.js shell and backend connectivity check; local PostgreSQL Compose service; and CI. Application features remain unimplemented. PostgreSQL runtime verification is pending Docker availability. See the sequence and acceptance criteria in [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md).

## Development principles

- Build a modular monolith before considering service extraction.
- Keep business rules and authorization in the backend.
- Treat gym isolation, payment correctness, privacy, and auditability as core requirements.
- Use Flyway migrations, explicit state transitions, idempotent external operations, and meaningful automated tests.
- Prefer simple, evidence-driven infrastructure and avoid speculative dependencies.
- Update documentation and API/database contracts as implementation decisions become concrete.

## Running locally

Run commands from the repository root unless a command changes directory.

### 1. Configure local environment

```powershell
Copy-Item .env.example .env
Copy-Item frontend/.env.example frontend/.env.local
```

The committed database password is a clearly marked local placeholder. Replace it in `.env` for local use if desired. `.env` and `.env.local` are ignored by Git.

### 2. Start PostgreSQL

```powershell
docker compose up -d
docker compose ps
```

The database listens on `localhost:5432` by default and persists to a named Docker volume.

### 3. Run the backend

In a new terminal:

```powershell
Set-Location backend
.\mvnw.cmd spring-boot:run
```

Flyway applies the minimal foundation migration at startup. Spring Security exposes health and API documentation; other routes are denied until authentication work in Milestone 2.

### 4. Run the frontend

In another terminal from the repository root:

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The page checks the backend health endpoint and displays its connection status.

### 5. Run backend tests

From `backend/`:

```powershell
.\mvnw.cmd test
.\mvnw.cmd verify
```

Smoke tests use an isolated H2 test database. PostgreSQL connectivity is also covered with Testcontainers when Docker is available; that test is skipped when no Docker-compatible runtime is detected.

### 6. Run frontend checks

From `frontend/`:

```powershell
npm run lint
npm run typecheck
npm run build
```

### 7. View API documentation and health

- Swagger UI: [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
- OpenAPI JSON: [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs)
- Health: [http://localhost:8080/actuator/health](http://localhost:8080/actuator/health)

### 8. Stop PostgreSQL

```powershell
docker compose down
```

This stops the service and preserves the named database volume.
