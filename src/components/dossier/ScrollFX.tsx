import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Page-wide scroll moments for the dossier, scrubbed to the scroll position:
 *  - the faded watermark printed behind each file slides slower than the
 *    paper, like a second sheet underneath
 *  - the redaction bar over each divider's label lifts as the divider arrives
 *  - the VERIFIED stamp presses down onto the report as it comes into view
 * Only transforms and opacity are animated. Nothing runs when the visitor
 * prefers reduced motion.
 */
const ScrollFX = () => {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add({ desktop: MOTION.desktop, mobile: MOTION.mobile }, (ctx) => {
      const travel = ctx.conditions?.desktop ? 22 : 10;
      gsap.utils.toArray<HTMLElement>("main .watermark").forEach((mark) => {
        const section = mark.closest("section") ?? mark.parentElement;
        gsap.fromTo(
          mark,
          { yPercent: travel },
          {
            yPercent: -travel,
            ease: "none",
            scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    });

    mm.add(MOTION.any, () => {
      gsap.utils.toArray<HTMLElement>("[data-fx='redact']").forEach((bar) => {
        gsap.fromTo(
          bar,
          { scaleX: 1, opacity: 1, transformOrigin: "right center" },
          {
            scaleX: 0,
            ease: "none",
            scrollTrigger: { trigger: bar.closest("[data-divider]") ?? bar, start: "top 92%", end: "top 55%", scrub: 0.5 },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-fx='stamp']").forEach((stamp) => {
        gsap.fromTo(
          stamp,
          { scale: 1.8, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            ease: "power2.in",
            scrollTrigger: { trigger: stamp, start: "top 92%", end: "top 55%", scrub: 0.4 },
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
