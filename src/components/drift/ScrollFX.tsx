import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Page-wide scroll moments that every section shares, scrubbed to the
 * scroll position:
 *  - the livery stripe on top of a section draws across as it arrives
 *  - the vertical kanji beside each heading drifts slower than the page
 *  - the leaning accent word slides into place under the reader's eye
 * Nothing runs when the visitor prefers reduced motion.
 */
const ScrollFX = () => {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION.any, () => {
      gsap.utils.toArray<HTMLElement>("main section > .livery").forEach((bar) => {
        gsap.fromTo(
          bar,
          { scaleX: 0, transformOrigin: "left center" },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: bar.parentElement, start: "top 95%", end: "top 35%", scrub: 0.6 },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-fx='accent']").forEach((word) => {
        gsap.fromTo(
          word,
          { xPercent: -8, skewX: -8 },
          {
            xPercent: 0,
            skewX: 0,
            ease: "none",
            scrollTrigger: { trigger: word, start: "top 98%", end: "top 55%", scrub: 0.8 },
          },
        );
      });
    });

    mm.add(MOTION.desktop, () => {
      gsap.utils.toArray<HTMLElement>("[data-fx='kanji']").forEach((kanji) => {
        gsap.fromTo(
          kanji,
          { yPercent: 35 },
          {
            yPercent: -35,
            ease: "none",
            scrollTrigger: { trigger: kanji.parentElement, start: "top bottom", end: "bottom top", scrub: true },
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
