import { AboutSection } from "./components/about-section";
import { CinematicIntro } from "./components/cinematic-intro";
import { CommunitySection } from "./components/community-section";
import { ContactSection } from "./components/contact-section";
import { EquipmentShowcase } from "./components/equipment-showcase";
import { ExperienceSection } from "./components/experience-section";
import { FacilitiesSection } from "./components/facilities-section";
import { FinalCTA } from "./components/final-cta";
import { Footer } from "./components/footer";
import { Gallery } from "./components/gallery";
import { Hero } from "./components/hero";
import { MembershipSection } from "./components/membership-section";
import { TrainerSection } from "./components/trainer-section";
import { WhySection } from "./components/why-section";

export function PublicSite() {
  return (
    <main className="nf-site overflow-x-clip bg-[#10110e] text-white">
      <CinematicIntro />
      <Hero />
      <AboutSection />
      <ExperienceSection />
      <FacilitiesSection />
      <EquipmentShowcase />
      <Gallery />
      <TrainerSection />
      <MembershipSection />
      <WhySection />
      <CommunitySection />
      <FinalCTA />
      <ContactSection />
      <Footer />
    </main>
  );
}

