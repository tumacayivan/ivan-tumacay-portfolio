import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Scroll moments shared by every page of the file, scrubbed to the scroll:
 *  - the faded CLASSIFIED / TOP SECRET watermarks slide across their page
 *    slower than the paper, like a print on a sheet underneath
 *  - the red hazard tape beside each heading is pulled across as it arrives
 *  - the VERIFIED stamp on the "why" page comes down onto the paper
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

      gsap.utils.toArray<HTMLElement>("[data-fx='stamp']").forEach((stamp) => {
        gsap.fromTo(
          stamp,
          { scale: 2.1, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            ease: "power2.in",
            scrollTrigger: { trigger: stamp, start: "top 92%", end: "top 55%", scrub: 0.4 },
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
