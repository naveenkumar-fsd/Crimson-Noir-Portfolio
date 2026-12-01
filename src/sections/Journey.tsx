import { useRef, useState } from "react";
import JourneyPath, { driveJourney } from "./journey/JourneyPath";
import { useReducedMotion } from "motion/react";
import { portfolio } from "../data/portfolio";
import { gsap, ScrollTrigger, useGSAP } from "../lib/gsap";
import { setupReveals } from "../lib/animate";
import SectionLabel from "../components/SectionLabel";

const steps = portfolio.journey;
const N = steps.length;

/** Gauge whose needle sweeps with scroll progress — a nod to the "progress" dial in the approved reference. */
function Dial() {
  const ticks = Array.from({ length: 28 }, (_, i) => i);
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="dial-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e6e6e6" />
          <stop offset=".4" stopColor="#6d6d6d" />
          <stop offset=".65" stopColor="#cfcfcf" />
          <stop offset="1" stopColor="#3b3b3b" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="96" fill="url(#dial-metal)" />
      <circle cx="100" cy="100" r="88" fill="#0b0b0b" />
      <circle cx="100" cy="100" r="88" fill="none" stroke="#d10a2c" strokeOpacity=".5" />
      {ticks.map((i) => {
        const a = ((-135 + (i * 270) / (ticks.length - 1)) * Math.PI) / 180;
        const major = i % 9 === 0;
        const r1 = major ? 62 : 70;
        return (
          <line
            key={i}
            x1={100 + Math.sin(a) * r1}
            y1={100 - Math.cos(a) * r1}
            x2={100 + Math.sin(a) * 80}
            y2={100 - Math.cos(a) * 80}
            stroke={major ? "#f2eee8" : "#a3a3a3"}
            strokeOpacity={major ? 1 : 0.6}
            strokeWidth={major ? 2.4 : 1}
          />
        );
      })}
      <g className="j-needle">
        <line x1="100" y1="112" x2="100" y2="30" stroke="#d10a2c" strokeWidth="2.6" strokeLinecap="round" />
      </g>
      <circle cx="100" cy="100" r="7" fill="#d10a2c" />
      <circle cx="100" cy="100" r="2.5" fill="#090909" />
    </svg>
  );
}

export default function Journey() {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const orbRef = useRef<SVGGElement>(null);
  const camRef = useRef<SVGGElement>(null);
  const laneRef = useRef<SVGPolylineElement>(null);
  const reduced = useReducedMotion();
  const [reached, setReached] = useState(0);

  useGSAP(
    () => {
      const el = root.current;
      const ol = list.current;
      if (!el || !ol) return;
      setupReveals(el, !!reduced);

      if (reduced) {
        gsap.set(".j-line", { scaleY: 1 });
        gsap.set(".j-needle", { rotation: 135, svgOrigin: "100 100" });
        driveJourney(1, orbRef.current, camRef.current, laneRef.current, N);
        setReached(N);
        return;
      }

      const scrub = { trigger: ol, start: "top 58%", end: "bottom 68%", scrub: 0.5 };
      gsap.fromTo(".j-line", { scaleY: 0 }, { scaleY: 1, ease: "none", transformOrigin: "top center", scrollTrigger: scrub });
      gsap.fromTo(".j-needle", { rotation: -135, svgOrigin: "100 100" }, { rotation: 135, svgOrigin: "100 100", ease: "none", scrollTrigger: scrub });

      // scroll drives the traveller on the road + a slow camera push (scrubbed so it feels weighty)
      const prox = { p: 0 };
      driveJourney(0, orbRef.current, camRef.current, laneRef.current, N);
      gsap.to(prox, {
        p: 1,
        ease: "none",
        scrollTrigger: { ...scrub, scrub: 0.8 },
        onUpdate: () => driveJourney(prox.p, orbRef.current, camRef.current, laneRef.current, N),
      });

      // only the milestone <li>s (not the tag chips inside them)
      ol.querySelectorAll(":scope > li").forEach((item, i) => {
        ScrollTrigger.create({
          trigger: item,
          start: "top 62%",
          onEnter: () => setReached((r) => Math.max(r, i + 1)),
          onLeaveBack: () => setReached(i),
        });
      });
    },
    { scope: root, dependencies: [reduced] },
  );

  return (
    <section ref={root} id="journey" aria-labelledby="journey-title" className="section noise overflow-clip bg-noir">
      {/* environment: crimson moon + perspective grid floor (decorative) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle_at_35%_35%,#a30a28,#5a0010_60%,#1a0006)] opacity-70 sm:h-[520px] sm:w-[520px]" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 [perspective:520px]">
          <div className="grid-floor h-full w-full origin-bottom [transform:rotateX(64deg)]" />
        </div>
      </div>

      <div className="container-x relative grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionLabel index="04" className="mb-6">
            DEVELOPMENT JOURNEY
          </SectionLabel>
          <h2 id="journey-title" data-lines className="display text-[clamp(2.6rem,11.5vw,4.8rem)] lg:text-[clamp(2.3rem,4.7vw,4.4rem)]" aria-label="My development journey">
            <span className="line" aria-hidden="true">
              <span className="line-in">MY</span>
            </span>
            <span className="line" aria-hidden="true">
              <span className="line-in text-crimson-hi">DEVELOPMENT</span>
            </span>
            <span className="line" aria-hidden="true">
              <span className="line-in">JOURNEY</span>
            </span>
          </h2>
          <p className="mt-6 max-w-sm text-bone/80" data-reveal>
            A timeline of learning, building and progress: where I studied, what I learned, and what I have built so far.
          </p>
          {/* perspective road: the traveller advances with scroll, platforms light up as milestones are reached */}
          <div className="brackets relative mt-8 aspect-[4/3] max-h-[300px] w-full max-w-[440px] overflow-hidden border border-graphite bg-coal" data-reveal>
            <JourneyPath n={N} reached={reached} orbRef={orbRef} camRef={camRef} laneRef={laneRef} labels={steps.map((s) => s.label)} />
            <div className="pointer-events-none absolute left-2 top-2 h-[68px] w-[68px] sm:h-20 sm:w-20">
              <Dial />
            </div>
            <p className="label pointer-events-none absolute bottom-3 left-4 flex items-baseline gap-3" aria-hidden="true">
              <b>PROGRESS</b>
              <span className="display text-3xl text-bone">
                {String(reached).padStart(2, "0")}
                <span className="text-mute"> / {String(N).padStart(2, "0")}</span>
              </span>
            </p>
          </div>
        </div>

        <ol ref={list} className="relative">
          {/* crimson path: base rail + scroll-drawn fill */}
          <span aria-hidden="true" className="absolute bottom-3 left-[11px] top-3 w-px bg-graphite sm:left-[15px]" />
          <span aria-hidden="true" className="j-line absolute bottom-3 left-[10px] top-3 w-[3px] bg-crimson shadow-[0_0_14px_rgb(209_10_44/0.7)] sm:left-[14px]" />

          {steps.map((s, i) => {
            const on = i < reached;
            return (
              <li key={s.id} data-on={on} className="group relative pb-10 pl-12 last:pb-0 sm:pl-16">
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-7 grid h-6 w-6 rotate-45 place-items-center border transition-colors duration-500 sm:h-8 sm:w-8 ${on ? "border-crimson bg-crimson" : "border-mute/50 bg-noir"}`}
                />
                <article
                  data-reveal
                  className={`brackets border bg-coal/80 p-6 backdrop-blur-[2px] transition-[border-color,transform] duration-500 sm:p-8 ${on ? "border-crimson" : "border-graphite"} ${i % 2 ? "lg:ml-10" : ""}`}
                >
                  <p className="label">
                    <b>{s.label}</b> {s.period ? `· ${s.period}` : ""}
                  </p>
                  <h3 className="display mt-2 text-4xl sm:text-5xl">{s.title}</h3>
                  {s.subtitle && <p className="mt-1 font-mono text-sm text-crimson-hi">{s.subtitle}</p>}
                  <p className="mt-4 max-w-xl text-bone/80">{s.detail}</p>
                  {s.tags && (
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {s.tags.map((t) => (
                        <li key={t} className="chip">
                          {t}
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
