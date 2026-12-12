"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "./auth-provider";

export function ProtectedLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { session, loading, signOut, error } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !session) router.replace("/login");
  }, [loading, session, router]);

  if (loading || !session) {
    return <main className="mx-auto grid min-h-screen max-w-5xl place-items-center px-5" aria-live="polite">
      <p className="text-sm text-muted">{loading ? "Restoring your secure session…" : "Redirecting to sign in…"}</p>
    </main>;
  }

  return <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-6 sm:px-8 sm:py-10">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
      <Link href="/dashboard" className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
        <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-accent text-sm font-black text-white">G</span>
        <span><span className="block text-sm font-bold text-foreground">Gym Management</span><span className="text-xs text-muted">Secure workspace</span></span>
      </Link>
      <nav aria-label="Account navigation" className="flex items-center gap-2">
        <Link href="/dashboard" className="rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-accent-soft">Overview</Link>
        <button type="button" onClick={() => void signOut().finally(() => router.replace("/login"))} className="rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-foreground hover:border-accent">Sign out</button>
      </nav>
    </header>
    {error && <p role="alert" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</p>}
    {children}
  </main>;
}
