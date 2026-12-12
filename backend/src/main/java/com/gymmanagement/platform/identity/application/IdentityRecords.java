package com.gymmanagement.platform.identity.application;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class IdentityRecords {

    private IdentityRecords() { }

    public record Gym(UUID id, String slug, String name) { }

    public record UserContext(UUID userId, Gym gym, String userStatus, String passwordHash) { }

    public record RoleGrants(List<String> roles, List<String> permissions) { }

    public record RefreshSession(
            UUID id,
            UUID familyId,
            UUID userId,
            UUID gymId,
            String gymSlug,
            String gymName,
            Instant expiresAt,
            Instant revokedAt,
            UUID replacedBySessionId) { }

    public record RecoveryTarget(UUID userId, String email) { }

    public record RecoveryToken(UUID id, UUID userId, Instant expiresAt, Instant consumedAt) { }
}
