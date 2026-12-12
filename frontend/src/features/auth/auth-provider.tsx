"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { AuthApiError, login as loginRequest, logout as logoutRequest, refreshSession, restoreSession, selectGymContext } from "./auth-api";
import type { AuthSession } from "./auth-types";

type AuthContextValue = {
  session: AuthSession | null;
  loading: boolean;
  error: string | null;
  signIn: (input: { gymSlug: string; identifier: string; password: string }) => Promise<void>;
  signOut: () => Promise<void>;
  switchGym: (gymSlug: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const acceptSession = useCallback((value: AuthSession) => {
    setSession(value);
    setError(null);
  }, []);

  const signIn = useCallback(async (input: { gymSlug: string; identifier: string; password: string }) => {
    setError(null);
    try {
      acceptSession(await loginRequest(input));
    } catch (reason) {
      const message = reason instanceof AuthApiError && reason.status === 401
        ? "The gym, email or phone, and password combination could not be verified."
        : reason instanceof Error ? reason.message : "Sign in could not be completed.";
      setError(message);
      throw reason;
    }
  }, [acceptSession]);

  const signOut = useCallback(async () => {
    const csrfToken = session?.csrfToken;
    setSession(null);
    if (!csrfToken) return;
    try {
      await logoutRequest(csrfToken);
    } catch {
      setError("The server could not confirm sign out. Your access token will expire shortly.");
    }
  }, [session]);

  const switchGym = useCallback(async (gymSlug: string) => {
    if (!session) return;
    try {
      acceptSession(await selectGymContext(session.accessToken, gymSlug));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Gym context could not be changed.");
      throw reason;
    }
  }, [acceptSession, session]);

  useEffect(() => {
    let active = true;
    restoreSession()
      .then((value) => { if (active) acceptSession(value); })
      .catch(() => { if (active) setSession(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [acceptSession]);

  useEffect(() => {
    if (!session) return;
    const remaining = Math.max(0, new Date(session.expiresAt).getTime() - Date.now() - 30_000);
    const timer = window.setTimeout(() => {
      refreshSession().then(acceptSession).catch(() => {
        setSession(null);
        setError("Your session expired. Sign in again to continue.");
      });
    }, remaining);
    return () => window.clearTimeout(timer);
  }, [session, acceptSession]);

  const value = useMemo(() => ({ session, loading, error, signIn, signOut, switchGym }), [session, loading, error, signIn, signOut, switchGym]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
