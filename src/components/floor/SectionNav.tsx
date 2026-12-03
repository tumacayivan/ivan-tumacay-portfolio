import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUp, BarChart3, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { navOffset } from "./navOffset";
import { SECTIONS } from "./sections";
import { useActiveSection } from "./useActiveSection";

const pad = (n: number) => String(n).padStart(2, "0");

/** Scroll so the section's top sits just under the fixed navbar. */
const goToSection = (id: string, reduce: boolean) => {
  const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
  if (id === "top") {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - navOffset();
  // Long trips cut most of the way, then glide the last screen so the jump stays quick
  const gap = top - window.scrollY;
  if (!reduce && Math.abs(gap) > window.innerHeight * 2.5) {
    window.scrollTo({ top: top - Math.sign(gap) * window.innerHeight, behavior: "auto" });
  }
  window.scrollTo({ top, behavior });
  // Late images or a layout refresh can move the target mid-scroll: correct once when the scroll ends
  const settle = () => {
    window.removeEventListener("scrollend", settle);
    const off = el.getBoundingClientRect().top - navOffset();
    if (Math.abs(off) > 2) window.scrollTo({ top: window.scrollY + off, behavior });
  };
  window.addEventListener("scrollend", settle);
  window.setTimeout(() => window.removeEventListener("scrollend", settle), 2500);
  // Hand keyboard focus to the section so the next Tab continues from there
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
};

/** Shown once the visitor has left the opening bell. */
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
 * The quote board. Desktop gets a price ladder on the right edge: one tick
 * per section, the current one lit gold, the quote sliding out on hover or
 * focus. Phones and tablets get a ticker slip at the bottom that quotes the
 * current section and opens the whole board. Both ring back to the open.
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

  // Sheet: Escape closes it, focus moves in on open and back to the slip on close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const first =
      sheetRef.current?.querySelector<HTMLElement>("[aria-current='location']") ??
      sheetRef.current?.querySelector<HTMLElement>("button");
    first?.focus();
    const pill = pillRef.current;
    return () => {
      window.removeEventListener("keydown", onKey);
      pill?.focus();
    };
  }, [open]);

  return (
    <>
      {/* DESKTOP RAIL — a price ladder down the right edge */}
      <nav
        aria-label="Page sections"
        data-show={pastHero ? "1" : "0"}
        className="hidden lg:flex fixed right-3 xl:right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-end transition-[opacity,transform] duration-500 ease-out data-[show='0']:opacity-0 data-[show='0']:translate-x-6 data-[show='0']:pointer-events-none"
      >
        <span aria-hidden className="mb-2 font-courier text-[9px] font-bold tracking-[0.28em] text-[hsl(var(--accent-red))]">
          IVT
        </span>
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
              className="group relative flex items-center justify-end gap-2 h-7 pl-3 outline-none"
            >
              <span
                className={`flex items-center gap-2 whitespace-nowrap px-2.5 py-1 border bg-[hsl(45_36%_97%)] shadow-[0_12px_24px_-14px_hsl(40_40%_25%/0.45)] transition-all duration-200 opacity-0 translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 ${
                  isActive ? "border-[hsl(var(--accent-red))]" : "border-[hsl(40_18%_32%/0.2)]"
                }`}
              >
                <span className="font-courier text-[10px] tracking-[0.2em] text-[hsl(var(--ink-brown))] tabular-nums">{s.code}</span>
                <span className="font-blackops text-[14px] uppercase tracking-[0.16em] text-[hsl(var(--ink-charcoal))]">{s.label}</span>
                <span className="font-courier text-[11px] font-bold text-[hsl(145_60%_32%)]" aria-hidden>
                  ▲ {pad(i + 1)}
                </span>
              </span>
              <span
                aria-hidden
                className={`block h-[3px] transition-all duration-300 group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-[hsl(var(--accent-red))] ${
                  isActive
                    ? "w-9 bg-[hsl(var(--accent-red-bright))] shadow-[0_0_0_1px_hsl(var(--accent-red)),0_0_14px_hsl(var(--accent-red)/0.6)]"
                    : "w-4 bg-[hsl(40_18%_32%/0.35)] group-hover:w-6 group-hover:bg-[hsl(var(--accent-red))]"
                }`}
              />
            </a>
          );
        })}
        <button
          type="button"
          onClick={() => jump("top")}
          tabIndex={pastHero ? 0 : -1}
          className="mt-3 flex items-center justify-center w-9 h-9 border border-[hsl(var(--accent-red))] bg-[hsl(45_36%_97%)] text-[hsl(var(--accent-red))] hover:bg-[hsl(var(--accent-red))] hover:text-[hsl(40_45%_10%)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent-red))] focus-visible:ring-offset-2 transition-colors"
          aria-label="Back to the opening bell"
          title="Back to the opening bell"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </nav>

      {/* PHONE + TABLET SLIP — side padding keeps it clear of the music button */}
      <div
        data-show={pastHero ? "1" : "0"}
        className="lg:hidden fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-[4.25rem] pointer-events-none transition-[opacity,transform] duration-500 ease-out data-[show='0']:opacity-0 data-[show='0']:translate-y-6"
      >
        <button
          ref={pillRef}
          type="button"
          onClick={() => setOpen(true)}
          tabIndex={pastHero ? 0 : -1}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`Quote board: now at ${current.label}, ${activeIndex + 1} of ${SECTIONS.length}. Open the board`}
          className="pointer-events-auto relative flex items-center gap-3 min-h-[48px] max-w-full pl-3 pr-1.5 border-y-2 border-x border-[hsl(var(--accent-red))] bg-[hsl(45_36%_97%)] shadow-[0_18px_36px_-14px_hsl(40_40%_25%/0.55)] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent-red))] focus-visible:ring-offset-2"
        >
          <motion.span
            aria-hidden
            className="absolute left-0 bottom-0 h-[3px] w-full origin-left bg-[hsl(var(--accent-red-bright))]"
            style={{ scaleX: progress }}
          />
          <span className="hidden sm:inline font-blackops text-[17px] tracking-[0.12em] text-[hsl(var(--ink-charcoal))] shrink-0">IVT</span>
          <span className="font-courier text-[12px] font-bold tabular-nums text-[hsl(145_60%_32%)] shrink-0">
            ▲ {pad(activeIndex + 1)}
            <span className="text-[hsl(var(--ink-brown))]">/{pad(SECTIONS.length)}</span>
          </span>
          <span className="font-blackops text-[15px] uppercase tracking-[0.14em] text-[hsl(var(--ink-charcoal))] truncate">
            {current.label}
          </span>
          <span className="flex items-center justify-center w-9 h-9 shrink-0 bg-[hsl(var(--accent-red-bright))] text-[hsl(40_45%_10%)] border border-[hsl(var(--accent-red))]">
            <BarChart3 className="w-4 h-4" />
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
            transition={{ duration: reduce ? 0 : 0.2 }}
          >
            <button
              type="button"
              aria-label="Close the quote board"
              className="absolute inset-0 bg-[hsl(40_30%_16%/0.55)] backdrop-blur-[2px]"
              onClick={() => setOpen(false)}
              tabIndex={-1}
            />
            <motion.div
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-label="Quote board"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 38 }}
              className="relative w-full max-h-[80svh] overflow-y-auto bg-[hsl(45_36%_97%)] border-t-2 border-[hsl(var(--accent-red))] pb-[max(1rem,env(safe-area-inset-bottom))]"
            >
              <div className="sticky top-0 z-10 bg-[hsl(45_36%_97%)]">
                <div className="h-1 bg-[hsl(var(--accent-red-bright))]" />
                <div className="flex items-center justify-between px-5 py-3 border-b border-[hsl(40_18%_32%/0.15)]">
                  <div className="leading-none">
                    <span className="block font-courier text-[10px] tracking-[0.32em] text-[hsl(var(--accent-red))]">TICKER IVT · MARKETS OPEN</span>
                    <span className="block mt-1 font-blackops text-xl tracking-[0.2em] uppercase text-[hsl(var(--ink-charcoal))]">The board</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-center w-10 h-10 border border-[hsl(var(--accent-red))] text-[hsl(var(--accent-red))] hover:bg-[hsl(var(--accent-red))] hover:text-[hsl(40_45%_10%)] transition-colors"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <ol className="px-3 py-2">
                {SECTIONS.map((s, i) => {
                  const isActive = s.id === active;
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        data-id={s.id}
                        aria-current={isActive ? "location" : undefined}
                        onClick={() => jump(s.id)}
                        className={`relative w-full flex items-center gap-4 min-h-[52px] px-3 text-left border-b border-[hsl(40_18%_30%/0.12)] transition-colors ${
                          isActive ? "bg-[hsl(var(--accent-red-bright)/0.22)]" : "hover:bg-[hsl(var(--surface-hover))]"
                        }`}
                      >
                        {isActive && <span aria-hidden className="absolute left-0 top-1 bottom-1 w-1 bg-[hsl(var(--accent-red))]" />}
                        <span className="w-16 shrink-0 font-courier text-[10px] tracking-[0.2em] text-[hsl(var(--ink-brown))]">{s.code}</span>
                        <span className="flex-1 font-blackops text-lg uppercase tracking-[0.16em] leading-none text-[hsl(var(--ink-charcoal))]">
                          {s.label}
                        </span>
                        <span
                          aria-hidden
                          className={`font-courier text-[12px] font-bold tabular-nums ${isActive ? "text-[hsl(145_60%_32%)]" : "text-[hsl(var(--ink-brown))]"}`}
                        >
                          {isActive ? "▲" : "·"} {pad(i + 1)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="px-5 pt-2">
                <button type="button" onClick={() => jump("top")} className="dossier-cta-ghost w-full justify-center text-sm">
                  <ArrowUp className="w-4 h-4" /> Back to the opening bell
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
