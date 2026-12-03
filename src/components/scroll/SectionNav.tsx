import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUp, ChevronUp, FileText, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { SECTIONS } from "./sections";
import { useActiveSection } from "./useActiveSection";

const fileNo = (i: number) => String(i + 1).padStart(2, "0");

/** The fixed navbar's real bottom edge, so a jump lands just under it on every screen size. */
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

/** True once the visitor has scrolled 60% of a screen past the command room. */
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
 * The case index. Desktop gets a column of evidence tags on the right edge,
 * phones and tablets get a file tab at the bottom that names the open file and
 * lists every file in a sheet. Both include a way back to the command room.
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

  // Sheet: Escape closes it, focus moves in on open and back to the file tab on close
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
      {/* DESKTOP: evidence tags on the right edge */}
      <nav
        aria-label="Page sections"
        data-show={pastHero ? "1" : "0"}
        className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-0.5 transition-[opacity,transform] duration-500 ease-out data-[show='0']:pointer-events-none data-[show='0']:translate-x-6 data-[show='0']:opacity-0 lg:flex xl:right-5"
      >
        <span aria-hidden className="mb-2 mr-0.5 font-mono text-[9px] font-bold tracking-[0.2em] text-muted-foreground [writing-mode:vertical-rl]">
          CASE INDEX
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
              className="group relative flex items-center gap-2 py-1.5 pl-3 outline-none"
            >
              <span
                className={`pointer-events-none translate-x-2 whitespace-nowrap border bg-background/95 px-2 py-1 font-mono text-[11px] font-bold opacity-0 backdrop-blur-xl transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 ${
                  isActive ? "border-primary/60 text-foreground" : "border-border/70 text-muted-foreground"
                }`}
              >
                <span className="mr-1.5 text-primary">EV-{fileNo(i)}</span>
                {s.label}
              </span>
              <span
                aria-hidden
                className={`block border transition-all duration-300 group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-primary ${
                  isActive
                    ? "h-6 w-2.5 border-primary bg-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.18)]"
                    : "h-2.5 w-2.5 border-muted-foreground/60 bg-background/60 group-hover:border-primary group-hover:bg-primary/30"
                }`}
              />
            </a>
          );
        })}
        <button
          type="button"
          onClick={() => jump("top")}
          tabIndex={pastHero ? 0 : -1}
          className="mt-3 flex h-9 w-9 items-center justify-center border border-border bg-card/80 text-foreground backdrop-blur-xl transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          aria-label="Back to the command room"
          title="Back to the command room"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </nav>

      {/* PHONE + TABLET: file tab at the bottom */}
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
          aria-label={`Case index: now at ${current.label}. Open the list of sections`}
          className="pointer-events-auto relative flex min-h-[48px] items-center gap-3 overflow-hidden border border-border/80 bg-background/90 pl-3 pr-2 shadow-[0_18px_50px_-18px_hsl(0_0%_0%/0.7)] backdrop-blur-xl"
        >
          <motion.span
            aria-hidden
            className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-primary"
            style={{ scaleX: progress }}
          />
          <span className="border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-primary">
            {fileNo(activeIndex)}
            <span className="text-muted-foreground">/{fileNo(SECTIONS.length - 1)}</span>
          </span>
          <span className="max-w-[46vw] truncate text-sm font-black uppercase text-foreground">{current.label}</span>
          <span className="flex h-8 w-8 items-center justify-center bg-primary text-primary-foreground">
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
              aria-label="Close the case index"
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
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
              className="evidence-frame relative max-h-[80svh] w-full overflow-y-auto border-t-2 border-primary bg-background pb-[max(1rem,env(safe-area-inset-bottom))]"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border/70 bg-background px-5 py-3">
                <span className="case-label">
                  <FileText className="h-3.5 w-3.5" />
                  Case index
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="border border-border bg-card/70 p-2 text-foreground transition-colors hover:bg-surface-hover"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="grid gap-1.5 px-4 py-3">
                {SECTIONS.map((s, i) => {
                  const isActive = s.id === active;
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        data-id={s.id}
                        data-current={isActive ? "true" : "false"}
                        aria-current={isActive ? "location" : undefined}
                        onClick={() => jump(s.id)}
                        className={`flex min-h-[52px] w-full items-center gap-4 border px-4 text-left transition-colors ${
                          isActive
                            ? "border-primary/60 bg-primary/10 text-foreground"
                            : "border-border/60 bg-card/60 text-foreground hover:bg-surface-hover"
                        }`}
                      >
                        <span className={`font-mono text-xs font-bold tabular-nums ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                          EV-{fileNo(i)}
                        </span>
                        <span className="flex-1 text-base font-black uppercase">{s.label}</span>
                        {isActive && <span className="font-mono text-[10px] font-bold text-primary">OPEN</span>}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="px-4 pt-1">
                <button
                  type="button"
                  onClick={() => jump("top")}
                  className="inline-flex w-full items-center justify-center gap-2 border border-primary bg-primary px-4 py-3 font-black text-primary-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
                >
                  <ArrowUp className="h-4 w-4" />
                  Back to the command room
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
