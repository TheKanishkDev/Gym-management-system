# Database Design

Milestone 2's identity tables are implemented in Flyway migration `V2__identity_and_access.sql`. The remaining business tables below are the proposed design for their owning future milestones and are not yet present in the database.

## Design principles

The future business tables in this document are a candidate relational model, not migrations or a final schema. The Milestone 2 identity section above describes the tables present in the current Flyway migration. PostgreSQL is the source of truth. Use UUID primary keys for externally referenced records, foreign keys for relationships, Flyway migrations for schema evolution, and explicit constraints for invariants. Tenant-owned rows include `gym_id` or belong unambiguously to a gym-owned parent. Application queries must always enforce tenant scope.

Common conventions for mutable tables: `created_at` and `updated_at` as `timestamptz` in UTC; `created_by`/`updated_by` where traceability is useful; stable technical lifecycle codes stored as constrained text/reference values rather than PostgreSQL enums; optimistic locking (`version`) on concurrently edited aggregates where needed. Add `deleted_at` only where reversible user-facing soft deletion is appropriate. Do not soft-delete payment/refund transactions, issued receipts, audit events, or immutable provider event records. Retention and privacy deletion may require anonymization or restricted archival rather than indiscriminate soft deletion.

Store money as `numeric(12,2)` (or a precision selected for supported currencies) plus ISO 4217 currency; never floating point. Model dates of birth as `date`; operational times as UTC instants and apply the gym's IANA time zone at boundaries. Avoid storing derived balances/statuses unless they are maintained consistently and have a clear read-performance need.

## Tenant, identity, and access

### `gyms` (required tenant root)

- Purpose: gym/business tenant and its operational context.
- Implemented fields: `id`, normalized unique `slug`, `name`, `status`, `created_at`, `updated_at`. Contact, locale, operating settings, and gym profile management are deferred to Milestone 3/settings work.
- Defaults: initial onboarding seeds currency `INR`; time zone and other operational settings are initialized and editable per gym.
- Keys/constraints: primary key `id`; unique normalized slug; lowercase slug check; status constrained to `ACTIVE`, `SUSPENDED`, or `CLOSED`.
- Indexes: unique slug; status if used for administration/search.
- Lifecycle: `active`, `suspended`, `closed`; preserve historical relationships when closed.

### `users`

- Purpose: login principal, independent of gym-specific identity details and member/trainer/staff profiles.
- Implemented fields: `id`, `status`, `last_login_at`, `password_changed_at`, `created_at`, `updated_at`. Status is constrained to `ACTIVE`, `SUSPENDED`, or `DISABLED`.
- Keys/constraints: primary key. Email and phone are not global user keys; the same contact can identify distinct accounts in different gym scopes.
- Indexes: status where useful. Never store plaintext passwords or raw reset/verification secrets.

### `user_gym_memberships`, `user_identities`, `user_credentials`

- Purpose: separate the principal, tenant relationship, changeable login identifiers, and secret credential.
- Implemented `user_gym_memberships`: `id`, `gym_id`, `user_id`, status, `created_at`, `updated_at`; unique `(gym_id, user_id)`; status is `ACTIVE`, `SUSPENDED`, or `REVOKED`.
- Implemented `user_identities`: `id`, `gym_id`, `user_id`, fixed technical `identity_type` (`EMAIL` or `PHONE`), normalized value, optional `verified_at`, `created_at`; unique `(gym_id, identity_type, normalized_value)`. Identity ownership is gym scoped and never globally unique by email/phone.
- Implemented `user_credentials`: one row per user, adaptive `password_hash`, and `updated_at`. Password hashes are BCrypt; plaintext passwords are never persisted.
- Login receives a gym slug/context and identifier. The slug selects a lookup scope but does not grant access. A gym may enable email, phone, or both through settings. A platform-level identity, if needed later, uses a separate explicit scope.

### `roles`, `permissions`, `role_permissions`, `user_gym_roles`

- Purpose: assign named roles and granular permissions in a gym scope.
- Implemented tables: `roles` and `permissions` contain fixed platform-owned catalogs seeded by migration; `role_permissions` maps fixed grants; `user_gym_roles` assigns roles under the matching `(gym_id,user_id)` membership composite foreign key.
- Keys: unique role code and permission code; primary keys on `(role_id, permission_id)` and `(gym_id,user_id,role_id)`. Role rows are ADMIN, STAFF, TRAINER, MEMBER; permission assignments are seeded and changed only through reviewed migrations for now.
- Indexes: membership and assignment lookups by user/gym; role-permission join keys are indexed by their primary/unique constraints.
- Note: platform-wide authority should be explicitly modeled and separately protected, not represented by a client-chosen gym role.

### `auth_refresh_sessions`

- Purpose: revocable refresh credentials and token-family rotation/reuse detection.
- Implemented fields: `id`, `family_id`, `user_id`, `gym_id`, unique SHA-256 `token_hash`, `created_at`, `expires_at`, optional `revoked_at`, and self-reference `replaced_by_session_id`.
- Keys/indexes: primary key `id`, unique token hash, indexes by `(family_id, revoked_at)` and `(user_id, revoked_at)`.
- Lifecycle: each refresh inserts a new row and links the prior row; reuse of a replaced token revokes the family. Logout, password reset, and expiry invalidate sessions. Raw refresh values are returned only in HttpOnly cookies and never persisted/logged.

### `password_recovery_tokens`

- Purpose: one-time, gym-scoped password recovery.
- Implemented fields: `id`, `user_id`, `gym_id`, unique SHA-256 token hash, `created_at`, `expires_at`, optional `consumed_at`.
- Lifecycle: 256-bit random opaque tokens expire after 30 minutes and are invalidated after use, after another recovery, or following password reset. Only a verified email receives the recovery link; the public response is non-enumerating. When SMTP delivery is disabled, the endpoint remains non-enumerating and does not create a usable token.

### `gyms` bootstrap and first administrator

M2 provides an opt-in one-time environment bootstrap, not a user-management API. When `AUTH_BOOTSTRAP_ENABLED=true`, the backend validates configured gym slug/name and an admin email/password, then atomically creates the first gym, user, email identity, credential, active membership, and ADMIN role only if no gym exists. Existing data is never overwritten. Disable bootstrap after initial provisioning. Gym profile/settings/user-list/invitation endpoints remain Milestone 3.

## People

### `members`

- Purpose: member-specific profile for a user at a gym.
- Fields: `id`, `gym_id`, nullable `user_id` for staff-created profiles before portal activation, gym-local `member_number`, name, contact data, date of birth if collected, emergency contact as justified, status, joined date, timestamps, `deleted_at` where policy allows.
- Relationships: gym; optional gym-scoped user membership; memberships and attendance. Contact details here are profile/contact data; authentication identifiers live in `user_identities`.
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
- Fields: `id`, `gym_id`, `member_id`, nullable `membership_plan_id` reference, plan name/terms/price/currency snapshot, `starts_at`, `ends_at`, `status`, renewal parent/reference, timestamps, `created_by`.
- Constraints: valid date range; nonnegative monetary fields. Overlap is disabled by default and evaluated transactionally against gym policy; enabling it is explicit configuration.
- Indexes: `(gym_id, member_id, status)`, `(gym_id, status, ends_at)` for expiry/reminders, unique provider/business reference where applicable.
- Lifecycle: canonical states such as pending, active, frozen, expired, cancelled, and ended are stable text codes handled by a guarded backend state machine. New states require reviewed transition semantics; no PostgreSQL enum or arbitrary client status update. Freeze limits are policy settings rather than hard-coded maximum columns.

### `membership_freeze_periods`

- Purpose: preserve each pause/resume interval for history and correct entitlement date calculation.
- Fields: `id`, `gym_id`, `member_membership_id`, `started_at`, optional `ended_at`, reason/code, initiated by, timestamps.
- Constraints: end is after start; prevent multiple open intervals per membership. Maximum duration/total freezes remain unbounded until a gym configures limits.
- Indexes: `(gym_id, member_membership_id, started_at)` and open-period lookup.

### `coupons`, `coupon_redemptions`

- Purpose: reusable gym-scoped discount definition and auditable application to a purchase. Exact eligibility and usage rules are gym policy, but the model is planned from the start.
- Fields: gym, code, discount type/value, date window, usage limits, eligibility, status; applied discount snapshot on purchase/order.
- Constraints: unique normalized `(gym_id, code)`, nonnegative amounts/percent caps, usage rules.
- Model redemption separately if concurrent usage limits must be enforced. Do not recalculate historical purchase discounts from current coupon settings.

### `gym_payment_methods`

- Purpose: gym-enabled collection methods such as cash, UPI, and a configured online provider.
- Fields: `id`, `gym_id`, stable method/provider code, display name, enabled flag, non-secret configuration reference, timestamps.
- Constraints: unique `(gym_id, method_code)`; provider secrets remain in secret storage. Method code dispatches to a known adapter, not arbitrary code.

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

### `payment_refunds`

- Purpose: represent each requested/processed refund separately, including partial refunds, without erasing original settlement.
- Fields: `id`, `gym_id`, `payment_id`, internal refund reference, amount, currency, reason/reference, requested by/at, provider refund ID, status, processed/failed times, timestamps.
- Constraints: unique internal reference; unique provider refund ID where available; positive amount; successful refund total cannot exceed captured amount.
- Indexes: `(gym_id, payment_id, created_at)`, `(gym_id, status, created_at)`.
- Status codes cover provider processing outcomes. Gym-specific authorization/eligibility rules are configured separately; no particular refund policy is assumed.

### `payment_webhook_events` (inbox)

- Purpose: durable receipt and deduplication of provider webhook events.
- Fields: `id`, provider, provider event ID, received time, signature verification result, processing status, attempt count, processed time, sanitized payload or secure minimal reference, error code.
- Constraints: unique `(provider, provider_event_id)`.
- Indexes: `(processing_status, received_at)` for retry/reconciliation.
- Retain only what audit and dispute handling require; validate signature before applying business effects.

### `receipts` and `receipt_templates`

- Purpose: stable digital receipt record plus gym-configurable receipt content/layout.
- `receipts`: `id`, `gym_id`, `payment_id`, receipt number, issued time, immutable transaction-time content/data snapshot or document reference, delivery state/reference.
- `receipt_templates`: `id`, `gym_id`, name, version, validated template data, status, effective dates, updated by/timestamps.
- Constraints: unique `(gym_id, receipt_number)`; define whether one or multiple receipts can be issued per payment. Templates are versioned so old receipts retain original content.
- Store generated document references in controlled storage, not arbitrary public URLs. The visual format is not fixed by this schema.

## Attendance and training

### `attendance`

- Purpose: check-in/out event and source attribution.
- Fields: `id`, `gym_id`, `member_id`, `checked_in_at`, optional `checked_out_at`, `attendance_method_id`, actor/user, optional opaque QR validation/event reference, status, timestamps.
- Constraints: check-out not before check-in; prevent duplicate active check-in per member/gym according to policy, ideally via transactional logic/partial unique index.
- Indexes: `(gym_id, checked_in_at desc)`, `(gym_id, member_id, checked_in_at desc)`; support date-range reporting.
- Keep historical records; corrections should be attributed and auditable.

### `gym_attendance_methods`

- Purpose: gym-enabled ways to record attendance (initially manual and QR-capable).
- Fields: `id`, `gym_id`, stable technical `method_code`, display name, enabled flag, validated non-secret settings, timestamps.
- Constraints: unique `(gym_id, method_code)`; codes select known backend adapters and never executable behavior.
- The QR token scheme and scan/kiosk workflow remain open; attendance records support either manual or QR attribution.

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

### `data_retention_policies`

- Purpose: document and apply retention/anonymization windows by data category without deleting protected financial/audit evidence.
- Fields: `id`, `gym_id`, category code, retention interval or disposition, effective dates, policy version, updated by/timestamps.
- Constraints: only supported categories/dispositions; values cannot undercut platform/legal minimums enforced by policy validation. Keep security/audit records of changes.
- Retention jobs are bounded, dry-run/reviewable where destructive anonymization is involved, and never cascade through financial or audit history.

### `gym_settings`, `gym_policy_versions`, `gym_policy_values`

- Purpose: structured gym operations settings plus reviewable, versioned business policies.
- `gym_settings`: one row per gym with `currency_code` (default `INR`), `time_zone`, locale, contact fields, structured operating hours, enabled login identity methods, and optimistic `version`/timestamps. Use typed columns for stable core settings.
- `gym_policy_versions`: `id`, `gym_id`, version number, status (draft/active/retired), effective-from/to, created/published by, timestamps. Unique `(gym_id, version_number)`; active version applicability is validated transactionally.
- `gym_policy_values`: `id`, `policy_version_id`, stable `policy_key`, validated JSON value, timestamps. Unique `(policy_version_id, policy_key)`. A server-side registry validates supported keys, types, ranges, defaults, and cross-field rules; JSON is storage, not arbitrary executable policy.
- Separate gym-editable catalogs/templates remain normal domain tables: `membership_plans`, `gym_payment_methods`, `gym_attendance_methods`, `notification_templates`, and `receipt_templates`.
- Index policy version by `(gym_id, status, effective_from)` and values by version/key.
- Never store provider secrets, JWT material, or connection strings here. Audit every change and apply policy versions prospectively; snapshot relevant settings/terms into purchases and receipts.

### `notification_templates` and `member_notification_preferences`

- Purpose: gym-editable wording/subjects and member delivery choices.
- Fields: gym, stable template code, channel, locale, version, validated placeholder schema/content, status/effective times; preference user/member, channel/topic, enabled, optional quiet hours/time-zone override.
- Constraints: unique gym/template/channel/locale/version and unique preference per recipient/channel/topic.
- Templates use safe placeholder allow-lists, never executable code. Reminder timing/schedules belong in gym policy values, not source constants.

## Relationship sketch

```text
gyms ──< user_gym_memberships >── users
  ├──< user_identities (unique by gym/type/value)
  ├──< user_gym_roles >── roles >── role_permissions >── permissions
  └── user_credentials / auth_refresh_sessions / password_recovery_tokens
users ── gym-scoped member, trainer, and staff profiles
gyms ──< members ──< member_memberships >── membership_plans
  │                         ├──< membership_freeze_periods
  │                         └──< payments ──< payment_transactions
  │                                 ├──< payment_refunds
  │                                 ├──< receipts >── receipt_templates (versioned)
  │                                 └── payment_webhook_events (provider inbox)
  ├──< attendance >── members
  ├──< trainers ──< workout_plans ──< workout_plan_items >── exercises
  │                              └──< workout_assignments >── members
  ├──< diet plans / assignments; progress_records >── members
  ├──< expenses, notifications, audit_logs
  ├── gym_settings; gym_policy_versions ──< gym_policy_values
  ├──< gym_payment_methods; gym_attendance_methods; notification_templates; receipt_templates; data_retention_policies
  └──< outbox_events
```

## Indexing, integrity, and lifecycle decisions

- Index foreign keys used for joins, tenant scope, common status queues, and chronological member/payment/report queries. Confirm with query plans and real workloads; avoid indexing every column.
- Prefer tenant-prefixed composite indexes such as `(gym_id, status, created_at)` for common scoped queries. Unique business keys should include `gym_id` unless identity is intentionally global.
- Use database constraints for basic invariants and application transactions for richer state transitions. Consider partial indexes for active/one-current-state rules.
- Use `ON DELETE RESTRICT` for financial/history roots. Cascading deletes are appropriate only for truly dependent, disposable rows and should be reviewed.
- Define retention/anonymization and legal requirements before applying deletion to personal records, audit history, payment records, or webhook payloads.
- Member/user deletion is a privacy workflow, not a cascade through business history. Disable access, anonymize/remove direct personal identifiers when justified, preserve legally/operationally required payment/refund/receipt/audit records, and keep foreign-key references stable. Define retention categories and configurable windows where applicable; ordinary profile deletion never removes financial or audit history.
- Each Flyway migration should be forward-only and reviewed. For risky changes, use expand/migrate/contract sequencing and rehearse backup/restore.

## Defaults and configurable behavior

Initial onboarding provisions one gym with currency `INR`; prices and durations are entered as gym-owned plan data, not constants. Membership overlap is disabled by default. Freeze periods are supported, with no maximum duration or total imposed until configured. Refund records/statuses are supported without assuming a refund policy. Receipt templates are editable/versioned and issued receipts retain a snapshot. Attendance records support manual and QR-capable methods; the QR token/scan flow is selected later. Reminder timing and notification content have no code-level defaults; automation remains inactive until a gym configures schedules/templates. Operating hours and supported payment/login methods are gym configuration. Defaults are seeded editable settings/policies and can be changed through authorized administration APIs.

## Decisions deferred to gym feedback

These do not block the foundation or a configurable demonstration: exact email/phone login preference and verification flow; membership overlap opt-in; freeze limits and date calculation; refund approval/eligibility; currencies beyond INR; receipt fields/layout; QR issuance/scanning workflow; notification schedules/text/quiet hours; operating hours; detailed retention windows; membership transfer/proration policy; and catalog customization. The initial configuration model supports changing these without changing module boundaries. Privacy/legal retention obligations and provider terms still require review before production launch in the applicable jurisdiction.
