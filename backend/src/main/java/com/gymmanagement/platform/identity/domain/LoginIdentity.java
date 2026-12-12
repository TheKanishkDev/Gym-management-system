package com.gymmanagement.platform.identity.domain;

import java.util.Locale;
import java.util.regex.Pattern;

public record LoginIdentity(Type type, String normalizedValue) {

    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]{1,64}@[^\\s@]{1,189}$");
    private static final Pattern PHONE = Pattern.compile("^\\+[1-9][0-9]{7,14}$");

    public enum Type { EMAIL, PHONE }

    public static LoginIdentity parse(String value) {
        if (value == null) {
            throw AuthException.invalidCredentials();
        }
        String normalized = value.trim();
        if (normalized.contains("@")) {
            normalized = normalized.toLowerCase(Locale.ROOT);
            if (!EMAIL.matcher(normalized).matches()) {
                throw AuthException.invalidCredentials();
            }
            return new LoginIdentity(Type.EMAIL, normalized);
        }
        normalized = normalized.replaceAll("[\\s().-]", "");
        if (normalized.startsWith("00")) {
            normalized = "+" + normalized.substring(2);
        }
        if (!PHONE.matcher(normalized).matches()) {
            throw AuthException.invalidCredentials();
        }
        return new LoginIdentity(Type.PHONE, normalized);
    }
}
