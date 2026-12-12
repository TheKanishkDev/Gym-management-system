package com.gymmanagement.platform.identity.api;

import java.util.UUID;

import com.gymmanagement.platform.identity.application.IdentityAuthenticationService;
import com.gymmanagement.platform.identity.application.IssuedSession;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication", description = "Gym-scoped sign-in, sessions, recovery, and access context")
public class AuthController {

    private final IdentityAuthenticationService authenticationService;
    private final AuthCookieService cookies;

    public AuthController(IdentityAuthenticationService authenticationService, AuthCookieService cookies) {
        this.authenticationService = authenticationService;
        this.cookies = cookies;
    }

    @PostMapping("/login")
    @Operation(summary = "Sign in using a gym context and email or phone identity")
    public AuthDtos.SessionResponse login(
            @Valid @RequestBody AuthDtos.LoginRequest request,
            HttpServletRequest servletRequest,
            HttpServletResponse response) {
        return writeSession(authenticationService.login(request, servletRequest.getRemoteAddr()), response);
    }

    @PostMapping("/refresh")
    @Operation(summary = "Rotate the current refresh session and issue a new access token")
    public AuthDtos.SessionResponse refresh(HttpServletRequest request, HttpServletResponse response) {
        cookies.requireCsrf(request);
        return writeSession(authenticationService.refresh(cookies.refreshToken(request)), response);
    }

    @PostMapping("/logout")
    @Operation(summary = "Revoke the current refresh-token family")
    public ResponseEntity<Void> logout(HttpServletRequest request, HttpServletResponse response) {
        String refreshToken = cookies.refreshToken(request);
        if (refreshToken != null) cookies.requireCsrf(request);
        authenticationService.logout(refreshToken);
        cookies.clearSession(response);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    @PreAuthorize("hasAuthority('auth:me')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Read the authenticated user and selected gym context")
    public AuthDtos.CurrentUserResponse me(@AuthenticationPrincipal Jwt jwt) {
        return authenticationService.currentUser(
                UUID.fromString(jwt.getSubject()),
                UUID.fromString(jwt.getClaimAsString("gym_id")),
                jwt.getClaimAsString("gym_slug"),
                jwt.getExpiresAt());
    }

    @GetMapping("/gym-contexts")
    @PreAuthorize("hasAuthority('auth:me')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "List gym contexts available to the authenticated user")
    public java.util.List<AuthDtos.GymContext> contexts(@AuthenticationPrincipal Jwt jwt) {
        return authenticationService.gymContexts(UUID.fromString(jwt.getSubject()));
    }

    @PostMapping("/gym-contexts/select")
    @PreAuthorize("hasAuthority('auth:me')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Switch to another gym membership context")
    public AuthDtos.SessionResponse selectContext(
            @Valid @RequestBody AuthDtos.SelectGymContextRequest request,
            @AuthenticationPrincipal Jwt jwt,
            HttpServletResponse response) {
        IssuedSession session = authenticationService.selectGymContext(
                UUID.fromString(jwt.getSubject()), UUID.fromString(jwt.getClaimAsString("sid")), request.gymSlug());
        cookies.writeSession(response, session.refreshToken(), session.response().csrfToken());
        return session.response();
    }

    @PostMapping("/password/recovery")
    @Operation(summary = "Request password recovery without revealing whether an account exists")
    public ResponseEntity<AuthDtos.MessageResponse> requestRecovery(
            @Valid @RequestBody AuthDtos.RecoveryRequest request,
            HttpServletRequest servletRequest) {
        return ResponseEntity.status(HttpStatus.ACCEPTED)
                .body(authenticationService.requestPasswordRecovery(request, servletRequest.getRemoteAddr()));
    }

    @PostMapping("/password/reset")
    @Operation(summary = "Set a new password using a one-time recovery token")
    public ResponseEntity<Void> resetPassword(@Valid @RequestBody AuthDtos.ResetPasswordRequest request) {
        authenticationService.resetPassword(request);
        return ResponseEntity.noContent().build();
    }

    private AuthDtos.SessionResponse writeSession(IssuedSession issued, HttpServletResponse response) {
        cookies.writeSession(response, issued.refreshToken(), issued.response().csrfToken());
        return issued.response();
    }
}
