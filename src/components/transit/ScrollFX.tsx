import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Page-wide scroll moments, scrubbed to the scroll position:
 *  - each docking ring's latch turns with the approach and seats as it
 *    passes the middle of the frame, while its label slides into place
 *  - the horizon line on top of a section opens out from the centre
 *  - (desktop) the gold stage rail beside each heading draws down
 * Nothing runs when the visitor prefers reduced motion.
 */
const ScrollFX = () => {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION.any, () => {
      gsap.utils.toArray<HTMLElement>("[data-fx='latch']").forEach((latch) => {
        gsap.fromTo(
          latch,
          { rotate: -135, scale: 0.82 },
          {
            rotate: 45,
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: latch, start: "top bottom", end: "bottom top", scrub: 0.8 },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-fx='ring-label']").forEach((label) => {
        gsap.fromTo(
          label,
          { x: 36, opacity: 0.15 },
          {
            x: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: label, start: "top 95%", end: "top 55%", scrub: 0.6 },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-fx='horizon']").forEach((line) => {
        gsap.fromTo(
          line,
          { scaleX: 0, transformOrigin: "center center" },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: line.parentElement, start: "top 95%", end: "top 40%", scrub: 0.6 },
          },
        );
      });
    });

    mm.add(MOTION.desktop, () => {
      gsap.utils.toArray<HTMLElement>("[data-fx='stage-rail']").forEach((rail) => {
        gsap.fromTo(
          rail,
          { scaleY: 0, transformOrigin: "center top" },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: rail, start: "top 90%", end: "bottom 45%", scrub: 0.6 },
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
