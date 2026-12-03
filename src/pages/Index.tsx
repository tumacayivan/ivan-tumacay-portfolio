import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import SkillsMarquee from "@/components/SkillsMarquee";
import ServicesSection from "@/components/ServicesSection";
import ExperienceSection from "@/components/ExperienceSection";
import PortfolioSection from "@/components/PortfolioSection";
import SoftwarePortfolioSection from "@/components/SoftwarePortfolioSection";
import EducationSection from "@/components/EducationSection";
import WhySection from "@/components/WhySection";
import FooterSection from "@/components/FooterSection";
import SectionNav from "@/components/scroll/SectionNav";
import ScrollFX from "@/components/scroll/ScrollFX";

const Index = () => {
  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground selection:bg-primary/30 selection:text-foreground">
      <a
        href="#main"
        onClick={(e) => {
          // Move keyboard focus past the navigation, not just the scroll position
          e.preventDefault();
          const main = document.getElementById("main");
          main?.focus({ preventScroll: true });
          main?.scrollIntoView();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:border focus:border-primary focus:bg-primary focus:px-4 focus:py-3 focus:font-mono focus:text-xs focus:font-bold focus:uppercase focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Navbar />
      <SectionNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <HeroSection />
        <SkillsMarquee />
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
