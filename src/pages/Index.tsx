import Navbar from "@/components/Navbar";
import BackgroundMusic from "@/components/BackgroundMusic";
import ControlsNotice from "@/components/ControlsNotice";
import IntroSequence from "@/components/transit/IntroSequence";
import Warp from "@/components/transit/Warp";
import MissionHUD from "@/components/transit/MissionHUD";
import DockingRing from "@/components/transit/DockingRing";
import SectionNav from "@/components/transit/SectionNav";
import ScrollFX from "@/components/transit/ScrollFX";
import HeroSection from "@/components/HeroSection";
import SubjectProfileSection from "@/components/SubjectProfileSection";
import SkillsMarquee from "@/components/SkillsMarquee";
import TradingBotsSection from "@/components/TradingBotsSection";
import ServicesSection from "@/components/ServicesSection";
import ExperienceSection from "@/components/ExperienceSection";
import PortfolioSection from "@/components/PortfolioSection";
import SoftwarePortfolioSection from "@/components/SoftwarePortfolioSection";
import EducationSection from "@/components/EducationSection";
import WhySection from "@/components/WhySection";
import FooterSection from "@/components/FooterSection";

/**
 * MISSION 001 — departure, the long transit, the worlds visited, and
 * what he brings home. The docking rings are the seams between them.
 */
const Index = () => {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <a
        href="#main"
        onClick={(e) => {
          // Move keyboard focus past the navigation, not just the scroll position
          e.preventDefault();
          const main = document.getElementById("main");
          main?.focus({ preventScroll: true });
          main?.scrollIntoView();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-3 focus:bg-gold focus:text-on-gold focus:font-tele focus:font-semibold focus:uppercase focus:tracking-[0.18em] focus:text-xs"
      >
        Skip to content
      </a>
      <IntroSequence />
      <Warp />
      <BackgroundMusic />
      <ControlsNotice />
      <MissionHUD />
      <Navbar />
      <SectionNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <HeroSection />
        <SubjectProfileSection />
        <SkillsMarquee />
        <DockingRing label="Instrument bay ahead" />
        <TradingBotsSection />
        <PortfolioSection />
        <DockingRing label="Capability" />
        <ServicesSection />
        <EducationSection />
        <ExperienceSection />
        <DockingRing label="Survey" />
        <SoftwarePortfolioSection />
        <WhySection />
      </main>
      <FooterSection />
      <ScrollFX />
    </div>
  );
};

export default Index;
