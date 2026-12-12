"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "./auth-provider";

export function LoginForm() {
  const { signIn, session, loading, error } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [gymSlug, setGymSlug] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (!loading && session) router.replace("/dashboard");
  }, [loading, session, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await signIn({ gymSlug: gymSlug.trim(), identifier: identifier.trim(), password });
      router.replace("/dashboard");
    } catch {
      // The provider exposes a generic, safe error message.
    } finally {
      setBusy(false);
    }
  }

  return <form onSubmit={(event) => void submit(event)} className="grid gap-4">
    <label className="grid gap-1.5 text-sm font-medium text-foreground">
      Gym slug
      <input required autoComplete="organization" value={gymSlug} onChange={(event) => setGymSlug(event.target.value)} className="h-11 rounded-lg border border-line bg-white px-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" placeholder="your-gym" />
    </label>
    <label className="grid gap-1.5 text-sm font-medium text-foreground">
      Email or phone
      <input required autoComplete="username" inputMode="email" value={identifier} onChange={(event) => setIdentifier(event.target.value)} className="h-11 rounded-lg border border-line bg-white px-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" placeholder="name@example.com or +919876543210" />
    </label>
    <label className="grid gap-1.5 text-sm font-medium text-foreground">
      Password
      <input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 rounded-lg border border-line bg-white px-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" />
    </label>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
    <button disabled={busy || loading} className="mt-1 h-11 rounded-lg bg-accent px-4 text-sm font-semibold text-white transition hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60">
      {busy ? "Signing in…" : "Sign in securely"}
    </button>
    <Link href="/forgot-password" className="text-center text-sm font-medium text-accent-dark hover:underline">Forgot your password?</Link>
  </form>;
}
