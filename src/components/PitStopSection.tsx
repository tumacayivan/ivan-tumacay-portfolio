import { useRef } from "react";
import { motion } from "framer-motion";
import { MessageSquare, Hammer, Gauge, KeyRound } from "lucide-react";
import SectionHeading from "./drift/SectionHeading";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";

/**
 * How working together goes, as a pit stop: four stops, in order. Each is
 * what actually happens on a job — no promises about timings that are not
 * mine to make.
 */
const steps = [
  {
    icon: MessageSquare,
    label: "Brief",
    title: "You tell me what needs to exist",
    body: "A call or a message. What the thing has to do, who it is for, what already exists, and what would count as done.",
  },
  {
    icon: Hammer,
    label: "Build",
    title: "I build it where you can watch",
    body: "You get a link that updates as the work lands, so you are never waiting on a reveal and can redirect early.",
  },
  {
    icon: Gauge,
    label: "Test",
    title: "We run it before anyone else does",
    body: "Real content, real devices, real edge cases. Anything that breaks gets fixed before it reaches your customers.",
  },
  {
    icon: KeyRound,
    label: "Handover",
    title: "You get the keys",
    body: "Deployed, with the accounts, the code and a walkthrough of how to run it — yours to keep, whoever maintains it next.",
  },
];

/**
 * On laptops and desktops the four stops become one row that is pinned while
 * the page scrolls, driving it sideways down the pit lane with a plate that
 * tracks the progress. Phones, tablets and reduced-motion visitors keep the
 * plain grid, because the row is only switched on inside gsap.matchMedia().
 */
const PitStopSection = () => {
  const ride = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const lane = useRef<HTMLDivElement>(null);
  const car = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.desktop, () => {
        const row = track.current;
        const wrap = ride.current;
        if (!row || !wrap || !lane.current || !car.current) return;

        // Lay the stops out in one row; matchMedia reverts these inline styles when it no longer applies.
        // Colours stay in classes: GSAP cannot parse CSS-variable colours such as hsl(var(--line) / 0.1).
        const cards = Array.from(row.children) as HTMLElement[];
        const RIDE_CLASSES = ["border", "border-line/10"];
        row.classList.add("!bg-transparent", "!border-0");
        cards.forEach((card) => card.classList.add(...RIDE_CLASSES));
        gsap.set(row, { display: "flex", width: "max-content", gap: 20 });
        gsap.set(cards, { width: "clamp(340px, 38vw, 560px)", flexShrink: 0 });
        gsap.set(lane.current, { display: "block" });

        const distance = () => Math.max(0, row.scrollWidth - wrap.clientWidth);
        const laneTravel = () => Math.max(0, (lane.current?.clientWidth ?? 0) - (car.current?.offsetWidth ?? 0));

        gsap
          .timeline({
            scrollTrigger: {
              trigger: wrap,
              start: "center center",
              end: () => `+=${distance()}`,
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          })
          .to(row, { x: () => -distance(), ease: "none" }, 0)
          .to(car.current, { x: () => laneTravel(), ease: "none" }, 0);

        return () => {
          row.classList.remove("!bg-transparent", "!border-0");
          cards.forEach((card) => card.classList.remove(...RIDE_CLASSES));
        };
      });
    },
    { scope: ride },
  );

  return (
    <section id="process" data-scene="Pit stop" data-kanji="整備" className="relative py-24 sm:py-32 overflow-hidden bg-asphalt-2">
      <div aria-hidden className="absolute inset-x-0 top-0 h-1 livery opacity-70" />

      <div className="gutter relative">
        <SectionHeading kanji="整備" kicker="How it works" title="Four stops in the" accent="pit lane" meta="Brief to handover">
          Every job runs the same way, whether it is a landing page or an enterprise system. You always know which
          stop we are on.
        </SectionHeading>

        <div ref={ride} className="relative">
          <ol ref={track} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-px bg-line/10 border border-line/10">
            {steps.map((step, i) => (
              <motion.li
                key={step.label}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="group relative bg-asphalt-2 p-7 sm:p-8 overflow-hidden"
              >
                {/* The crew light comes on as each stop lands */}
                <motion.span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-hud via-drift to-sign origin-left"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.2 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                />

                <div className="flex items-center justify-between mb-8">
                  <step.icon className="w-6 h-6 text-hud group-hover:text-drift transition-colors" />
                  <span className="font-display text-5xl leading-none text-line/15 tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="hud-label mb-2">{step.label}</div>
                <h3 className="font-hud text-xl font-bold uppercase leading-tight text-ink mb-3">{step.title}</h3>
                <p className="text-ink-dim leading-relaxed">{step.body}</p>
              </motion.li>
            ))}
          </ol>

          {/* Pit lane: only shown while the row is riding */}
          <div ref={lane} aria-hidden className="hidden relative mt-8 h-10">
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-line/15" />
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px [background-image:repeating-linear-gradient(90deg,hsl(var(--line)/0.35)_0_14px,transparent_14px_28px)]" />
            <div className="absolute inset-0 flex items-center justify-between font-hud text-[10px] tracking-[0.2em] uppercase text-ink-dim pointer-events-none">
              <span className="bg-asphalt-2 pr-3">Pit entry</span>
              <span className="bg-asphalt-2 pl-3">Pit exit</span>
            </div>
            <span ref={car} className="plate absolute left-0 top-[3px] w-[62px] h-[34px] text-[9px] z-10">
              <span className="tracking-[0.08em]">東京 26</span>
              <span className="text-[14px] tracking-[0.04em]">IT·01</span>
            </span>
          </div>
        </div>

        <p className="mt-8 text-ink-dim">
          Based in Cavite, Philippines (UTC+8) and working with teams anywhere.{" "}
          <a href="#contact" className="text-drift underline underline-offset-4 decoration-drift/50 hover:decoration-drift">
            Start with a message
          </a>{" "}
          — replies usually land within 24 hours.
        </p>
      </div>
    </section>
  );
};

export default PitStopSection;
