import { useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { portfolio } from "../data/portfolio";
import { useDialogA11y } from "../hooks/useDialogA11y";
import NKMark from "./brand/NKMark";
import MenuToggle from "./MenuToggle";

interface Props {
  open: boolean;
  active: string;
  onClose: () => void;
}

function Panel({ active, onClose }: Omit<Props, "open">) {
  const ref = useRef<HTMLDivElement>(null);
  useDialogA11y(ref, onClose);
  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      tabIndex={-1}
      className="fixed inset-0 z-[70] flex flex-col bg-noir px-[var(--pad-x)]"
      initial={{ clipPath: "circle(0px at calc(100% - 2.6rem) 2.2rem)" }}
      animate={{ clipPath: "circle(160% at calc(100% - 2.6rem) 2.2rem)" }}
      exit={{ clipPath: "circle(0px at calc(100% - 2.6rem) 2.2rem)" }}
      transition={{ duration: 0.7, ease: [0.77, 0, 0.18, 1] }}
    >
      <div className="absolute inset-0 grid-bg opacity-60" aria-hidden="true" />
      <div className="relative flex h-[var(--nav-h)] items-center justify-between">
        <NKMark variant="flat" className="h-8 w-auto" />
        <MenuToggle open onClick={onClose} />
      </div>
      <nav aria-label="Mobile" className="relative flex flex-1 flex-col justify-center gap-1 pb-16">
        {portfolio.navLinks.map((l, i) => (
          <motion.a
            key={l.id}
            href={l.href}
            onClick={onClose}
            aria-current={active === l.id ? "page" : undefined}
            className="display flex items-baseline gap-4 py-1 text-[clamp(3rem,15vw,6rem)] text-bone aria-[current=page]:text-crimson"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1, transition: { delay: 0.25 + i * 0.06, duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
          >
            <span className="label !text-crimson-hi">{String(i + 1).padStart(2, "0")}</span>
            {l.label}
          </motion.a>
        ))}
        <p className="label mt-8">
          <b>//</b> {portfolio.location}
        </p>
      </nav>
    </motion.div>
  );
}

export default function MobileMenu({ open, active, onClose }: Props) {
  return <AnimatePresence>{open && <Panel active={active} onClose={onClose} />}</AnimatePresence>;
}
