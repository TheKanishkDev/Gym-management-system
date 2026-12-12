package com.gymmanagement.platform.identity.api;

import java.time.Duration;

import com.gymmanagement.platform.identity.application.TokenDigests;
import com.gymmanagement.platform.identity.security.JwtProperties;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
public class AuthCookieService {

    public static final String REFRESH_COOKIE = "gym_refresh";
    public static final String CSRF_COOKIE = "gym_csrf";
    public static final String CSRF_HEADER = "X-CSRF-Token";
    private static final String COOKIE_PATH = "/api/v1/auth";

    private final boolean secure;
    private final Duration refreshTtl;
    private final TokenDigests tokenDigests;

    public AuthCookieService(
            @Value("${app.auth.cookies.secure:false}") boolean secure,
            JwtProperties jwtProperties,
            TokenDigests tokenDigests) {
        this.secure = secure;
        this.refreshTtl = jwtProperties.refreshTokenTtl();
        this.tokenDigests = tokenDigests;
    }

    public void writeSession(jakarta.servlet.http.HttpServletResponse response, String refreshToken, String csrfToken) {
        response.addHeader("Set-Cookie", ResponseCookie.from(REFRESH_COOKIE, refreshToken)
                .httpOnly(true).secure(secure).sameSite("Strict").path(COOKIE_PATH).maxAge(refreshTtl).build().toString());
        response.addHeader("Set-Cookie", ResponseCookie.from(CSRF_COOKIE, csrfToken)
                .httpOnly(false).secure(secure).sameSite("Strict").path("/").maxAge(refreshTtl).build().toString());
    }

    public void clearSession(jakarta.servlet.http.HttpServletResponse response) {
        response.addHeader("Set-Cookie", ResponseCookie.from(REFRESH_COOKIE, "")
                .httpOnly(true).secure(secure).sameSite("Strict").path(COOKIE_PATH).maxAge(Duration.ZERO).build().toString());
        response.addHeader("Set-Cookie", ResponseCookie.from(CSRF_COOKIE, "")
                .httpOnly(false).secure(secure).sameSite("Strict").path("/").maxAge(Duration.ZERO).build().toString());
    }

    public String refreshToken(HttpServletRequest request) {
        if (request.getCookies() == null) return null;
        for (Cookie cookie : request.getCookies()) {
            if (REFRESH_COOKIE.equals(cookie.getName())) return cookie.getValue();
        }
        return null;
    }

    public void requireCsrf(HttpServletRequest request) {
        String cookie = cookieValue(request, CSRF_COOKIE);
        String header = request.getHeader(CSRF_HEADER);
        if (!StringUtils.hasText(cookie) || !tokenDigests.constantTimeEquals(cookie, header)) {
            throw new com.gymmanagement.platform.identity.domain.AuthException(
                    org.springframework.http.HttpStatus.FORBIDDEN, "CSRF_INVALID", "The request could not be verified.");
        }
    }

    private String cookieValue(HttpServletRequest request, String name) {
        if (request.getCookies() == null) return null;
        for (Cookie cookie : request.getCookies()) {
            if (name.equals(cookie.getName())) return cookie.getValue();
        }
        return null;
    }
}
