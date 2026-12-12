package com.gymmanagement.platform.identity.application;

import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;

@Component
public class SecurityAudit {

    private static final Logger LOGGER = LoggerFactory.getLogger(SecurityAudit.class);

    public void event(String event, UUID userId, UUID gymId) {
        LOGGER.info("security_event={} userId={} gymId={} traceId={}", event, userId, gymId,
                MDC.get(com.gymmanagement.platform.shared.web.RequestCorrelationFilter.MDC_KEY));
    }

    public void event(String event) {
        event(event, null, null);
    }
}
