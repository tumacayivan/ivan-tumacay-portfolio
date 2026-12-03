import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUp, FolderOpen, X } from "lucide-react";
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

/** Shown once the visitor has turned past the cover page. */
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
 * The case-file index. Desktop gets a column of file tabs on the right edge
 * (the label slides out on hover or focus); phones and tablets get a filing
 * slip at the bottom that names the current page and opens the full index.
 * Both include a way back to the cover page.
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
      {/* DESKTOP RAIL — file tabs down the right edge */}
      <nav
        aria-label="Page sections"
        data-show={pastHero ? "1" : "0"}
        className="hidden lg:flex fixed right-3 xl:right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-0.5 transition-[opacity,transform] duration-500 ease-out data-[show='0']:opacity-0 data-[show='0']:translate-x-6 data-[show='0']:pointer-events-none"
      >
        <span aria-hidden className="mb-2 mr-0.5 font-courier text-[9px] tracking-[0.3em] text-[hsl(var(--accent-red))] [writing-mode:vertical-rl] rotate-180">
          INDEX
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
              <span
                className={`flex items-center gap-2 whitespace-nowrap px-2 py-1 border bg-[hsl(var(--surface-1))] font-blackops text-[13px] uppercase tracking-[0.18em] shadow-[0_12px_24px_-14px_var(--shadow-3)] transition-all duration-200 opacity-0 translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 ${
                  isActive
                    ? "border-[hsl(var(--accent-red))] text-[hsl(var(--accent-red))]"
                    : "border-[hsl(var(--accent-red)/0.45)] text-[hsl(var(--ink-charcoal))]"
                }`}
              >
                <span className="font-courier text-[10px] tracking-[0.2em] text-[hsl(var(--accent-red))] tabular-nums">
                  {pad(i + 1)} · {s.code}
                </span>
                {s.label}
              </span>
              <span
                aria-hidden
                className={`flex items-center justify-center font-courier text-[9px] tabular-nums border transition-all duration-200 group-focus-visible:ring-2 group-focus-visible:ring-[hsl(var(--accent-red))] group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[hsl(var(--background))] ${
                  isActive
                    ? "w-7 h-6 bg-[hsl(var(--accent-red))] border-[hsl(var(--accent-red))] text-[hsl(var(--on-red))] glow-red"
                    : "w-5 h-4 bg-[hsl(var(--surface-1))] border-[hsl(var(--accent-red)/0.45)] text-transparent group-hover:border-[hsl(var(--accent-red))] group-hover:text-[hsl(var(--accent-red))]"
                }`}
              >
                {pad(i + 1)}
              </span>
            </a>
          );
        })}
        <button
          type="button"
          onClick={() => jump("top")}
          tabIndex={pastHero ? 0 : -1}
          className="mt-3 flex items-center justify-center w-9 h-9 border border-[hsl(var(--accent-red))] bg-[hsl(var(--surface-1))] text-[hsl(var(--accent-red))] hover:bg-[hsl(var(--accent-red))] hover:text-[hsl(var(--on-red))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent-red))] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--background))] transition-colors"
          aria-label="Back to the cover page"
          title="Back to the cover page"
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
          aria-label={`Case file index: now at ${current.label}, page ${activeIndex + 1} of ${SECTIONS.length}. Open the index`}
          className="pointer-events-auto relative flex items-center gap-3 min-h-[48px] max-w-full pl-3 pr-1.5 border border-[hsl(var(--accent-red))] bg-[hsl(var(--surface-2))] shadow-[0_18px_36px_-14px_var(--shadow-3)] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent-red))] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--background))]"
        >
          <span aria-hidden className="absolute inset-x-0 top-0 h-1 diag-stripes" />
          <motion.span
            aria-hidden
            className="absolute left-0 bottom-0 h-[3px] w-full origin-left bg-[hsl(var(--accent-red))]"
            style={{ scaleX: progress }}
          />
          <span className="font-courier text-[11px] font-bold tracking-[0.12em] tabular-nums text-[hsl(var(--accent-red))] shrink-0">
            {pad(activeIndex + 1)}
            <span className="text-[hsl(var(--ink-brown))]">/{pad(SECTIONS.length)}</span>
          </span>
          <span className="font-blackops text-[16px] uppercase tracking-[0.16em] text-[hsl(var(--ink-charcoal))] truncate">
            {current.label}
          </span>
          <span className="flex items-center justify-center w-9 h-9 shrink-0 bg-[hsl(var(--accent-red))] text-[hsl(var(--on-red))]">
            <FolderOpen className="w-4 h-4" />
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
              aria-label="Close the case file index"
              className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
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
              exit={{ y: "100%" }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 38 }}
              className="relative w-full max-h-[80svh] overflow-y-auto bg-[hsl(var(--surface-1))] border-t-2 border-[hsl(var(--accent-red))] paper-grain pb-[max(1rem,env(safe-area-inset-bottom))]"
            >
              <div className="sticky top-0 z-10 bg-[hsl(var(--surface-1))]">
                <div className="diag-stripes h-1.5" />
                <div className="flex items-center justify-between px-5 py-3 border-b border-dashed border-[hsl(var(--accent-red)/0.4)]">
                  <div className="leading-none">
                    <span className="block font-courier text-[10px] tracking-[0.32em] text-[hsl(var(--accent-red))]">FILE NO. IT—2026</span>
                    <span className="block mt-1 font-blackops text-xl tracking-[0.2em] uppercase text-[hsl(var(--ink-charcoal))]">Case file index</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-center w-10 h-10 border border-[hsl(var(--accent-red))] text-[hsl(var(--accent-red))] hover:bg-[hsl(var(--accent-red))] hover:text-[hsl(var(--on-red))] transition-colors"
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
                        className={`relative w-full flex items-center gap-4 min-h-[52px] px-3 text-left border-b border-dashed border-[hsl(var(--line)/0.18)] transition-colors ${
                          isActive
                            ? "bg-[hsl(var(--accent-red)/0.12)] text-[hsl(var(--accent-red))]"
                            : "text-[hsl(var(--ink-charcoal))] hover:text-[hsl(var(--accent-red))]"
                        }`}
                      >
                        {isActive && <span aria-hidden className="absolute left-0 top-1 bottom-1 w-1 bg-[hsl(var(--accent-red))]" />}
                        <span className="font-courier text-[12px] font-bold tabular-nums text-[hsl(var(--accent-red))]">{pad(i + 1)}</span>
                        <span className="flex-1 font-blackops text-lg uppercase tracking-[0.18em] leading-none">{s.label}</span>
                        <span className="font-courier text-[10px] tracking-[0.25em] text-[hsl(var(--ink-brown))]" aria-hidden>
                          {s.code}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="px-5 pt-2">
                <button type="button" onClick={() => jump("top")} className="dossier-cta-ghost w-full justify-center text-sm">
                  <ArrowUp className="w-4 h-4" /> Back to the cover page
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
