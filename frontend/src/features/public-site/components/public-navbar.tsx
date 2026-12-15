"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { gymContent } from "@/content/gym";

const links = [
  ["ABOUT", "#about"],
  ["EXPERIENCE", "#experience"],
  ["FACILITIES", "#facilities"],
  ["GALLERY", "#gallery"],
  ["MEMBERSHIP", "#membership"],
] as const;

export function PublicNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => setScrolled(latest > 24));
  const closeMenu = () => setMenuOpen(false);

  return (
    <motion.header className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${scrolled ? "border-white/15 bg-[#0b0c0a]/90 backdrop-blur-xl" : "border-transparent bg-[#0b0c0a]/25 backdrop-blur-[8px]"}`}>
      <div className="mx-auto flex h-[76px] max-w-[1600px] items-center justify-between px-5 sm:px-8 lg:h-[88px] lg:px-14">
        <Link href="/" className="group flex items-center gap-3" aria-label={`${gymContent.name}, home`}>
          <span className="grid size-9 place-items-center border border-white/20 text-[10px] font-medium tracking-[0.1em] text-nf-olive transition-colors group-hover:border-nf-olive/70">{gymContent.monogram}</span>
          <span className="text-[10px] font-semibold tracking-[0.21em] text-white sm:text-xs">{gymContent.name}</span>
        </Link>

        <nav className="hidden items-center gap-4 lg:flex xl:gap-7" aria-label="Main navigation">
          {links.map(([label, href]) => <a key={href} href={href} className="nf-nav-link text-[9px] font-medium tracking-[0.18em] text-white/70 transition-colors hover:text-white">{label}</a>)}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/login" className="group hidden min-h-10 items-center gap-2 border border-white/35 px-4 text-[9px] font-semibold tracking-[0.16em] text-white transition hover:border-nf-olive hover:bg-nf-olive hover:text-[#13150e] sm:inline-flex">SIGN IN <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></Link>
          <button type="button" className="grid size-10 place-items-center border border-white/25 text-white lg:hidden" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((current) => !current)}>
            {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && <motion.nav id="mobile-navigation" aria-label="Mobile navigation" initial={reduceMotion ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -8 }} transition={{ duration: reduceMotion ? 0 : 0.2 }} className="border-t border-white/10 bg-[#10110e] px-5 pb-5 pt-2 lg:hidden">
          {links.map(([label, href], index) => <motion.a key={href} href={href} onClick={closeMenu} initial={reduceMotion ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: reduceMotion ? 0 : index * 0.035 }} className="flex min-h-12 items-center justify-between border-b border-white/[0.07] text-[10px] font-medium tracking-[0.17em] text-white/75">{label}<ArrowUpRight className="size-3 text-nf-olive" /></motion.a>)}
          <Link href="/login" onClick={closeMenu} className="mt-4 flex min-h-12 items-center justify-center gap-2 bg-nf-olive text-[10px] font-semibold tracking-[0.17em] text-[#13150e]">SIGN IN <ArrowUpRight className="size-3.5" /></Link>
        </motion.nav>}
      </AnimatePresence>
    </motion.header>
  );
}

