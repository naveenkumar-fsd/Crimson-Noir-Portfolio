import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { gsap } from "../lib/gsap";
import { useMediaQuery } from "../hooks/useMediaQuery";

/** Minimal crosshair cursor with contextual labels (data-cursor="VIEW PROJECT"). Desktop + fine pointer only. */
export default function Cursor() {
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!fine || reduced) return;
    const el = root.current!;
    document.documentElement.classList.add("cursor-on");
    const xTo = gsap.quickTo(el, "x", { duration: 0.16, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.16, ease: "power3" });

    const onMove = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      el.style.opacity = "1";
    };
    const onOver = (e: PointerEvent) => {
      const target = (e.target as Element | null)?.closest<HTMLElement>("[data-cursor], a, button, input, textarea, summary");
      const text = target?.dataset.cursor ?? (target?.tagName === "A" ? "OPEN" : "");
      el.dataset.hover = target ? "true" : "false";
      if (label.current) label.current.textContent = text;
    };
    const onDown = () => (el.dataset.down = "true");
    const onUp = () => (el.dataset.down = "false");
    const onLeave = () => (el.style.opacity = "0");

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.documentElement.classList.remove("cursor-on");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [fine, reduced]);

  if (!fine || reduced) return null;
  return (
    <div ref={root} aria-hidden="true" data-hover="false" data-down="false" className="group pointer-events-none fixed left-0 top-0 z-[300] opacity-0 mix-blend-difference">
      <span className="absolute -left-[13px] top-0 h-px w-[26px] bg-bone transition-transform duration-300 group-data-[hover=true]:scale-x-50" />
      <span className="absolute left-0 -top-[13px] h-[26px] w-px bg-bone transition-transform duration-300 group-data-[hover=true]:scale-y-50" />
      <span className="absolute -left-[3px] -top-[3px] size-[6px] rounded-full bg-crimson transition-transform duration-300 group-data-[down=true]:scale-150" />
      <span className="absolute -left-[22px] -top-[22px] size-[44px] scale-0 rounded-full border border-bone/80 transition-transform duration-300 group-data-[hover=true]:scale-100" />
      <span ref={label} className="absolute left-7 top-5 whitespace-nowrap font-mono text-[10px] tracking-[0.18em] text-bone" />
    </div>
  );
}
