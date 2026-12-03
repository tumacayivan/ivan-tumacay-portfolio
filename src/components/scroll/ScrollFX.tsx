import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** File headers such as "SECTION 04 // PORTFOLIO" or "ANNEX 07 // ...", typed out as they arrive. */
const FILE_HEADER = /^(SECTION|ANNEX) \d{2} \/\//;

const fileHeaders = () =>
  gsap.utils
    .toArray<HTMLElement>("section span, section p")
    .filter((el) => el.childElementCount === 0 && FILE_HEADER.test(el.textContent?.trim() ?? ""));

/** Each big background watermark (CLASSIFIED, CASE FILES, ...) drifts against the page by this share of the screen. */
const watermarkDrift = (share: number) => {
  gsap.utils.toArray<HTMLElement>("section .watermark").forEach((mark) => {
    // Move the full-size layer that holds the watermark, so its own rotation is left alone
    const layer = mark.parentElement;
    if (!layer) return;
    gsap.fromTo(
      layer,
      { y: () => window.innerHeight * share },
      {
        y: () => window.innerHeight * -share,
        ease: "none",
        scrollTrigger: { trigger: layer.parentElement, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      },
    );
  });
};

/**
 * Page-wide scroll moments for the dossier, scrubbed to the scroll position:
 *  - the stamped watermarks behind every page drift slower than the paper
 *  - each file header is typed out, key by key, as it reaches the reader
 *  - the VERIFIED stamp lands on the report as it scrolls into view
 * Nothing runs when the visitor prefers reduced motion.
 */
const ScrollFX = () => {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION.desktop, () => watermarkDrift(0.14));
    mm.add(MOTION.mobile, () => watermarkDrift(0.06));

    mm.add(MOTION.any, () => {
      fileHeaders().forEach((header) => {
        const keys = Math.max(8, Math.min(40, header.textContent?.length ?? 20));
        gsap.fromTo(
          header,
          { clipPath: "inset(0% 100% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: `steps(${keys})`,
            scrollTrigger: { trigger: header, start: "top 95%", end: "top 65%", scrub: 0.3 },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-fx='stamp']").forEach((stamp) => {
        gsap.fromTo(
          stamp,
          { scale: 1.6, rotation: -14, autoAlpha: 0 },
          {
            scale: 1,
            rotation: -6,
            autoAlpha: 1,
            ease: "power2.in",
            scrollTrigger: { trigger: stamp, start: "top 90%", end: "top 55%", scrub: 0.4 },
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
