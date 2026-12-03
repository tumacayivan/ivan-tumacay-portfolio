import Navbar from "@/components/Navbar";
import BackgroundMusic from "@/components/BackgroundMusic";
import ControlsNotice from "@/components/ControlsNotice";
import IntroSequence from "@/components/drift/IntroSequence";
import SceneCut from "@/components/drift/SceneCut";
import DriftHUD from "@/components/drift/DriftHUD";
import CarPass from "@/components/drift/CarPass";
import SectionNav from "@/components/drift/SectionNav";
import ScrollFX from "@/components/drift/ScrollFX";
import PitStopSection from "@/components/PitStopSection";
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
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-3 focus:rounded-md focus:bg-drift focus:text-on-drift focus:font-hud focus:font-bold focus:uppercase focus:tracking-[0.14em] focus:text-[12px]"
      >
        Skip to content
      </a>
      <IntroSequence />
      <SceneCut />
      <BackgroundMusic />
      <ControlsNotice />
      <DriftHUD />
      <Navbar />
      <SectionNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <HeroSection />
        <SubjectProfileSection />
        <SkillsMarquee />
        <CarPass variant="rivalA" direction="right" label="Next · the private build" />
        <TradingBotsSection />
        <PortfolioSection />
        <CarPass variant="rivalB" direction="left" label="Next · what I can run for you" />
        <ServicesSection />
        <PitStopSection />
        <EducationSection />
        <ExperienceSection />
        <SoftwarePortfolioSection />
        <CarPass variant="lead" direction="right" label="Last corner" />
        <WhySection />
      </main>
      <FooterSection />
      <ScrollFX />
    </div>
  );
};

export default Index;
