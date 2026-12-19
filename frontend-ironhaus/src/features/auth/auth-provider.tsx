"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authenticateDemoAccount } from "@/lib/demo/accounts";
import { demoModeEnabled } from "@/lib/demo/mode";
import type { DemoRole, DemoSession } from "@/lib/demo/types";
import type { AuthSession } from "./auth-types";

const DEMO_SESSION_KEY = "ironhaus-demo-session-v1";

function isDemoSession(value: unknown): value is DemoSession {
  if (!value || typeof value !== "object") return false;
  const session = value as Partial<DemoSession>;
  return (
    session.kind === "demo" &&
    typeof session.email === "string" &&
    typeof session.name === "string" &&
    ["admin", "receptionist", "trainer", "member"].includes(session.role ?? "")
  );
}

export function demoRolePath(role: DemoRole): string {
  return role === "admin" ? "/admin" : role === "receptionist" ? "/reception" : `/${role}`;
}

type AuthContextValue = {
  session: AuthSession | null;
  demoSession: DemoSession | null;
  loading: boolean;
  error: string | null;
  signIn: (input: { identifier: string; password: string }) => Promise<DemoSession>;
  startDemoSession: (session: DemoSession) => void;
  signOut: () => Promise<void>;
};

const Context = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [demoSession, setDemoSession] = useState<DemoSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const startDemoSession = useCallback((value: DemoSession) => {
    if (!demoModeEnabled) throw new Error("Demo sign-in is only available when demo mode is enabled.");
    setDemoSession(value);
    setError(null);
    try {
      window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(value));
    } catch {
      /* Session remains usable in memory. */
    }
  }, []);

  const signIn = useCallback(
    async ({ identifier, password }: { identifier: string; password: string }) => {
      setError(null);
      const authenticated = demoModeEnabled ? authenticateDemoAccount(identifier, password) : null;
      if (!authenticated) {
        const message = demoModeEnabled
          ? "Invalid demo email or password. Use one of the 1-click accounts below."
          : "Demo sign-in is disabled in this environment.";
        setError(message);
        throw new Error(message);
      }
      startDemoSession(authenticated);
      return authenticated;
    },
    [startDemoSession],
  );

  const signOut = useCallback(async () => {
    setDemoSession(null);
    try {
      window.localStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      /* In-memory sign-out still completes. */
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (demoModeEnabled) {
        try {
          const stored = window.localStorage.getItem(DEMO_SESSION_KEY);
          if (stored) {
            const value: unknown = JSON.parse(stored);
            if (isDemoSession(value)) setDemoSession(value);
            else window.localStorage.removeItem(DEMO_SESSION_KEY);
          }
        } catch {
          try {
            window.localStorage.removeItem(DEMO_SESSION_KEY);
          } catch {
            /* Storage may be unavailable. */
          }
        }
      }
      setLoading(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const value = useMemo(
    () => ({ session: null, demoSession, loading, error, signIn, startDemoSession, signOut }),
    [demoSession, loading, error, signIn, startDemoSession, signOut],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(Context);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
