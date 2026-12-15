import { ArrowUpRight } from "lucide-react";
import { gymContent } from "@/content/gym";
import { ImageReveal } from "./image-reveal";
import { Reveal } from "./reveal";

export function TrainerSection() {
  const team = gymContent.trainerPreview;
  const profile = team.profiles[0];

  return (
    <section className="nf-section bg-[#161711] text-white">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16 lg:px-14 lg:py-36">
        <div className="group relative order-2 lg:order-1">
          <ImageReveal image={profile.image} sizes="(max-width: 1024px) 100vw, 58vw" className="aspect-[1.13] sm:aspect-[1.55] lg:aspect-[1.22]" />
          <p className="absolute bottom-4 left-4 bg-black/55 px-3 py-2 text-[7px] tracking-[0.15em] text-white/80 backdrop-blur-sm">REPRESENTATIVE VISUAL / NOT A CONFIRMED TRAINER</p>
        </div>
        <Reveal className="order-1 lg:order-2">
          <p className="nf-eyebrow text-nf-olive"><span className="h-px w-8 bg-nf-olive" />{team.eyebrow}</p>
          <h2 className="nf-display mt-7 text-[clamp(2.7rem,6vw,5.6rem)] font-semibold uppercase leading-[0.88] tracking-[-0.065em]">{team.title}</h2>
          <p className="mt-6 max-w-[410px] text-[13px] leading-6 text-white/60">{team.copy}</p>
          <p className="mt-7 max-w-[420px] border-l border-nf-olive/70 pl-4 text-[10px] leading-5 text-white/45">{team.note} The coaching image is representative, not a confirmed team photograph.</p>
          <article className="mt-7 border-y border-white/15 py-4">
            <p className="text-[8px] tracking-[0.16em] text-nf-olive">TRAINER PROFILE / TO BE CONFIRMED</p>
            <h3 className="nf-display mt-2 text-xl font-medium uppercase tracking-[-0.035em]">{profile.name}</h3>
            <p className="mt-1 text-[9px] tracking-[0.12em] text-white/50">{profile.specialty}</p>
            <p className="mt-3 max-w-[380px] text-[10px] leading-5 text-white/50">{profile.description}</p>
          </article>
          <a href="#contact" className="nf-text-link mt-9 inline-flex items-center gap-2 border-b border-white/40 pb-2 text-[9px] font-semibold tracking-[0.16em] transition hover:border-nf-olive hover:text-nf-olive">GET TO KNOW THE GYM <ArrowUpRight className="size-3.5" /></a>
        </Reveal>
      </div>
    </section>
  );
}

