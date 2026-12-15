"use client";

import { type FormEvent, useState } from "react";

export function RecoveryForm() {
  const [identifier, setIdentifier] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(`Password recovery is not connected in this frontend demo. Use one of the development demo accounts to sign in.`);
  }

  return <form onSubmit={(event) => void submit(event)} className="grid gap-4">
    <label className="grid gap-1.5 text-sm font-medium text-white/75">Email or mobile
      <input required maxLength={254} autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} className="h-11 rounded-lg border border-white/10 bg-white/[.045] px-3 text-white outline-none focus:border-[#aaa67b] focus:ring-2 focus:ring-[#aaa67b]/15" />
    </label>
    {message && <p role="status" className="rounded-lg border border-accent/20 bg-accent-soft px-3 py-2 text-sm text-[#c8c59b]">{message}</p>}
    <button className="h-11 rounded-lg bg-[#b8b48b] px-4 text-sm font-semibold text-[#17180f] hover:bg-[#d0cca1]">Continue</button>
  </form>;
}

export function ResetPasswordForm({ token }: Readonly<{ token: string }>) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null); setMessage(null);
    if (password !== confirmation) { setError("The passwords do not match."); return; }
    setError("Password reset is not connected in this frontend demo.");
  }

  return <form onSubmit={(event) => void submit(event)} className="grid gap-4">
    <label className="grid gap-1.5 text-sm font-medium text-white/75">New password
      <input required minLength={12} maxLength={128} autoComplete="new-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 rounded-lg border border-white/10 bg-white/[.045] px-3 text-white outline-none focus:border-[#aaa67b] focus:ring-2 focus:ring-[#aaa67b]/15" />
      <span className="text-xs font-normal text-muted">Use at least 12 characters.</span>
    </label>
    <label className="grid gap-1.5 text-sm font-medium text-white/75">Confirm new password
      <input required minLength={12} maxLength={128} autoComplete="new-password" type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="h-11 rounded-lg border border-white/10 bg-white/[.045] px-3 text-white outline-none focus:border-[#aaa67b] focus:ring-2 focus:ring-[#aaa67b]/15" />
    </label>
    {message && <p role="status" className="rounded-lg border border-accent/20 bg-accent-soft px-3 py-2 text-sm text-[#c8c59b]">{message}</p>}
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
    <button disabled={!token} className="h-11 rounded-lg bg-[#b8b48b] px-4 text-sm font-semibold text-[#17180f] hover:bg-[#d0cca1] disabled:opacity-60">Set new password</button>
    {!token && <p role="alert" className="text-sm text-red-800">This recovery link is missing or invalid.</p>}
  </form>;
}
