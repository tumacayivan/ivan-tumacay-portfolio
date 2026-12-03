import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Classes that turn the archive timeline thread into red case string while it draws. */
const THREAD_ON = ["bg-primary/70"];
const THREAD_OFF = ["bg-border/70"];

/**
 * Page-wide scroll moments for the case file, scrubbed to the scroll position:
 *  - the command-room photo behind the hero sinks slower than the page
 *  - each file's case label is unsealed left to right as it arrives
 *  - the archive timeline thread is pinned down the board as you read the record
 * Nothing runs when the visitor prefers reduced motion.
 */
const ScrollFX = () => {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION.any, () => {
      const backdrop = document.querySelector<HTMLElement>("[data-fx='backdrop']");
      if (backdrop) {
        // Scaled from the bottom edge so the photo always overhangs the top while it sinks
        gsap.set(backdrop, { scale: 1.14, transformOrigin: "center bottom" });
        gsap.to(backdrop, {
          yPercent: 9,
          ease: "none",
          scrollTrigger: { trigger: backdrop.parentElement, start: "top top", end: "bottom top", scrub: true },
        });
      }

      gsap.utils.toArray<HTMLElement>("#main section:not(#top) .case-label, #contact .case-label").forEach((tag) => {
        gsap.fromTo(
          tag,
          { clipPath: "inset(0% 100% 0% 0%)", x: -12 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            x: 0,
            ease: "none",
            scrollTrigger: { trigger: tag, start: "top 95%", end: "top 70%", scrub: 0.5 },
          },
        );
      });
    });

    mm.add(MOTION.desktop, () => {
      const threads = gsap.utils.toArray<HTMLElement>("[data-fx='thread']");
      threads.forEach((thread) => {
        thread.classList.remove(...THREAD_OFF);
        thread.classList.add(...THREAD_ON);
        gsap.fromTo(
          thread,
          { scaleY: 0, transformOrigin: "center top" },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: thread.parentElement, start: "top 70%", end: "bottom 70%", scrub: 0.6 },
          },
        );
      });
      return () => {
        threads.forEach((thread) => {
          thread.classList.remove(...THREAD_ON);
          thread.classList.add(...THREAD_OFF);
        });
      };
    });

    // Images and web fonts change section heights after first paint
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh).catch(() => undefined);
    return () => window.removeEventListener("load", refresh);
  });

  return null;
};

export default ScrollFX;
