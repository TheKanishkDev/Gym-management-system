package com.gymmanagement.platform.identity.security;

import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.KeyUse;
import com.nimbusds.jose.jwk.OctetSequenceKey;
import com.nimbusds.jose.proc.SecurityContext;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.stereotype.Component;

@Component
public class JwtTokenService {

    private final JwtProperties properties;
    private final Map<String, byte[]> keys;
    private final JwtEncoder encoder;
    private final Map<String, JwtDecoder> decoders = new ConcurrentHashMap<>();

    public JwtTokenService(JwtProperties properties) {
        this.properties = properties;
        this.keys = loadKeys(properties);
        byte[] activeKey = keys.get(properties.activeKeyId());
        OctetSequenceKey jwk = new OctetSequenceKey.Builder(activeKey)
                .keyID(properties.activeKeyId())
                .algorithm(JWSAlgorithm.HS256)
                .keyUse(KeyUse.SIGNATURE)
                .build();
        var jwkSource = (com.nimbusds.jose.jwk.source.JWKSource<SecurityContext>)
                (selector, context) -> selector.select(new JWKSet(jwk));
        this.encoder = new NimbusJwtEncoder(jwkSource);
    }

    public String issue(UUID userId, UUID gymId, String gymSlug, UUID familyId, List<String> roles, List<String> permissions) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(properties.issuer())
                .audience(List.of(properties.audience()))
                .subject(userId.toString())
                .issuedAt(now)
                .expiresAt(now.plus(properties.accessTokenTtl()))
                .id(UUID.randomUUID().toString())
                .claim("gym_id", gymId.toString())
                .claim("gym_slug", gymSlug)
                .claim("sid", familyId.toString())
                .claim("roles", roles)
                .claim("permissions", permissions)
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).keyId(properties.activeKeyId()).type("JWT").build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    public Jwt decode(String token) {
        try {
            com.nimbusds.jwt.SignedJWT parsed = com.nimbusds.jwt.SignedJWT.parse(token);
            String keyId = parsed.getHeader().getKeyID();
            JwtDecoder decoder = decoders.computeIfAbsent(keyId == null ? "" : keyId, this::createDecoder);
            return decoder.decode(token);
        } catch (JwtException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new JwtException("Invalid bearer token.", exception);
        }
    }

    private JwtDecoder createDecoder(String keyId) {
        byte[] key = keys.get(keyId);
        if (key == null) {
            throw new JwtException("Unknown signing key.");
        }
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withSecretKey(
                        new javax.crypto.spec.SecretKeySpec(key, "HmacSHA256"))
                .macAlgorithm(MacAlgorithm.HS256)
                .build();
        OAuth2TokenValidator<Jwt> issuerValidator = JwtValidators.createDefaultWithIssuer(properties.issuer());
        OAuth2TokenValidator<Jwt> audienceValidator = jwt -> jwt.getAudience().contains(properties.audience())
                ? OAuth2TokenValidatorResult.success()
                : OAuth2TokenValidatorResult.failure(new org.springframework.security.oauth2.core.OAuth2Error(
                        "invalid_token", "Token audience is invalid.", null));
        decoder.setJwtValidator(new org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator<>(
                issuerValidator, audienceValidator));
        return decoder;
    }

    private Map<String, byte[]> loadKeys(JwtProperties config) {
        if (config.issuer() == null || config.issuer().isBlank()
                || config.audience() == null || config.audience().isBlank()
                || config.accessTokenTtl() == null || config.accessTokenTtl().isZero() || config.accessTokenTtl().isNegative()
                || config.refreshTokenTtl() == null || config.refreshTokenTtl().isZero() || config.refreshTokenTtl().isNegative()) {
            throw new IllegalStateException("JWT issuer, audience, and positive access/refresh lifetimes must be configured.");
        }
        if (config.activeKeyId() == null || config.activeKeyId().isBlank()) {
            throw new IllegalStateException("JWT_ACTIVE_KEY_ID must be configured.");
        }
        Map<String, byte[]> result = new java.util.HashMap<>();
        result.put(config.activeKeyId(), decodeKey(config.activeSigningKey(), "JWT_SIGNING_KEY"));
        boolean previousIdPresent = config.previousKeyId() != null && !config.previousKeyId().isBlank();
        boolean previousKeyPresent = config.previousSigningKey() != null && !config.previousSigningKey().isBlank();
        if (previousIdPresent != previousKeyPresent) {
            throw new IllegalStateException("JWT previous key id and key must be configured together.");
        }
        if (previousIdPresent) {
            if (config.previousKeyId().equals(config.activeKeyId())) {
                throw new IllegalStateException("JWT key identifiers must be unique.");
            }
            result.put(config.previousKeyId(), decodeKey(config.previousSigningKey(), "JWT_PREVIOUS_SIGNING_KEY"));
        }
        return Map.copyOf(result);
    }

    private byte[] decodeKey(String value, String propertyName) {
        try {
            byte[] decoded = Base64.getDecoder().decode(value);
            if (decoded.length < 32) {
                throw new IllegalStateException(propertyName + " must decode to at least 32 bytes.");
            }
            return decoded;
        } catch (IllegalArgumentException exception) {
            throw new IllegalStateException(propertyName + " must be a base64-encoded key of at least 32 bytes.");
        }
    }
}
