import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Page-wide scroll moments, scrubbed to the scroll position:
 *  - the filament rule on top of a section burns across as it arrives
 *  - the word on fire in each headline is pulled into focus and exposed
 *    as it rises into the frame, like a print coming up in the tray
 *  - the stencilled document code in the margin runs slower than the
 *    page, like the edge numbers on a strip of film (desktop only)
 * Only transforms, opacity and filter are animated, never colours.
 * Nothing runs when the visitor prefers reduced motion.
 */
const ScrollFX = () => {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION.any, () => {
      gsap.utils.toArray<HTMLElement>("[data-fx='filament']").forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0, transformOrigin: "left center" },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: rule.parentElement, start: "top 95%", end: "top 35%", scrub: 0.6 },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-fx='exposure']").forEach((word) => {
        gsap.fromTo(
          word,
          { opacity: 0.25, filter: "blur(6px)" },
          {
            opacity: 1,
            filter: "blur(0px)",
            ease: "none",
            scrollTrigger: { trigger: word, start: "top 95%", end: "top 60%", scrub: 0.8 },
          },
        );
      });
    });

    mm.add(MOTION.desktop, () => {
      gsap.utils.toArray<HTMLElement>("[data-fx='margin-code']").forEach((code) => {
        gsap.fromTo(
          code,
          // The margin is turned 180°, so +y here is up on screen: it starts high and trails the page down
          { y: 48 },
          {
            y: -48,
            ease: "none",
            scrollTrigger: { trigger: code.closest("header") ?? code, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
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
