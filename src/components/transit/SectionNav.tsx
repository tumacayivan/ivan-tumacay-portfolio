import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUp, ChevronUp, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SCENES } from "./sections";
import { useActiveSection } from "./useActiveSection";

/** Height of the fixed navbar right now (64px on phones, 72px from sm, plus its hairline). */
const navbarHeight = () => document.querySelector<HTMLElement>("[data-navbar]")?.offsetHeight ?? 72;

/** Move so the scene's top sits just under the fixed navbar, and hand it keyboard focus. */
const goToScene = (id: string, reduce: boolean) => {
  const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
  if (id === SCENES[0].id) {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - navbarHeight();
  window.scrollTo({ top, behavior });
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
};

/** True once the visitor is 60% of a screen past departure, like the mission clock. */
const usePastDeparture = () => {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return past;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * COURSE PLOTTER — every stage of the mission, one move away.
 *
 * Desktop gets a column of trajectory ticks on the right edge of the frame
 * (the mission clock keeps the bottom-left corner). Phones and tablets get a
 * readout in the bottom-left that names the current stage and opens the
 * whole flight plan in a sheet. Both can return to departure.
 */
const SectionNav = () => {
  const active = useActiveSection();
  const past = usePastDeparture();
  const reduce = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll();
  const traverse = useSpring(scrollYProgress, { stiffness: 90, damping: 30, mass: 0.4 });

  const activeIndex = Math.max(0, SCENES.findIndex((s) => s.id === active));
  const current = SCENES[activeIndex];

  const jump = useCallback(
    (id: string) => {
      setOpen(false);
      goToScene(id, reduce);
    },
    [reduce],
  );

  // Sheet: Escape closes it, focus moves in on open and back to the readout on close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const sheet = sheetRef.current;
    (sheet?.querySelector<HTMLElement>("[aria-current='location']") ?? sheet?.querySelector<HTMLElement>("button"))?.focus();
    const pill = pillRef.current;
    return () => {
      window.removeEventListener("keydown", onKey);
      pill?.focus();
    };
  }, [open]);

  return (
    <>
      {/* DESKTOP: trajectory ticks on the right edge, set high so the pre-flight notice and music control keep the lower corner */}
      <nav
        aria-label="Page sections"
        data-show={past ? "1" : "0"}
        className="hidden lg:flex fixed right-3 xl:right-5 top-[max(6rem,calc(50%-16rem))] z-40 flex-col items-end transition-[opacity,transform] duration-1000 ease-transit data-[show='0']:opacity-0 data-[show='0']:translate-x-6 data-[show='0']:pointer-events-none"
      >
        {/* The flight path the ticks sit on */}
        <span aria-hidden className="absolute right-[5px] top-2 bottom-14 w-px bg-gradient-to-b from-transparent via-rule/15 to-transparent" />
        {SCENES.map((s) => {
          const isActive = s.id === active;
          return (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={(e) => {
                // Handled here, so the warp does not also fire for this link
                e.preventDefault();
                jump(s.id);
              }}
              aria-current={isActive ? "location" : undefined}
              tabIndex={past ? 0 : -1}
              className="group relative flex items-center justify-end gap-3 py-[7px] pl-3 outline-none"
            >
              <span className="absolute right-full mr-1 instrument bg-deep-2/95 backdrop-blur-md px-2.5 py-1.5 font-tele text-xs uppercase tracking-[0.16em] whitespace-nowrap pointer-events-none transition-[opacity,transform] duration-500 ease-transit opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0">
                <span className="text-gold tabular-nums mr-2">{s.stage}</span>
                <span className={isActive ? "text-ice" : "text-ice-dim"}>{s.label}</span>
              </span>
              <span
                aria-hidden
                className={`block transition-all duration-700 ease-transit group-focus-visible:outline group-focus-visible:outline-1 group-focus-visible:outline-offset-4 group-focus-visible:outline-gold ${
                  isActive
                    ? "w-7 h-[2px] bg-gold shadow-[0_0_12px_hsl(var(--gold)/0.7)]"
                    : "w-3 h-px bg-rule/35 group-hover:w-5 group-hover:bg-ice"
                }`}
              />
            </a>
          );
        })}
        <button
          type="button"
          onClick={() => jump(SCENES[0].id)}
          tabIndex={past ? 0 : -1}
          className="icon-btn mt-3 !w-9 !h-9 !min-w-0 !p-0"
          aria-label="Return to departure"
          title="Return to departure"
        >
          <ArrowUp className="w-4 h-4" aria-hidden />
        </button>
      </nav>

      {/* PHONE + TABLET: stage readout in the bottom-left, clear of the music control */}
      <div
        data-show={past ? "1" : "0"}
        className="lg:hidden fixed left-4 sm:left-5 right-[6.5rem] bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex justify-start pointer-events-none transition-[opacity,transform] duration-700 ease-transit data-[show='0']:opacity-0 data-[show='0']:translate-y-6"
      >
        <button
          ref={pillRef}
          type="button"
          onClick={() => setOpen(true)}
          tabIndex={past ? 0 : -1}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`Course: now at stage ${current.stage}, ${current.label}. Open the flight plan`}
          className="pointer-events-auto relative flex items-center gap-3 min-h-[48px] max-w-full pl-3.5 pr-1.5 bg-deep-2/90 backdrop-blur-xl border border-rule/15 shadow-[0_24px_50px_-24px_hsl(var(--shade))] overflow-hidden"
        >
          <motion.span
            aria-hidden
            className="absolute left-0 bottom-0 h-px w-full origin-left bg-gradient-to-r from-signal via-gold to-gold"
            style={{ scaleX: traverse }}
          />
          <span aria-hidden className="w-1.5 h-1.5 shrink-0 rounded-full bg-gold animate-beacon" />
          <span className="font-tele text-xs font-medium tabular-nums text-gold shrink-0">
            {current.stage}
            <span className="text-ice-dim">/{pad(SCENES.length)}</span>
          </span>
          <span className="font-tele text-xs uppercase tracking-[0.16em] text-ice truncate">{current.label}</span>
          <span aria-hidden className="flex items-center justify-center w-9 h-9 shrink-0 bg-gold text-on-gold">
            <ChevronUp className="w-4 h-4" />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            key="flight-plan"
            className="lg:hidden fixed inset-0 z-[60] flex items-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.3 }}
          >
            <button
              type="button"
              aria-label="Close the flight plan"
              className="absolute inset-0 bg-[hsl(var(--void)/0.65)] backdrop-blur-sm"
              onClick={() => setOpen(false)}
              tabIndex={-1}
            />
            <motion.div
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-label="Flight plan: jump to a stage"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={reduce ? { duration: 0 } : { duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="panel relative w-full max-h-[80svh] overflow-y-auto !border-x-0 !border-b-0 pb-[max(1rem,env(safe-area-inset-bottom))]"
            >
              <div className="sticky top-0 z-10 gutter flex items-center justify-between gap-4 py-3.5 bg-hull border-b border-rule/10">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="tele-label">Flight plan</span>
                  <span aria-hidden className="h-px w-6 bg-rule/25" />
                  <span className="font-tele text-xs tracking-[0.2em] uppercase text-ice-dim truncate">Mission 001</span>
                </div>
                <button type="button" onClick={() => setOpen(false)} className="icon-btn shrink-0" aria-label="Close">
                  <X className="w-4 h-4" aria-hidden />
                </button>
              </div>
              <ol className="gutter py-2">
                {SCENES.map((s) => {
                  const isActive = s.id === active;
                  return (
                    <li key={s.id} className="border-b border-rule/10 last:border-b-0">
                      <button
                        type="button"
                        data-id={s.id}
                        aria-current={isActive ? "location" : undefined}
                        onClick={() => jump(s.id)}
                        className={`w-full flex items-center gap-4 min-h-[54px] py-2 text-left transition-colors duration-500 ${
                          isActive ? "text-gold" : "text-ice [@media(hover:hover)]:hover:text-gold"
                        }`}
                      >
                        <span className={`font-tele text-xs tabular-nums w-6 shrink-0 ${isActive ? "text-gold" : "text-ice-dim"}`}>
                          {s.stage}
                        </span>
                        <span className="flex-1 min-w-0 plate text-2xl truncate">{s.label}</span>
                        {isActive ? (
                          <span className="flex items-center gap-2 font-tele text-[0.6875rem] tracking-[0.2em] uppercase text-gold shrink-0">
                            <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-gold animate-beacon" />
                            Here
                          </span>
                        ) : (
                          <span className="font-tele text-[0.6875rem] tracking-[0.2em] uppercase text-ice-dim shrink-0">
                            {s.coord}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="gutter pt-2">
                <button type="button" onClick={() => jump(SCENES[0].id)} className="btn-quiet w-full">
                  <ArrowUp className="w-4 h-4" aria-hidden /> Return to departure
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SectionNav;
