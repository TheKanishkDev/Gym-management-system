"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { WorkspaceShell } from "@/features/platform/workspace";
import { useAuth } from "./auth-provider";

export function ProtectedLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { session, loading, signOut, error } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !session) router.replace("/login");
  }, [loading, session, router]);

  if (loading || !session) {
    return <main className="min-h-screen px-5 py-8 sm:px-8" aria-live="polite" aria-label="Loading secure workspace">
      <div className="mx-auto max-w-6xl"><div className="flex items-center justify-between border-b border-line pb-5"><div className="flex items-center gap-3"><span className="skeleton size-10 rounded-xl"/><span className="skeleton h-4 w-24 rounded"/></div><span className="skeleton h-9 w-28 rounded-lg"/></div><div className="mt-10"><span className="skeleton block h-3 w-28 rounded"/><span className="skeleton mt-4 block h-9 w-72 max-w-full rounded"/><span className="skeleton mt-3 block h-4 w-96 max-w-full rounded"/></div><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0,1,2,3].map((item)=><div key={item} className="rounded-2xl border border-line bg-white p-5"><span className="skeleton block h-3 w-24 rounded"/><span className="skeleton mt-5 block h-8 w-20 rounded"/><span className="skeleton mt-4 block h-3 w-28 rounded"/></div>)}</div><div className="mt-5 grid gap-4 lg:grid-cols-[1.4fr_.8fr]"><div className="rounded-2xl border border-line bg-white p-6"><span className="skeleton block h-4 w-36 rounded"/><span className="skeleton mt-3 block h-3 w-48 rounded"/><span className="skeleton mt-6 h-44 rounded-xl"/></div><div className="rounded-2xl border border-line bg-white p-6"><span className="skeleton block h-4 w-32 rounded"/><span className="skeleton mt-3 block h-3 w-48 rounded"/><span className="skeleton mt-6 h-44 rounded-xl"/></div></div>{!loading && <p className="mt-6 text-center text-xs text-muted">Redirecting to secure sign-in…</p>}</div>
    </main>;
  }

  return <WorkspaceShell session={session} signOut={signOut} error={error}>{children}</WorkspaceShell>;
}
