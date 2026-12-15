import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { gymContent } from "@/content/gym";

const footerLinks = [["ABOUT", "#about"], ["FACILITIES", "#facilities"], ["GALLERY", "#gallery"], ["MEMBERSHIP", "#membership"]] as const;

export function Footer() {
  return (
    <footer className="bg-[#0d0e0b] text-white">
      <div className="mx-auto max-w-[1600px] px-5 pb-7 pt-12 sm:px-8 sm:pt-16 lg:px-14 lg:pt-20">
        <div className="grid gap-10 border-b border-white/15 pb-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1fr] lg:gap-16 lg:pb-14">
          <div><Link href="/" className="inline-flex items-center gap-3"><span className="grid size-10 place-items-center border border-white/30 text-[10px] tracking-[0.1em] text-nf-olive">{gymContent.monogram}</span><span className="text-xs font-semibold tracking-[0.2em]">{gymContent.name}</span></Link><p className="mt-5 max-w-[320px] text-[11px] leading-6 text-white/45">Train with intent. Find your rhythm. Build a little stronger, one session at a time.</p></div>
          <nav aria-label="Footer navigation" className="grid grid-cols-2 content-start gap-x-4 gap-y-4">{footerLinks.map(([label, href]) => <a key={href} href={href} className="text-[8px] tracking-[0.17em] text-white/60 transition hover:text-nf-olive">{label}</a>)}<Link href="/login" className="inline-flex items-center gap-1 text-[8px] tracking-[0.17em] text-white/60 transition hover:text-nf-olive">SIGN IN <ArrowUpRight className="size-3" /></Link></nav>
          <address className="grid gap-2 not-italic text-[9px] leading-5 text-white/50"><span>{gymContent.contact.address}</span><span>{gymContent.contact.phone}</span><span>{gymContent.contact.whatsapp}</span><span>{gymContent.contact.email}</span><span>{gymContent.contact.hours}</span>{gymContent.contact.mapUrl ? <a href={gymContent.contact.mapUrl} target="_blank" rel="noreferrer" className="transition hover:text-nf-olive">{gymContent.contact.mapLabel} ↗</a> : <span>{gymContent.contact.mapLabel}</span>}{gymContent.contact.instagramUrl ? <a href={gymContent.contact.instagramUrl} target="_blank" rel="noreferrer" className="transition hover:text-nf-olive">{gymContent.contact.instagram} ↗</a> : <span>{gymContent.contact.instagram}</span>}</address>
        </div>
        <div className="flex flex-col gap-3 pt-5 text-[8px] tracking-[0.11em] text-white/35 sm:flex-row sm:items-center sm:justify-between"><span>© {new Date().getFullYear()} {gymContent.name}</span><span className="max-w-xl leading-4">{gymContent.photoNotice}</span><a href="#top" className="shrink-0 transition hover:text-white">BACK TO TOP ↑</a></div>
      </div>
    </footer>
  );
}

