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

const half = Math.ceil(allSkills.length / 2);
const rows = [allSkills.slice(0, half), allSkills.slice(half)];

/** Most the manifest lines shear, in degrees, at full scroll speed. */
const MAX_SHEAR = 4;

/**
 * PAYLOAD — what is in the hold.
 *
 * Two counter-drifting manifest lines, set in the telemetry face, running
 * at walking pace. Hover or focus holds them still. Scrolling pushes the
 * two lines apart like cargo under thrust, and the hold shears with the
 * speed of the scroll before it settles again.
 */
const SkillsMarquee = () => {
  const root = useRef<HTMLElement>(null);
  const shear = useRef<HTMLDivElement>(null);
  const lines = useRef<(HTMLDivElement | null)[]>([]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.any, () => {
        lines.current.forEach((line, r) => {
          if (!line) return;
          gsap.fromTo(
            line,
            { xPercent: r === 0 ? 3 : -3 },
            {
              xPercent: r === 0 ? -3 : 3,
              ease: "none",
              scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.8 },
            },
          );
        });

        const setShear = gsap.quickTo(shear.current, "skewX", { duration: 0.7, ease: "power3.out" });
        let settle: gsap.core.Tween | undefined;
        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            setShear(gsap.utils.clamp(-MAX_SHEAR, MAX_SHEAR, self.getVelocity() / -500));
            settle?.kill();
            settle = gsap.delayedCall(0.15, () => setShear(0));
          },
        });
        return () => settle?.kill();
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="Skills" className="relative py-10 sm:py-14 overflow-hidden">
      <div className="gutter mb-5 flex items-center gap-4">
        <span className="tele-label">Payload manifest</span>
        <span aria-hidden className="h-px flex-1 bg-rule/10" />
        <span className="font-tele text-xs tracking-[0.2em] uppercase text-ice-dim">{allSkills.length} items</span>
      </div>

      <div className="marquee-container border-y border-rule/10">
        <div ref={shear}>
          {rows.map((row, r) => (
            <div
              key={r}
              className={`relative overflow-hidden ${r === 1 ? "border-t border-rule/10 bg-hull/40" : ""}`}
            >
              {/* Wider than the row, so the scroll drift never shows an empty edge */}
              <div
                ref={(el) => {
                  lines.current[r] = el;
                }}
                className="-mx-[6%]"
              >
                <div className={`flex w-max ${r === 0 ? "animate-marquee-left" : "animate-marquee-right"}`}>
                  {[...row, ...row, ...row, ...row].map(({ icon: Icon, label }, i) => (
                    <span
                      key={`${label}-${i}`}
                      aria-hidden={i >= row.length}
                      className="flex items-center gap-3.5 px-6 sm:px-9 py-4 shrink-0"
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${r === 0 ? "text-gold" : "text-signal"}`} aria-hidden />
                      <span
                        className={`font-tele text-sm sm:text-base tracking-[0.16em] uppercase whitespace-nowrap ${
                          r === 0 ? "text-ice" : "text-ice-dim"
                        }`}
                      >
                        {label}
                      </span>
                      <span aria-hidden className="ml-3 sm:ml-5 text-xs text-rule/30">
                        +
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SkillsMarquee;
