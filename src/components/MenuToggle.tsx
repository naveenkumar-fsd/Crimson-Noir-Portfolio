import { motion } from "motion/react";

/** Hamburger that morphs into an X. */
export default function MenuToggle({ open, onClick }: { open: boolean; onClick: () => void }) {
  const line = { stroke: "currentColor", strokeWidth: 2, strokeLinecap: "square" as const };
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
      className="relative grid size-12 place-items-center border border-bone/30 text-bone transition-colors hover:border-crimson"
      data-cursor={open ? "CLOSE" : "MENU"}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <motion.line x1="4" x2="20" {...line} initial={false} animate={open ? { y1: 12, y2: 12, rotate: 45 } : { y1: 7, y2: 7, rotate: 0 }} style={{ originX: "12px", originY: "12px" }} />
        <motion.line x1="4" x2="20" y1="12" y2="12" {...line} initial={false} animate={{ opacity: open ? 0 : 1, scaleX: open ? 0 : 1 }} style={{ originX: "12px", originY: "12px" }} />
        <motion.line x1="4" x2="20" {...line} initial={false} animate={open ? { y1: 12, y2: 12, rotate: -45 } : { y1: 17, y2: 17, rotate: 0 }} style={{ originX: "12px", originY: "12px" }} />
      </svg>
    </button>
  );
}
