CREATE TABLE gyms (
    id uuid PRIMARY KEY,
    slug varchar(80) NOT NULL UNIQUE,
    name varchar(160) NOT NULL,
    status varchar(24) NOT NULL DEFAULT 'ACTIVE',
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now(),
    CONSTRAINT ck_gyms_status CHECK (status IN ('ACTIVE', 'SUSPENDED', 'CLOSED')),
    CONSTRAINT ck_gyms_slug CHECK (slug = lower(slug))
);

CREATE TABLE users (
    id uuid PRIMARY KEY,
    status varchar(24) NOT NULL DEFAULT 'ACTIVE',
    last_login_at timestamp with time zone,
    password_changed_at timestamp with time zone NOT NULL DEFAULT now(),
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now(),
    CONSTRAINT ck_users_status CHECK (status IN ('ACTIVE', 'SUSPENDED', 'DISABLED'))
);

CREATE TABLE user_credentials (
    user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
    password_hash varchar(100) NOT NULL,
    updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE user_identities (
    id uuid PRIMARY KEY,
    gym_id uuid NOT NULL REFERENCES gyms(id) ON DELETE RESTRICT,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    identity_type varchar(16) NOT NULL,
    normalized_value varchar(254) NOT NULL,
    verified_at timestamp with time zone,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    CONSTRAINT ck_user_identities_type CHECK (identity_type IN ('EMAIL', 'PHONE')),
    CONSTRAINT uq_user_identity_per_gym UNIQUE (gym_id, identity_type, normalized_value),
    CONSTRAINT uq_user_identity_owner UNIQUE (gym_id, user_id, identity_type, normalized_value)
);
CREATE INDEX ix_user_identities_user ON user_identities (user_id, gym_id);

CREATE TABLE user_gym_memberships (
    id uuid PRIMARY KEY,
    gym_id uuid NOT NULL REFERENCES gyms(id) ON DELETE RESTRICT,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    status varchar(24) NOT NULL DEFAULT 'ACTIVE',
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now(),
    CONSTRAINT ck_user_gym_memberships_status CHECK (status IN ('ACTIVE', 'SUSPENDED', 'REVOKED')),
    CONSTRAINT uq_user_gym_membership UNIQUE (gym_id, user_id)
);
CREATE INDEX ix_user_gym_memberships_user ON user_gym_memberships (user_id, status);

CREATE TABLE roles (
    id uuid PRIMARY KEY,
    code varchar(32) NOT NULL UNIQUE,
    description varchar(240) NOT NULL,
    CONSTRAINT ck_roles_code CHECK (code IN ('ADMIN', 'STAFF', 'TRAINER', 'MEMBER'))
);

CREATE TABLE permissions (
    id uuid PRIMARY KEY,
    code varchar(80) NOT NULL UNIQUE,
    description varchar(240) NOT NULL
);

CREATE TABLE role_permissions (
    role_id uuid NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
    permission_id uuid NOT NULL REFERENCES permissions(id) ON DELETE RESTRICT,
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE user_gym_roles (
    gym_id uuid NOT NULL,
    user_id uuid NOT NULL,
    role_id uuid NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
    assigned_at timestamp with time zone NOT NULL DEFAULT now(),
    PRIMARY KEY (gym_id, user_id, role_id),
    CONSTRAINT fk_user_gym_roles_membership FOREIGN KEY (gym_id, user_id)
        REFERENCES user_gym_memberships(gym_id, user_id) ON DELETE RESTRICT
);
CREATE INDEX ix_user_gym_roles_user ON user_gym_roles (user_id, gym_id);

CREATE TABLE auth_refresh_sessions (
    id uuid PRIMARY KEY,
    family_id uuid NOT NULL,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    gym_id uuid NOT NULL REFERENCES gyms(id) ON DELETE RESTRICT,
    token_hash char(64) NOT NULL UNIQUE,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    expires_at timestamp with time zone NOT NULL,
    revoked_at timestamp with time zone,
    replaced_by_session_id uuid REFERENCES auth_refresh_sessions(id) ON DELETE RESTRICT,
    CONSTRAINT ck_auth_refresh_session_expiry CHECK (expires_at > created_at)
);
CREATE INDEX ix_auth_refresh_family_active ON auth_refresh_sessions (family_id, revoked_at);
CREATE INDEX ix_auth_refresh_user_active ON auth_refresh_sessions (user_id, revoked_at);

CREATE TABLE password_recovery_tokens (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    gym_id uuid NOT NULL REFERENCES gyms(id) ON DELETE RESTRICT,
    token_hash char(64) NOT NULL UNIQUE,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    expires_at timestamp with time zone NOT NULL,
    consumed_at timestamp with time zone,
    CONSTRAINT ck_password_recovery_expiry CHECK (expires_at > created_at)
);
CREATE INDEX ix_password_recovery_user ON password_recovery_tokens (user_id, consumed_at);

INSERT INTO roles (id, code, description) VALUES
    ('20000000-0000-0000-0000-000000000001', 'ADMIN', 'Gym administrator'),
    ('20000000-0000-0000-0000-000000000002', 'STAFF', 'Gym staff'),
    ('20000000-0000-0000-0000-000000000003', 'TRAINER', 'Gym trainer'),
    ('20000000-0000-0000-0000-000000000004', 'MEMBER', 'Gym member');

INSERT INTO permissions (id, code, description) VALUES
    ('30000000-0000-0000-0000-000000000001', 'auth:me', 'Read the authenticated account context'),
    ('30000000-0000-0000-0000-000000000002', 'users:manage', 'Manage gym user access'),
    ('30000000-0000-0000-0000-000000000003', 'members:read', 'Read gym member records'),
    ('30000000-0000-0000-0000-000000000004', 'members:write', 'Manage gym member records'),
    ('30000000-0000-0000-0000-000000000005', 'memberships:manage', 'Manage gym memberships'),
    ('30000000-0000-0000-0000-000000000006', 'payments:manage', 'Manage gym payment operations'),
    ('30000000-0000-0000-0000-000000000007', 'attendance:manage', 'Manage gym attendance'),
    ('30000000-0000-0000-0000-000000000008', 'training:manage', 'Manage training plans'),
    ('30000000-0000-0000-0000-000000000009', 'reports:read', 'Read gym reports'),
    ('30000000-0000-0000-0000-000000000010', 'settings:manage', 'Manage gym configuration'),
    ('30000000-0000-0000-0000-000000000011', 'profile:read', 'Read own member profile'),
    ('30000000-0000-0000-0000-000000000012', 'profile:write', 'Update own member profile'),
    ('30000000-0000-0000-0000-000000000013', 'attendance:read', 'Read own attendance history'),
    ('30000000-0000-0000-0000-000000000014', 'training:read', 'Read assigned training plans'),
    ('30000000-0000-0000-0000-000000000015', 'progress:write', 'Record own progress');

INSERT INTO role_permissions (role_id, permission_id)
SELECT role.id, permission.id
FROM roles role CROSS JOIN permissions permission
WHERE role.code = 'ADMIN';

INSERT INTO role_permissions (role_id, permission_id)
SELECT role.id, permission.id
FROM roles role JOIN permissions permission ON permission.code IN
    ('auth:me', 'members:read', 'members:write', 'memberships:manage', 'payments:manage', 'attendance:manage', 'reports:read')
WHERE role.code = 'STAFF';

INSERT INTO role_permissions (role_id, permission_id)
SELECT role.id, permission.id
FROM roles role JOIN permissions permission ON permission.code IN ('auth:me', 'members:read', 'training:manage')
WHERE role.code = 'TRAINER';

INSERT INTO role_permissions (role_id, permission_id)
SELECT role.id, permission.id
FROM roles role JOIN permissions permission ON permission.code IN
    ('auth:me', 'profile:read', 'profile:write', 'attendance:read', 'training:read', 'progress:write')
WHERE role.code = 'MEMBER';
