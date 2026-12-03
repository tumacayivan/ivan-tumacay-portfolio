import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { acts } from "./story";

/*
 * Scene selection for the film.
 *   lg+      the act rail on the right edge (labels on hover/focus) + rewind
 *   below lg a slate pill above the bottom letterbox bar that opens a
 *            "scene selection" sheet with every act
 * Both stay off screen during the cold open and follow the film's own act
 * index (set by the act ScrollTriggers in useFilm), so the HUD, the camera
 * and the navigation always agree on where the viewer is.
 */

/** Hidden until the viewer is this far (in viewports) into the cold open. */
const SHOW_AFTER = 0.6;

const pad = (n: number) => String(n).padStart(2, "0");

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Real height of the top letterbox bar, so a jump lands just under it. */
const barBottom = () => document.querySelector(".q-bar--top")?.getBoundingClientRect().bottom ?? 0;

/** Further than this (in viewports) and a jump is a hard cut, not a pan. */
const PAN_LIMIT = 1.5;

const scrollToY = (top: number) => {
  // A scene change across the film is a cut: smooth-scrolling thousands of pixels
  // drags every act's ScrollTrigger past the viewer. The 3D camera still eases to
  // the new act on its own. Short hops pan; reduced motion always cuts.
  const far = Math.abs(top - window.scrollY) > window.innerHeight * PAN_LIMIT;
  window.scrollTo({ top, behavior: prefersReducedMotion() || far ? "instant" : "smooth" });
};

const cutTo = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  const top = id === acts[0].id ? 0 : el.getBoundingClientRect().top + window.scrollY - barBottom();
  scrollToY(Math.max(0, Math.round(top)));
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
};

const rewind = () => {
  scrollToY(0);
  document.getElementById("main")?.focus({ preventScroll: true });
};

/** Show/hide flag plus a ref whose scaleX tracks how much of the film has played. */
const usePlayhead = () => {
  const [show, setShow] = useState(false);
  const tape = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setShow(y > window.innerHeight * SHOW_AFTER);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (tape.current) tape.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return { show, tape };
};

const ActNav = ({ act }: { act: number }) => {
  const { show, tape } = usePlayhead();
  const [open, setOpen] = useState(false);
  const pill = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const current = acts[act] ?? acts[0];

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) requestAnimationFrame(() => pill.current?.focus());
  }, []);

  // Focus into the sheet on open: the act playing now
  useEffect(() => {
    if (!open) return;
    const here = sheet.current?.querySelector<HTMLElement>("[aria-current='location']");
    (here ?? sheet.current?.querySelector<HTMLElement>("button"))?.focus();
  }, [open]);

  // Leaving the cold open with the sheet up would strand it; also close below the fold of lg
  useEffect(() => {
    if (!show && open) close(false);
  }, [show, open, close]);

  const onSheetKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close(true);
      return;
    }
    if (e.key !== "Tab" || !sheet.current) return;
    // Keep Tab inside the modal sheet
    const items = Array.from(sheet.current.querySelectorAll<HTMLElement>("button"));
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const pick = (id: string) => {
    close(false);
    // Let the sheet unmount first so focus can land on the act
    requestAnimationFrame(() => cutTo(id));
  };

  return (
    <>
      {/* ---------- lg+: the act rail ---------- */}
      <nav className="q-rail hidden lg:flex" aria-label="Page sections" data-show={show ? "1" : "0"}>
        <ol className="contents">
          {acts.map((x, i) => (
            <li key={x.id} className="contents">
              <a
                href={`#${x.id}`}
                aria-current={i === act ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  cutTo(x.id);
                }}
              >
                <span className="q-rail-label">
                  <span className="q-label !text-[10px] !text-[var(--q-amber)]">{x.act}</span>
                  <span className="q-serif italic text-lg leading-none text-[var(--q-ink)] whitespace-nowrap">{x.title}</span>
                </span>
                <i />
              </a>
            </li>
          ))}
        </ol>
        <button type="button" className="q-rail-rewind" onClick={rewind}>
          <span className="q-rail-label">
            <span className="q-label !text-[10px] !text-[var(--q-amber)]">Rewind</span>
            <span className="q-serif italic text-lg leading-none text-[var(--q-ink)] whitespace-nowrap">Back to the top</span>
          </span>
          <span aria-hidden className="q-mono text-xs">↺</span>
        </button>
      </nav>

      {/* ---------- below lg: the slate pill ---------- */}
      <div className="q-pill-dock lg:hidden" data-show={show ? "1" : "0"}>
        <button
          ref={pill}
          type="button"
          className="q-pill"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls="q-scenes"
          onClick={() => setOpen(true)}
        >
          <span className="q-label !text-[10px] !text-[var(--q-amber)] shrink-0">{current.act}</span>
          <span className="q-serif italic text-xl leading-none truncate">{current.title}</span>
          <span className="q-mono text-[11px] text-[var(--q-dim)] tabular-nums shrink-0">
            {pad(act + 1)}/{pad(acts.length)}
          </span>
          <span className="sr-only">— open scene selection</span>
          <span aria-hidden className="q-pill-tape">
            <span ref={tape} />
          </span>
        </button>
      </div>

      {open && (
        <>
          <div className="q-scenes-backdrop lg:hidden" aria-hidden onClick={() => close(true)} />
          <div
            ref={sheet}
            id="q-scenes"
            role="dialog"
            aria-modal="true"
            aria-labelledby="q-scenes-title"
            className="q-scenes lg:hidden"
            onKeyDown={onSheetKey}
          >
            <div className="flex items-center justify-between gap-4 px-[var(--q-gutter)] pt-4 pb-3 border-b border-[var(--q-line)]">
              <h2 id="q-scenes-title" className="q-label">
                Scene selection · <span className="text-[var(--q-ink)] tabular-nums">{pad(act + 1)}/{pad(acts.length)}</span>
              </h2>
              <button type="button" className="q-label !text-[var(--q-ink)] min-h-[44px] px-2 -mr-2" onClick={() => close(true)}>
                Close ✕
              </button>
            </div>
            <ol className="px-[var(--q-gutter)] py-2">
              {acts.map((x, i) => (
                <li key={x.id}>
                  <button
                    type="button"
                    data-id={x.id}
                    aria-current={i === act ? "location" : undefined}
                    className="q-scene"
                    onClick={() => pick(x.id)}
                  >
                    <span className="q-label !text-[10px] !text-[var(--q-amber)]">{x.act}</span>
                    <span className="q-serif italic text-2xl leading-none text-left">{x.title}</span>
                    <span className="q-mono text-[11px] text-[var(--q-faint)] text-right">{x.time}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="px-[var(--q-gutter)] pt-2">
              <button
                type="button"
                className="q-btn q-btn--ghost w-full justify-center min-h-[48px]"
                onClick={() => {
                  close(false);
                  rewind();
                }}
              >
                ↺ Rewind to the cold open
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default ActNav;
