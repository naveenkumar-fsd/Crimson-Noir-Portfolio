import { useState } from "react";
import { motion } from "motion/react";
import { portfolio } from "../data/portfolio";
import { useActiveSection } from "../hooks/useActiveSection";
import { useScrolled } from "../hooks/useScrolled";
import { useIntro } from "./intro/IntroContext";
import NKMark from "./brand/NKMark";
import MenuToggle from "./MenuToggle";
import MobileMenu from "./MobileMenu";
import ResumeButton from "./ResumeButton";

const IDS = portfolio.navLinks.map((l) => l.id);

export default function Navbar() {
  const { ready } = useIntro();
  const active = useActiveSection(IDS);
  const scrolled = useScrolled(24);
  const [open, setOpen] = useState(false);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,opacity,transform] duration-500 ${
          scrolled ? "border-b border-graphite bg-noir/80 backdrop-blur-md" : "border-b border-transparent"
        } ${ready ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"}`}
      >
        <nav aria-label="Primary" className="flex h-[var(--nav-h)] items-center justify-between px-[var(--pad-x)]">
          <a href="#home" aria-label="NAVEEN — back to top" className="flex items-center gap-3" data-cursor="HOME">
            <NKMark variant="flat" className="h-8 w-auto" />
            <span className="label hidden !text-bone sm:block">NAVEENKUMAR M</span>
          </a>

          <ul className="hidden items-center gap-1 md:flex">
            {portfolio.navLinks.map((l, i) => {
              const isActive = active === l.id;
              return (
                <li key={l.id}>
                  <a
                    href={l.href}
                    aria-current={isActive ? "page" : undefined}
                    className="split-link label relative block px-3.5 py-2.5 transition-colors hover:!text-bone aria-[current=page]:!text-bone lg:px-4"
                  >
                    {isActive && (
                      <motion.span layoutId="nav-pill" className="absolute inset-0 border border-crimson/70 bg-crimson/10" transition={{ type: "spring", stiffness: 420, damping: 36 }} />
                    )}
                    <span className="relative">
                      <span className="tick mr-1.5">{String(i + 1).padStart(2, "0")}</span>
                      {l.label}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            <ResumeButton className="hidden lg:inline-flex" />
            <div className="md:hidden">
              <MenuToggle open={open} onClick={() => setOpen(true)} />
            </div>
          </div>
        </nav>
      </header>
      <MobileMenu open={open} active={active} onClose={() => setOpen(false)} />
    </>
  );
}
