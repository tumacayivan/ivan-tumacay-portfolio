import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUp, ChevronUp, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SECTIONS } from "./sections";
import { useActiveSection } from "./useActiveSection";

const NAV_OFFSET = 72;

/** Scroll so the section's top sits just under the fixed navbar. */
const goToSection = (id: string, reduce: boolean) => {
  const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
  if (id === "top") {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
  window.scrollTo({ top, behavior });
  // Hand keyboard focus to the section so the next Tab continues from there
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
};

/** Shown once the visitor has left the hero, like the gauge cluster. */
const usePastHero = () => {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return past;
};

/**
 * Two ways to move around the page:
 * desktop gets a rail of numbered stops on the right edge, phones and tablets
 * get a pill at the bottom that names the current stop and opens every stop
 * in a sheet. Both include a way back to the start.
 */
const SectionNav = () => {
  const active = useActiveSection();
  const pastHero = usePastHero();
  const reduce = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  const activeIndex = Math.max(0, SECTIONS.findIndex((s) => s.id === active));
  const current = SECTIONS[activeIndex];

  const jump = useCallback(
    (id: string) => {
      setOpen(false);
      goToSection(id, reduce);
    },
    [reduce],
  );

  // Sheet: Escape closes it, focus moves in on open and back to the pill on close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const first = sheetRef.current?.querySelector<HTMLElement>("[data-current='true']") ?? sheetRef.current?.querySelector<HTMLElement>("button");
    first?.focus();
    const pill = pillRef.current;
    return () => {
      window.removeEventListener("keydown", onKey);
      pill?.focus();
    };
  }, [open]);

  return (
    <>
      {/* DESKTOP RAIL */}
      <nav
        aria-label="Page sections"
        data-show={pastHero ? "1" : "0"}
        className="hidden lg:flex fixed right-4 xl:right-6 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-1 transition-[opacity,transform] duration-700 ease-[cubic-bezier(.16,1,.3,1)] data-[show='0']:opacity-0 data-[show='0']:translate-x-6 data-[show='0']:pointer-events-none"
      >
        {SECTIONS.map((s, i) => {
          const isActive = s.id === active;
          return (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={(e) => {
                e.preventDefault();
                jump(s.id);
              }}
              aria-current={isActive ? "location" : undefined}
              tabIndex={pastHero ? 0 : -1}
              className="group relative flex items-center gap-3 py-1.5 pl-3 outline-none"
            >
              <span
                className={`font-hud text-[10px] font-semibold uppercase tracking-[0.18em] whitespace-nowrap rounded-sm px-2 py-1 bg-[hsl(var(--asphalt)/0.92)] backdrop-blur-md border border-line/10 transition-all duration-300 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 ${
                  isActive ? "text-ink" : "text-ink-dim"
                }`}
              >
                <span className="text-drift mr-1.5 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                {s.label}
              </span>
              <span
                aria-hidden
                className={`block rounded-full transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-hud ${
                  isActive ? "w-2.5 h-6 bg-drift shadow-[0_0_14px_hsl(var(--drift)/0.7)]" : "w-2 h-2 bg-line/30 group-hover:bg-ink"
                }`}
              />
            </a>
          );
        })}
        <button
          type="button"
          onClick={() => jump("top")}
          tabIndex={pastHero ? 0 : -1}
          className="mt-3 icon-btn !w-9 !h-9 !p-0 justify-center"
          aria-label="Back to the start"
          title="Back to the start"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </nav>

      {/* PHONE + TABLET PILL */}
      <div
        data-show={pastHero ? "1" : "0"}
        className="lg:hidden fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center pointer-events-none transition-[opacity,transform] duration-500 ease-[cubic-bezier(.16,1,.3,1)] data-[show='0']:opacity-0 data-[show='0']:translate-y-6"
      >
        <button
          ref={pillRef}
          type="button"
          onClick={() => setOpen(true)}
          tabIndex={pastHero ? 0 : -1}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`Sections: now at ${current.label}. Open the list of sections`}
          className="pointer-events-auto relative flex items-center gap-3 min-h-[48px] pl-4 pr-3 rounded-full bg-[hsl(var(--asphalt)/0.92)] backdrop-blur-xl border border-line/15 shadow-[0_18px_40px_-16px_hsl(var(--shadow))] overflow-hidden"
        >
          <motion.span
            aria-hidden
            className="absolute left-0 bottom-0 h-[2px] w-full origin-left bg-gradient-to-r from-hud via-drift to-sign"
            style={{ scaleX: progress }}
          />
          <span className="font-hud text-[11px] font-bold tabular-nums text-drift">
            {String(activeIndex + 1).padStart(2, "0")}
            <span className="text-ink-dim">/{SECTIONS.length}</span>
          </span>
          <span className="font-hud text-[12px] font-semibold uppercase tracking-[0.16em] text-ink max-w-[46vw] truncate">
            {current.label}
          </span>
          <span className="flex items-center justify-center w-7 h-7 rounded-full bg-drift text-on-drift">
            <ChevronUp className="w-4 h-4" />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            key="sheet"
            className="lg:hidden fixed inset-0 z-[60] flex items-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
          >
            <button
              type="button"
              aria-label="Close the list of sections"
              className="absolute inset-0 bg-[hsl(var(--void)/0.6)] backdrop-blur-sm"
              onClick={() => setOpen(false)}
              tabIndex={-1}
            />
            <motion.div
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-label="Jump to a section"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 38 }}
              className="relative w-full max-h-[80svh] overflow-y-auto rounded-t-2xl bg-[hsl(var(--asphalt))] border-t border-line/15 pb-[max(1rem,env(safe-area-inset-bottom))]"
            >
              <div className="sticky top-0 flex items-center justify-between px-5 pt-3 pb-3 bg-[hsl(var(--asphalt))] border-b border-line/10">
                <span aria-hidden className="absolute left-1/2 -translate-x-1/2 top-1.5 w-10 h-1 rounded-full bg-line/25" />
                <span className="hud-label mt-2">Jump to</span>
                <button type="button" onClick={() => setOpen(false)} className="icon-btn mt-2" aria-label="Close">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="px-3 py-2">
                {SECTIONS.map((s, i) => {
                  const isActive = s.id === active;
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        data-current={isActive ? "true" : "false"}
                        aria-current={isActive ? "location" : undefined}
                        onClick={() => jump(s.id)}
                        className={`w-full flex items-center gap-4 min-h-[52px] px-3 rounded-lg text-left transition-colors ${
                          isActive ? "bg-drift/15 text-ink" : "text-ink/85 hover:bg-line/5"
                        }`}
                      >
                        <span className={`font-hud text-[12px] font-bold tabular-nums ${isActive ? "text-drift" : "text-ink-dim"}`}>
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="flex-1 font-display text-xl uppercase leading-none">{s.label}</span>
                        <span className="neon-kanji text-sm" aria-hidden>
                          {s.kanji}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="px-5 pt-2">
                <button type="button" onClick={() => jump("top")} className="btn-ghost w-full justify-center">
                  <span className="flex items-center gap-2">
                    <ArrowUp className="w-4 h-4" /> Back to the start
                  </span>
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
