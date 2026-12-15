"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import { gymContent } from "@/content/gym";
import { PublicNavbar } from "./public-navbar";

export function Hero() {
  const reduceMotion = useReducedMotion();
  const hero = gymContent.hero;

  return (
    <section id="top" className="relative isolate flex min-h-[690px] h-[100svh] max-h-[1080px] items-end overflow-hidden bg-[#0b0c0a] text-white">
      <motion.div aria-hidden="true" className="absolute inset-0 -z-20" initial={reduceMotion ? false : { scale: 1.045, x: 8 }} animate={{ scale: 1, x: 0 }} transition={{ duration: reduceMotion ? 0 : 3.2, delay: reduceMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}><Image src={hero.image.src} alt={hero.image.alt} fill priority sizes="100vw" className="object-cover object-[58%_50%]" /></motion.div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(7,8,7,.88)_0%,rgba(7,8,7,.62)_44%,rgba(7,8,7,.1)_100%)]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(7,8,7,.88)_0%,transparent_38%,rgba(7,8,7,.2)_100%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-black/10" />
      <PublicNavbar />

      <div className="mx-auto w-full max-w-[1600px] px-5 pb-14 pt-32 sm:px-8 sm:pb-20 lg:px-14 lg:pb-[7.5rem]">
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.65, delay: reduceMotion ? 0 : 1.25, ease: [0.22, 1, 0.36, 1] }} className="max-w-[820px]">
          <p className="mb-5 flex items-center gap-3 text-[9px] font-medium tracking-[0.27em] text-nf-olive sm:text-[10px]"><span className="h-px w-8 bg-nf-olive" />{hero.eyebrow}</p>
          <h1 className="nf-display text-[clamp(3.2rem,12vw,8.5rem)] font-semibold uppercase leading-[0.84] tracking-[-0.065em]">{hero.title.map((line, index) => <motion.span key={line} className={`block overflow-hidden pb-[0.09em] ${index === 1 ? "text-nf-olive" : ""}`} initial={reduceMotion ? false : { y: "110%", opacity: 0.5 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: reduceMotion ? 0 : 0.85, delay: reduceMotion ? 0 : 1.33 + index * 0.12, ease: [0.16, 1, 0.3, 1] }}>{line}</motion.span>)}</h1>
          <motion.p initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.6, delay: reduceMotion ? 0 : 1.65 }} className="mt-5 max-w-[470px] text-[13px] leading-6 text-white/72 sm:mt-7 sm:text-[15px] sm:leading-7">{hero.description}</motion.p>
          <motion.div initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : 1.8 }} className="mt-7 flex flex-wrap gap-3 sm:mt-9">
            <a href="#membership" className="group inline-flex min-h-12 items-center gap-3 bg-nf-olive px-5 text-[9px] font-semibold tracking-[0.13em] text-[#17180f] transition hover:bg-[#e0dfb0] sm:px-6">JOIN NEERAJ FITNESS <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></a>
            <a href="#experience" className="group inline-flex min-h-12 items-center gap-3 border border-white/35 bg-black/10 px-5 text-[9px] font-semibold tracking-[0.13em] text-white transition hover:border-white/75 hover:bg-white/10 sm:px-6">EXPLORE THE GYM <ArrowDown className="size-3.5 transition-transform group-hover:translate-y-0.5" /></a>
            <Link href="/login" className="inline-flex min-h-12 items-center px-3 text-[9px] font-semibold tracking-[0.13em] text-white/65 transition hover:text-white sm:px-4">EXISTING MEMBER? SIGN IN</Link>
          </motion.div>
        </motion.div>
      </div>

      <motion.div initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduceMotion ? 0 : 2.1, duration: 0.6 }} className="absolute bottom-7 right-5 hidden items-center gap-3 text-[8px] tracking-[0.2em] text-white/55 sm:flex lg:right-14"><span>SCROLL TO DISCOVER</span><span className="grid size-8 place-items-center rounded-full border border-white/25"><ArrowDown className="size-3" /></span></motion.div>
      <div className="absolute bottom-0 left-5 right-5 h-px bg-white/20 sm:left-8 sm:right-8 lg:left-14 lg:right-14" />
    </section>
  );
}

