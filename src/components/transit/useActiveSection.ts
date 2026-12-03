import { useEffect, useState } from "react";
import { SCENES } from "./sections";

/**
 * The id of the scene currently under the reading line (40% down the
 * screen). Reads positions on scroll, throttled to one check per frame, so
 * it stays right on every device without an IntersectionObserver per section.
 */
export const useActiveSection = (): string => {
  const [active, setActive] = useState(SCENES[0].id);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = SCENES[0].id;
      for (const s of SCENES) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) current = s.id;
      }
      // The transmission panel is short, so it may never cross the line: the very bottom counts as arriving
      if (atBottom) current = SCENES[SCENES.length - 1].id;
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
