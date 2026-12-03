import {
  Mail, Headphones, Share2, Palette, Video, FileText, Target,
  ShoppingCart, Megaphone, Building2, Calculator, Wrench,
  PenTool, Camera, Users, Laptop, ClipboardList, UserCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useRef } from "react";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";

interface Skill {
  icon: LucideIcon;
  label: string;
}

const allSkills: Skill[] = [
  { icon: Mail, label: "Email Management" },
  { icon: Headphones, label: "Customer Support" },
  { icon: Share2, label: "Social Media" },
  { icon: Palette, label: "Graphics Design" },
  { icon: Video, label: "Video Editing" },
  { icon: FileText, label: "Content Management" },
  { icon: Target, label: "Lead Generation" },
  { icon: ShoppingCart, label: "E-Commerce" },
  { icon: Megaphone, label: "Digital Marketing" },
  { icon: Building2, label: "Real Estate VA" },
  { icon: Calculator, label: "Bookkeeping" },
  { icon: Wrench, label: "Technical Support" },
  { icon: Laptop, label: "WordPress Management" },
  { icon: PenTool, label: "Brand Design" },
  { icon: Camera, label: "Multimedia Production" },
  { icon: Users, label: "Community Management" },
  { icon: ClipboardList, label: "Project Management" },
  { icon: UserCheck, label: "Executive Assistant" },
];

const SkillPill = ({ icon: Icon, label, idx }: Skill & { idx: number }) => (
  <div className="flex items-center gap-2 px-4 py-2 bg-paper border-2 border-ink shrink-0 relative">
    <span className="font-courier text-[9px] tracking-widest text-ink-brown border-r border-ink pr-2">
      {String(idx).padStart(3, "0")}
    </span>
    <Icon className="w-4 h-4 text-stamp-red shrink-0" />
    <span className="font-blackops text-[11px] sm:text-xs text-ink whitespace-nowrap uppercase tracking-[0.12em]">
      {label}
    </span>
  </div>
);

/** Most the ticker tape leans, in degrees, at full scroll speed. */
const MAX_LEAN = 4;

/**
 * The intel ticker runs on its own. Scrolling the page pulls the tape one way
 * and its header and footer lines the other, and the tape leans with the
 * speed of the scroll before settling flat on the desk again.
 */
const SkillsMarquee = () => {
  const doubled = [...allSkills, ...allSkills];
  const root = useRef<HTMLElement>(null);
  const header = useRef<HTMLDivElement>(null);
  const footer = useRef<HTMLDivElement>(null);
  const tape = useRef<HTMLDivElement>(null);
  const lean = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.any, () => {
        const range = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6 };
        // The tape only ever slides left, so its leading edge never shows a gap
        gsap.fromTo(tape.current, { xPercent: 0 }, { xPercent: -6, ease: "none", scrollTrigger: { ...range } });
        gsap.fromTo([header.current, footer.current], { xPercent: -3 }, { xPercent: 3, ease: "none", scrollTrigger: { ...range } });

        const setLean = gsap.quickTo(lean.current, "skewX", { duration: 0.5, ease: "power3.out" });
        let settle: gsap.core.Tween | undefined;
        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            setLean(gsap.utils.clamp(-MAX_LEAN, MAX_LEAN, self.getVelocity() / -500));
            settle?.kill();
            settle = gsap.delayedCall(0.15, () => setLean(0));
          },
        });
        return () => settle?.kill();
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative py-10 sm:py-14 overflow-hidden border-y-4 border-double border-ink bg-paper-beige paper-grain">
      <div ref={header} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="status-pulse" />
          <span className="font-blackops text-xs sm:text-sm tracking-[0.28em] text-stamp-red uppercase">
            INTEL TICKER - OPERATIONAL CAPABILITIES STREAM
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-3 font-courier text-[10px] text-ink-brown tracking-widest">
          <span>FREQ 19.875 MHz</span>
          <span className="diag-stripes-red w-12 h-2 inline-block" />
        </div>
      </div>

      <div className="marquee-container">
        <div ref={lean}>
          <div ref={tape}>
            <div className="flex gap-3 animate-marquee-left" style={{ width: "max-content" }}>
              {doubled.map((skill, i) => (
                <SkillPill key={`${skill.label}-${i}`} {...skill} idx={(i % allSkills.length) + 1} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div ref={footer} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 mt-6 flex items-center justify-between font-courier text-[10px] text-ink-brown tracking-widest">
        <span>TRANSMISSION OPEN</span>
        <span>SIGNAL VERIFIED - NO BREAK</span>
      </div>
    </section>
  );
};

export default SkillsMarquee;
