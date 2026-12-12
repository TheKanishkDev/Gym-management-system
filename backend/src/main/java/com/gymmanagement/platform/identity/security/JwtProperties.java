package com.gymmanagement.platform.identity.security;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.security.jwt")
public record JwtProperties(
        String issuer,
        String audience,
        Duration accessTokenTtl,
        Duration refreshTokenTtl,
        String activeKeyId,
        String activeSigningKey,
        String previousKeyId,
        String previousSigningKey) {
}
