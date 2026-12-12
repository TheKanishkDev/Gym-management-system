package com.gymmanagement.platform.identity;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.gymmanagement.platform.identity.application.AuthRateLimiter;
import com.gymmanagement.platform.identity.domain.AuthException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class AuthRateLimiterTests {

    @Test
    void limitsRepeatedLoginRequestsForTheSameAddressAndIdentity() {
        AuthRateLimiter limiter = new AuthRateLimiter(1, 1);
        limiter.checkLogin("127.0.0.1", "identity-hash");
        assertThatThrownBy(() -> limiter.checkLogin("127.0.0.1", "identity-hash"))
                .isInstanceOf(AuthException.class)
                .extracting(exception -> ((AuthException) exception).status())
                .isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
    }
}
