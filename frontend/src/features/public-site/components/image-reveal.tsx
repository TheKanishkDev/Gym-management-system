"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { GymImage } from "@/content/gym";

export function ImageReveal({ image, className = "", sizes, priority = false }: Readonly<{
  image: GymImage;
  className?: string;
  sizes: string;
  priority?: boolean;
}>) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={`relative isolate overflow-hidden bg-[#252720] ${className}`}
      initial={reduceMotion ? false : { clipPath: "inset(8% 4% 0 4%)", opacity: 0.65 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="absolute inset-0"
        initial={reduceMotion ? false : { scale: 1.07 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={reduceMotion ? { duration: 0 } : { duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
      >
        <Image src={image.src} alt={image.alt} fill sizes={sizes} priority={priority} className="object-cover transition-transform duration-700 group-hover:scale-[1.035]" />
      </motion.div>
    </motion.div>
  );
}

