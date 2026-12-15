import { ArrowUpRight } from "lucide-react";
import { gymContent } from "@/content/gym";
import { Reveal } from "./reveal";

export function WhySection() {
  const why = gymContent.whyChooseUs;

  return (
    <section className="nf-section bg-[#171812] text-white">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-14 lg:py-36">
        <Reveal className="lg:sticky lg:top-32 lg:self-start">
          <p className="nf-eyebrow text-nf-olive"><span className="h-px w-8 bg-nf-olive" />{why.eyebrow}</p>
          <h2 className="nf-display mt-7 max-w-[600px] text-[clamp(3rem,7vw,6.5rem)] font-semibold uppercase leading-[0.86] tracking-[-0.07em]">{why.title}</h2>
          <p className="mt-6 max-w-[390px] text-[12px] leading-6 text-white/55">{why.copy}</p>
        </Reveal>
        <div className="border-t border-white/20">
          {why.reasons.map((reason, index) => <Reveal key={reason.title} delay={index * 0.06}>
            <article className="group grid grid-cols-[40px_1fr_auto] items-start gap-3 border-b border-white/20 py-6 transition-colors hover:border-nf-olive/70 sm:grid-cols-[62px_1fr_auto] sm:gap-5 sm:py-8">
              <span className="pt-1 text-[8px] tracking-[0.17em] text-white/45">0{index + 1}</span>
              <div><h3 className="nf-display text-[clamp(1.7rem,4vw,3rem)] font-medium uppercase tracking-[-0.045em] transition-colors group-hover:text-nf-olive">{reason.title}</h3><p className="mt-2 max-w-[470px] text-[11px] leading-5 text-white/55">{reason.description}</p></div>
              <ArrowUpRight className="mt-1 size-4 text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-nf-olive" />
            </article>
          </Reveal>)}
        </div>
      </div>
    </section>
  );
}

