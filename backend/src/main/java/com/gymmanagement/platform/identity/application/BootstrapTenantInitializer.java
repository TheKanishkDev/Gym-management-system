package com.gymmanagement.platform.identity.application;

import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

@Component
@ConditionalOnProperty(name = "app.auth.bootstrap.enabled", havingValue = "true")
public class BootstrapTenantInitializer implements ApplicationRunner {

    private static final Logger LOGGER = LoggerFactory.getLogger(BootstrapTenantInitializer.class);
    private final JdbcTemplate jdbc;
    private final TransactionTemplate transactions;
    private final PasswordEncoder passwordEncoder;
    private final String gymSlug;
    private final String gymName;
    private final String adminEmail;
    private final String adminPassword;

    public BootstrapTenantInitializer(
            JdbcTemplate jdbc,
            TransactionTemplate transactions,
            PasswordEncoder passwordEncoder,
            @Value("${app.auth.bootstrap.gym-slug}") String gymSlug,
            @Value("${app.auth.bootstrap.gym-name}") String gymName,
            @Value("${app.auth.bootstrap.admin-email}") String adminEmail,
            @Value("${app.auth.bootstrap.admin-password}") String adminPassword) {
        this.jdbc = jdbc;
        this.transactions = transactions;
        this.passwordEncoder = passwordEncoder;
        this.gymSlug = gymSlug;
        this.gymName = gymName;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (gymSlug == null || !gymSlug.matches("[a-z0-9][a-z0-9-]{0,78}[a-z0-9]|[a-z0-9]")
                || gymName == null || gymName.isBlank() || gymName.length() > 160
                || adminEmail == null || !adminEmail.matches("^[^\\s@]{1,64}@[^\\s@]{1,189}$")
                || adminPassword == null || adminPassword.length() < 12 || adminPassword.length() > 128) {
            throw new IllegalStateException("Bootstrap is enabled but gym and administrator settings are invalid.");
        }
        transactions.executeWithoutResult(status -> {
            Integer existing = jdbc.queryForObject("SELECT COUNT(*) FROM gyms", Integer.class);
            if (existing != null && existing > 0) {
                LOGGER.info("Initial gym bootstrap skipped because a gym already exists.");
                return;
            }
            UUID gymId = UUID.randomUUID();
            UUID userId = UUID.randomUUID();
            jdbc.update("INSERT INTO gyms (id, slug, name) VALUES (?, ?, ?)", gymId, gymSlug, gymName);
            jdbc.update("INSERT INTO users (id) VALUES (?)", userId);
            jdbc.update("INSERT INTO user_credentials (user_id, password_hash) VALUES (?, ?)",
                    userId, passwordEncoder.encode(adminPassword));
            jdbc.update("""
                    INSERT INTO user_identities (id, gym_id, user_id, identity_type, normalized_value, verified_at)
                    VALUES (?, ?, ?, 'EMAIL', ?, now())
                    """, UUID.randomUUID(), gymId, userId, adminEmail.trim().toLowerCase(java.util.Locale.ROOT));
            jdbc.update("INSERT INTO user_gym_memberships (id, gym_id, user_id) VALUES (?, ?, ?)", UUID.randomUUID(), gymId, userId);
            jdbc.update("""
                    INSERT INTO user_gym_roles (gym_id, user_id, role_id)
                    SELECT ?, ?, id FROM roles WHERE code = 'ADMIN'
                    """, gymId, userId);
            LOGGER.info("Initial gym administrator provisioned for configured gym slug {}.", gymSlug);
        });
    }
}
