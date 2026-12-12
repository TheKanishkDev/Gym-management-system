package com.gymmanagement.platform.identity.domain;

import org.springframework.http.HttpStatus;

public class AuthException extends RuntimeException {

    private final HttpStatus status;
    private final String code;
    private final long retryAfterSeconds;

    public AuthException(HttpStatus status, String code, String message) {
        this(status, code, message, 0);
    }

    public AuthException(HttpStatus status, String code, String message, long retryAfterSeconds) {
        super(message);
        this.status = status;
        this.code = code;
        this.retryAfterSeconds = retryAfterSeconds;
    }

    public HttpStatus status() {
        return status;
    }

    public String code() {
        return code;
    }

    public long retryAfterSeconds() {
        return retryAfterSeconds;
    }

    public static AuthException rateLimited(long retryAfterSeconds) {
        return new AuthException(HttpStatus.TOO_MANY_REQUESTS, "RATE_LIMITED",
                "Too many attempts. Try again later.", retryAfterSeconds);
    }

    public static AuthException unauthenticated() {
        return new AuthException(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "Authentication is required.");
    }

    public static AuthException invalidCredentials() {
        return new AuthException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "The credentials or gym context are invalid.");
    }

    public static AuthException forbidden() {
        return new AuthException(HttpStatus.FORBIDDEN, "ACCESS_DENIED", "You do not have access to this resource.");
    }
}
