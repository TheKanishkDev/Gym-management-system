package com.gymmanagement.platform.identity.application;

public interface PasswordRecoveryDelivery {

    boolean isEnabled();

    void send(String destination, String recoveryUrl);
}
