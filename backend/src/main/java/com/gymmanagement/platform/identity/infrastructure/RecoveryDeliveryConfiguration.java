package com.gymmanagement.platform.identity.infrastructure;

import com.gymmanagement.platform.identity.application.PasswordRecoveryDelivery;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

@Configuration(proxyBeanMethods = false)
public class RecoveryDeliveryConfiguration {

    @Bean
    @ConditionalOnProperty(name = "app.email.enabled", havingValue = "smtp")
    PasswordRecoveryDelivery smtpPasswordRecoveryDelivery(
            JavaMailSender mailSender,
            @Value("${app.auth.recovery.sender}") String sender) {
        return new PasswordRecoveryDelivery() {
            @Override
            public boolean isEnabled() { return true; }

            @Override
            public void send(String destination, String recoveryUrl) {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setFrom(sender);
                message.setTo(destination);
                message.setSubject("Reset your Gym Management Platform password");
                message.setText("A password reset was requested for your account. Use this one-time link within 30 minutes:\n\n"
                        + recoveryUrl + "\n\nIf you did not request this, you can ignore this message.");
                mailSender.send(message);
            }
        };
    }

    @Bean
    @ConditionalOnProperty(name = "app.email.enabled", havingValue = "disabled", matchIfMissing = true)
    PasswordRecoveryDelivery disabledPasswordRecoveryDelivery() {
        return new PasswordRecoveryDelivery() {
            @Override
            public boolean isEnabled() { return false; }

            @Override
            public void send(String destination, String recoveryUrl) { }
        };
    }
}
