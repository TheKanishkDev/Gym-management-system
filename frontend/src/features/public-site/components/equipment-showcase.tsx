import { ArrowDownRight } from "lucide-react";
import { gymContent } from "@/content/gym";
import { ImageReveal } from "./image-reveal";
import { Reveal } from "./reveal";

export function EquipmentShowcase() {
  const equipment = gymContent.equipment;

  return (
    <section className="overflow-hidden bg-[#13140f] text-white">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.75fr_1.25fr] lg:items-center lg:gap-16 lg:px-14 lg:py-36">
        <Reveal className="order-2 lg:order-1">
          <p className="nf-eyebrow text-nf-olive"><span className="h-px w-8 bg-nf-olive" />{equipment.eyebrow}</p>
          <p className="mt-7 text-[8px] tracking-[0.2em] text-white/45">{equipment.category}</p>
          <h2 className="nf-display mt-4 max-w-[550px] text-[clamp(3rem,7vw,6.2rem)] font-semibold uppercase leading-[0.86] tracking-[-0.07em]">{equipment.title}</h2>
          <p className="mt-5 max-w-[365px] text-[13px] leading-6 text-white/58">{equipment.copy}</p>
          <div className="mt-10 flex items-center gap-3 border-t border-white/15 pt-4 text-[9px] tracking-[0.16em] text-white/55"><span className="grid size-8 place-items-center rounded-full border border-white/30"><ArrowDownRight className="size-3.5 text-nf-olive" /></span>MADE FOR YOUR NEXT REP</div>
        </Reveal>
        <div className="group relative order-1 lg:order-2">
          <ImageReveal image={equipment.image} sizes="(max-width: 1024px) 100vw, 64vw" className="group aspect-[1.02] sm:aspect-[1.3] lg:aspect-[1.22]" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-7 -right-3 hidden h-[78%] w-px bg-white/20 sm:block" />
          <p className="absolute bottom-5 left-5 text-[8px] tracking-[0.2em] text-white/80 sm:bottom-7 sm:left-7">{equipment.image.category} <span className="mx-1.5 text-nf-olive">/</span> {equipment.image.title.toUpperCase()}</p>
        </div>
      </div>
    </section>
  );
}

