package com.gymmanagement.platform.identity;

import static org.assertj.core.api.Assertions.assertThat;

import com.gymmanagement.platform.identity.domain.LoginIdentity;
import org.junit.jupiter.api.Test;

class LoginIdentityTests {

    @Test
    void normalizesEmailAndInternationalPhoneIdentifiers() {
        assertThat(LoginIdentity.parse("  Owner@Example.COM "))
                .isEqualTo(new LoginIdentity(LoginIdentity.Type.EMAIL, "owner@example.com"));
        assertThat(LoginIdentity.parse("+91 (98765) 43210"))
                .isEqualTo(new LoginIdentity(LoginIdentity.Type.PHONE, "+919876543210"));
        assertThat(LoginIdentity.parse("00919876543210"))
                .isEqualTo(new LoginIdentity(LoginIdentity.Type.PHONE, "+919876543210"));
    }
}
