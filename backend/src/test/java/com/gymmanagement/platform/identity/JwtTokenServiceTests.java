package com.gymmanagement.platform.identity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.UUID;

import com.gymmanagement.platform.identity.security.JwtProperties;
import com.gymmanagement.platform.identity.security.JwtTokenService;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.JwtException;

class JwtTokenServiceTests {

    private static final String ACTIVE_KEY = "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=";
    private static final String PREVIOUS_KEY = "YWJjZGVmMDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODk=";

    @Test
    void issuesAndValidatesTokensUsingActiveAndPreviousKeyIds() {
        JwtTokenService service = new JwtTokenService(new JwtProperties(
                "issuer", "audience", Duration.ofMinutes(5), Duration.ofDays(1),
                "key-2", ACTIVE_KEY, "key-1", PREVIOUS_KEY));
        UUID userId = UUID.randomUUID();
        UUID gymId = UUID.randomUUID();
        UUID familyId = UUID.randomUUID();

        String token = service.issue(userId, gymId, "central-gym", familyId, List.of("ADMIN"), List.of("auth:me"));
        assertThat(service.decode(token).getSubject()).isEqualTo(userId.toString());
        assertThat(service.decode(token).getClaimAsString("gym_id")).isEqualTo(gymId.toString());
        assertThat(service.decode(token).getClaimAsString("sid")).isEqualTo(familyId.toString());

        String previousToken = tokenSignedByPreviousKey(userId);
        assertThat(service.decode(previousToken).getSubject()).isEqualTo(userId.toString());

        String tampered = token.substring(0, token.length() - 1) + (token.endsWith("a") ? "b" : "a");
        assertThatThrownBy(() -> service.decode(tampered)).isInstanceOf(JwtException.class);
    }

    @Test
    void rejectsWeakOrMalformedSigningKeys() {
        assertThatThrownBy(() -> new JwtTokenService(new JwtProperties(
                "issuer", "audience", Duration.ofMinutes(5), Duration.ofDays(1), "key", "bad", "", "")))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("JWT_SIGNING_KEY");
    }

    @Test
    void rejectsExpiredAccessTokens() throws InterruptedException {
        JwtTokenService service = new JwtTokenService(new JwtProperties(
                "issuer", "audience", Duration.ofMillis(1), Duration.ofDays(1), "key-2", ACTIVE_KEY, "", ""));
        String token = service.issue(UUID.randomUUID(), UUID.randomUUID(), "central-gym", UUID.randomUUID(),
                List.of("ADMIN"), List.of("auth:me"));
        Thread.sleep(20);
        assertThatThrownBy(() -> service.decode(token)).isInstanceOf(JwtException.class);
    }

    private String tokenSignedByPreviousKey(UUID userId) {
        var jwk = new com.nimbusds.jose.jwk.OctetSequenceKey.Builder(Base64.getDecoder().decode(PREVIOUS_KEY))
                .keyID("key-1")
                .algorithm(com.nimbusds.jose.JWSAlgorithm.HS256)
                .keyUse(com.nimbusds.jose.jwk.KeyUse.SIGNATURE)
                .build();
        com.nimbusds.jose.jwk.source.JWKSource<com.nimbusds.jose.proc.SecurityContext> source =
                (selector, context) -> selector.select(new com.nimbusds.jose.jwk.JWKSet(jwk));
        var encoder = new org.springframework.security.oauth2.jwt.NimbusJwtEncoder(source);
        Instant now = Instant.now();
        var claims = org.springframework.security.oauth2.jwt.JwtClaimsSet.builder()
                .issuer("issuer")
                .audience(List.of("audience"))
                .subject(userId.toString())
                .issuedAt(now)
                .expiresAt(now.plusSeconds(60))
                .claim("gym_id", UUID.randomUUID().toString())
                .claim("gym_slug", "central-gym")
                .claim("sid", UUID.randomUUID().toString())
                .claim("roles", List.of("ADMIN"))
                .claim("permissions", List.of("auth:me"))
                .build();
        var header = org.springframework.security.oauth2.jwt.JwsHeader.with(
                        org.springframework.security.oauth2.jose.jws.MacAlgorithm.HS256)
                .keyId("key-1").type("JWT").build();
        return encoder.encode(org.springframework.security.oauth2.jwt.JwtEncoderParameters.from(header, claims)).getTokenValue();
    }
}
