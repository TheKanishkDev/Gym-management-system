import { gymContent } from "@/content/gym";
import { ImageReveal } from "./image-reveal";
import { Reveal } from "./reveal";

export function CommunitySection() {
  const community = gymContent.community;

  return (
    <section className="nf-section bg-[#eae9df] text-[#181914]">
      <div className="mx-auto max-w-[1600px] px-5 py-20 sm:px-8 sm:py-28 lg:px-14 lg:py-36">
        <div className="grid gap-10 lg:grid-cols-[0.83fr_1.17fr] lg:items-center lg:gap-16">
          <Reveal>
            <p className="nf-eyebrow text-[#686a4e]"><span className="h-px w-8 bg-[#777958]" />{community.eyebrow}</p>
            <h2 className="nf-display mt-6 max-w-[580px] text-[clamp(3rem,7vw,6.3rem)] font-semibold uppercase leading-[0.86] tracking-[-0.07em]">{community.title}</h2>
            <p className="mt-6 max-w-[390px] text-[13px] leading-6 text-[#6b6b60]">{community.copy}</p>
          </Reveal>
          <div className="grid gap-3 sm:grid-cols-[1.15fr_0.85fr] sm:items-center sm:gap-5">
            <ImageReveal image={community.image} sizes="(max-width: 640px) 100vw, 52vw" className="group aspect-[1.12] sm:aspect-[0.98]" />
            <Reveal className="divide-y divide-[#c9c8bc] border-y border-[#c9c8bc]">
              {gymContent.testimonials.map((testimonial, index) => <figure key={testimonial.byline + index} className="py-5 sm:py-6">
                <p className="text-[7px] font-medium tracking-[0.18em] text-[#838372]">{testimonial.byline}</p>
                <blockquote className="nf-display mt-3 text-[clamp(1.15rem,3vw,1.7rem)] leading-[1.15] tracking-[-0.035em] text-[#33342c]">“{testimonial.quote}”</blockquote>
                <figcaption className="mt-3 text-[7px] tracking-[0.15em] text-[#888879]">SAMPLE COPY — REPLACE WITH VERIFIED MEMBER STORIES</figcaption>
              </figure>)}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

