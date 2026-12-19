"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { demoAccounts } from "@/lib/demo/accounts";
import type { DemoRole } from "@/lib/demo/types";
import { demoRolePath, useAuth } from "@/features/auth/auth-provider";
import { useBrand } from "@/features/ironhaus/brand-context";
import { cinemaAudio } from "@/features/ironhaus/cinema-audio";

export function LoginPortal() {
  const router = useRouter();
  const { signIn, startDemoSession, error } = useAuth();
  const { brandName, brandInitials } = useBrand();

  const [email, setEmail] = useState("admin@ironhaus.demo");
  const [password, setPassword] = useState("demo-club-pass");
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [splashing, setSplashing] = useState(false);

  const enterWithSplash = (role: DemoRole) => {
    setSplashing(true);
    cinemaAudio.whoosh();
    window.setTimeout(() => {
      router.push(demoRolePath(role));
    }, 450);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSubmitting(true);
    try {
      const session = await signIn({ identifier: email, password });
      enterWithSplash(session.role);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "Could not sign in.");
      setSubmitting(false);
    }
  };

  const handleQuickRole = (role: DemoRole) => {
    const account = demoAccounts.find((a) => a.role === role);
    if (!account) return;
    setEmail(account.email);
    setPassword(account.password);
    setLocalError(null);
    startDemoSession({
      kind: "demo",
      userId: account.email,
      email: account.email,
      name: account.name,
      role: account.role,
      trainerId: account.trainerId,
      memberId: account.memberId,
    });
    enterWithSplash(account.role);
  };

  return (
    <div id="gymOsOverlay" className="min-h-screen bg-[#08090b] text-bone">
      {splashing && (
        <div
          id="osSplash"
          className="fixed inset-0 z-[95] bg-[#060709] flex flex-col items-center justify-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl border border-gold/40 bg-obsidian flex items-center justify-center font-display text-2xl text-gold tracking-widest">
            {brandInitials}
          </div>
          <div className="font-mono text-[10px] tracking-[0.32em] uppercase text-gold">{brandName}</div>
          <div className="font-mono text-[9px] tracking-[0.24em] uppercase text-mist">
            ENTERING YOUR TRAINING SPACE
          </div>
        </div>
      )}

      <div id="osLoginView" className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
        <div className="relative hidden lg:flex flex-col justify-between p-12 xl:p-16 bg-gradient-to-br from-[#141812] via-[#0c0e0c] to-[#08090b] border-r border-white/10">
          <div>
            <Link href="/" className="flex items-center gap-3 w-fit">
              <span className="w-9 h-9 rounded-lg border border-gold/40 flex items-center justify-center font-display text-lg text-gold">
                {brandInitials}
              </span>
              <div>
                <div className="font-mono text-xs tracking-[0.22em] uppercase text-bone">{brandName}</div>
                <div className="font-mono text-[9px] tracking-[0.18em] uppercase text-mist">
                  TRAIN WITH INTENT
                </div>
              </div>
            </Link>
          </div>
          <div className="max-w-md">
            <div className="font-mono text-[10px] tracking-[0.26em] uppercase text-gold mb-3">
              A Space To Grow Stronger
            </div>
            <h1 className="font-display text-6xl xl:text-7xl leading-[0.92] tracking-[0.04em] text-bone">
              MAKE ROOM FOR YOUR NEXT REP.
            </h1>
            <p className="mt-4 text-sm text-mist leading-relaxed">
              Step into your training space and keep building, one session at a time.
            </p>
            <div className="mt-7 flex items-center gap-2.5 font-mono text-[9px] tracking-[0.22em] uppercase text-bone/75">
              <span className="px-3 py-1.5 rounded-full border border-white/15">Train</span>
              <span className="px-3 py-1.5 rounded-full border border-white/15">Connect</span>
              <span className="px-3 py-1.5 rounded-full border border-white/15">Know</span>
            </div>
          </div>
          <div className="flex items-center justify-between font-mono text-[10px] text-mist">
            <span>Interactive Club OS Demo · Local State</span>
            <Link href="/" className="text-gold hover:underline uppercase tracking-[0.16em]">
              ← Back to Website
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-center p-7 sm:p-12 lg:p-16 bg-[#08090b]">
          <div className="w-full max-w-md mx-auto">
            <Link
              href="/"
              className="lg:hidden inline-block mb-6 font-mono text-[10px] tracking-[0.2em] uppercase text-gold"
            >
              ← Back to Website
            </Link>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-bone">
              Welcome back.
            </h2>
            <p className="mt-1.5 text-xs text-mist">
              Sign in with any role below to preview the full club management system.
            </p>

            <form id="osLoginForm" onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label
                  htmlFor="osEmailInput"
                  className="block font-mono text-[10px] tracking-[0.16em] uppercase text-mist mb-1.5"
                >
                  Email or mobile
                </label>
                <input
                  id="osEmailInput"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#111317] border border-white/15 rounded-xl px-4 py-3 text-sm text-bone focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label
                  htmlFor="osPassInput"
                  className="block font-mono text-[10px] tracking-[0.16em] uppercase text-mist mb-1.5"
                >
                  Password
                </label>
                <input
                  id="osPassInput"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#111317] border border-white/15 rounded-xl px-4 py-3 text-sm text-bone focus:outline-none focus:border-gold"
                />
              </div>

              {(localError || error) && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200"
                >
                  {localError || error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#244e39] hover:bg-[#2d6147] text-white font-medium rounded-xl py-3.5 text-sm tracking-wide transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? "Signing in…" : "Sign in →"}
              </button>
            </form>

            <div className="mt-7 rounded-2xl border border-white/10 bg-[#0d0f12] p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-bone">Instant Demo Accounts</span>
                <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-gold">
                  1-Click Switch
                </span>
              </div>
              <div className="divide-y divide-white/10 text-xs">
                {demoAccounts.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => handleQuickRole(acc.role)}
                    className="w-full py-2.5 flex items-center justify-between text-left hover:bg-white/[0.03] px-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="font-medium text-bone">{acc.label}</div>
                      <div className="text-[11px] text-mist font-mono">{acc.email}</div>
                    </div>
                    <span className="font-mono text-[10px] text-gold">Use account →</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 pt-3 border-t border-white/10 font-mono text-[10px] text-mist">
                Demo password for manual sign-in: <span className="text-bone">demo-club-pass</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
