# Initial Database Design

## Design principles

This is a candidate relational model for implementation planning, not a migration or final schema. PostgreSQL is the source of truth. Use UUID primary keys for externally referenced records, foreign keys for relationships, Flyway migrations for schema evolution, and explicit constraints for invariants. Tenant-owned rows include `gym_id` or belong unambiguously to a gym-owned parent. Application queries must always enforce tenant scope.

Common conventions for mutable tables: `created_at` and `updated_at` as `timestamptz` in UTC; `created_by`/`updated_by` where traceability is useful; explicit status columns with constrained values; optimistic locking (`version`) on concurrently edited aggregates where needed. Add `deleted_at` only where reversible user-facing soft deletion is appropriate. Do not soft-delete payment transactions, audit events, or immutable provider event records. Retention and privacy deletion may require anonymization or restricted archival rather than indiscriminate soft deletion.

Store money as `numeric(12,2)` (or a precision selected for supported currencies) plus ISO 4217 currency; never floating point. Model dates of birth as `date`; operational times as UTC instants and apply the gym's IANA time zone at boundaries. Avoid storing derived balances/statuses unless they are maintained consistently and have a clear read-performance need.

## Tenant, identity, and access

### `gyms` (required tenant root)

- Purpose: gym/business tenant and its operational context.
- Fields: `id`, `name`, normalized `slug` or external code, `status`, `time_zone`, contact details as needed, timestamps, optional `deleted_at`.
- Keys/constraints: primary key `id`; unique normalized slug (global or explicitly scoped); validate IANA time-zone value in application.
- Indexes: unique slug; status if used for administration/search.
- Lifecycle: `active`, `suspended`, `closed`; preserve historical relationships when closed.

### `users`

- Purpose: login identity, independent of a member/trainer/staff profile.
- Fields: `id`, normalized `email` (or chosen login identifier), `password_hash`, `status`, `email_verified_at`, `last_login_at`, timestamps, optional `deleted_at`/anonymization marker.
- Keys/constraints: primary key; unique normalized email (global identity). If the product allows the same email to identify distinct people per gym, decide that policy before implementation rather than weakening uniqueness ad hoc.
- Indexes: unique normalized email; status.
- Security: never store plaintext passwords or password reset secrets.

### `roles`, `permissions`, `role_permissions`, `user_gym_roles`

- Purpose: assign named roles and granular permissions in a gym scope.
- Fields: role `id`, `code`, display name, system-managed flag; permission `code`, description; join tables with role/permission IDs; user assignment with `user_id`, `gym_id`, `role_id`, `assigned_by`, timestamps, optional revocation.
- Keys: unique role code, permission code, and `(role_id, permission_id)`; unique active `(user_id, gym_id, role_id)` assignment.
- Indexes: assignment `(user_id, gym_id)`, `(gym_id, role_id)`; permission joins by role.
- Note: platform-wide authority should be explicitly modeled and separately protected, not represented by a client-chosen gym role.

### `user_sessions` (or `refresh_tokens`)

- Purpose: revocable refresh sessions and rotation/reuse detection.
- Fields: `id`, `user_id`, hashed token identifier/secret, `issued_at`, `expires_at`, `revoked_at`, `replaced_by_id`, device/session metadata minimized, timestamps.
- Keys: unique token hash; self-reference for rotation chain.
- Indexes: `(user_id, revoked_at)`, expiry for cleanup.
- Lifecycle: revoke on logout, password reset/change, suspected reuse, or admin action. Never retain raw refresh tokens.

## People

### `members`

- Purpose: member-specific profile for a user at a gym.
- Fields: `id`, `gym_id`, nullable `user_id` for staff-created profiles before portal activation, gym-local `member_number`, name, contact data, date of birth if collected, emergency contact as justified, status, joined date, timestamps, `deleted_at` where policy allows.
- Relationships: gym; optional user; memberships and attendance.
- Constraints: unique `(gym_id, member_number)`; consider unique `(gym_id, user_id)` when a user may have only one member profile per gym.
- Indexes: `(gym_id, status)`, `(gym_id, normalized_name)` if supported, email/phone search as privacy policy permits.
- Lifecycle: active, inactive, blocked/archived. Do not erase history by cascading profile deletion.

### `trainers` and `staff`

- Purpose: gym-specific professional/staff profile and operational details.
- Fields: `id`, `gym_id`, `user_id`, display/name and contact details, employment/availability metadata as required, `status`, timestamps, optional `deleted_at`.
- Relationships: gym and user; trainer assignments/plans; staff audit actions.
- Constraints: unique `(gym_id, user_id)` for one profile of that type per gym, unless policy permits multiple.
- Indexes: `(gym_id, status)` and assignment lookups.
- Avoid duplicate authentication credentials or unnecessary HR-sensitive information.

## Memberships and discounts

### `membership_plans`

- Purpose: gym-offered plan catalog and purchase terms.
- Fields: `id`, `gym_id`, `name`, description, duration/unit, list price, currency, included benefits/limits, `status`, effective dates, timestamps, optional `deleted_at`.
- Constraints: positive duration/price rules; use a stable plan code unique within gym if one exists.
- Indexes: `(gym_id, status)` and effective date lookup.
- Historical purchases should snapshot the purchased terms so plan edits do not rewrite history.

### `member_memberships`

- Purpose: purchased/assigned member entitlement and lifecycle.
- Fields: `id`, `gym_id`, `member_id`, nullable `membership_plan_id` reference, plan name/terms/price/currency snapshot, `starts_at`, `ends_at`, `status`, freeze totals/limits as explicit policy requires, renewal parent/reference, timestamps, `created_by`.
- Constraints: valid date range; nonnegative monetary/allowance fields; prevent overlapping active memberships only if the business policy requires it (enforcement may need transactional logic or an exclusion constraint).
- Indexes: `(gym_id, member_id, status)`, `(gym_id, status, ends_at)` for expiry/reminders, unique provider/business reference where applicable.
- Lifecycle: pending, active, frozen, expired, cancelled, refunded. Transitions are validated and audited.

### `coupons` / `membership_discounts` (add when rules are settled)

- Purpose: reusable gym-scoped discount definition and its application to a purchase.
- Fields: gym, code, discount type/value, date window, usage limits, eligibility, status; applied discount snapshot on purchase/order.
- Constraints: unique normalized `(gym_id, code)`, nonnegative amounts/percent caps, usage rules.
- Model redemption separately if concurrent usage limits must be enforced. Do not recalculate historical purchase discounts from current coupon settings.

## Payments and receipts

### `payments`

- Purpose: internal payment/order aggregate for a purchase, renewal, or other charge.
- Fields: `id`, `gym_id`, `member_id`, optional `member_membership_id`, internal order/reference, amount, currency, payment method/provider, `status`, idempotency key/hash as designed, description/reference, `created_by`, timestamps, settled/refunded times.
- Constraints: unique internal order; scoped unique idempotency key; positive amount; currency required.
- Indexes: `(gym_id, member_id, created_at desc)`, `(gym_id, status, created_at)`, unique provider order/reference where present.
- Lifecycle: created/pending, authorized, captured/paid, failed, cancelled, partially refunded, refunded. Use controlled transitions.

### `payment_transactions`

- Purpose: append-only attempts/events/financial movements associated with a payment.
- Fields: `id`, `gym_id`, `payment_id`, provider, provider transaction/event reference, transaction type, amount, currency, status, occurred/recorded timestamps, sanitized metadata/reference.
- Constraints: unique `(provider, provider_event_id)` where provider IDs exist; unique provider transaction ID as appropriate; no destructive update of settled history.
- Indexes: `(gym_id, payment_id, created_at)`, provider reference, status/created time for reconciliation.
- Never store card credentials or secrets; keep provider payloads minimized and redacted.

### `payment_webhook_events` (inbox)

- Purpose: durable receipt and deduplication of provider webhook events.
- Fields: `id`, provider, provider event ID, received time, signature verification result, processing status, attempt count, processed time, sanitized payload or secure minimal reference, error code.
- Constraints: unique `(provider, provider_event_id)`.
- Indexes: `(processing_status, received_at)` for retry/reconciliation.
- Retain only what audit and dispute handling require; validate signature before applying business effects.

### `receipts` (optional separate record)

- Purpose: stable receipt number/document state if receipts need independent numbering, delivery, or regeneration.
- Fields: `id`, `gym_id`, `payment_id`, receipt number, issued time, delivery state/reference.
- Constraints: unique `(gym_id, receipt_number)` and unique payment/receipt policy.
- If receipts are simple immutable views, generate from payment snapshots instead of creating a table prematurely.

## Attendance and training

### `attendance`

- Purpose: check-in/out event and source attribution.
- Fields: `id`, `gym_id`, `member_id`, `checked_in_at`, optional `checked_out_at`, `source` (staff, QR, etc.), actor/user or QR validation reference, status, timestamps.
- Constraints: check-out not before check-in; prevent duplicate active check-in per member/gym according to policy, ideally via transactional logic/partial unique index.
- Indexes: `(gym_id, checked_in_at desc)`, `(gym_id, member_id, checked_in_at desc)`; support date-range reporting.
- Keep historical records; corrections should be attributed and auditable.

### `exercises`

- Purpose: exercise catalog, potentially shared or gym-custom.
- Fields: `id`, nullable `gym_id` for platform catalog, name, instructions, category, equipment, status, timestamps.
- Constraints: appropriate uniqueness within global/gym scope; avoid unsafe nullable uniqueness assumptions.
- Indexes: gym/global scope plus normalized name/category for search.

### `workout_plans`, `workout_plan_items`, `workout_assignments`

- Purpose: authored workout templates, ordered exercise prescriptions, and member assignment.
- Fields: plan has gym, author trainer, name, description, status/version; items reference plan/exercise with ordering, sets/reps/load/rest/notes; assignment links plan/member, dates, status and creator.
- Constraints: unique `(workout_plan_id, position)`; valid prescription ranges; foreign keys scoped by gym through parent/application validation.
- Indexes: `(gym_id, status)`, `(member_id, status, starts_at)` assignments.
- Consider snapshot/version behavior when plans change after assignment; preserve what the member was prescribed.

### `diet_plans` and `diet_plan_assignments` (defer detailed food model)

- Purpose: trainer-authored dietary guidance and member assignment.
- Fields: gym, author, name, guidance/content, version/status, assignment/member/date range.
- Constraints/indexes: same tenant, author, assignment and lifecycle principles as workout plans.
- Avoid storing medical/allergy details unless necessary and access-controlled. Decide whether structured meals/macros are needed before adding child tables.

### `progress_records`

- Purpose: dated member progress measurements.
- Fields: `id`, `gym_id`, `member_id`, `recorded_at`, measured values with units or a constrained metric type/value model, optional note, recorded by, timestamps.
- Constraints: positive/range validation in application; unit and metric semantics explicit.
- Indexes: `(gym_id, member_id, recorded_at desc)`.
- Treat measurements and notes as sensitive personal data; apply strict access and retention rules.

## Operations, notifications, and audit

### `expenses`

- Purpose: gym operating expense record.
- Fields: `id`, `gym_id`, category, description, amount, currency, incurred date, payment method/reference, status, recorded/approved by, timestamps, optional attachment reference and `deleted_at` only for draft corrections.
- Constraints: positive amount; valid currency; approval policy.
- Indexes: `(gym_id, incurred_on desc)`, `(gym_id, category, incurred_on)`, status.
- Financial corrections should be attributed; preserve approved/posted history.

### `notifications`, `notification_deliveries`, `outbox_events`

- Purpose: notification intent, per-channel delivery attempts, and reliable dispatch of committed domain events.
- Fields: notification recipient/user/member, gym, type/template, related entity reference, status, scheduled time; delivery channel/provider reference, attempts, result/error code; outbox aggregate/event type, payload reference, created/processed times.
- Constraints: stable deduplication key unique per intended event/channel; FK/indexes on recipient/status/scheduled time and outbox processing.
- Indexes: `(gym_id, status, scheduled_at)`, `(recipient_user_id, created_at desc)`, `(processed_at)` for pending outbox.
- Store minimal rendered content; avoid sensitive payloads and secrets in logs.

### `audit_logs`

- Purpose: append-only record of sensitive actions and material business state changes.
- Fields: `id`, `gym_id` where applicable, actor user, action code, entity type/id, occurred time, request/correlation ID, outcome, minimal before/after diff or sanitized metadata.
- Constraints: no update/delete through ordinary app paths; actor/entity indexes.
- Indexes: `(gym_id, occurred_at desc)`, `(actor_user_id, occurred_at desc)`, `(entity_type, entity_id, occurred_at)`.
- Do not copy secrets or unnecessary personal/payment data into audit records. Define retention and restricted access.

### `gym_settings`

- Purpose: typed or validated gym-scoped configuration.
- Fields: `id`, `gym_id`, setting key, value (typed columns or validated JSON for genuinely variable settings), updated by, timestamps.
- Constraints: unique `(gym_id, key)`; allow-list supported keys and validate values.
- Indexes: unique `(gym_id, key)`.
- Do not store secrets here; use secret management.

## Relationship sketch

```text
gyms ──< user_gym_roles >── users ── 0..1 member profile per gym
  ├──< members ──< member_memberships >── membership_plans
  │                    └──< payments ──< payment_transactions
  │                                      └──< payment_webhook_events (provider inbox)
  ├──< attendance >── members
  ├──< trainers ──< workout_plans ──< workout_plan_items >── exercises
  │                              └──< workout_assignments >── members
  ├──< diet plans / assignments; progress_records >── members
  ├──< expenses, notifications, audit_logs, gym_settings
  └──< outbox_events
```

## Indexing, integrity, and lifecycle decisions

- Index foreign keys used for joins, tenant scope, common status queues, and chronological member/payment/report queries. Confirm with query plans and real workloads; avoid indexing every column.
- Prefer tenant-prefixed composite indexes such as `(gym_id, status, created_at)` for common scoped queries. Unique business keys should include `gym_id` unless identity is intentionally global.
- Use database constraints for basic invariants and application transactions for richer state transitions. Consider partial indexes for active/one-current-state rules.
- Use `ON DELETE RESTRICT` for financial/history roots. Cascading deletes are appropriate only for truly dependent, disposable rows and should be reviewed.
- Define retention/anonymization and legal requirements before applying deletion to personal records, audit history, payment records, or webhook payloads.
- Each Flyway migration should be forward-only and reviewed. For risky changes, use expand/migrate/contract sequencing and rehearse backup/restore.

## Decisions to settle before schema implementation

1. Whether a login email is globally unique, and whether one person can have multiple gym profiles.
2. Whether memberships may overlap, pause, prorate, be transferred, or be retroactively corrected.
3. Supported currencies, tax/receipt requirements, and refund/partial-refund rules.
4. Whether QR attendance uses short-lived signed tokens, member-specific codes, or kiosk-issued codes.
5. Which personal/progress data is collected, who may see it, and retention/deletion rules.
6. Whether global exercise catalog entries can be overridden per gym and how plan history is versioned.
