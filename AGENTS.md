# Agent and Contributor Guide

## Project purpose

Build a production-quality Gym Management & Automation Platform for real gym operations. The product supports administrators, staff, trainers, and members, with future readiness for multiple gyms. Milestones 1–2 provide the technical foundation and gym-scoped identity/access. Business workflows and user/gym administration are still planned. Do not infer that a capability is implemented merely because its package boundary or documentation exists.

## Architecture rules

- Use a modular monolith unless a concrete operational or domain need justifies a separate service. Keep deployment simple while the product is evolving.
- Keep the Next.js/TypeScript frontend and Java/Spring Boot backend as separate applications communicating through a documented, versioned REST API. The frontend must not connect directly to PostgreSQL.
- Organize backend code by business capability, with clear API/application/domain/infrastructure responsibilities. Modules communicate through intentional interfaces and application services, not by reaching into another module's persistence internals.
- Keep transport DTOs, domain rules, and persistence models distinct where that separation prevents coupling. Avoid abstraction layers without a real use case.
- Treat gym/tenant scope as a first-class authorization and data-isolation concern. Every gym-owned record and query must be scoped to an authorized gym. Never rely on a client-supplied gym identifier alone.
- Keep gym-varying policies and operational choices in validated, gym-scoped configuration or editable catalog data. A database default can provide a sensible starting point; do not bury prices, durations, reminder schedules, opening hours, notification copy, or policy values in code.
- Give configuration keys a typed meaning, validation, safe defaults, audit history, and clear effective-date behavior. Configuration changes must not silently rewrite historical purchases, receipts, or payment records.
- Use PostgreSQL as the source of truth. Evolve schema through reviewed Flyway migrations; do not use automatic schema mutation in production.
- Keep payment ledger and audit history durable. Prefer explicit lifecycle/status fields and append-only transaction/event records over destructive updates.
- Make scheduled jobs, webhook processing, and payment commands retry-safe and idempotent.

## Coding standards

- Follow the established formatter, naming, and project conventions once the application scaffolds are approved. Keep methods and components focused and names explicit.
- Validate external input at boundaries and enforce important business invariants in the backend, regardless of frontend validation.
- Use typed API contracts, explicit time zones/UTC instants, decimal monetary values with currency, and stable machine-readable error codes.
- Keep controllers thin; put use-case orchestration in application services and domain decisions near the domain they protect.
- Make state transitions explicit. Do not silently accept invalid status changes.
- Prefer small, reviewable changes and update relevant architecture/API/database documentation when behavior or contracts change.

## Security requirements

- Deny access by default. Authenticate every protected endpoint and authorize each operation and resource in its gym scope.
- Enforce role and permission checks on the server. Frontend route guards are for usability, never security.
- Hash passwords with a current, deliberately configured password-hashing algorithm. Never store or log passwords, raw refresh tokens, signing keys, payment secrets, or full payment credentials.
- Keep secrets in environment-specific secret stores. Commit only variable names and safe placeholders in `.env.example`; never put real credentials there.
- Validate and normalize input, encode output, use parameterized persistence access, configure CORS narrowly, and use TLS in deployed environments.
- Protect JWT issuance, renewal, expiry, revocation, and signing-key rotation. Keep access tokens short-lived and refresh tokens revocable/rotatable.
- Verify payment provider webhook signatures against the raw request body and use idempotency controls. Do not trust browser payment success as proof of settlement.
- Minimize personal data, restrict access to it, and audit sensitive administrative actions. Redact secrets and personal/payment data from logs.
- Apply secure headers, rate limits where appropriate, safe error responses, and dependency/security review before production.

## Testing requirements

- Add tests for each implemented change at the appropriate levels: unit tests for domain/application rules, integration tests for persistence/security/API behavior, and end-to-end tests for critical user journeys.
- Test authorization boundaries, gym isolation, invalid state transitions, validation failures, retries, duplicate webhooks, and payment idempotency.
- Use PostgreSQL-compatible integration testing (including Testcontainers where practical); do not rely only on in-memory database behavior for PostgreSQL-specific code.
- Keep tests deterministic and isolated. Do not weaken or remove a test to conceal a defect.
- Before marking implementation complete, report the checks actually run and any checks blocked by the environment.

## Git conventions

- Use focused commits with concise, imperative messages when asked to commit. Do not rewrite history or force-push without explicit instruction.
- Do not modify remotes, Git identity, branch settings, hooks, or other Git configuration unless the task requires it.
- Keep generated output, local configuration, credentials, and build artifacts out of version control.
- Review `git status` before and after changes; preserve unrelated user work.

## Rules for AI coding agents

- Read this file and relevant module documentation before changing code. Treat the user's latest explicit instructions as the scope of the task.
- Do not implement planned features, scaffold applications, install dependencies, run migrations, or alter deployment resources unless asked.
- Do not make broad refactors or add speculative infrastructure. Make the smallest coherent change that fulfills the request.
- Do not claim code, tests, or tools were run unless they actually were. Call out assumptions and unresolved decisions clearly.
- Never expose secrets in source, documentation, terminal output, screenshots, or logs. If a secret is encountered, do not repeat it; flag its location safely.
- Ask for clarification only when a decision materially blocks the requested work; otherwise make a conservative, documented choice.

## Complexity guardrails

- Prefer a well-structured modular monolith over premature microservices, event brokers, distributed caches, or orchestration platforms.
- Introduce queues, external search, or additional infrastructure only when a defined workload or reliability requirement calls for them.
- Keep interfaces and extension points proportional to present requirements. Avoid speculative generic frameworks and duplicate sources of truth.
- Use enums only for fixed technical concepts. Represent gym-editable lists and policies in validated data/configuration. Keep important lifecycle transitions explicit and extensible rather than allowing arbitrary status edits.
- Revisit architecture decisions when evidence changes; document the reason and migration path for consequential changes.
