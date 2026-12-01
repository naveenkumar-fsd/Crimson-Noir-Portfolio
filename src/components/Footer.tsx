import { ArrowUp, ArrowUpRight } from "lucide-react";
import NKMark from "./brand/NKMark";

const footerLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Journey", href: "#journey" },
  { label: "Contact", href: "#contact" },
];

export default function Footer() {
  return (
    <footer className="border-t border-graphite px-[var(--pad-x)]">
      <div className="container-x">

        {/* Top Footer */}
        <div className="flex flex-col justify-between gap-6 py-10 sm:flex-row sm:items-center">

          <a href="#home" className="flex items-center gap-4">
            <NKMark variant="flat" className="h-9 w-auto" />

            <div>
              <p className="font-display text-lg font-semibold tracking-wider">
                NAVEENKUMAR M<span className="text-crimson">.</span>
              </p>
              <p className="label text-muted">
                FULL STACK DEVELOPER
              </p>
            </div>
          </a>

          <a
            href="#home"
            className="btn btn-line btn-sm group"
            data-cursor="TOP"
          >
            Back to top
            <ArrowUp
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:-translate-y-1"
            />
          </a>
        </div>

        {/* Divider */}
        <div className="border-t border-graphite" />

        {/* Navigation Links */}
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-7 gap-y-4 py-7"
        >
          {footerLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="label text-muted transition-colors duration-300 hover:text-crimson"
            >
              {link.label}
              <ArrowUpRight
                aria-hidden="true"
                className="ml-1 inline h-3 w-3 opacity-0 transition-opacity duration-300 hover:opacity-100"
              />
            </a>
          ))}
        </nav>

        {/* Bottom Copyright */}
        <div className="flex flex-col justify-between gap-3 border-t border-graphite py-6 sm:flex-row sm:items-center">

          <p className="label text-muted">
            © {new Date().getFullYear()} NAVEENKUMAR M. ALL RIGHTS RESERVED.
          </p>

          <p className="label text-muted">
            DESIGNED & DEVELOPED WITH
            <span className="mx-1 text-crimson">♥</span>
            IN CHENNAI, INDIA.
          </p>

        </div>

      </div>
    </footer>
  );
}