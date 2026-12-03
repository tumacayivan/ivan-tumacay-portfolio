import {
  Bot,
  Building2,
  Calculator,
  Camera,
  ClipboardList,
  Database,
  FileText,
  Headphones,
  Laptop,
  Mail,
  Megaphone,
  Palette,
  PenTool,
  Server,
  Share2,
  ShoppingCart,
  Target,
  UserCheck,
  Users,
  Video,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useRef } from "react";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";

interface Skill {
  icon: LucideIcon;
  label: string;
}

const allSkills: Skill[] = [
  { icon: Server, label: "Full-stack engineering" },
  { icon: Bot, label: "AI automation" },
  { icon: Database, label: "Database systems" },
  { icon: Mail, label: "Inbox command" },
  { icon: Headphones, label: "Client support" },
  { icon: Share2, label: "Social operations" },
  { icon: Palette, label: "Graphic design" },
  { icon: Video, label: "Video editing" },
  { icon: FileText, label: "Content publishing" },
  { icon: Target, label: "Lead generation" },
  { icon: ShoppingCart, label: "E-commerce ops" },
  { icon: Megaphone, label: "Digital marketing" },
  { icon: Building2, label: "Real estate support" },
  { icon: Calculator, label: "Bookkeeping assist" },
  { icon: Wrench, label: "Technical support" },
  { icon: Laptop, label: "WordPress command" },
  { icon: PenTool, label: "Brand systems" },
  { icon: Camera, label: "Multimedia production" },
  { icon: Users, label: "Community management" },
  { icon: ClipboardList, label: "Project coordination" },
  { icon: UserCheck, label: "Executive support" },
];

const SkillPill = ({ icon: Icon, label }: Skill) => (
  <div className="flex shrink-0 items-center gap-3 border border-border/60 bg-card/60 px-5 py-3 transition-colors hover:border-primary/50 hover:bg-surface-hover">
    <Icon className="h-5 w-5 shrink-0 text-primary" />
    <span className="whitespace-nowrap text-sm font-black text-foreground">{label}</span>
  </div>
);

/** Most the capability strip leans, in degrees, at full scroll speed. */
const MAX_LEAN = 5;

/**
 * The capabilities index scrolls on its own. Scrolling the page slides the
 * strip and its index line in opposite directions, and the strip leans with
 * the speed of the scroll before settling flat again.
 */
const SkillsMarquee = () => {
  const doubled = [...allSkills, ...allSkills];
  const root = useRef<HTMLElement>(null);
  const indexLine = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const lean = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.any, () => {
        const range = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6 };
        // The strip only ever slides left, so its leading edge never shows a gap
        gsap.fromTo(strip.current, { xPercent: 0 }, { xPercent: -6, ease: "none", scrollTrigger: { ...range } });
        gsap.fromTo(indexLine.current, { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: { ...range } });

        const setLean = gsap.quickTo(lean.current, "skewX", { duration: 0.5, ease: "power3.out" });
        let settle: gsap.core.Tween | undefined;
        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            setLean(gsap.utils.clamp(-MAX_LEAN, MAX_LEAN, self.getVelocity() / -450));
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
    <section ref={root} className="overflow-hidden border-y border-border/50 bg-background/90 py-5">
      <div ref={indexLine} className="mb-4 flex items-center gap-3 px-5 lg:px-8">
        <span className="h-px flex-1 bg-border/70" />
        <p className="font-mono text-xs font-bold text-muted-foreground">TACTICAL CAPABILITIES INDEX</p>
        <span className="h-px flex-1 bg-border/70" />
      </div>
      <div className="marquee-container">
        <div ref={lean}>
          <div ref={strip}>
            <div className="flex gap-3 animate-marquee-left" style={{ width: "max-content" }}>
              {doubled.map((skill, i) => (
                <SkillPill key={`${skill.label}-${i}`} {...skill} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SkillsMarquee;
