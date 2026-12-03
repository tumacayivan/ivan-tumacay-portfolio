import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUp, ChevronUp, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { SECTIONS } from "./sections";
import { useActiveSection } from "./useActiveSection";

const pageNo = (i: number) => String(i + 1).padStart(2, "0");

/** The fixed navbar's real bottom edge (stripes, clearance bar and masthead), so a jump lands just under it. */
const navbarBottom = () => {
  const bar = document.querySelector<HTMLElement>("[data-navbar]");
  return bar ? Math.max(0, bar.getBoundingClientRect().bottom) : 0;
};

/** Longest and shortest a jump takes, in seconds, however far it travels. */
const JUMP_MIN = 0.45;
const JUMP_MAX = 1.1;

/**
 * Glide the page to a scroll position. A timed tween instead of the browser's
 * smooth scroll, so a long jump never drags on, and it stops the moment the
 * visitor scrolls themselves. Reduced motion jumps straight there.
 */
const scrollPage = (top: number, reduce: boolean) => {
  const root = document.documentElement;
  // The stylesheet's smooth scrolling would fight every step of the tween
  root.style.scrollBehavior = "auto";
  const restore = () => {
    root.style.scrollBehavior = "";
  };
  if (reduce) {
    window.scrollTo(0, top);
    restore();
    return;
  }
  const duration = gsap.utils.clamp(JUMP_MIN, JUMP_MAX, Math.abs(top - window.scrollY) / 7000);
  gsap.to(window, {
    duration,
    ease: "power3.inOut",
    overwrite: true,
    scrollTo: { y: top, autoKill: true },
    onComplete: restore,
    onInterrupt: restore,
  });
};

/** Scroll so the section's top sits just under the fixed navbar. */
const goToSection = (id: string, reduce: boolean) => {
  if (id === "top") {
    scrollPage(0, reduce);
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  scrollPage(el.getBoundingClientRect().top + window.scrollY - navbarBottom(), reduce);
  // Hand keyboard focus to the section so the next Tab continues from there
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
};

/** True once the visitor has turned 60% of a screen past the cover page. */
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
 * The dossier's file index. Desktop gets a column of index tabs on the right
 * edge, phones and tablets get a paper tab at the bottom that names the open
 * page and lists every page in a sheet. Both include a way back to the cover.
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

  // Sheet: Escape closes it, focus moves in on open and back to the paper tab on close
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
      {/* DESKTOP: index tabs on the right edge */}
      <nav
        aria-label="Page sections"
        data-show={pastHero ? "1" : "0"}
        className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-0.5 transition-[opacity,transform] duration-500 ease-out data-[show='0']:pointer-events-none data-[show='0']:translate-x-6 data-[show='0']:opacity-0 lg:flex xl:right-5"
      >
        <span aria-hidden className="mb-2 mr-0.5 font-courier text-[9px] font-bold tracking-[0.3em] text-ink-brown [writing-mode:vertical-rl]">
          FILE INDEX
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
              className="group relative flex items-center gap-2 py-1 pl-3 outline-none"
            >
              <span className="paper-card-cream pointer-events-none translate-x-2 -rotate-1 whitespace-nowrap px-2 py-1 font-courier text-[11px] font-bold uppercase tracking-[0.18em] text-ink opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                <span className="mr-1.5 font-blackops text-stamp-red">{s.code}</span>
                {s.label}
              </span>
              <span
                aria-hidden
                className={`flex items-center justify-center border-2 font-courier text-[9px] font-bold leading-none transition-all duration-300 group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-[hsl(var(--stamp-red))] ${
                  isActive
                    ? "h-7 w-7 border-[hsl(var(--stamp-red))] bg-[hsl(var(--stamp-red))] text-[hsl(var(--paper))]"
                    : "h-6 w-6 border-[hsl(var(--ink-charcoal))] bg-[hsl(var(--paper))] text-ink group-hover:text-stamp-red"
                }`}
              >
                {pageNo(i)}
              </span>
            </a>
          );
        })}
        <button
          type="button"
          onClick={() => jump("top")}
          tabIndex={pastHero ? 0 : -1}
          className="mt-3 flex h-9 w-9 items-center justify-center border-2 border-[hsl(var(--ink-charcoal))] bg-[hsl(var(--ink-charcoal))] text-[hsl(var(--paper))] transition-colors hover:bg-[hsl(var(--paper))] hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--stamp-red))]"
          aria-label="Back to the cover page"
          title="Back to the cover page"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </nav>

      {/* PHONE + TABLET: paper tab at the bottom */}
      <div
        data-show={pastHero ? "1" : "0"}
        className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4 transition-[opacity,transform] duration-500 ease-out data-[show='0']:translate-y-6 data-[show='0']:opacity-0 lg:hidden"
      >
        <button
          ref={pillRef}
          type="button"
          onClick={() => setOpen(true)}
          tabIndex={pastHero ? 0 : -1}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`File index: now at ${current.label}. Open the list of sections`}
          className="paper-card-cream pointer-events-auto relative flex min-h-[48px] items-center gap-3 overflow-hidden border-2 !border-[hsl(var(--ink-charcoal))] pl-3 pr-2 shadow-[4px_4px_0_hsl(var(--ink-charcoal))]"
        >
          <motion.span
            aria-hidden
            className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-[hsl(var(--stamp-red))]"
            style={{ scaleX: progress }}
          />
          <span className="font-blackops text-xs tabular-nums text-stamp-red">
            {pageNo(activeIndex)}
            <span className="text-ink-brown">/{pageNo(SECTIONS.length - 1)}</span>
          </span>
          <span className="flex max-w-[46vw] flex-col items-start leading-none">
            <span className="font-courier text-[9px] font-bold tracking-[0.2em] text-ink-brown">{current.code}</span>
            <span className="truncate font-stencil text-sm uppercase tracking-[0.14em] text-ink">{current.label}</span>
          </span>
          <span className="flex h-8 w-8 items-center justify-center bg-[hsl(var(--ink-charcoal))] text-[hsl(var(--paper))]">
            <ChevronUp className="h-4 w-4" />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            key="sheet"
            className="fixed inset-0 z-[60] flex items-end lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
          >
            <button
              type="button"
              aria-label="Close the file index"
              className="absolute inset-0 bg-[hsl(var(--ink-charcoal)/0.55)]"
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
              className="paper-card-cream relative max-h-[80svh] w-full overflow-y-auto border-t-4 border-double !border-[hsl(var(--ink-charcoal))] pb-[max(1rem,env(safe-area-inset-bottom))]"
            >
              <div className="diag-stripes-red h-1.5" aria-hidden />
              <div className="sticky top-0 z-10 flex items-center justify-between border-b-2 border-ink bg-[hsl(var(--paper))] px-5 py-3">
                <div className="leading-none">
                  <p className="font-courier text-[10px] font-bold tracking-[0.3em] text-ink-brown">DOSSIER IT-2026</p>
                  <p className="mt-1 font-blackops text-lg tracking-[0.18em] text-ink">FILE INDEX</p>
                </div>
                <button type="button" onClick={() => setOpen(false)} className="border border-ink p-2 text-ink" aria-label="Close">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="px-4 py-2">
                {SECTIONS.map((s, i) => {
                  const isActive = s.id === active;
                  return (
                    <li key={s.id} className="border-b border-dashed-ink last:border-b-0">
                      <button
                        type="button"
                        data-id={s.id}
                        data-current={isActive ? "true" : "false"}
                        aria-current={isActive ? "location" : undefined}
                        onClick={() => jump(s.id)}
                        className={`flex min-h-[52px] w-full items-center gap-4 px-2 text-left transition-colors hover:text-stamp-red ${
                          isActive ? "text-stamp-red" : "text-ink"
                        }`}
                      >
                        <span className="w-7 font-blackops text-sm tabular-nums">{pageNo(i)}</span>
                        <span className="flex-1 font-stencil text-lg uppercase tracking-[0.14em]">{s.label}</span>
                        {isActive ? (
                          <span className="stamp !px-1.5 !py-0.5 text-[10px]">OPEN</span>
                        ) : (
                          <span className="font-courier text-[10px] tracking-widest text-ink-brown">{s.code}</span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="px-4 pt-2">
                <button
                  type="button"
                  onClick={() => jump("top")}
                  className="inline-flex w-full items-center justify-center gap-2 border-2 border-[hsl(var(--ink-charcoal))] bg-[hsl(var(--ink-charcoal))] px-4 py-3 font-blackops text-xs uppercase tracking-[0.2em] text-[hsl(var(--paper))] transition-colors hover:bg-[hsl(var(--paper))] hover:text-ink"
                >
                  <ArrowUp className="h-4 w-4" />
                  Back to the cover page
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
