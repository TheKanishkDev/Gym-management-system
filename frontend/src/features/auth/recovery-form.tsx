"use client";

import { type FormEvent, useState } from "react";

import { AuthApiError, requestRecovery, resetPassword } from "./auth-api";

export function RecoveryForm() {
  const [gymSlug, setGymSlug] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(null);
    try {
      const response = await requestRecovery({ gymSlug: gymSlug.trim(), identifier: identifier.trim() });
      setMessage(response.message);
    } catch (reason) {
      setError(reason instanceof AuthApiError && reason.status === 429 ? reason.message : "Recovery could not be started. Try again later.");
    } finally { setBusy(false); }
  }

  return <form onSubmit={(event) => void submit(event)} className="grid gap-4">
    <label className="grid gap-1.5 text-sm font-medium text-foreground">Gym slug
      <input required maxLength={80} value={gymSlug} onChange={(event) => setGymSlug(event.target.value)} className="h-11 rounded-lg border border-line px-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" />
    </label>
    <label className="grid gap-1.5 text-sm font-medium text-foreground">Verified email or phone
      <input required maxLength={254} autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} className="h-11 rounded-lg border border-line px-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" />
    </label>
    {message && <p role="status" className="rounded-lg border border-accent/20 bg-accent-soft px-3 py-2 text-sm text-accent-dark">{message}</p>}
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
    <button disabled={busy} className="h-11 rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-60">{busy ? "Submitting…" : "Send recovery instructions"}</button>
  </form>;
}

export function ResetPasswordForm({ token }: Readonly<{ token: string }>) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null); setMessage(null);
    if (password !== confirmation) { setError("The passwords do not match."); return; }
    setBusy(true);
    try {
      await resetPassword({ token, newPassword: password });
      setMessage("Your password has been changed. Sign in with your new password.");
      setComplete(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The recovery link could not be used.");
    } finally { setBusy(false); }
  }

  return <form onSubmit={(event) => void submit(event)} className="grid gap-4">
    <label className="grid gap-1.5 text-sm font-medium text-foreground">New password
      <input required minLength={12} maxLength={128} autoComplete="new-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 rounded-lg border border-line px-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" />
      <span className="text-xs font-normal text-muted">Use at least 12 characters.</span>
    </label>
    <label className="grid gap-1.5 text-sm font-medium text-foreground">Confirm new password
      <input required minLength={12} maxLength={128} autoComplete="new-password" type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="h-11 rounded-lg border border-line px-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" />
    </label>
    {message && <p role="status" className="rounded-lg border border-accent/20 bg-accent-soft px-3 py-2 text-sm text-accent-dark">{message}</p>}
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
    <button disabled={busy || !token || complete} className="h-11 rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-60">{busy ? "Updating…" : "Set new password"}</button>
    {!token && <p role="alert" className="text-sm text-red-800">This recovery link is missing or invalid.</p>}
  </form>;
}
