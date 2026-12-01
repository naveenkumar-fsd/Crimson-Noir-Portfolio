import { useEffect } from "react";

/**
 * Crimson "section wipe": a hairline that draws across the top of each `.section` the first time it scrolls into view.
 * Pure IntersectionObserver + CSS (no extra animation loop). Reduced motion: shown immediately.
 */
export default function SectionWipes() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".section"));
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el) => (el.dataset.in = "true"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.in = "true";
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.08 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
