import Navbar from "@/components/Navbar";
import BackgroundMusic from "@/components/BackgroundMusic";
import ControlsNotice from "@/components/ControlsNotice";
import SectionNav from "@/components/dossier/SectionNav";
import ScrollFX from "@/components/dossier/ScrollFX";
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
    <div className="min-h-screen bg-background">
      <a
        href="#main"
        onClick={(e) => {
          // Move keyboard focus past the navigation, not just the scroll position
          e.preventDefault();
          const main = document.getElementById("main");
          main?.focus({ preventScroll: true });
          main?.scrollIntoView();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-3 focus:border focus:border-[hsl(var(--accent-red-deep))] focus:bg-[hsl(var(--accent-red))] focus:text-[hsl(var(--on-red))] focus:font-blackops focus:uppercase focus:tracking-[0.2em] focus:text-[15px]"
      >
        Skip to content
      </a>
      <BackgroundMusic />
      <ControlsNotice />
      <Navbar />
      <SectionNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <HeroSection />
        <SubjectProfileSection />
        <SkillsMarquee />
        <TradingBotsSection />
        <PortfolioSection />
        <ServicesSection />
        <EducationSection />
        <ExperienceSection />
        <SoftwarePortfolioSection />
        <div id="why">
          <WhySection />
        </div>
      </main>
      <FooterSection />
      <ScrollFX />
    </div>
  );
};

export default Index;
