"use client";

import { useEffect, useState } from "react";

import { ProtectedLayout } from "@/features/auth/protected-layout";
import { fetchGymContexts } from "@/features/auth/auth-api";
import type { GymContext } from "@/features/auth/auth-types";
import { useAuth } from "@/features/auth/auth-provider";

function DashboardContent() {
  const { session, switchGym } = useAuth();
  const accessToken = session?.accessToken;
  const [contexts, setContexts] = useState<GymContext[]>([]);
  const [contextError, setContextError] = useState<string | null>(null);

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    fetchGymContexts(accessToken)
      .then((items) => { if (active) setContexts(items); })
      .catch(() => { if (active) setContextError("Gym access details could not be loaded."); });
    return () => { active = false; };
  }, [accessToken]);

  if (!session) return null;
  return <section className="py-10">
    <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Authenticated workspace</p>
    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">Welcome to {session.gym.name}</h1>
    <p className="mt-2 text-sm leading-6 text-muted">Your session is active and scoped to <span className="font-medium text-foreground">{session.gym.slug}</span>.</p>

    <div className="mt-8 grid gap-4 md:grid-cols-2">
      <article className="rounded-2xl border border-line bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-foreground">Your access</h2>
        <p className="mt-1 text-xs text-muted">Roles and permissions are issued by the backend for this gym only.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {session.roles.map((role) => <span key={role} className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-dark">{role}</span>)}
        </div>
        <p className="mt-4 text-xs text-muted">{session.permissions.length} permissions active</p>
      </article>
      <article className="rounded-2xl border border-line bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-foreground">Session security</h2>
        <p className="mt-1 text-xs text-muted">Access tokens are short-lived and refreshed through a secure, rotating session cookie.</p>
        <p className="mt-4 text-xs text-muted">Access expires at <time dateTime={session.expiresAt}>{new Date(session.expiresAt).toLocaleTimeString()}</time></p>
      </article>
    </div>

    {contexts.length > 1 && <section aria-labelledby="gym-context-heading" className="mt-5 rounded-2xl border border-line bg-white p-5 shadow-sm">
      <h2 id="gym-context-heading" className="text-sm font-semibold text-foreground">Gym access</h2>
      <label className="mt-3 grid max-w-sm gap-1.5 text-sm text-muted">Switch active gym
        <select value={session.gym.slug} onChange={(event) => void switchGym(event.target.value)} className="h-11 rounded-lg border border-line bg-white px-3 text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20">
          {contexts.map((context) => <option value={context.slug} key={context.id}>{context.name} · {context.roles.join(", ")}</option>)}
        </select>
      </label>
    </section>}

    {contextError && <p role="alert" className="mt-4 text-sm text-muted">{contextError}</p>}
    <p className="mt-8 rounded-xl border border-dashed border-line bg-white/50 p-4 text-sm leading-6 text-muted">Your protected workspace is ready. Member, membership, payment, and attendance tools will appear as their milestones are implemented.</p>
  </section>;
}

export default function DashboardPage() {
  return <ProtectedLayout><DashboardContent /></ProtectedLayout>;
}
