"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { demoAccounts as configuredDemoAccounts } from "@/lib/demo/accounts";
import { demoModeEnabled } from "@/lib/demo/mode";
import { demoRolePath, useAuth } from "./auth-provider";

export function LoginForm() {
  const { signIn, demoSession, loading, error } = useAuth();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [busy, setBusy] = useState(false);
  const [entering, setEntering] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const demoAccounts = demoModeEnabled ? configuredDemoAccounts : [];

  useEffect(() => { if (!loading && demoSession && !busy) router.replace(demoRolePath(demoSession.role)); }, [loading, demoSession, busy, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      const demo = await signIn({ identifier: identifier.trim(), password });
      setEntering(true);
      await new Promise((resolve) => window.setTimeout(resolve, reduceMotion ? 0 : 720));
      router.replace(demoRolePath(demo.role));
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Sign in could not be completed.");
      setBusy(false);
    }
  }

  return <>
    <form onSubmit={(event) => void submit(event)} className="grid gap-4">
      <label className="grid gap-2 text-[11px] font-semibold text-white/75">Email or mobile
        <input required autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} className="form-control h-12 rounded-xl border-white/10 bg-white/[.045] px-3.5 text-[13px] text-white shadow-[0_1px_2px_rgba(0,0,0,.025)]" placeholder="Email address or mobile number" />
      </label>
      <div><label htmlFor="login-password" className="mb-2 block text-[11px] font-semibold text-white/75">Password</label><div className="relative"><input id="login-password" required type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="form-control h-12 rounded-xl border-white/10 bg-white/[.045] pl-3.5 pr-11 text-[13px] text-white shadow-[0_1px_2px_rgba(0,0,0,.025)]"/><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-white/45 transition hover:text-white">{showPassword ? <EyeOff className="size-4"/> : <Eye className="size-4"/>}</button></div></div>
      {(error || message) && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{message ?? error}</p>}
      <button disabled={busy || loading} className="group mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1e4938] px-4 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(30,73,56,.14)] transition hover:-translate-y-0.5 hover:bg-[#183c2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e9877] disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Entering…" : <>Sign in <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5"/></>}</button>
      <Link href="/forgot-password" className="mt-1 text-center text-xs font-semibold text-[#c8c59b] hover:text-white hover:underline">Forgot your password?</Link>
      {demoModeEnabled && <section className="mt-3 border border-white/10 bg-white/[.035] p-4"><div className="mb-3 flex items-center justify-between"><p className="text-xs font-bold text-white/85">Development demo accounts</p><span className="border border-[#aaa67b]/30 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-[#c8c59b]">Local only</span></div><div className="grid gap-2">{demoAccounts.map(account => <button type="button" key={account.role} onClick={() => { setIdentifier(account.email); setPassword(account.password); setMessage(null); }} className="flex items-center justify-between border border-white/[.08] bg-black/15 px-3 py-2.5 text-left transition hover:border-[#aaa67b]/45 hover:bg-white/[.04]"><span><span className="block text-[11px] font-semibold capitalize text-white/85">{account.role}</span><span className="block text-[10px] text-white/45">{account.email}</span></span><span className="text-[10px] font-semibold text-[#c8c59b]">Use account</span></button>)}</div></section>}
    </form>
    {entering && <motion.div initial={{opacity:0}} animate={{opacity:1}} className="fixed inset-0 z-[100] grid place-items-center bg-[#090a08]/95 text-center text-white"><motion.div initial={{opacity:0,y:12,scale:.96}} animate={{opacity:1,y:0,scale:1}} transition={{duration:reduceMotion?0:.35}}><span className="mx-auto grid size-16 place-items-center border border-[#a3a079]/70 text-lg font-semibold tracking-[.16em] text-[#c8c59b]">NF</span><p className="mt-5 text-[10px] font-semibold tracking-[.28em]">NEERAJ FITNESS</p><p className="mt-3 text-[9px] tracking-[.2em] text-white/55">ENTERING YOUR TRAINING SPACE</p></motion.div></motion.div>}
  </>;
}
