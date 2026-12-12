package com.gymmanagement.platform.identity.application;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;

import com.gymmanagement.platform.identity.domain.AuthException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class AuthRateLimiter {

    private final ConcurrentHashMap<String, Window> windows = new ConcurrentHashMap<>();
    private final int loginLimit;
    private final int recoveryLimit;

    public AuthRateLimiter(
            @Value("${app.auth.rate-limit.login-attempts:10}") int loginLimit,
            @Value("${app.auth.rate-limit.recovery-attempts:5}") int recoveryLimit) {
        this.loginLimit = Math.max(1, loginLimit);
        this.recoveryLimit = Math.max(1, recoveryLimit);
    }

    public void checkLogin(String remoteAddress, String identityKey) {
        check("login-ip:" + safe(remoteAddress), loginLimit, Duration.ofMinutes(1));
        check("login-id:" + identityKey, loginLimit, Duration.ofMinutes(1));
    }

    public void checkRecovery(String remoteAddress) {
        check("recovery-ip:" + safe(remoteAddress), recoveryLimit, Duration.ofHours(1));
    }

    private void check(String key, int limit, Duration duration) {
        Instant now = Instant.now();
        Window window = windows.compute(key, (ignored, current) -> current == null || !now.isBefore(current.endsAt())
                ? new Window(now.plus(duration), 1)
                : new Window(current.endsAt(), current.count() + 1));
        if (windows.size() > 10_000) {
            windows.entrySet().removeIf(entry -> !now.isBefore(entry.getValue().endsAt()));
        }
        if (window.count() > limit) {
            long retryAfter = Math.max(1, Duration.between(now, window.endsAt()).toSeconds());
            throw AuthException.rateLimited(retryAfter);
        }
    }

    private String safe(String value) {
        return value == null || value.isBlank() ? "unknown" : value;
    }

    private record Window(Instant endsAt, int count) { }
}
