package com.gymmanagement.platform.identity.infrastructure;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.gymmanagement.platform.identity.application.IdentityRecords.Gym;
import com.gymmanagement.platform.identity.application.IdentityRecords.RecoveryTarget;
import com.gymmanagement.platform.identity.application.IdentityRecords.RecoveryToken;
import com.gymmanagement.platform.identity.application.IdentityRecords.RefreshSession;
import com.gymmanagement.platform.identity.application.IdentityRecords.RoleGrants;
import com.gymmanagement.platform.identity.application.IdentityRecords.UserContext;
import com.gymmanagement.platform.identity.domain.LoginIdentity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class IdentityRepository {

    private final JdbcTemplate jdbc;

    public IdentityRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<UserContext> findLoginContext(String gymSlug, LoginIdentity identity) {
        return jdbc.query("""
                SELECT u.id AS user_id, u.status AS user_status, c.password_hash,
                       g.id AS gym_id, g.slug AS gym_slug, g.name AS gym_name
                FROM gyms g
                JOIN user_identities i ON i.gym_id = g.id
                JOIN users u ON u.id = i.user_id
                JOIN user_credentials c ON c.user_id = u.id
                JOIN user_gym_memberships gm ON gm.gym_id = g.id AND gm.user_id = u.id
                WHERE g.slug = ? AND g.status = 'ACTIVE'
                  AND i.identity_type = ? AND i.normalized_value = ?
                  AND gm.status = 'ACTIVE'
                """, userContextMapper(), gymSlug, identity.type().name(), identity.normalizedValue())
                .stream().findFirst();
    }

    public Optional<Gym> findActiveGym(String slug) {
        return jdbc.query("SELECT id, slug, name FROM gyms WHERE slug = ? AND status = 'ACTIVE'",
                (rs, row) -> new Gym(uuid(rs, "id"), rs.getString("slug"), rs.getString("name")), slug)
                .stream().findFirst();
    }

    public Optional<UserContext> findMembershipContext(UUID userId, String gymSlug) {
        return jdbc.query("""
                SELECT u.id AS user_id, u.status AS user_status, c.password_hash,
                       g.id AS gym_id, g.slug AS gym_slug, g.name AS gym_name
                FROM users u
                JOIN user_credentials c ON c.user_id = u.id
                JOIN user_gym_memberships gm ON gm.user_id = u.id AND gm.status = 'ACTIVE'
                JOIN gyms g ON g.id = gm.gym_id AND g.status = 'ACTIVE'
                WHERE u.id = ? AND g.slug = ?
                """, userContextMapper(), userId, gymSlug).stream().findFirst();
    }

    public RoleGrants findRoleGrants(UUID userId, UUID gymId) {
        List<String> roles = jdbc.queryForList("""
                SELECT r.code FROM user_gym_roles ugr JOIN roles r ON r.id = ugr.role_id
                JOIN user_gym_memberships gm ON gm.gym_id = ugr.gym_id AND gm.user_id = ugr.user_id
                WHERE ugr.user_id = ? AND ugr.gym_id = ? AND gm.status = 'ACTIVE'
                ORDER BY r.code
                """, String.class, userId, gymId);
        List<String> permissions = jdbc.queryForList("""
                SELECT DISTINCT p.code FROM user_gym_roles ugr
                JOIN role_permissions rp ON rp.role_id = ugr.role_id
                JOIN permissions p ON p.id = rp.permission_id
                JOIN user_gym_memberships gm ON gm.gym_id = ugr.gym_id AND gm.user_id = ugr.user_id
                WHERE ugr.user_id = ? AND ugr.gym_id = ? AND gm.status = 'ACTIVE'
                ORDER BY p.code
                """, String.class, userId, gymId);
        return new RoleGrants(roles, permissions);
    }

    public List<com.gymmanagement.platform.identity.api.AuthDtos.GymContext> findGymContexts(UUID userId) {
        return jdbc.query("""
                SELECT g.id, g.slug, g.name, r.code AS role_code
                FROM user_gym_memberships gm JOIN gyms g ON g.id = gm.gym_id
                LEFT JOIN user_gym_roles ugr ON ugr.gym_id = gm.gym_id AND ugr.user_id = gm.user_id
                LEFT JOIN roles r ON r.id = ugr.role_id
                WHERE gm.user_id = ? AND gm.status = 'ACTIVE' AND g.status = 'ACTIVE'
                ORDER BY g.slug, r.code
                """, rs -> {
            java.util.Map<UUID, com.gymmanagement.platform.identity.api.AuthDtos.GymContext> contexts = new java.util.LinkedHashMap<>();
            while (rs.next()) {
                UUID gymId = uuid(rs, "id");
                var existing = contexts.get(gymId);
                java.util.List<String> roles = existing == null ? new java.util.ArrayList<>() : new java.util.ArrayList<>(existing.roles());
                String role = rs.getString("role_code");
                if (role != null && !roles.contains(role)) roles.add(role);
                contexts.put(gymId, new com.gymmanagement.platform.identity.api.AuthDtos.GymContext(
                        gymId, rs.getString("slug"), rs.getString("name"), List.copyOf(roles)));
            }
            return List.copyOf(contexts.values());
        }, userId);
    }

    public void updateLastLogin(UUID userId) {
        jdbc.update("UPDATE users SET last_login_at = now(), updated_at = now() WHERE id = ?", userId);
    }

    public void insertRefreshSession(UUID id, UUID familyId, UUID userId, UUID gymId, String hash, Instant expiresAt) {
        jdbc.update("""
                INSERT INTO auth_refresh_sessions (id, family_id, user_id, gym_id, token_hash, expires_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """, id, familyId, userId, gymId, hash, expiresAt);
    }

    public Optional<RefreshSession> findRefreshSessionForUpdate(String tokenHash) {
        return jdbc.query("""
                SELECT s.id, s.family_id, s.user_id, s.gym_id, s.expires_at, s.revoked_at, s.replaced_by_session_id,
                       g.slug AS gym_slug, g.name AS gym_name
                FROM auth_refresh_sessions s JOIN gyms g ON g.id = s.gym_id
                WHERE s.token_hash = ? FOR UPDATE
                """, refreshSessionMapper(), tokenHash).stream().findFirst();
    }

    public void replaceRefreshSession(UUID oldId, UUID replacementId) {
        jdbc.update("UPDATE auth_refresh_sessions SET replaced_by_session_id = ? WHERE id = ? AND replaced_by_session_id IS NULL",
                replacementId, oldId);
    }

    public void revokeRefreshFamily(UUID familyId) {
        jdbc.update("UPDATE auth_refresh_sessions SET revoked_at = COALESCE(revoked_at, now()) WHERE family_id = ?", familyId);
    }

    public void revokeAllUserSessions(UUID userId) {
        jdbc.update("UPDATE auth_refresh_sessions SET revoked_at = COALESCE(revoked_at, now()) WHERE user_id = ?", userId);
    }

    public boolean isRefreshFamilyActive(UUID familyId) {
        Integer count = jdbc.queryForObject("""
                SELECT COUNT(*) FROM auth_refresh_sessions
                WHERE family_id = ? AND revoked_at IS NULL AND replaced_by_session_id IS NULL AND expires_at > now()
                """, Integer.class, familyId);
        return count != null && count > 0;
    }

    public Optional<RecoveryTarget> findRecoveryTarget(String gymSlug, LoginIdentity identity) {
        return jdbc.query("""
                SELECT u.id AS user_id, email.normalized_value AS email
                FROM gyms g
                JOIN user_identities supplied ON supplied.gym_id = g.id
                JOIN users u ON u.id = supplied.user_id
                JOIN user_gym_memberships gm ON gm.gym_id = g.id AND gm.user_id = u.id
                JOIN user_identities email ON email.gym_id = g.id AND email.user_id = u.id
                    AND email.identity_type = 'EMAIL' AND email.verified_at IS NOT NULL
                WHERE g.slug = ? AND g.status = 'ACTIVE' AND gm.status = 'ACTIVE' AND u.status = 'ACTIVE'
                    AND supplied.identity_type = ? AND supplied.normalized_value = ?
                """, (rs, row) -> new RecoveryTarget(uuid(rs, "user_id"), rs.getString("email")),
                gymSlug, identity.type().name(), identity.normalizedValue()).stream().findFirst();
    }

    public void insertRecoveryToken(UUID id, UUID userId, UUID gymId, String tokenHash, Instant expiresAt) {
        jdbc.update("INSERT INTO password_recovery_tokens (id, user_id, gym_id, token_hash, expires_at) VALUES (?, ?, ?, ?, ?)",
                id, userId, gymId, tokenHash, expiresAt);
    }

    public Optional<RecoveryToken> findRecoveryTokenForUpdate(String tokenHash) {
        return jdbc.query("""
                SELECT id, user_id, expires_at, consumed_at FROM password_recovery_tokens
                WHERE token_hash = ? FOR UPDATE
                """, (rs, row) -> new RecoveryToken(uuid(rs, "id"), uuid(rs, "user_id"),
                rs.getTimestamp("expires_at").toInstant(),
                rs.getTimestamp("consumed_at") == null ? null : rs.getTimestamp("consumed_at").toInstant()), tokenHash)
                .stream().findFirst();
    }

    public void consumeRecoveryToken(UUID tokenId) {
        jdbc.update("UPDATE password_recovery_tokens SET consumed_at = now() WHERE id = ?", tokenId);
    }

    public void consumeAllUserRecoveryTokens(UUID userId) {
        jdbc.update("UPDATE password_recovery_tokens SET consumed_at = COALESCE(consumed_at, now()) WHERE user_id = ?", userId);
    }

    public void updatePassword(UUID userId, String passwordHash) {
        jdbc.update("UPDATE user_credentials SET password_hash = ?, updated_at = now() WHERE user_id = ?", passwordHash, userId);
        jdbc.update("UPDATE users SET password_changed_at = now(), updated_at = now() WHERE id = ?", userId);
    }

    private RowMapper<UserContext> userContextMapper() {
        return (rs, row) -> new UserContext(uuid(rs, "user_id"),
                new Gym(uuid(rs, "gym_id"), rs.getString("gym_slug"), rs.getString("gym_name")),
                rs.getString("user_status"), rs.getString("password_hash"));
    }

    private RowMapper<RefreshSession> refreshSessionMapper() {
        return (rs, row) -> new RefreshSession(uuid(rs, "id"), uuid(rs, "family_id"), uuid(rs, "user_id"),
                uuid(rs, "gym_id"), rs.getString("gym_slug"), rs.getString("gym_name"),
                rs.getTimestamp("expires_at").toInstant(),
                rs.getTimestamp("revoked_at") == null ? null : rs.getTimestamp("revoked_at").toInstant(),
                rs.getObject("replaced_by_session_id", UUID.class));
    }

    private static UUID uuid(ResultSet rs, String column) throws SQLException {
        return rs.getObject(column, UUID.class);
    }
}
