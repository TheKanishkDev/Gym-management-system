import { ArrowUpRight, MoveRight } from "lucide-react";
import { gymContent } from "@/content/gym";
import { Reveal } from "./reveal";

export function MembershipSection() {
  const membership = gymContent.memberships;

  return (
    <section id="membership" className="nf-section bg-[#eae9df] text-[#181914]">
      <div className="mx-auto max-w-[1600px] px-5 py-20 sm:px-8 sm:py-28 lg:px-14 lg:py-36">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.65fr] lg:items-end">
          <Reveal>
            <p className="nf-eyebrow text-[#686a4e]"><span className="h-px w-8 bg-[#777958]" />{membership.eyebrow}</p>
            <h2 className="nf-display mt-6 max-w-[740px] text-[clamp(3.1rem,8vw,7.6rem)] font-semibold uppercase leading-[0.85] tracking-[-0.075em]">{membership.title}</h2>
          </Reveal>
          <Reveal className="lg:pb-2 lg:pl-7">
            <p className="max-w-[390px] text-[13px] leading-6 text-[#69695e]">{membership.copy}</p>
            <p className="mt-4 text-[8px] tracking-[0.16em] text-[#8a897b]">DEMO PRICES · ADJUSTABLE IN THE GYM CONFIGURATION</p>
          </Reveal>
        </div>
        <div className="mt-10 grid gap-3 sm:mt-14 sm:grid-cols-2 xl:grid-cols-4">
          {membership.plans.map((plan, index) => <Reveal key={plan.name} delay={index * 0.04}>
            <a href="#contact" aria-label={plan.cta} className="nf-membership-option group flex min-h-[276px] flex-col border border-[#c9c8bc] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#777958] hover:bg-[#deded1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#717450] sm:min-h-[302px] sm:p-6">
              <div className="flex items-center justify-between text-[8px] tracking-[0.16em] text-[#838372]"><span>MEMBERSHIP / 0{index + 1}</span><span className="size-1.5 rounded-full bg-[#898a64] transition-shadow group-hover:shadow-[0_0_12px_3px_rgba(119,121,88,.45)]" /></div>
              <h3 className="nf-display mt-8 text-[clamp(1.55rem,3.4vw,2.25rem)] font-medium uppercase tracking-[-0.045em]">{plan.name}</h3>
              <p className="mt-1 text-[8px] tracking-[0.16em] text-[#858577]">{plan.duration}</p>
              <div className="mt-6 border-t border-[#c9c8bc] pt-4"><p className="nf-display text-2xl font-medium tracking-[-0.035em] text-[#34352b]">{plan.price}</p><ul className="mt-2"><li className="text-[10px] text-[#76766c]">{plan.benefits[0]}</li></ul></div>
              <span className="mt-auto flex items-center justify-between border-t border-[#c9c8bc] pt-4 text-[8px] font-semibold tracking-[0.12em] text-[#68694e]">{plan.cta.toUpperCase()} <MoveRight className="size-3.5 transition-transform group-hover:translate-x-1" /></span>
            </a>
          </Reveal>)}
        </div>
        <a href="#contact" className="nf-text-link mt-7 inline-flex items-center gap-2 text-[9px] font-semibold tracking-[0.16em] text-[#303126] transition hover:text-[#68694e]">ASK ABOUT JOINING <ArrowUpRight className="size-3.5" /></a>
      </div>
    </section>
  );
}

