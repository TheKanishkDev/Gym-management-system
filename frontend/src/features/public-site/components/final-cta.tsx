import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { gymContent } from "@/content/gym";
import { Reveal } from "./reveal";

export function FinalCTA() {
  return (
    <section className="relative isolate flex min-h-[600px] items-center overflow-hidden bg-[#10110e] text-white sm:min-h-[720px]">
      <Image src={gymContent.hero.image.src} alt="" fill sizes="100vw" className="-z-20 object-cover object-[68%_50%]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(8,9,8,.9)_0%,rgba(8,9,8,.58)_60%,rgba(8,9,8,.35)_100%)]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(8,9,8,.75),transparent_50%)]" />
      <Reveal className="mx-auto w-full max-w-[1600px] px-5 py-24 sm:px-8 lg:px-14">
        <p className="nf-eyebrow text-nf-olive"><span className="h-px w-8 bg-nf-olive" />YOUR NEXT SESSION STARTS HERE</p>
        <h2 className="nf-display mt-7 max-w-[1080px] text-[clamp(3.8rem,12vw,11rem)] font-semibold uppercase leading-[0.82] tracking-[-0.075em]">READY TO<br /><span className="text-nf-olive">TRAIN?</span></h2>
        <p className="mt-6 text-[10px] font-medium tracking-[0.24em] text-white/65 sm:text-xs">{gymContent.name}</p>
        <p className="mt-3 max-w-sm text-[12px] leading-6 text-white/55">Come see the space. Find a rhythm that feels like yours.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#membership" className="group inline-flex min-h-12 items-center gap-3 bg-nf-olive px-5 text-[9px] font-semibold tracking-[0.15em] text-[#17180f] transition hover:bg-[#e0dfb0]">JOIN THE GYM <ArrowDownRight className="size-4 transition-transform group-hover:translate-y-0.5" /></a>
          <a href="#contact" className="inline-flex min-h-12 items-center gap-2 border border-white/50 px-5 text-[9px] font-semibold tracking-[0.15em] text-white transition hover:bg-white/10">CONTACT US <ArrowUpRight className="size-3.5" /></a>
          <Link href="/login" className="inline-flex min-h-12 items-center px-4 text-[9px] font-semibold tracking-[0.15em] text-white/65 transition hover:text-white">SIGN IN</Link>
        </div>
      </Reveal>
    </section>
  );
}

