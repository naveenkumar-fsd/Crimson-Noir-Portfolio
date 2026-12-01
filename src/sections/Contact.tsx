import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import { portfolio } from "../data/portfolio";
import { gsap, useGSAP } from "../lib/gsap";
import { setupReveals } from "../lib/animate";
import { cleanUrl, externalLinkProps, hasEmail, buildMailto } from "../lib/links";
import SectionLabel from "../components/SectionLabel";
import CopyButton from "../components/CopyButton";
import ResumeButton from "../components/ResumeButton";

const { contact } = portfolio;

/** Signal portal: an armoured gateway ring with a radar sweep and expanding pulses. SVG + CSS only. */
function Portal({ live }: { live: boolean }) {
  const plates = 14;
  const arc = (r1: number, r2: number, a0: number, a1: number) => {
    const p = (r: number, a: number) =>
      `${(300 + Math.cos(a) * r).toFixed(1)} ${(300 + Math.sin(a) * r).toFixed(1)}`;
    return `M${p(r1, a0)}A${r1} ${r1} 0 0 1 ${p(r1, a1)}L${p(r2, a1)}A${r2} ${r2} 0 0 0 ${p(r2, a0)}Z`;
  };

  return (
    <svg
      viewBox="0 0 600 600"
      className="env h-full w-full"
      data-active={live}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="portal-core" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#d10a2c" stopOpacity=".5" />
          <stop offset=".6" stopColor="#850019" stopOpacity=".2" />
          <stop offset="1" stopColor="#090909" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="portal-sweep" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#d10a2c" stopOpacity="0" />
          <stop offset="1" stopColor="#ff4a66" stopOpacity=".55" />
        </linearGradient>
        <linearGradient id="portal-plate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a3a3d" />
          <stop offset=".5" stopColor="#161618" />
          <stop offset="1" stopColor="#2a2a2d" />
        </linearGradient>
      </defs>

      <circle className="p-ring" cx="300" cy="300" r="296" fill="url(#portal-core)" />

      {/* armoured gateway: segmented metal plates with a lit inner lip */}
      <g className="p-ring spin-slower" style={{ animationDuration: "140s" }}>
        {Array.from({ length: plates }, (_, i) => {
          const a0 = (i / plates) * Math.PI * 2 + 0.03;
          const a1 = ((i + 1) / plates) * Math.PI * 2 - 0.03;
          return (
            <path
              key={i}
              d={arc(292, 262, a0, a1)}
              fill="url(#portal-plate)"
              stroke="#a3a3a3"
              strokeOpacity=".4"
              strokeWidth=".8"
            />
          );
        })}
      </g>

      <circle
        className="p-ring"
        cx="300"
        cy="300"
        r="260"
        fill="none"
        stroke="#d10a2c"
        strokeWidth="2.4"
        style={{ filter: "drop-shadow(0 0 6px rgba(209,10,44,.9))" }}
      />
      <circle
        className="p-ring"
        cx="300"
        cy="300"
        r="254"
        fill="none"
        stroke="#ff4a66"
        strokeOpacity=".35"
        strokeWidth=".8"
      />
      <g className="p-ring spin-slow" style={{ animationDuration: "90s" }}>
        <circle
          cx="300"
          cy="300"
          r="236"
          fill="none"
          stroke="#a3a3a3"
          strokeOpacity=".5"
          strokeWidth=".9"
          strokeDasharray="1 7"
        />
      </g>

      {/* inner rings (visible around the terminal) */}
      {[200, 160, 120].map((r, i) => (
        <circle
          key={r}
          className="p-ring"
          cx="300"
          cy="300"
          r={r}
          fill="none"
          stroke={i % 2 ? "#a3a3a3" : "#d10a2c"}
          strokeOpacity={i % 2 ? 0.3 : 0.55}
          strokeWidth="1"
          strokeDasharray={i === 1 ? "3 9" : undefined}
        />
      ))}

      {/* radar sweep + pings */}
      <g className="p-ring spin-slow" style={{ animationDuration: "7s" }}>
        <path
          d="M300 300L300 46A254 254 0 0 1 480 120Z"
          fill="url(#portal-sweep)"
        />
      </g>
      {live &&
        [0, 1, 2].map((k) => (
          <circle
            key={k}
            className="radar-ping"
            cx="300"
            cy="300"
            r="250"
            fill="none"
            stroke="#ff4a66"
            strokeWidth="1.5"
            style={{ animationDelay: `${k * 1.3}s` }}
          />
        ))}
      <g stroke="#a3a3a3" strokeOpacity=".4" className="p-ring">
        <line x1="40" y1="300" x2="560" y2="300" />
        <line x1="300" y1="40" x2="300" y2="560" />
      </g>
      <circle cx="300" cy="300" r="5" fill="#d10a2c" className="pulse-soft" />
    </svg>
  );
}

// function Row({ label, children }: { label: string; children: React.ReactNode }) {
//   return (
//     <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-graphite py-4 first:border-t-0">
//       <div className="min-w-0">
//         <p className="label">{label}</p>
//         <div className="mt-1 break-all font-mono text-sm text-bone">{children}</div>
//       </div>
//     </li>
//   );
// }

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const portal = useRef<HTMLDivElement>(null);
  const gate = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState("");

  const [notice, setNotice] = useState<{
    type: "success" | "error";
    title: string;
    text: string;
  } | null>(null);

  const tiltGate = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      e.pointerType !== "mouse" ||
      !gate.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gate.current.style.transform = `perspective(1200px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg)`;
  };

  const resetGate = () => {
    if (gate.current) gate.current.style.transform = "";
  };

  const live = useInView(portal, { margin: "0px 0px -10% 0px" });
  const reduced = useReducedMotion();
  const github = cleanUrl(portfolio.socialLinks.github);
  const linkedin = cleanUrl(portfolio.socialLinks.linkedin);

  const sendMessage = (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  setNotice(null);

  if (!hasEmail) {
    setNotice({
      type: "error",
      title: "EMAIL CONFIGURATION ERROR",
      text: "Your email address is missing or invalid. Please try again later.",
    });
    return;
  }

  if (!message.trim()) {
    setNotice({
      type: "error",
      title: "MESSAGE REQUIRED",
      text: "Please enter a message before starting the transmission.",
    });
    return;
  }

  const mailtoUrl = buildMailto(
    portfolio.email,
    contact.subject,
    message.trim()
  );

  setNotice({
    type: "success",
    title: "EMAIL CLIENT OPENING",
    text: "Your email app should open with your message ready. Review it and press Send.",
  });

  window.location.href = mailtoUrl;
};
   

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      setupReveals(el, !!reduced);
      if (reduced) return;

      // portal rings activate one after another as the section scrolls in
      gsap.from(".p-ring", {
        scale: 0.55,
        opacity: 0,
        transformOrigin: "50% 50%",
        duration: 1.4,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: portal.current, start: "top 80%", once: true },
      });
    },
    { scope: root, dependencies: [reduced] },
  );

  return (
    <section
      ref={root}
      id="contact"
      aria-labelledby="contact-title"
      className="section noise relative overflow-clip bg-noir"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_48%,rgb(133_0_25/0.34),transparent_62%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-64 w-full opacity-30"
        style={{
          backgroundImage:
            "repeating-linear-gradient(166deg, transparent 0 22px, rgba(209,10,44,.18) 23px 24px, transparent 25px 42px)",
          maskImage: "linear-gradient(to top, black, transparent)",
        }}
      />

      <div className="container-x relative grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        {/* Editorial introduction */}
        <div className="relative z-10">
          <SectionLabel index="06" className="mb-6">
            CONTACT
          </SectionLabel>
          <h2
            id="contact-title"
            data-lines
            className="display text-[clamp(2.7rem,6.2vw,5.8rem)] leading-[0.94]"
            aria-label={contact.heading.join(" ")}
          >
            {contact.heading.map((line, i) => (
              <span key={line} className="line" aria-hidden="true">
                <span className={`line-in ${i === 1 ? "text-crimson-hi" : ""}`}>
                  {line}
                </span>
              </span>
            ))}
          </h2>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-bone/80" data-reveal>
            {contact.text}
          </p>
          <div className="mt-8 h-px w-full max-w-md bg-gradient-to-r from-crimson via-crimson/50 to-transparent" data-reveal />
          <p className="label mt-7 leading-loose" data-reveal>
            <b>●</b> AVAILABLE FOR · {contact.available}
          </p>
        </div>

        {/* Transmission panel + animated portal */}
        <div
          ref={portal}
          onPointerMove={tiltGate}
          onPointerLeave={resetGate}
          className="relative mx-auto grid w-full max-w-[760px] place-items-center sm:aspect-square"
        >
          <div ref={gate} aria-hidden="true" className="portal-tilt absolute inset-0 max-sm:-m-5">
            <Portal live={live} />
          </div>

          <div
            className="brackets relative z-10 w-full border border-crimson/80 bg-noir/95 p-5 shadow-[0_0_70px_-14px_rgb(209_10_44/0.58)] backdrop-blur-md sm:p-7 lg:p-8"
            data-reveal
          >
            <div className="mb-6 flex items-center justify-between border-b border-graphite pb-4">
              <p className="label">
                <b>&gt;_</b> TRANSMISSION
              </p>
              <p className="label">
                CHANNEL OPEN<span className="caret"> </span>
              </p>
            </div>

            <div className="mb-6">
              <h3 className="display text-3xl sm:text-4xl">
                CONTACT <span className="text-crimson-hi">ME</span>
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-bone/75 sm:text-base">
                I’m open to new opportunities, collaborations and meaningful conversations. Send a message and I’ll get back to you.
              </p>
            </div>

            {/* Email + social links */}
            <div className="mb-6 grid gap-3 border-b border-graphite pb-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              {hasEmail ? (
                <div className="flex min-w-0 items-center gap-3 border border-crimson/45 bg-black/35 p-3 sm:p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center border border-crimson/40 bg-crimson/10 text-crimson-hi">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="label mb-1">EMAIL</p>
                    <a
                      href={`mailto:${portfolio.email}`}
                      className="block break-all font-mono text-sm text-bone transition-colors hover:text-crimson-hi"
                    >
                      {portfolio.email}
                    </a>
                  </div>
                  <CopyButton text={portfolio.email} label="Copy" />
                </div>
              ) : (
                <div className="border border-dashed border-crimson/50 p-4 text-sm text-bone/60">
                  Add your email in <code>src/data/portfolio.ts</code>.
                </div>
              )}

              <div className="flex items-center gap-2 sm:pl-1">
                {github && (
                  <a
                    href={github}
                    {...externalLinkProps}
                    aria-label="Visit GitHub profile"
                    title="GitHub"
                    className="grid h-12 w-12 place-items-center border border-graphite text-bone transition-all hover:border-crimson hover:bg-crimson/10 hover:text-crimson-hi"
                    data-cursor="GITHUB"
                  >
                    <Github className="h-6 w-6" aria-hidden="true" />
                  </a>
                )}
                {linkedin && (
                  <a
                    href={linkedin}
                    {...externalLinkProps}
                    aria-label="Connect on LinkedIn"
                    title="LinkedIn"
                    className="grid h-12 w-12 place-items-center border border-graphite text-bone transition-all hover:border-crimson hover:bg-crimson/10 hover:text-crimson-hi"
                    data-cursor="LINKEDIN"
                  >
                    <Linkedin className="h-6 w-6" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            {/* Editable visitor message */}
            <form onSubmit={sendMessage}>
              <label htmlFor="contact-message" className="label mb-3 block">
                <b>//</b> YOUR MESSAGE
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={5}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  if (notice) setNotice(null);
                }}
                placeholder="Have an opportunity or something to discuss? Drop me a message..."
                className="w-full resize-y border border-crimson/70 bg-black/45 px-4 py-4 font-mono text-sm leading-relaxed text-bone outline-none transition-all placeholder:text-mute/80 focus:border-crimson-hi focus:shadow-[0_0_22px_-10px_rgba(255,74,102,.8)]"
              />
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  disabled={!hasEmail}
                  className="btn btn-solid inline-flex min-h-12 items-center justify-center gap-3 px-7 disabled:cursor-not-allowed disabled:opacity-40"
                  data-cursor="SEND"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send message
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <p className="max-w-xs text-xs leading-relaxed text-bone/50">
                  Opens your email app with the message ready. Review it, then press Send.
                </p>
              </div>

              {/* Custom success / error notification */}
              {notice && (
                <div
                  role={notice.type === "error" ? "alert" : "status"}
                  aria-live={notice.type === "error" ? "assertive" : "polite"}
                  className={`mt-5 flex items-start gap-3 border p-4 backdrop-blur-md ${
                    notice.type === "success"
                      ? "border-emerald-500/40 bg-emerald-500/10 shadow-[0_0_25px_-12px_rgba(16,185,129,.5)]"
                      : "border-red-500/40 bg-red-500/10 shadow-[0_0_25px_-12px_rgba(239,68,68,.5)]"
                  }`}
                >
                  {notice.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                  )}

                  <div className="min-w-0 flex-1">
                    <p
                      className={`label font-semibold ${
                        notice.type === "success" ? "text-emerald-400" : "text-red-400"
                      }`}
                    >
                      {notice.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-bone/80">
                      {notice.text}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setNotice(null)}
                    aria-label="Dismiss notification"
                    className="text-bone/50 transition-colors hover:text-bone"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </form>

            <div className="mt-6 border-t border-graphite pt-5">
              <ResumeButton label="Download resume" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
