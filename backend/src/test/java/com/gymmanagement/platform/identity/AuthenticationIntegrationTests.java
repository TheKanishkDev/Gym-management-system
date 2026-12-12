package com.gymmanagement.platform.identity;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.gymmanagement.platform.identity.api.AuthCookieService;
import com.gymmanagement.platform.identity.api.AuthDtos;
import com.gymmanagement.platform.identity.application.TokenDigests;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureRestTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.client.RestTestClient;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureRestTestClient
@ActiveProfiles("test")
class AuthenticationIntegrationTests {

    private static final String PASSWORD = "Correct horse battery staple!";
    private static final UUID GYM_ID = UUID.fromString("10000000-0000-0000-0000-000000000001");
    private static final UUID USER_ID = UUID.fromString("10000000-0000-0000-0000-000000000002");

    @Autowired private RestTestClient client;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private TokenDigests tokenDigests;

    @BeforeEach
    void seedIdentity() {
        jdbc.update("DELETE FROM password_recovery_tokens");
        jdbc.update("DELETE FROM auth_refresh_sessions");
        jdbc.update("DELETE FROM user_gym_roles");
        jdbc.update("DELETE FROM user_identities");
        jdbc.update("DELETE FROM user_credentials");
        jdbc.update("DELETE FROM user_gym_memberships");
        jdbc.update("DELETE FROM users");
        jdbc.update("DELETE FROM gyms");
        jdbc.update("INSERT INTO gyms (id, slug, name) VALUES (?, 'central-gym', 'Central Gym')", GYM_ID);
        jdbc.update("INSERT INTO users (id, status) VALUES (?, 'ACTIVE')", USER_ID);
        jdbc.update("INSERT INTO user_credentials (user_id, password_hash) VALUES (?, ?)", USER_ID, passwordEncoder.encode(PASSWORD));
        jdbc.update("""
                INSERT INTO user_identities (id, gym_id, user_id, identity_type, normalized_value, verified_at)
                VALUES (?, ?, ?, 'EMAIL', 'owner@example.com', now()), (?, ?, ?, 'PHONE', '+919876543210', now())
                """, UUID.randomUUID(), GYM_ID, USER_ID, UUID.randomUUID(), GYM_ID, USER_ID);
        jdbc.update("INSERT INTO user_gym_memberships (id, gym_id, user_id) VALUES (?, ?, ?)", UUID.randomUUID(), GYM_ID, USER_ID);
        jdbc.update("""
                INSERT INTO user_gym_roles (gym_id, user_id, role_id)
                SELECT ?, ?, id FROM roles WHERE code = 'ADMIN'
                """, GYM_ID, USER_ID);
    }

    @Test
    void loginMeRefreshAndLogoutEnforceSessionRevocation() {
        var login = login("central-gym", "OWNER@example.com");
        assertThat(login.body.roles()).contains("ADMIN");
        assertThat(login.body.permissions()).contains("auth:me");
        assertThat(login.cookies.refresh).isNotBlank();

        client.get().uri("/api/v1/auth/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + login.body.accessToken())
                .exchange().expectStatus().isOk().expectBody()
                .jsonPath("$.gym.slug").isEqualTo("central-gym")
                .jsonPath("$.userId").isEqualTo(USER_ID.toString());

        var refreshed = client.post().uri("/api/v1/auth/refresh")
                .cookie(AuthCookieService.REFRESH_COOKIE, login.cookies.refresh)
                .cookie(AuthCookieService.CSRF_COOKIE, login.body.csrfToken())
                .header(AuthCookieService.CSRF_HEADER, login.body.csrfToken())
                .exchange().expectStatus().isOk().expectBody(AuthDtos.SessionResponse.class).returnResult();
        AuthDtos.SessionResponse next = refreshed.getResponseBody();
        String rotatedRefresh = cookieValue(refreshed.getResponseHeaders().get(HttpHeaders.SET_COOKIE), AuthCookieService.REFRESH_COOKIE);
        assertThat(next).isNotNull();
        assertThat(rotatedRefresh).isNotEqualTo(login.cookies.refresh);

        client.get().uri("/api/v1/auth/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + login.body.accessToken())
                .exchange().expectStatus().isOk();
        client.post().uri("/api/v1/auth/refresh")
                .cookie(AuthCookieService.REFRESH_COOKIE, login.cookies.refresh)
                .cookie(AuthCookieService.CSRF_COOKIE, login.body.csrfToken())
                .header(AuthCookieService.CSRF_HEADER, login.body.csrfToken())
                .exchange().expectStatus().isUnauthorized();
        client.get().uri("/api/v1/auth/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + next.accessToken())
                .exchange().expectStatus().isUnauthorized();
    }

    @Test
    void missingCsrfTokenCannotRotateRefreshCookie() {
        var login = login("central-gym", "owner@example.com");
        client.post().uri("/api/v1/auth/refresh")
                .cookie(AuthCookieService.REFRESH_COOKIE, login.cookies.refresh)
                .exchange().expectStatus().isForbidden()
                .expectBody().jsonPath("$.code").isEqualTo("CSRF_INVALID");
    }

    @Test
    void validatesLoginAndPasswordResetRequestBoundaries() {
        client.post().uri("/api/v1/auth/login")
                .body(new AuthDtos.LoginRequest("central-gym", "not-an-email-or-phone", PASSWORD))
                .exchange().expectStatus().isUnauthorized();
        client.post().uri("/api/v1/auth/login")
                .body(new AuthDtos.LoginRequest("central-gym", "owner@example.com", ""))
                .exchange().expectStatus().isBadRequest()
                .expectBody().jsonPath("$.code").isEqualTo("VALIDATION_ERROR");
        client.post().uri("/api/v1/auth/password/reset")
                .body(new AuthDtos.ResetPasswordRequest("short", "weak"))
                .exchange().expectStatus().isBadRequest()
                .expectBody().jsonPath("$.code").isEqualTo("VALIDATION_ERROR");
    }

    @Test
    void logoutInvalidatesExistingAccessTokenAndRefreshSession() {
        var login = login("central-gym", "owner@example.com");
        client.post().uri("/api/v1/auth/logout")
                .cookie(AuthCookieService.REFRESH_COOKIE, login.cookies.refresh)
                .cookie(AuthCookieService.CSRF_COOKIE, login.body.csrfToken())
                .header(AuthCookieService.CSRF_HEADER, login.body.csrfToken())
                .exchange().expectStatus().isNoContent();
        client.get().uri("/api/v1/auth/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + login.body.accessToken())
                .exchange().expectStatus().isUnauthorized();
    }

    @Test
    void gymSlugScopesIdentityLookupAndMembershipContext() {
        jdbc.update("INSERT INTO gyms (id, slug, name) VALUES (?, 'other-gym', 'Other Gym')", UUID.randomUUID());
        var login = login("central-gym", "+91 (98765) 43210");
        assertThat(login.body.gym().slug()).isEqualTo("central-gym");
        client.post().uri("/api/v1/auth/login")
                .body(new AuthDtos.LoginRequest("other-gym", "owner@example.com", PASSWORD))
                .exchange().expectStatus().isUnauthorized();
    }

    @Test
    void accountWithoutRequiredPermissionIsDeniedByBackend() {
        jdbc.update("""
                DELETE FROM role_permissions WHERE role_id = (SELECT id FROM roles WHERE code = 'ADMIN')
                    AND permission_id = (SELECT id FROM permissions WHERE code = 'auth:me')
                """);
        var login = login("central-gym", "owner@example.com");
        client.get().uri("/api/v1/auth/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + login.body.accessToken())
                .exchange().expectStatus().isForbidden();
    }

    @Test
    void gymContextSwitchRevokesPreviousContextAndRefreshFamily() {
        UUID secondGymId = UUID.randomUUID();
        jdbc.update("INSERT INTO gyms (id, slug, name) VALUES (?, 'second-gym', 'Second Gym')", secondGymId);
        jdbc.update("INSERT INTO user_gym_memberships (id, gym_id, user_id) VALUES (?, ?, ?)", UUID.randomUUID(), secondGymId, USER_ID);
        jdbc.update("INSERT INTO user_gym_roles (gym_id, user_id, role_id) SELECT ?, ?, id FROM roles WHERE code = 'STAFF'",
                secondGymId, USER_ID);
        var login = login("central-gym", "owner@example.com");
        var selection = client.post().uri("/api/v1/auth/gym-contexts/select")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + login.body.accessToken())
                .body(new AuthDtos.SelectGymContextRequest("second-gym"))
                .exchange().expectStatus().isOk().expectBody(AuthDtos.SessionResponse.class).returnResult().getResponseBody();
        assertThat(selection).isNotNull();
        assertThat(selection.gym().slug()).isEqualTo("second-gym");
        client.get().uri("/api/v1/auth/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + login.body.accessToken())
                .exchange().expectStatus().isUnauthorized();
    }

    @Test
    void passwordResetConsumesTokenAndRevokesAllExistingSessions() {
        var login = login("central-gym", "owner@example.com");
        String recoveryToken = tokenDigests.newOpaqueToken();
        jdbc.update("INSERT INTO password_recovery_tokens (id, user_id, gym_id, token_hash, expires_at) VALUES (?, ?, ?, ?, ?)",
                UUID.randomUUID(), USER_ID, GYM_ID, tokenDigests.sha256(recoveryToken), Instant.now().plusSeconds(300));

        client.post().uri("/api/v1/auth/password/reset")
                .body(new AuthDtos.ResetPasswordRequest(recoveryToken, "New secure password 2026"))
                .exchange().expectStatus().isNoContent();
        client.post().uri("/api/v1/auth/password/reset")
                .body(new AuthDtos.ResetPasswordRequest(recoveryToken, "Another secure password"))
                .exchange().expectStatus().isBadRequest();
        client.get().uri("/api/v1/auth/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + login.body.accessToken())
                .exchange().expectStatus().isUnauthorized();
        client.post().uri("/api/v1/auth/login")
                .body(new AuthDtos.LoginRequest("central-gym", "owner@example.com", PASSWORD))
                .exchange().expectStatus().isUnauthorized();
        client.post().uri("/api/v1/auth/login")
                .body(new AuthDtos.LoginRequest("central-gym", "owner@example.com", "New secure password 2026"))
                .exchange().expectStatus().isOk();
    }

    @Test
    void disabledRecoveryStillReturnsNonEnumeratingResponse() {
        var response = client.post().uri("/api/v1/auth/password/recovery")
                .body(new AuthDtos.RecoveryRequest("central-gym", "owner@example.com"))
                .exchange().expectStatus().isAccepted().expectBody(AuthDtos.MessageResponse.class).returnResult().getResponseBody();
        assertThat(response).isNotNull();
        assertThat(response.message()).contains("If the account can be recovered");
        Integer tokenCount = jdbc.queryForObject("SELECT COUNT(*) FROM password_recovery_tokens", Integer.class);
        assertThat(tokenCount).isZero();
    }

    @Test
    void suspendedUsersCannotSignIn() {
        jdbc.update("UPDATE users SET status = 'SUSPENDED' WHERE id = ?", USER_ID);
        client.post().uri("/api/v1/auth/login")
                .body(new AuthDtos.LoginRequest("central-gym", "owner@example.com", PASSWORD))
                .exchange().expectStatus().isUnauthorized();
    }

    private LoginResult login(String gymSlug, String identifier) {
        var result = client.post().uri("/api/v1/auth/login")
                .body(new AuthDtos.LoginRequest(gymSlug, identifier, PASSWORD))
                .exchange().expectStatus().isOk().expectBody(AuthDtos.SessionResponse.class).returnResult();
        AuthDtos.SessionResponse body = result.getResponseBody();
        assertThat(body).isNotNull();
        return new LoginResult(body, new Cookies(cookieValue(result.getResponseHeaders().get(HttpHeaders.SET_COOKIE), AuthCookieService.REFRESH_COOKIE)));
    }

    private String cookieValue(java.util.List<String> headers, String name) {
        assertThat(headers).isNotNull();
        Pattern pattern = Pattern.compile("(?:^|;\\s*)" + Pattern.quote(name) + "=([^;]+)");
        return headers.stream().map(value -> {
            Matcher matcher = pattern.matcher(value);
            return matcher.find() ? matcher.group(1) : null;
        }).filter(java.util.Objects::nonNull).findFirst().orElseThrow();
    }

    private record Cookies(String refresh) { }
    private record LoginResult(AuthDtos.SessionResponse body, Cookies cookies) { }
}
