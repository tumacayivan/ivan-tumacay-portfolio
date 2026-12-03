import Navbar from "@/components/Navbar";
import BackgroundMusic from "@/components/BackgroundMusic";
import HeroSection from "@/components/HeroSection";
import SubjectProfileSection from "@/components/SubjectProfileSection";
import SkillsMarquee from "@/components/SkillsMarquee";
import ServicesSection from "@/components/ServicesSection";
import ExperienceSection from "@/components/ExperienceSection";
import PortfolioSection from "@/components/PortfolioSection";
import SoftwarePortfolioSection from "@/components/SoftwarePortfolioSection";
import EducationSection from "@/components/EducationSection";
import WhySection from "@/components/WhySection";
import FooterSection from "@/components/FooterSection";
import ClassifiedEffects from "@/components/ClassifiedEffects";
import SectionDivider from "@/components/SectionDivider";
import SectionNav from "@/components/dossier/SectionNav";
import ScrollFX from "@/components/dossier/ScrollFX";

const Index = () => {
  return (
    <div className="min-h-screen bg-background doc-vignette">
      <a
        href="#main"
        onClick={(e) => {
          // Move keyboard focus past the navigation, not just the scroll position
          e.preventDefault();
          const main = document.getElementById("main");
          main?.focus({ preventScroll: true });
          main?.scrollIntoView();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-3 focus:border-2 focus:border-ink focus:bg-paper focus:text-ink focus:font-blackops focus:uppercase focus:tracking-[0.2em] focus:text-[13px] focus:shadow-[3px_3px_0_hsl(var(--ink-charcoal))]"
      >
        Skip to content
      </a>
      <ClassifiedEffects />
      <BackgroundMusic />
      <Navbar />
      <SectionNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <HeroSection />
        <SectionDivider label="SUBJECT PROFILE" code="SEC-01" />
        <SubjectProfileSection />
        <SectionDivider label="KNOWN SKILL SET" code="SEC-02" />
        <SkillsMarquee />
        <SectionDivider label="TRADING EDUCATION FILE" code="SEC-08" />
        <SectionDivider label="MACHINE LEARNING MODEL FILE" code="SEC-09" />
        <SectionDivider label="WEBSITE CLIENT FILE" code="SEC-09B" />
        <SectionDivider label="CASE FILES" code="SEC-04" />
        <PortfolioSection />
        <SectionDivider label="SERVICES OFFERED" code="SEC-03" />
        <ServicesSection />
        <SectionDivider label="EDUCATION FILE" code="SEC-02" />
        <EducationSection />
        <SectionDivider label="OPERATIONAL HISTORY" code="SEC-05" />
        <ExperienceSection />
        <SectionDivider label="SOFTWARE PROJECTS" code="SEC-07" />
        <SoftwarePortfolioSection />
        <SectionDivider label="WHY THIS SUBJECT" code="SEC-06" />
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
