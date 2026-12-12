package com.gymmanagement.platform.identity.api;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AuthDtos {

    private AuthDtos() { }

    public record LoginRequest(
            @NotBlank @Pattern(regexp = "^[a-zA-Z0-9][a-zA-Z0-9-]{0,78}[a-zA-Z0-9]$|^[a-zA-Z0-9]$")
            String gymSlug,
            @NotBlank @Size(max = 254) String identifier,
            @NotBlank @Size(max = 128) String password) { }

    public record RecoveryRequest(
            @NotBlank @Size(max = 80) String gymSlug,
            @NotBlank @Size(max = 254) String identifier) { }

    public record ResetPasswordRequest(
            @NotBlank @Size(min = 40, max = 128) String token,
            @NotBlank @Size(min = 12, max = 128) String newPassword) { }

    public record SelectGymContextRequest(@NotBlank @Size(max = 80) String gymSlug) { }

    public record SelectedGym(UUID id, String slug, String name) { }

    public record SessionResponse(
            String accessToken,
            String tokenType,
            Instant expiresAt,
            String csrfToken,
            UUID userId,
            SelectedGym gym,
            List<String> roles,
            List<String> permissions) { }

    public record CurrentUserResponse(
            UUID userId,
            SelectedGym gym,
            List<String> roles,
            List<String> permissions,
            Instant accessTokenExpiresAt) { }

    public record GymContext(UUID id, String slug, String name, List<String> roles) { }

    public record MessageResponse(String message) { }
}
