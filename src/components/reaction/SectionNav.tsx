import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUp, ChevronUp, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SCENES } from "./sections";
import { useActiveSection } from "./useActiveSection";

/** Fallback if the top bar cannot be measured: its height from sm up. */
const NAV_FALLBACK = 73;

/** Browsers without the scrollend event re-check the landing after this long. */
const SETTLE_FALLBACK_MS = 1200;

const pad = (n: number) => String(n).padStart(2, "0");

/** The fixed top bar's real height, border included (it is 64px on phones, 72px from sm). */
const navHeight = () => document.querySelector<HTMLElement>("[data-navbar]")?.offsetHeight ?? NAV_FALLBACK;

/** Scroll so the scene's top sits just under the top bar, then hand it keyboard focus. */
const goToScene = (id: string, reduce: boolean) => {
  const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
  if (id === "top") {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  const target = () => el.getBoundingClientRect().top + window.scrollY - navHeight();
  window.scrollTo({ top: target(), behavior });
  // Images and plates above can still be loading and change the page under a long glide:
  // when it settles, land exactly on the scene
  if (behavior === "smooth") {
    let done = false;
    const settle = () => {
      if (done) return;
      done = true;
      window.removeEventListener("scrollend", settle);
      // Only nudge a glide that ended near the scene, never a visitor who has scrolled away
      const off = Math.abs(target() - window.scrollY);
      if (off > 2 && off < window.innerHeight) window.scrollTo({ top: target(), behavior: "auto" });
    };
    window.addEventListener("scrollend", settle);
    window.setTimeout(settle, SETTLE_FALLBACK_MS);
  }
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
};

/** True once the visitor is 60% of a screen past the top, the same moment the dosimeter slides in. */
const usePastOpening = () => {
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
 * The reel index. On desktop it is a strip of frames down the right edge
 * of the film — one frame per scene, the one on screen exposed in ember,
 * the scene name printed on a slug when you point at it. On phones and
 * tablets a clearance badge at the foot of the frame names the current
 * scene and opens the whole index as a sheet.
 */
const SectionNav = () => {
  const active = useActiveSection();
  const past = usePastOpening();
  const reduce = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  const activeIndex = Math.max(0, SCENES.findIndex((s) => s.id === active));
  const current = SCENES[activeIndex];

  const jump = useCallback(
    (id: string) => {
      setOpen(false);
      goToScene(id, reduce);
    },
    [reduce],
  );

  // Sheet: Escape closes it, focus moves in on open and back to the badge on close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    // Reopened while it was still sliding out: make it a dialog again
    const sheet = sheetRef.current;
    sheet?.setAttribute("role", "dialog");
    sheet?.setAttribute("aria-modal", "true");
    sheet?.removeAttribute("inert");
    const first =
      sheetRef.current?.querySelector<HTMLElement>("[data-current='true']") ??
      sheetRef.current?.querySelector<HTMLElement>("button");
    first?.focus();
    const pill = pillRef.current;
    return () => {
      window.removeEventListener("keydown", onKey);
      // The sheet stays on screen while it slides out: stop it being a modal dialog straight away
      sheet?.removeAttribute("role");
      sheet?.removeAttribute("aria-modal");
      sheet?.setAttribute("inert", "");
      pill?.focus();
    };
  }, [open]);

  return (
    <>
      {/* DESKTOP — a strip of frames on the right edge. Centred when there is room, otherwise raised so it
          always ends above the two-controls notice (bottom 5rem, about 19rem tall). */}
      <nav
        aria-label="Page sections"
        data-show={past ? "1" : "0"}
        className="hidden lg:flex fixed right-3 xl:right-5 top-[max(6rem,min(calc(50%_-_8.75rem),calc(100%_-_42.5rem)))] z-40 flex-col items-end transition-[opacity,transform] duration-700 ease-[cubic-bezier(.16,1,.3,1)] data-[show='0']:opacity-0 data-[show='0']:translate-x-8 data-[show='0']:pointer-events-none"
      >
        {/* The film edge the frames sit on */}
        <span aria-hidden className="absolute right-[7px] top-2 bottom-14 w-px bg-line/20" />
        {SCENES.map((s, i) => {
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
              tabIndex={past ? 0 : -1}
              className="group relative flex items-center py-[5px] pl-3 outline-none"
            >
              <span
                className={`pointer-events-none absolute right-full top-1/2 -translate-y-1/2 mr-1 flex items-center gap-2 whitespace-nowrap px-2.5 py-1.5 font-doc text-[10px] font-semibold uppercase tracking-[0.18em] bg-[hsl(var(--base)/0.92)] backdrop-blur-md border transition-all duration-300 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 ${
                  isActive ? "border-ember/70 text-ink" : "border-line/20 text-ink-dim"
                }`}
              >
                <span className="text-ember tabular-nums">{pad(i + 1)}</span>
                {s.label}
              </span>
              <span
                aria-hidden
                className={`relative block w-[15px] border transition-all duration-300 group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ember ${
                  isActive
                    ? "h-6 bg-ember border-ember shadow-[0_0_16px_hsl(var(--ember)/0.6)]"
                    : "h-3 bg-[hsl(var(--base))] border-line/35 group-hover:border-ember group-hover:bg-ember/25"
                }`}
              />
            </a>
          );
        })}
        <button
          type="button"
          onClick={() => jump("top")}
          tabIndex={past ? 0 : -1}
          className="icon-btn mt-3 !w-9 !h-9 !min-w-0 !p-0"
          aria-label="Back to the start"
          title="Back to the start"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </nav>

      {/* PHONES + TABLETS — a clearance badge at the foot of the frame, clear of the speaker button on the right */}
      <div
        data-show={past ? "1" : "0"}
        className="lg:hidden fixed left-4 sm:left-5 right-[7.25rem] bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex pointer-events-none transition-[opacity,transform] duration-500 ease-[cubic-bezier(.16,1,.3,1)] data-[show='0']:opacity-0 data-[show='0']:translate-y-6"
      >
        <button
          ref={pillRef}
          type="button"
          onClick={() => setOpen(true)}
          tabIndex={past ? 0 : -1}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`Scenes: now at ${current.label}, ${activeIndex + 1} of ${SCENES.length}. Open the reel index`}
          className="pointer-events-auto relative flex items-stretch min-h-[48px] max-w-full bg-[hsl(var(--base)/0.9)] backdrop-blur-xl border border-line/25 shadow-[0_18px_40px_-16px_hsl(var(--shadow))] overflow-hidden"
        >
          <span className="flex items-center px-2.5 bg-ember text-on-ember font-doc text-[12px] font-semibold tabular-nums tracking-[0.08em]">
            {pad(activeIndex + 1)}
          </span>
          <span className="flex min-w-0 flex-col justify-center pl-3 pr-2 text-left leading-none">
            <span className="font-doc text-[9px] tracking-[0.22em] uppercase text-ink-dim tabular-nums">
              Scene {pad(activeIndex + 1)}/{pad(SCENES.length)}
            </span>
            <span className="mt-1 font-doc text-[12px] font-semibold uppercase tracking-[0.12em] text-ink truncate">
              {current.label}
            </span>
          </span>
          <span className="flex items-center pr-2.5 text-ember">
            <ChevronUp className="w-4 h-4" />
          </span>
          {/* Dose read so far */}
          <motion.span
            aria-hidden
            className="absolute left-0 bottom-0 h-[2px] w-full origin-left bg-ember"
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
            transition={{ duration: reduce ? 0 : 0.25 }}
          >
            <button
              type="button"
              aria-label="Close the reel index"
              className="absolute inset-0 bg-[hsl(var(--void)/0.7)] backdrop-blur-sm"
              onClick={() => setOpen(false)}
              tabIndex={-1}
            />
            <motion.div
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-label="Jump to a scene"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={reduce ? { duration: 0 } : { duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
              className="relative w-full max-h-[80svh] overflow-y-auto bg-[hsl(var(--base))] border-t border-line/20 pb-[max(1rem,env(safe-area-inset-bottom))]"
            >
              <div className="sticky top-0 z-10 bg-[hsl(var(--base))]">
                <div className="h-1 bg-ember" />
                <div className="gutter flex items-center justify-between py-3 border-b border-line/15">
                  <span className="flex items-center gap-3">
                    <span className="slug">Reel index</span>
                    <span className="slug slug-dim tabular-nums">{pad(SCENES.length)} scenes</span>
                  </span>
                  <button type="button" onClick={() => setOpen(false)} className="icon-btn" aria-label="Close">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <ol className="gutter py-2">
                {SCENES.map((s, i) => {
                  const isActive = s.id === active;
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        data-id={s.id}
                        data-current={isActive ? "true" : "false"}
                        aria-current={isActive ? "location" : undefined}
                        onClick={() => jump(s.id)}
                        className={`relative w-full flex items-baseline justify-between gap-4 min-h-[52px] py-3 pl-4 border-b border-line/15 text-left font-display text-2xl uppercase transition-colors ${
                          isActive ? "text-ember" : "text-ink [@media(hover:hover)]:hover:text-ember"
                        }`}
                      >
                        <span
                          aria-hidden
                          className={`absolute left-0 top-3 bottom-3 w-[3px] ${isActive ? "bg-ember" : "bg-transparent"}`}
                        />
                        <span className="leading-none">{s.label}</span>
                        <span className={`font-doc text-xs tracking-[0.2em] tabular-nums ${isActive ? "text-ember" : "text-ink-dim"}`}>
                          {pad(i + 1)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="gutter pt-3">
                <button type="button" onClick={() => jump("top")} className="btn-quiet w-full">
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
