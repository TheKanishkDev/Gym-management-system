"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { gymContent } from "@/content/gym";

const introKey = "neeraj-fitness-intro-seen";

export function CinematicIntro() {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(introKey) !== null;
    } catch {
      // Storage may be unavailable; the intro still completes on its timer.
    }

    if (reduceMotion || alreadySeen) {
      const hideTimer = window.setTimeout(() => setVisible(false), 0);
      return () => window.clearTimeout(hideTimer);
    }

    const dismiss = () => {
      try {
        window.sessionStorage.setItem(introKey, "true");
      } catch {
        // The intro remains dismissible even when storage is restricted.
      }
      setOpen(true);
      setVisible(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    const revealTimer = window.setTimeout(() => setOpen(true), 650);
    const finishTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(introKey, "true");
      } catch {
        // Do not let storage restrictions prevent the curtains from finishing.
      }
      setVisible(false);
    }, 1850);
    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(finishTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [reduceMotion]);

  return (
    <AnimatePresence>
      {visible && !reduceMotion && (
        <motion.div className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-[#080907]" role="dialog" aria-modal="true" aria-labelledby="intro-title" exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
          <Image src={gymContent.hero.image.src} alt="" fill priority sizes="100vw" className="scale-105 object-cover opacity-35" />
          <div className="absolute inset-0 bg-black/30" />
          <motion.div className="absolute inset-y-0 left-0 z-10 w-1/2 border-r border-white/10 bg-[linear-gradient(90deg,#080907_0%,#11120f_85%,#25251d_100%)] shadow-[inset_-18px_0_28px_rgba(0,0,0,.65)]" animate={open ? { x: "-100%" } : { x: 0 }} transition={{ duration: 1.05, ease: [0.76, 0, 0.24, 1] }} />
          <motion.div className="absolute inset-y-0 right-0 z-10 w-1/2 border-l border-white/10 bg-[linear-gradient(270deg,#080907_0%,#11120f_85%,#25251d_100%)] shadow-[inset_18px_0_28px_rgba(0,0,0,.65)]" animate={open ? { x: "100%" } : { x: 0 }} transition={{ duration: 1.05, ease: [0.76, 0, 0.24, 1] }} />
          <motion.div className="relative z-20 text-center" initial={{ opacity: 0, y: 8 }} animate={{ opacity: open ? 0 : 1, y: open ? -6 : 0 }} transition={{ duration: 0.4, ease: "easeOut" }}>
            <span className="mx-auto mb-4 block h-px w-12 bg-nf-olive/80" />
            <p id="intro-title" className="text-xs font-semibold tracking-[0.34em] text-white">{gymContent.name}</p>
            <p className="mt-3 text-[8px] tracking-[0.27em] text-white/45">TRAIN WITH INTENT</p>
          </motion.div>
          <button type="button" onClick={() => { try { window.sessionStorage.setItem(introKey, "true"); } catch { /* Keep this control usable without storage. */ } setVisible(false); }} className="absolute bottom-5 right-5 z-30 min-h-10 border-b border-white/35 px-2 text-[8px] tracking-[0.17em] text-white/65 transition hover:border-nf-olive hover:text-nf-olive focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nf-olive">SKIP INTRO <span aria-hidden="true">→</span></button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

