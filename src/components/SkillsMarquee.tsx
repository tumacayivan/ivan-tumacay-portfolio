import {
  Mail, Headphones, Share2, Palette, Video, FileText, Target,
  ShoppingCart, Megaphone, Building2, Calculator, Wrench,
  PenTool, Camera, Users, Laptop, ClipboardList, UserCheck, Radio,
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
  <div className="flex items-center gap-2 px-4 py-2.5 bg-[hsl(var(--surface-1))] border border-[hsl(var(--accent-red)/0.45)] shrink-0 relative hover:border-[hsl(var(--accent-red))] hover:bg-[hsl(var(--surface-3))] transition-colors group">
    <span className="font-courier text-[10px] tracking-[0.25em] text-[hsl(var(--accent-red))] border-r border-[hsl(var(--accent-red)/0.4)] pr-2">
      {String(idx).padStart(3, "0")}
    </span>
    <Icon className="w-4 h-4 text-[hsl(var(--accent-red))] shrink-0 group-hover:text-[hsl(var(--accent-red-bright))] transition-colors" />
    <span className="font-blackops text-[14px] sm:text-[15px] text-[hsl(var(--ink-charcoal))] whitespace-nowrap uppercase tracking-[0.16em]">
      {label}
    </span>
  </div>
);

/** Most the ticker leans, in degrees, at full scroll speed. */
const MAX_LEAN = 6;

/**
 * The intel ticker. Scrolling slides the tape against its header and footer
 * strips, and the tape leans with the speed of the scroll like paper pulled
 * through a printer, then settles flat when the page stops.
 */
const SkillsMarquee = () => {
  const doubled = [...allSkills, ...allSkills];
  const root = useRef<HTMLElement>(null);
  const tape = useRef<HTMLDivElement>(null);
  const lean = useRef<HTMLDivElement>(null);
  const strips = useRef<(HTMLDivElement | null)[]>([]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.any, () => {
        const scrub = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6 };
        gsap.fromTo(tape.current, { xPercent: 4 }, { xPercent: -4, ease: "none", scrollTrigger: scrub });
        strips.current.forEach((strip) => {
          if (strip) gsap.fromTo(strip, { xPercent: -1.5 }, { xPercent: 1.5, ease: "none", scrollTrigger: scrub });
        });

        const setLean = gsap.quickTo(lean.current, "skewX", { duration: 0.6, ease: "power3.out" });
        let settle: gsap.core.Tween | undefined;
        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            setLean(gsap.utils.clamp(-MAX_LEAN, MAX_LEAN, self.getVelocity() / -400));
            settle?.kill();
            settle = gsap.delayedCall(0.15, () => setLean(0));
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="Skills" className="relative py-10 sm:py-14 overflow-hidden border-y border-[hsl(var(--accent-red)/0.3)] bg-[hsl(var(--surface-1))] paper-grain">
      {/* Subtle scan grid */}
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--accent-red)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--accent-red)) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div ref={(el) => { strips.current[0] = el; }} className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 flex items-center justify-between mb-6 relative">
        <div className="flex items-center gap-3">
          <span className="status-pulse" />
          <span className="font-blackops text-base sm:text-lg tracking-[0.28em] text-[hsl(var(--ink-charcoal))] uppercase">
            INTEL TICKER · OPERATIONAL CAPABILITIES STREAM
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-3 font-courier text-[12px] text-[hsl(var(--accent-red))] tracking-[0.28em]">
          <Radio className="w-3.5 h-3.5 animate-pulse-classified" />
          <span>FREQ 19.875 MHz</span>
          <span className="diag-stripes-red w-12 h-2 inline-block" />
          <span>LIVE</span>
        </div>
      </div>

      <div className="marquee-container relative">
        {/* Edge fades */}
        <div className="absolute left-0 top-0 bottom-0 w-32 z-10 pointer-events-none bg-gradient-to-r from-[hsl(var(--surface-1))] to-transparent" />
        <div className="absolute right-0 top-0 bottom-0 w-32 z-10 pointer-events-none bg-gradient-to-l from-[hsl(var(--surface-1))] to-transparent" />

        <div ref={tape}>
          <div ref={lean}>
            <div className="flex gap-3 animate-marquee-left" style={{ width: "max-content" }}>
              {doubled.map((skill, i) => (
                <SkillPill key={`${skill.label}-${i}`} {...skill} idx={(i % allSkills.length) + 1} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div ref={(el) => { strips.current[1] = el; }} className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 mt-6 flex items-center justify-between font-courier text-[11px] text-[hsl(var(--ink-brown))] tracking-[0.32em] uppercase relative">
        <span>◉ TRANSMISSION OPEN</span>
        <span className="text-[hsl(var(--accent-red))]">SIGNAL VERIFIED · NO BREAK</span>
      </div>
    </section>
  );
};

export default SkillsMarquee;
