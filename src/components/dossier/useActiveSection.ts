import { useEffect, useState } from "react";
import { SECTIONS } from "./sections";

/**
 * The id of the section currently under the reading line (40% down the
 * screen). Reads positions on scroll, throttled to one check per frame, so
 * it stays right on every device without an IntersectionObserver per section.
 */
export const useActiveSection = (): string => {
  const [active, setActive] = useState(SECTIONS[0].id);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = SECTIONS[0].id;
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) current = s.id;
      }
      // The last file is short, so it never crosses the line: treat the very bottom as reaching it
      if (atBottom) current = SECTIONS[SECTIONS.length - 1].id;
      setActive((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return active;
};
