package com.gymmanagement.platform.identity.application;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.gymmanagement.platform.identity.api.AuthDtos;
import com.gymmanagement.platform.identity.application.IdentityRecords.Gym;
import com.gymmanagement.platform.identity.application.IdentityRecords.RecoveryTarget;
import com.gymmanagement.platform.identity.application.IdentityRecords.RecoveryToken;
import com.gymmanagement.platform.identity.application.IdentityRecords.RefreshSession;
import com.gymmanagement.platform.identity.application.IdentityRecords.RoleGrants;
import com.gymmanagement.platform.identity.application.IdentityRecords.UserContext;
import com.gymmanagement.platform.identity.domain.AuthException;
import com.gymmanagement.platform.identity.domain.LoginIdentity;
import com.gymmanagement.platform.identity.infrastructure.IdentityRepository;
import com.gymmanagement.platform.identity.security.JwtProperties;
import com.gymmanagement.platform.identity.security.JwtTokenService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class IdentityAuthenticationService {

    private static final String GENERIC_RECOVERY_MESSAGE =
            "If the account can be recovered, instructions will be sent to its verified email address.";

    private final IdentityRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;
    private final JwtProperties jwtProperties;
    private final TokenDigests tokenDigests;
    private final AuthRateLimiter rateLimiter;
    private final SecurityAudit securityAudit;
    private final PasswordRecoveryDelivery recoveryDelivery;
    private final Duration recoveryTtl = Duration.ofMinutes(30);
    private final String recoveryBaseUrl;
    private final String recoverySender;
    private final String dummyPasswordHash;

    public IdentityAuthenticationService(
            IdentityRepository repository,
            PasswordEncoder passwordEncoder,
            JwtTokenService jwtTokenService,
            JwtProperties jwtProperties,
            TokenDigests tokenDigests,
            AuthRateLimiter rateLimiter,
            SecurityAudit securityAudit,
            PasswordRecoveryDelivery recoveryDelivery,
            @Value("${app.auth.recovery.base-url}") String recoveryBaseUrl,
            @Value("${app.auth.recovery.sender}") String recoverySender) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenService = jwtTokenService;
        this.jwtProperties = jwtProperties;
        this.tokenDigests = tokenDigests;
        this.rateLimiter = rateLimiter;
        this.securityAudit = securityAudit;
        this.recoveryDelivery = recoveryDelivery;
        this.recoveryBaseUrl = recoveryBaseUrl.replaceAll("/$", "");
        this.recoverySender = recoverySender;
        this.dummyPasswordHash = passwordEncoder.encode(UUID.randomUUID().toString());
    }

    @Transactional
    public IssuedSession login(AuthDtos.LoginRequest request, String remoteAddress) {
        String normalizedGymSlug = normalizeGymSlug(request.gymSlug());
        String identityKey = tokenDigests.sha256(String.valueOf(request.identifier()).trim().toLowerCase(java.util.Locale.ROOT));
        rateLimiter.checkLogin(remoteAddress, identityKey);
        LoginIdentity identity;
        try {
            identity = LoginIdentity.parse(request.identifier());
        } catch (AuthException exception) {
            passwordEncoder.matches(request.password(), dummyPasswordHash);
            securityAudit.event("auth.login.failed");
            throw AuthException.invalidCredentials();
        }
        UserContext context = repository.findLoginContext(normalizedGymSlug, identity).orElse(null);
        String storedHash = context == null ? dummyPasswordHash : context.passwordHash();
        boolean passwordMatches = passwordEncoder.matches(request.password(), storedHash);
        if (context == null || !passwordMatches || !"ACTIVE".equals(context.userStatus())) {
            securityAudit.event("auth.login.failed");
            throw AuthException.invalidCredentials();
        }
        RoleGrants grants = repository.findRoleGrants(context.userId(), context.gym().id());
        if (grants.roles().isEmpty()) {
            securityAudit.event("auth.login.denied", context.userId(), context.gym().id());
            throw AuthException.invalidCredentials();
        }
        repository.updateLastLogin(context.userId());
        securityAudit.event("auth.login.succeeded", context.userId(), context.gym().id());
        return newSession(context.userId(), context.gym(), grants);
    }

    @Transactional(noRollbackFor = AuthException.class)
    public IssuedSession refresh(String refreshToken) {
        if (!StringUtils.hasText(refreshToken) || refreshToken.length() < 40 || refreshToken.length() > 128) {
            throw AuthException.unauthenticated();
        }
        RefreshSession current = repository.findRefreshSessionForUpdate(tokenDigests.sha256(refreshToken)).orElse(null);
        if (current == null) {
            throw AuthException.unauthenticated();
        }
        if (current.replacedBySessionId() != null) {
            repository.revokeRefreshFamily(current.familyId());
            securityAudit.event("auth.refresh.reuse_detected", current.userId(), current.gymId());
            throw AuthException.unauthenticated();
        }
        if (current.revokedAt() != null || !current.expiresAt().isAfter(Instant.now())) {
            repository.revokeRefreshFamily(current.familyId());
            throw AuthException.unauthenticated();
        }
        UserContext context = repository.findMembershipContext(current.userId(), current.gymSlug()).orElse(null);
        if (context == null || !"ACTIVE".equals(context.userStatus())) {
            repository.revokeRefreshFamily(current.familyId());
            throw AuthException.unauthenticated();
        }
        RoleGrants grants = repository.findRoleGrants(context.userId(), context.gym().id());
        if (grants.roles().isEmpty()) {
            repository.revokeRefreshFamily(current.familyId());
            throw AuthException.unauthenticated();
        }
        UUID nextId = UUID.randomUUID();
        String nextToken = tokenDigests.newOpaqueToken();
        repository.insertRefreshSession(nextId, current.familyId(), current.userId(), current.gymId(),
                tokenDigests.sha256(nextToken), Instant.now().plus(jwtProperties.refreshTokenTtl()));
        repository.replaceRefreshSession(current.id(), nextId);
        return issued(context.userId(), context.gym(), current.familyId(), grants, nextToken);
    }

    @Transactional(noRollbackFor = AuthException.class)
    public void logout(String refreshToken) {
        if (!StringUtils.hasText(refreshToken) || refreshToken.length() < 40 || refreshToken.length() > 128) {
            return;
        }
        RefreshSession session = repository.findRefreshSessionForUpdate(tokenDigests.sha256(refreshToken)).orElse(null);
        if (session != null) {
            repository.revokeRefreshFamily(session.familyId());
            securityAudit.event("auth.logout", session.userId(), session.gymId());
        }
    }

    public AuthDtos.CurrentUserResponse currentUser(UUID userId, UUID gymId, String gymSlug, Instant tokenExpiry) {
        UserContext context = repository.findMembershipContext(userId, gymSlug).orElseThrow(AuthException::unauthenticated);
        if (!context.gym().id().equals(gymId) || !"ACTIVE".equals(context.userStatus())) {
            throw AuthException.unauthenticated();
        }
        RoleGrants grants = repository.findRoleGrants(userId, gymId);
        return new AuthDtos.CurrentUserResponse(userId, selected(context.gym()), grants.roles(),
                grants.permissions(), tokenExpiry);
    }

    public List<AuthDtos.GymContext> gymContexts(UUID userId) {
        return repository.findGymContexts(userId);
    }

    @Transactional(noRollbackFor = AuthException.class)
    public IssuedSession selectGymContext(UUID userId, UUID currentFamilyId, String gymSlug) {
        String slug = normalizeGymSlug(gymSlug);
        UserContext context = repository.findMembershipContext(userId, slug).orElseThrow(AuthException::forbidden);
        if (!"ACTIVE".equals(context.userStatus())) {
            throw AuthException.forbidden();
        }
        RoleGrants grants = repository.findRoleGrants(userId, context.gym().id());
        if (grants.roles().isEmpty()) throw AuthException.forbidden();
        repository.revokeRefreshFamily(currentFamilyId);
        securityAudit.event("auth.context.changed", userId, context.gym().id());
        return newSession(userId, context.gym(), grants);
    }

    public AuthDtos.MessageResponse requestPasswordRecovery(AuthDtos.RecoveryRequest request, String remoteAddress) {
        rateLimiter.checkRecovery(remoteAddress);
        if (!recoveryDelivery.isEnabled()) {
            return new AuthDtos.MessageResponse(GENERIC_RECOVERY_MESSAGE);
        }
        LoginIdentity identity;
        try {
            identity = LoginIdentity.parse(request.identifier());
        } catch (AuthException exception) {
            return new AuthDtos.MessageResponse(GENERIC_RECOVERY_MESSAGE);
        }
        String gymSlug = normalizeGymSlug(request.gymSlug());
        RecoveryTarget target = repository.findRecoveryTarget(gymSlug, identity).orElse(null);
        Gym gym = repository.findActiveGym(gymSlug).orElse(null);
        if (target == null || gym == null) {
            return new AuthDtos.MessageResponse(GENERIC_RECOVERY_MESSAGE);
        }
        String token = tokenDigests.newOpaqueToken();
        repository.insertRecoveryToken(UUID.randomUUID(), target.userId(), gym.id(), tokenDigests.sha256(token),
                Instant.now().plus(recoveryTtl));
        String encoded = URLEncoder.encode(token, StandardCharsets.UTF_8);
        String url = recoveryBaseUrl + "/reset-password?token=" + encoded;
        try {
            recoveryDelivery.send(target.email(), url);
        } catch (RuntimeException exception) {
            securityAudit.event("auth.recovery.delivery_failed", target.userId(), gym.id());
        }
        securityAudit.event("auth.recovery.requested", target.userId(), gym.id());
        return new AuthDtos.MessageResponse(GENERIC_RECOVERY_MESSAGE);
    }

    @Transactional(noRollbackFor = AuthException.class)
    public void resetPassword(AuthDtos.ResetPasswordRequest request) {
        RecoveryToken token = repository.findRecoveryTokenForUpdate(tokenDigests.sha256(request.token())).orElse(null);
        Instant now = Instant.now();
        if (token == null || token.consumedAt() != null || !token.expiresAt().isAfter(now)) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "RECOVERY_TOKEN_INVALID", "The recovery link is invalid or expired.");
        }
        repository.updatePassword(token.userId(), passwordEncoder.encode(request.newPassword()));
        repository.consumeRecoveryToken(token.id());
        repository.consumeAllUserRecoveryTokens(token.userId());
        repository.revokeAllUserSessions(token.userId());
        securityAudit.event("auth.password.reset", token.userId(), null);
    }

    private IssuedSession newSession(UUID userId, Gym gym, RoleGrants grants) {
        UUID familyId = UUID.randomUUID();
        String refreshToken = tokenDigests.newOpaqueToken();
        repository.insertRefreshSession(UUID.randomUUID(), familyId, userId, gym.id(), tokenDigests.sha256(refreshToken),
                Instant.now().plus(jwtProperties.refreshTokenTtl()));
        return issued(userId, gym, familyId, grants, refreshToken);
    }

    private IssuedSession issued(UUID userId, Gym gym, UUID familyId, RoleGrants grants, String refreshToken) {
        Instant expiry = Instant.now().plus(jwtProperties.accessTokenTtl());
        String accessToken = jwtTokenService.issue(userId, gym.id(), gym.slug(), familyId, grants.roles(), grants.permissions());
        String csrf = tokenDigests.newOpaqueToken();
        AuthDtos.SessionResponse response = new AuthDtos.SessionResponse(accessToken, "Bearer", expiry, csrf,
                userId, selected(gym), grants.roles(), grants.permissions());
        return new IssuedSession(response, refreshToken);
    }

    private AuthDtos.SelectedGym selected(Gym gym) {
        return new AuthDtos.SelectedGym(gym.id(), gym.slug(), gym.name());
    }

    private String normalizeGymSlug(String value) {
        if (value == null || !value.trim().matches("[A-Za-z0-9][A-Za-z0-9-]{0,78}[A-Za-z0-9]|[A-Za-z0-9]")) {
            throw AuthException.invalidCredentials();
        }
        return value.trim().toLowerCase(java.util.Locale.ROOT);
    }
}
