package com.gymmanagement.platform.identity.application;

import com.gymmanagement.platform.identity.api.AuthDtos.SessionResponse;

public record IssuedSession(SessionResponse response, String refreshToken) { }
