"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { gymContent } from "@/content/gym";
import type { GymImage } from "@/content/gym";
import { ImageReveal } from "./image-reveal";
import { Reveal } from "./reveal";

const cardClasses = ["col-span-12 aspect-[1.15] sm:col-span-7 sm:aspect-[1.22]", "col-span-6 aspect-[0.86] sm:col-span-5 sm:mt-24 sm:aspect-[0.9]", "col-span-6 aspect-[0.86] sm:col-span-5 sm:-mt-16 sm:aspect-[1.08]", "col-span-12 aspect-[1.1] sm:col-span-7 sm:-mt-2 sm:aspect-[1.45]"];

export function Gallery() {
  const images = gymContent.gallery;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStart = useRef<number | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();
  const isOpen = activeIndex !== null;

  const move = useCallback((direction: number) => {
    setActiveIndex((current) => current === null ? null : (current + direction + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
      if (event.key === "Tab" && event.shiftKey && document.activeElement === closeButton.current) {
        event.preventDefault();
        document.querySelector<HTMLButtonElement>("[aria-label='Next image']")?.focus();
      }
      if (event.key === "Tab" && !event.shiftKey && document.activeElement === document.querySelector("[aria-label='Next image']")) {
        event.preventDefault();
        closeButton.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previousFocus.current?.focus();
    };
  }, [isOpen, move]);

  const openImage = (index: number, trigger: HTMLElement) => {
    previousFocus.current = trigger;
    setActiveIndex(index);
  };
  const activeImage: GymImage | null = activeIndex === null ? null : images[activeIndex];

  return (
    <section id="gallery" className="nf-section bg-[#deded3] text-[#171812]">
      <div className="mx-auto max-w-[1600px] px-5 py-20 sm:px-8 sm:py-28 lg:px-14 lg:py-36">
        <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
          <Reveal>
            <p className="nf-eyebrow text-[#66684c]"><span className="h-px w-8 bg-[#777958]" />A FEEL FOR THE PLACE</p>
            <h2 className="nf-display mt-6 text-[clamp(3.5rem,9vw,8rem)] font-semibold uppercase leading-[0.84] tracking-[-0.075em]">THE GYM.<br />IN MOMENTS.</h2>
          </Reveal>
          <Reveal className="sm:max-w-[260px] sm:pb-2">
            <p className="text-[12px] leading-6 text-[#69695f]">A look at the training, the details, and the small moments that make showing up matter.</p>
            <p className="mt-3 text-[8px] leading-4 text-[#838377]">{gymContent.photoNotice}</p>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-cols-12 items-start gap-3 sm:mt-16 sm:gap-5">
          {images.map((image, index) => <Reveal key={image.src} delay={index % 2 ? 0.08 : 0} className={cardClasses[index]}>
            <button type="button" className="group relative block h-full w-full cursor-zoom-in overflow-hidden bg-[#292a22] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#717450]" onClick={(event) => openImage(index, event.currentTarget)} aria-label={`Open ${image.title}, ${image.category} photograph`}>
              <ImageReveal image={image} sizes="(max-width: 640px) 100vw, 58vw" className="h-full w-full transition-transform duration-700 group-hover:scale-[1.025]" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/0 opacity-75 transition-opacity group-hover:opacity-95" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white sm:p-6"><div><p className="text-[7px] tracking-[0.21em] text-white/65">{image.category}</p><p className="nf-display mt-1.5 text-xl font-medium uppercase tracking-[-0.035em] sm:text-2xl">{image.title}</p></div><span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/50 transition group-hover:border-white group-hover:bg-white group-hover:text-[#1b1c15]"><ArrowUpRight className="size-3.5" /></span></div>
            </button>
          </Reveal>)}
        </div>
      </div>

      <AnimatePresence>
        {activeImage && activeIndex !== null && <motion.div role="dialog" aria-modal="true" aria-label="Gym image gallery" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduceMotion ? undefined : { opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.22 }} className="fixed inset-0 z-[90] flex items-center justify-center bg-[#090a08]/[0.97] p-3 text-white sm:p-8" onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => { if (touchStart.current === null) return; const delta = (event.changedTouches[0]?.clientX ?? touchStart.current) - touchStart.current; if (Math.abs(delta) > 48) move(delta < 0 ? 1 : -1); touchStart.current = null; }}>
          <button ref={closeButton} type="button" aria-label="Close gallery" onClick={() => setActiveIndex(null)} className="absolute right-4 top-4 z-10 grid size-11 place-items-center border border-white/35 transition hover:bg-white hover:text-black sm:right-8 sm:top-8"><X className="size-4" /></button>
          <button type="button" aria-label="Previous image" onClick={() => move(-1)} className="absolute left-3 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center border border-white/30 bg-black/20 transition hover:bg-white hover:text-black sm:left-8 sm:size-12"><ArrowLeft className="size-4" /></button>
          <motion.figure key={activeImage.src} initial={reduceMotion ? false : { opacity: 0, scale: 0.985, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.3 }} className="relative h-[min(74svh,820px)] w-full max-w-[1300px]">
            <Image src={activeImage.src} alt={activeImage.alt} fill sizes="100vw" priority className="object-contain" />
            <figcaption className="absolute inset-x-0 -bottom-10 flex items-center justify-between gap-4 px-1 text-[8px] tracking-[0.18em] sm:-bottom-12 sm:px-2"><span className="text-white/65">{activeImage.category} <span className="mx-1.5 text-nf-olive">/</span> {activeImage.title.toUpperCase()}</span><span className="text-white/45">{String(activeIndex + 1).padStart(2, "0")} <span className="mx-1">/</span> {String(images.length).padStart(2, "0")}</span></figcaption>
          </motion.figure>
          <button type="button" aria-label="Next image" onClick={() => move(1)} className="absolute right-3 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center border border-white/30 bg-black/20 transition hover:bg-white hover:text-black sm:right-8 sm:size-12"><ArrowRight className="size-4" /></button>
        </motion.div>}
      </AnimatePresence>
    </section>
  );
}

