import { apiBaseUrl } from "@/lib/api/health";
import type { AuthSession, GymContext } from "./auth-types";

type Problem = { detail?: string; title?: string; code?: string };

export class AuthApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function csrfCookie(): string | null {
  if (typeof document === "undefined") return null;
  const prefix = "gym_csrf=";
  const entry = document.cookie.split(";").map((value) => value.trim()).find((value) => value.startsWith(prefix));
  return entry ? decodeURIComponent(entry.slice(prefix.length)) : null;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    credentials: "include",
    cache: "no-store",
    headers: { Accept: "application/json", "Content-Type": "application/json", ...init.headers },
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => ({} as Problem)) as Problem;
    throw new AuthApiError(response.status, problem.detail ?? problem.title ?? "The request could not be completed.", problem.code);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function login(input: { gymSlug: string; identifier: string; password: string }): Promise<AuthSession> {
  return request<AuthSession>("/api/v1/auth/login", { method: "POST", body: JSON.stringify(input) });
}

export function refreshSession(): Promise<AuthSession> {
  const csrfToken = csrfCookie();
  if (!csrfToken) return Promise.reject(new AuthApiError(401, "Your session has expired."));
  return request<AuthSession>("/api/v1/auth/refresh", {
    method: "POST",
    headers: { "X-CSRF-Token": csrfToken },
  });
}

let restorePromise: Promise<AuthSession> | null = null;

export function restoreSession(): Promise<AuthSession> {
  if (!restorePromise) restorePromise = refreshSession().finally(() => { restorePromise = null; });
  return restorePromise;
}

export async function logout(csrfToken: string): Promise<void> {
  await request<void>("/api/v1/auth/logout", {
    method: "POST",
    headers: { "X-CSRF-Token": csrfToken },
  });
}

export function requestRecovery(input: { gymSlug: string; identifier: string }): Promise<{ message: string }> {
  return request("/api/v1/auth/password/recovery", { method: "POST", body: JSON.stringify(input) });
}

export function resetPassword(input: { token: string; newPassword: string }): Promise<void> {
  return request<void>("/api/v1/auth/password/reset", { method: "POST", body: JSON.stringify(input) });
}

export function fetchGymContexts(accessToken: string): Promise<GymContext[]> {
  return request<GymContext[]>("/api/v1/auth/gym-contexts", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function selectGymContext(accessToken: string, gymSlug: string): Promise<AuthSession> {
  return request<AuthSession>("/api/v1/auth/gym-contexts/select", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ gymSlug }),
  });
}
