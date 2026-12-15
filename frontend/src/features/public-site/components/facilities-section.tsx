import { ArrowUpRight } from "lucide-react";
import { gymContent } from "@/content/gym";
import { ImageReveal } from "./image-reveal";
import { Reveal } from "./reveal";

export function FacilitiesSection() {
  return (
    <section id="facilities" className="nf-section bg-[#f2f1e9] text-[#181914]">
      <div className="mx-auto max-w-[1600px] px-5 py-20 sm:px-8 sm:py-28 lg:px-14 lg:py-36">
        <div className="grid gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:items-end">
          <Reveal>
            <p className="nf-eyebrow text-[#686a4e]"><span className="h-px w-8 bg-[#777958]" />FACILITIES PREVIEW · TO BE CONFIRMED</p>
            <h2 className="nf-display mt-6 max-w-[590px] text-[clamp(3rem,7vw,6.5rem)] font-semibold uppercase leading-[0.87] tracking-[-0.07em]">YOUR SPACE TO GET STRONGER.</h2>
          </Reveal>
          <Reveal className="lg:pb-1 lg:pl-14">
            <p className="max-w-lg text-[13px] leading-7 text-[#68685e]">Every training day has its own rhythm. Find a space that helps you focus on yours.</p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-9 lg:mt-16 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
          <div className="relative">
            <ImageReveal image={gymContent.facilities[0].image} sizes="(max-width: 1024px) 100vw, 60vw" className="group aspect-[1.05] sm:aspect-[1.38] lg:aspect-[1.2]" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/75 to-transparent p-5 pt-20 text-white sm:p-7 sm:pt-28"><div><p className="text-[8px] tracking-[0.2em] text-nf-olive">01 / TRAIN WITH INTENT</p><p className="nf-display mt-2 text-3xl font-semibold uppercase tracking-[-0.05em]">STRENGTH</p></div><ArrowUpRight className="mb-1 size-5" /></div>
          </div>

          <div className="flex flex-col justify-between">
            <div>{gymContent.facilities.slice(1).map((facility, index) => <Reveal key={facility.name} delay={index * 0.07}>
              <article className="nf-facility-row group grid grid-cols-[82px_1fr_auto] items-center gap-3 border-b border-[#cbcabe] py-5 transition-transform duration-300 hover:-translate-y-0.5 sm:grid-cols-[118px_1fr_auto] sm:gap-6 sm:py-6">
                <div className="relative aspect-square overflow-hidden bg-[#d8d7ca]"><ImageReveal image={facility.image} sizes="(max-width: 640px) 82px, 118px" className="h-full w-full" /><span className="absolute inset-0 bg-black/5" /></div>
                <div><p className="text-[8px] tracking-[0.17em] text-[#777968]">0{index + 2} / TRAIN YOUR WAY</p><h3 className="nf-display mt-2 text-xl font-semibold uppercase tracking-[-0.04em] transition-colors group-hover:text-[#68694e] sm:text-[1.55rem]">{facility.name}</h3><p className="mt-1.5 text-[11px] text-[#76766c]">{facility.description}</p></div>
                <ArrowUpRight className="size-4 text-[#777958] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </article>
            </Reveal>)}</div>
            <p className="mt-8 border-l-2 border-[#8b8c67] pl-4 text-[10px] leading-5 text-[#77776c]">{gymContent.photoNotice}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

