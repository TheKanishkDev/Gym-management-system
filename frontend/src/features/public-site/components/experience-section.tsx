import { ArrowDownRight } from "lucide-react";
import { gymContent } from "@/content/gym";
import { ImageReveal } from "./image-reveal";
import { Reveal } from "./reveal";

export function ExperienceSection() {
  const experience = gymContent.experience;

  return (
    <section id="experience" className="relative isolate overflow-hidden bg-[#171812] text-white">
      <ImageReveal image={experience.image} sizes="100vw" className="absolute inset-0 -z-10 h-full w-full opacity-35" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(13,14,11,.93)_0%,rgba(13,14,11,.52)_65%,rgba(13,14,11,.3)_100%)]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(13,14,11,.82),transparent_48%,rgba(13,14,11,.2))]" />
      <div className="mx-auto grid min-h-[690px] max-w-[1600px] items-end gap-14 px-5 pb-16 pt-24 sm:px-8 sm:pb-20 lg:min-h-[840px] lg:grid-cols-[1fr_0.7fr] lg:items-center lg:px-14">
        <Reveal className="max-w-[680px]">
          <p className="nf-eyebrow text-nf-olive"><span className="h-px w-8 bg-nf-olive" />{experience.eyebrow}</p>
          <h2 className="nf-display mt-6 text-[clamp(2.6rem,6vw,5.6rem)] font-semibold uppercase leading-[0.88] tracking-[-0.065em]">{experience.title}</h2>
          <p className="mt-5 max-w-[380px] text-[13px] leading-6 text-white/64">A moment to focus. A reason to keep moving. Make the room your own.</p>
        </Reveal>
        <div className="border-t border-white/25 pt-1 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          {experience.categories.map((category, index) => <Reveal key={category.title} delay={index * 0.045} className="group border-b border-white/20 py-4 sm:py-5">
            <div className="flex items-center justify-between gap-5"><div><p className="text-[8px] tracking-[0.18em] text-white/45">0{index + 1} / THE RHYTHM</p><h3 className="nf-display mt-1.5 text-[clamp(1.45rem,3.5vw,2.45rem)] font-medium tracking-[-0.045em] transition-colors group-hover:text-nf-olive">{category.title}</h3><p className="mt-1 max-w-[360px] text-[10px] leading-5 text-white/55 sm:text-[11px]">{category.description}</p></div><ArrowDownRight className="size-4 shrink-0 text-nf-olive transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" /></div>
          </Reveal>)}
        </div>
      </div>
      <div className="absolute bottom-0 left-5 right-5 h-px bg-white/15 sm:left-8 sm:right-8 lg:left-14 lg:right-14" />
    </section>
  );
}

