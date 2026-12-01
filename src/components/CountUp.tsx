import { useRef } from "react";
import { useReducedMotion } from "motion/react";
import { gsap, useGSAP } from "../lib/gsap";

/** Counts from 0 to `to` once, when scrolled into view. Only use with numbers that are verifiably true. */
export default function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const fmt = (n: number) => String(n).padStart(2, "0");

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || reduced) return;
      el.textContent = fmt(0);
      const o = { v: 0 };
      gsap.to(o, {
        v: to,
        duration: 1.5,
        ease: "power2.out",
        snap: { v: 1 },
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
        onUpdate: () => {
          el.textContent = fmt(o.v);
        },
      });
    },
    { scope: ref, dependencies: [to, reduced] },
  );

  return <span ref={ref}>{fmt(to)}</span>;
}
