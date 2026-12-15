import { ArrowUpRight } from "lucide-react";
import { gymContent } from "@/content/gym";
import { ImageReveal } from "./image-reveal";
import { Reveal } from "./reveal";

export function AboutSection() {
  const about = gymContent.about;

  return (
    <section id="about" className="nf-section bg-[#eae9df] text-[#181914]">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-20 lg:px-14 lg:py-36">
        <Reveal className="lg:pb-4">
          <p className="nf-eyebrow text-[#67694e]"><span className="h-px w-8 bg-[#777958]" />{about.eyebrow}</p>
          <h2 className="nf-display mt-7 max-w-[560px] text-[clamp(3rem,8vw,7rem)] font-semibold uppercase leading-[0.86] tracking-[-0.07em]">{about.title}</h2>
          <p className="mt-7 max-w-[470px] text-[14px] leading-7 text-[#55564d] sm:text-[15px]">{about.copy}</p>
          <p className="mt-4 max-w-[420px] text-[12px] leading-6 text-[#77796b]">{about.supportingCopy}</p>
          <a href="#experience" className="nf-text-link mt-8 inline-flex items-center gap-2 border-b border-[#999a87] pb-2 text-[9px] font-semibold tracking-[0.15em] text-[#26271f] transition hover:border-[#535535]">FIND YOUR RHYTHM <ArrowUpRight className="size-3.5" /></a>
          <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-3 border-t border-[#c8c7bb] pt-5 sm:max-w-md sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">{about.values.map((value) => <span key={value} className="text-[8px] font-semibold tracking-[0.16em] text-[#666756]">{value}</span>)}</div>
        </Reveal>

        <div className="grid grid-cols-12 items-start gap-3 sm:gap-5">
          <ImageReveal image={about.image} sizes="(max-width: 1024px) 100vw, 60vw" className="group col-span-10 col-start-1 aspect-[1.18] sm:col-span-9 sm:col-start-2" />
          <Reveal className="col-span-5 col-start-7 -mt-10 sm:col-span-4 sm:col-start-8 sm:-mt-20">
            <ImageReveal image={about.detailImage} sizes="(max-width: 640px) 55vw, 32vw" className="group aspect-[0.91]" />
            <p className="mt-3 text-[8px] tracking-[0.17em] text-[#6e6f60]">{about.detailImage.category} <span className="mx-1.5">/</span> {about.detailImage.title.toUpperCase()}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

