import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Scroll moments shared by the whole trading floor, scrubbed to the scroll:
 *  - the giant faded WALL STREET style titles behind each section slide
 *    across slower than the page, like a board seen from the floor
 *  - the gold hazard tape beside the headings is pulled across as it arrives
 *  - the stock tape under the hero lurches with the scroll on top of its
 *    own crawl, as if the market just moved
 * Nothing runs when the visitor prefers reduced motion.
 */
const ScrollFX = () => {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION.any, () => {
      gsap.utils.toArray<HTMLElement>("main section .diag-stripes-red").forEach((tape) => {
        gsap.fromTo(
          tape,
          { scaleX: 0, transformOrigin: "left center" },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: tape, start: "top 95%", end: "top 60%", scrub: 0.5 },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-fx='tape']").forEach((tape) => {
        gsap.fromTo(
          tape,
          { x: 0 },
          {
            x: -260,
            ease: "none",
            scrollTrigger: { trigger: tape.closest("section"), start: "top bottom", end: "bottom top", scrub: 0.6 },
          },
        );
      });
    });

    mm.add(MOTION.desktop, () => {
      gsap.utils.toArray<HTMLElement>(".watermark").forEach((mark, i) => {
        const section = mark.closest("section");
        if (!section) return;
        const dir = i % 2 === 0 ? 1 : -1;
        gsap.fromTo(
          mark,
          { xPercent: -7 * dir, yPercent: 12 },
          {
            xPercent: 7 * dir,
            yPercent: -12,
            ease: "none",
            scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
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
