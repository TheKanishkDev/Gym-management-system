"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Dumbbell, ShieldCheck } from "lucide-react";
import { gymContent } from "@/content/gym";

export function AuthCard({ title, description, children }: Readonly<{
  title: string;
  description: string;
  children: React.ReactNode;
}>) {
  const reduceMotion = useReducedMotion();
  return <main className="grid min-h-screen bg-[#090c0a] text-white lg:grid-cols-[.92fr_1.08fr]">
    <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#0d120f] p-10 text-white lg:flex xl:p-14">
      <div className="absolute -right-40 -top-32 size-[540px] rounded-full bg-[radial-gradient(circle,rgba(118,157,100,.21),rgba(118,157,100,0)_70%)] blur-2xl"/><div aria-hidden="true" className="absolute -bottom-32 -left-24 size-[340px] rounded-full border-[30px] border-white/[.025]"/><div aria-hidden="true" className="absolute -bottom-14 -left-6 size-[210px] rounded-full border border-white/[.04]"/>
      <motion.div initial={reduceMotion?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:0.45}} className="relative z-[1]"><Link href="/" className="inline-flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/[.06] text-[#c5dfb4]"><Dumbbell className="size-[19px]" strokeWidth={1.8}/></span><span><span className="block text-sm font-bold tracking-[.16em]">{gymContent.name}</span><span className="mt-0.5 block text-[9px] uppercase tracking-[.2em] text-white/45">TRAIN WITH INTENT</span></span></Link></motion.div>
      <motion.div initial={reduceMotion?false:{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{duration:.65,delay:.08}} className="relative z-[1] max-w-lg"><p className="text-[10px] font-semibold uppercase tracking-[.22em] text-[#a9c891]">A SPACE TO GROW STRONGER</p><h2 className="mt-5 text-4xl font-semibold uppercase leading-[.98] tracking-[-.07em] xl:text-[3.65rem]">Make room for <span className="text-[#a9c891]">your next rep.</span></h2><p className="mt-5 max-w-md text-sm leading-7 text-white/52">Step into your training space and keep building, one session at a time.</p><div className="mt-9 flex flex-wrap gap-3 text-[9px] font-semibold tracking-[.15em] text-white/55"><span className="border border-white/15 px-3 py-2">TRAIN</span><span className="border border-white/15 px-3 py-2">CONNECT</span><span className="border border-white/15 px-3 py-2">GROW</span></div></motion.div>
      <div className="relative z-[1] flex items-center justify-between border-t border-white/[.09] pt-4 text-[9px] text-white/38"><span className="flex items-center gap-2"><ShieldCheck className="size-3.5 text-[#a9c891]"/>Development demo · local data only</span><Link href="/" className="group flex items-center gap-1 hover:text-white/75">Visit Neeraj Fitness <ArrowUpRight className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/></Link></div>
    </section>
    <section className="relative flex min-h-screen items-center justify-center px-5 py-12 sm:px-10"><div className="absolute right-8 top-8 size-44 rounded-full bg-[#a5a077]/10 blur-3xl lg:hidden"/><motion.div initial={reduceMotion?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:.45,delay:.1}} className="relative w-full max-w-[410px]">
      <Link href="/" className="mb-10 inline-flex items-center gap-2.5 lg:hidden"><span className="grid size-9 place-items-center rounded-xl border border-[#aaa67b]/40 bg-white/[.04] text-[#c5c19b]"><Dumbbell className="size-4"/></span><span><span className="block text-xs font-bold tracking-[.16em] text-white">{gymContent.name}</span><span className="block text-[8px] uppercase tracking-[.17em] text-white/45">Train with intent</span></span></Link>
      {description && <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#aaa67b]">MEMBER ACCESS</p>}<h1 className="mt-3 text-[2rem] font-semibold tracking-[-.055em] text-white">{title}</h1>{description && <p className="mt-2 text-sm leading-6 text-white/55">{description}</p>}<div className="mt-7">{children}</div>
    </motion.div></section>
  </main>;
}
