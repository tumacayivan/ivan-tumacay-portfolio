import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUp, ChevronUp, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SECTIONS } from "./sections";
import { useActiveSection } from "./useActiveSection";

/** A divider strip taller than this is not treated as the section's header when landing a jump. */
const MAX_DIVIDER_HEIGHT = 56;

const pad = (n: number) => String(n).padStart(2, "0");

/** Frames the page must hold still before a jump counts as finished, and the most frames to wait. */
const STILL_FRAMES = 8;
const MAX_SETTLE_FRAMES = 150;

/**
 * Images and fonts can change the height of the files above the target while
 * the page glides. Once the scroll stops, re-measure and snap the last few
 * pixels, unless the visitor has taken over the scrolling themselves.
 */
const settleOn = (getTop: () => number) => {
  let last = -1;
  let still = 0;
  let frames = 0;
  let cancelled = false;
  const cancel = () => {
    cancelled = true;
  };
  const events = ["wheel", "touchstart", "keydown"] as const;
  events.forEach((e) => window.addEventListener(e, cancel, { once: true, passive: true }));
  const tick = () => {
    frames += 1;
    still = window.scrollY === last ? still + 1 : 0;
    last = window.scrollY;
    if (!cancelled && still < STILL_FRAMES && frames < MAX_SETTLE_FRAMES) {
      requestAnimationFrame(tick);
      return;
    }
    events.forEach((e) => window.removeEventListener(e, cancel));
    if (cancelled) return;
    const top = getTop();
    if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, behavior: "auto" });
  };
  requestAnimationFrame(tick);
};

/** Long jumps skip ahead to this many screens short of the target and glide the rest. */
const GLIDE_SCREENS = 1.5;

/** Smooth-scroll to `top`, without a long multi-second glide across the whole file. */
const scrollPageTo = (top: number, behavior: ScrollBehavior) => {
  const glide = window.innerHeight * GLIDE_SCREENS;
  const distance = top - window.scrollY;
  if (behavior === "smooth" && Math.abs(distance) > glide * 2) {
    window.scrollTo({ top: top - Math.sign(distance) * glide, behavior: "auto" });
  }
  window.scrollTo({ top, behavior });
};

/** Bottom edge of the fixed navbar as it is right now (its height changes with the screen width). */
const navbarHeight = () => {
  const bar = document.querySelector<HTMLElement>("[data-navbar]");
  return bar ? bar.offsetHeight : 0;
};

/**
 * Scroll so the file's header sits just under the fixed navbar. When a divider
 * strip introduces the section, land on the strip so its label stays readable.
 */
const goToSection = (id: string, reduce: boolean) => {
  const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
  if (id === "top") {
    scrollPageTo(0, behavior);
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  const prev = el.previousElementSibling as HTMLElement | null;
  const anchor = prev?.matches("[data-divider]") && prev.offsetHeight <= MAX_DIVIDER_HEIGHT ? prev : el;
  const targetTop = () => anchor.getBoundingClientRect().top + window.scrollY - navbarHeight();
  scrollPageTo(targetTop(), behavior);
  settleOn(targetTop);
  // Hand keyboard focus to the section so the next Tab continues from there
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
};

/** Shown once the visitor has turned past the cover sheet. */
const usePastCover = () => {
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
 * The dossier's index. On desktop, numbered index tabs stick out of the right
 * edge like a ring binder's dividers; the file name shows on a taped label on
 * hover or focus. On phones and tablets a case tag at the bottom names the file
 * being read and opens the full index on a sheet of paper.
 */
const SectionNav = () => {
  const active = useActiveSection();
  const pastCover = usePastCover();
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

  // Sheet: Escape closes it, focus moves in on open and back to the tag on close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const first =
      sheetRef.current?.querySelector<HTMLElement>("[data-current='true']") ??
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
      {/* DESKTOP: INDEX TABS */}
      <nav
        aria-label="Page sections"
        data-show={pastCover ? "1" : "0"}
        className="hidden lg:flex fixed right-0 top-1/2 -translate-y-1/2 z-40 flex-col items-end transition-[opacity,transform] duration-500 ease-[cubic-bezier(.22,.61,.36,1)] data-[show='0']:opacity-0 data-[show='0']:translate-x-10 data-[show='0']:pointer-events-none"
      >
        <span
          aria-hidden
          className="mb-1 mr-1.5 font-courier text-[10px] font-bold tracking-[0.3em] text-ink-brown [writing-mode:vertical-rl] rotate-180"
        >
          INDEX
        </span>
        <div className="relative flex flex-col items-end gap-[3px] py-2 pl-1 border-y-2 border-l-2 border-ink bg-paper-cream shadow-[-3px_4px_0_hsl(var(--ink-charcoal)/0.85)]">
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
                tabIndex={pastCover ? 0 : -1}
                data-spy-label={`GOTO · ${s.code}`}
                className="group relative flex items-center outline-none"
              >
                <span
                  className={`pointer-events-none absolute right-full mr-3 whitespace-nowrap bg-paper border-2 border-ink px-2.5 py-1 font-courier text-[11px] font-bold uppercase tracking-[0.22em] text-ink shadow-[2px_2px_0_hsl(var(--ink-charcoal))] -rotate-1 transition-[opacity,transform] duration-200 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0`}
                >
                  <span className="text-ink-brown mr-2">{s.code}</span>
                  {s.label}
                </span>
                <span
                  aria-hidden
                  className={`flex items-center justify-center h-[22px] font-courier text-[11px] font-bold tabular-nums tracking-wider border-2 border-r-0 transition-all duration-200 group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-[hsl(var(--ink-charcoal))] ${
                    isActive
                      ? "w-11 bg-ink text-[hsl(var(--paper))] border-ink"
                      : "w-8 bg-paper text-ink-brown border-[hsl(var(--ink-charcoal)/0.35)] group-hover:w-10 group-hover:border-ink group-hover:text-ink"
                  }`}
                >
                  {pad(i + 1)}
                </span>
              </a>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => jump("top")}
          tabIndex={pastCover ? 0 : -1}
          data-spy-label="RETURN TO COVER"
          className="group relative mt-2 mr-0 flex items-center justify-center w-10 h-10 border-2 border-r-0 border-ink bg-paper text-ink hover:bg-ink hover:text-[hsl(var(--paper))] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--ink-charcoal))]"
          aria-label="Back to the cover sheet"
        >
          <ArrowUp className="w-4 h-4" />
          <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap bg-paper border-2 border-ink px-2.5 py-1 font-courier text-[11px] font-bold uppercase tracking-[0.22em] text-ink shadow-[2px_2px_0_hsl(var(--ink-charcoal))] rotate-1 transition-[opacity,transform] duration-200 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0">
            Return to cover
          </span>
        </button>
      </nav>

      {/* PHONE + TABLET: CASE TAG (kept clear of the music button in the corner) */}
      <div
        data-show={pastCover ? "1" : "0"}
        className="lg:hidden fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-16 pointer-events-none transition-[opacity,transform] duration-500 ease-[cubic-bezier(.22,.61,.36,1)] data-[show='0']:opacity-0 data-[show='0']:translate-y-6"
      >
        <button
          ref={pillRef}
          type="button"
          onClick={() => setOpen(true)}
          tabIndex={pastCover ? 0 : -1}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`Sections: now reading ${current.label}. Open the case file index`}
          className="pointer-events-auto relative flex items-center gap-2.5 max-w-full min-h-[48px] pl-2 pr-2 bg-paper-cream border-2 border-ink shadow-[3px_3px_0_hsl(var(--ink-charcoal))] overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--ink-charcoal))]"
        >
          <span className="shrink-0 border border-ink px-1.5 py-0.5 font-courier text-[11px] font-bold tabular-nums tracking-wider text-ink">
            {pad(activeIndex + 1)}
            <span className="text-ink-brown">/{pad(SECTIONS.length)}</span>
          </span>
          <span className="min-w-0 truncate font-blackops text-[13px] uppercase tracking-[0.16em] text-ink">
            {current.label}
          </span>
          <span className="shrink-0 flex items-center justify-center w-7 h-7 bg-ink text-[hsl(var(--paper))]">
            <ChevronUp className="w-4 h-4" />
          </span>
          <motion.span
            aria-hidden
            className="absolute left-0 bottom-0 h-[3px] w-full origin-left bg-ink"
            style={{ scaleX: progress }}
          />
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
              aria-label="Close the case file index"
              className="absolute inset-0 bg-[hsl(var(--ink-charcoal)/0.55)]"
              onClick={() => setOpen(false)}
              tabIndex={-1}
            />
            <motion.div
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-label="Case file index"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%", transition: { duration: reduce ? 0 : 0.2, ease: "easeIn" } }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 38 }}
              className="relative w-full max-h-[80svh] overflow-y-auto bg-paper border-t-2 border-ink paper-grain pb-[max(1rem,env(safe-area-inset-bottom))]"
            >
              <div aria-hidden className="diag-stripes h-2" />
              <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-3 bg-paper border-b-2 border-double border-ink">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-blackops text-base uppercase tracking-[0.24em] text-ink truncate">Case file index</span>
                  <span aria-hidden className="stamp !text-[10px] !py-0.5 !px-1.5 shrink-0">
                    Eyes only
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="shrink-0 flex items-center justify-center w-10 h-10 border-2 border-ink bg-paper text-ink hover:bg-ink hover:text-[hsl(var(--paper))] transition-colors"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="relative px-4 py-2">
                {SECTIONS.map((s, i) => {
                  const isActive = s.id === active;
                  return (
                    <li key={s.id} className="border-b border-dashed-ink !border-x-0 !border-t-0">
                      <button
                        type="button"
                        data-id={s.id}
                        data-current={isActive ? "true" : "false"}
                        aria-current={isActive ? "location" : undefined}
                        onClick={() => jump(s.id)}
                        className={`w-full flex items-center gap-4 min-h-[52px] px-3 text-left transition-colors ${
                          isActive ? "bg-ink text-[hsl(var(--paper))]" : "text-ink hover:bg-paper-beige"
                        }`}
                      >
                        <span className="font-courier text-[12px] font-bold tabular-nums tracking-wider opacity-80">{pad(i + 1)}</span>
                        <span className="flex-1 font-blackops text-[15px] uppercase tracking-[0.14em] leading-tight">{s.label}</span>
                        <span className="font-courier text-[11px] tracking-widest opacity-70">{s.code}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="relative px-4 pt-3">
                <button
                  type="button"
                  onClick={() => jump("top")}
                  className="w-full flex items-center justify-center gap-2 min-h-[48px] border-2 border-ink bg-paper-cream font-blackops text-sm uppercase tracking-[0.2em] text-ink hover:bg-ink hover:text-[hsl(var(--paper))] transition-colors"
                >
                  <ArrowUp className="w-4 h-4" /> Return to cover sheet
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
