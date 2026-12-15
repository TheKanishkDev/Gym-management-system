import { ArrowUpRight, MapPin, MessageCircle, Phone, Clock3 } from "lucide-react";
import { gymContent } from "@/content/gym";
import { Reveal } from "./reveal";

export function ContactSection() {
  const contact = gymContent.contact;

  return (
    <section id="contact" className="nf-section bg-[#eae9df] text-[#181914]">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20 lg:px-14 lg:py-24">
        <Reveal>
          <p className="nf-eyebrow text-[#686a4e]"><span className="h-px w-8 bg-[#777958]" />COME BY WHEN YOU’RE READY</p>
          <h2 className="nf-display mt-6 text-[clamp(2.7rem,6vw,5rem)] font-semibold uppercase leading-[0.88] tracking-[-0.065em]">FIND YOUR WAY IN.</h2>
          <p className="mt-5 max-w-[360px] text-[12px] leading-6 text-[#69695f]">Location and contact details will be added as soon as they’re confirmed.</p>
          {contact.mapUrl ? <a href={contact.mapUrl} target="_blank" rel="noreferrer" className="nf-text-link mt-7 inline-flex items-center gap-2 border-b border-[#999a87] pb-2 text-[8px] font-semibold tracking-[0.15em] hover:border-[#535535]">OPEN MAP <ArrowUpRight className="size-3.5" /></a> : <p className="mt-7 inline-flex items-center gap-2 border-b border-[#c9c8bc] pb-2 text-[8px] font-semibold tracking-[0.15em] text-[#77776c]"><MapPin className="size-3.5" />{contact.mapLabel.toUpperCase()}</p>}
        </Reveal>

        <div className="grid gap-px bg-[#c9c8bc] sm:grid-cols-2">
          {[
            { label: "LOCATION", value: contact.address, icon: <MapPin className="size-4" /> },
            { label: "PHONE", value: contact.phone, icon: <Phone className="size-4" /> },
            { label: "WHATSAPP", value: contact.whatsapp, icon: <MessageCircle className="size-4" /> },
            { label: "OPENING HOURS", value: contact.hours, icon: <Clock3 className="size-4" /> },
          ].map((item, index) => <Reveal key={item.label} delay={index * 0.035}>
            <article className="nf-contact-item group min-h-[128px] bg-[#eae9df] p-5 transition-colors hover:bg-[#dfded2] sm:min-h-[150px] sm:p-6">
              <p className="flex items-center gap-2 text-[8px] tracking-[0.17em] text-[#77776b]"><span className="text-[#747553]">{item.icon}</span>{item.label}</p>
              <p className="nf-display mt-5 text-lg font-medium tracking-[-0.02em] text-[#35362d] transition-colors group-hover:text-[#68694e]">{item.value}</p>
            </article>
          </Reveal>)}
        </div>
      </div>
    </section>
  );
}

