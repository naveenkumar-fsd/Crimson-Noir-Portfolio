import { gsap } from "./gsap";

/**
 * Scroll reveals driven by data attributes (call inside useGSAP so everything is cleaned up automatically):
 *   data-reveal="0.1"  → fade-up once when it enters the viewport (value = optional delay in seconds)
 *   data-lines         → children `.line-in` slide up one by one (line-by-line heading reveal)
 */
export function setupReveals(scope: Element, reduced: boolean) {
  if (reduced) return;
  scope.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      y: 28,
      opacity: 0,
      duration: 0.9,
      delay: Number(el.dataset.reveal) || 0,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
  });
  scope.querySelectorAll<HTMLElement>("[data-lines]").forEach((el) => {
    gsap.from(el.querySelectorAll(".line-in"), {
      yPercent: 115,
      duration: 1.05,
      stagger: 0.12,
      ease: "power4.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });
}
