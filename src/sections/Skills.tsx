import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import { portfolio } from "../data/portfolio";
import { gsap, useGSAP } from "../lib/gsap";
import { setupReveals } from "../lib/animate";
import { useMediaQuery } from "../hooks/useMediaQuery";
import SectionLabel from "../components/SectionLabel";
import SkillIcon from "./skills/SkillIcon";

const skills = portfolio.skills;
const N = skills.length;
const STEP = 360 / N;
const mod = (i: number) => ((i % N) + N) % N;

/**
 * 3D cylinder carousel (CSS 3D transforms, GSAP for the rotation).
 * It advances on its own, decelerates, stops with one card facing forward and names it below.
 * Drag / swipe, arrows, prev/next buttons and clicking a card all work; any interaction pauses auto-rotation for a while.
 */
export default function Skills() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cyl = useRef<HTMLDivElement>(null);
  const idx = useRef(0); // continuous index (can go negative / beyond N)
  const pausedUntil = useRef(0);
  const drag = useRef({ on: false, moved: false, x0: 0, base: 0, id: -1 });
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const reduced = useReducedMotion();
  const small = useMediaQuery("(max-width: 640px)");
  const inView = useInView(stage, { margin: "-10% 0px -10% 0px" });

  const cw = small ? 120 : 176;
  const ch = small ? 160 : 228;
  const r = Math.round(cw / 2 / Math.tan(Math.PI / N)) + (small ? 12 : 30);

  useGSAP(
    () => {
      if (root.current) setupReveals(root.current, !!reduced);
    },
    { scope: root, dependencies: [reduced] },
  );

  // keep the cylinder pushed back by its radius so the front card sits at z = 0
  useEffect(() => {
    if (cyl.current) gsap.set(cyl.current, { z: -r, rotationY: -idx.current * STEP });
  }, [r]);

  const goTo = useCallback(
    (i: number) => {
      idx.current = i;
      setActive(mod(i));
      if (!cyl.current) return;
      gsap.to(cyl.current, {
        rotationY: -i * STEP,
        duration: reduced ? 0 : 1.9,
        ease: "power3.inOut",
        overwrite: true,
      });
    },
    [reduced],
  );

  const user = useCallback(
    (i: number) => {
      pausedUntil.current = Date.now() + 9000;
      goTo(i);
    },
    [goTo],
  );

  // automatic rotation: move to the next card, settle, dwell, repeat. Only while visible.
  useEffect(() => {
    if (!auto || reduced || !inView) return;
    const t = window.setInterval(() => {
      if (Date.now() < pausedUntil.current || drag.current.on) return;
      goTo(idx.current + 1);
    }, 4800);
    return () => window.clearInterval(t);
  }, [auto, reduced, inView, goTo]);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const rot = Number(gsap.getProperty(cyl.current, "rotationY")) || 0;
    drag.current = { on: true, moved: false, x0: e.clientX, base: rot, id: e.pointerId };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.on) return;
    const dx = e.clientX - d.x0;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      gsap.killTweensOf(cyl.current);
      stage.current?.setPointerCapture(d.id);
    }
    if (d.moved && cyl.current) gsap.set(cyl.current, { rotationY: d.base + dx * 0.32 });
  };
  const onUp = () => {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    if (d.moved) {
      const rot = Number(gsap.getProperty(cyl.current, "rotationY")) || 0;
      user(Math.round(-rot / STEP));
      window.setTimeout(() => (d.moved = false), 0); // swallow the click that follows a drag
    }
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      user(idx.current + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      user(idx.current - 1);
    }
  };

  const select = (i: number) => {
    if (drag.current.moved) return;
    // rotate by the shortest way to the clicked card
    const delta = ((i - mod(idx.current) + N * 1.5) % N) - N / 2;
    user(idx.current + Math.round(delta + (delta === -N / 2 ? 0 : 0)));
  };

  const s = skills[active];

  return (
    <section ref={root} id="skills" aria-labelledby="skills-title" className="section noise overflow-hidden bg-noir">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="grid-bg absolute inset-0" />
        <div className="absolute left-1/2 top-[8%] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(133_0_25/0.55),transparent_68%)]" />
      </div>

      <div className="container-x relative">
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <div>
            <SectionLabel index="02" className="mb-6">
              SKILLS
            </SectionLabel>
            <h2 id="skills-title" data-lines className="display text-[clamp(2.5rem,6.6vw,5.8rem)]" aria-label="My tech arsenal">
              <span className="line" aria-hidden="true">
                <span className="line-in">MY TECH</span>
              </span>
              <span className="line" aria-hidden="true">
                <span className="line-in text-crimson-hi">ARSENAL</span>
              </span>
            </h2>
          </div>
          <p className="max-w-sm text-bone/75" data-reveal>
            Technologies used across this portfolio and my projects. Drag the cylinder, use the arrows, or let it turn.
          </p>
        </div>

        {/* stage */}
        <div
          ref={stage}
          role="group"
          aria-roledescription="carousel"
          aria-label="Technology carousel. Use left and right arrow keys."
          tabIndex={0}
          onKeyDown={onKey}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          data-cursor="ROTATE"
          className="cyl-stage relative mx-auto mt-12 h-[300px] w-full max-w-[1100px] sm:h-[360px]"
          style={{ ["--cw" as string]: `${cw}px`, ["--ch" as string]: `${ch}px` }}
        >
          <div ref={cyl} className="cyl">
            {skills.map((k, i) => {
              const on = i === active;
              // side / back cards recede with their distance from the front card
              const dist = Math.min(Math.abs(i - active), N - Math.abs(i - active));
              const op = on ? 1 : dist === 1 ? 0.78 : dist === 2 ? 0.52 : 0.3;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => select(i)}
                  aria-label={`${k.name}, ${k.category}${on ? " (selected)" : ""}`}
                  aria-current={on ? "true" : undefined}
                  tabIndex={-1}
                  data-active={on}
                  className="cyl-card"
                  style={{ transform: `rotateY(${i * STEP}deg) translateZ(${r + (on ? 36 : 0)}px)`, opacity: op }}
                >
                  <SkillIcon name={k.icon} className={small ? "h-9 w-9" : "h-12 w-12"} />
                  <span className="font-display text-2xl font-bold uppercase leading-none tracking-wide">{k.name}</span>
                  <span className="label !text-[0.62rem]">{k.category}</span>
                </button>
              );
            })}
          </div>
          {/* platform */}
          <div aria-hidden="true" className="cyl-platform" />
        </div>

        {/* controls */}
        <div className="mt-2 flex items-center justify-center gap-3">
          <button type="button" className="btn btn-line btn-sm" aria-label="Previous technology" onClick={() => user(idx.current - 1)} data-cursor="PREV">
            <ChevronLeft aria-hidden="true" />
          </button>
          <p className="label min-w-24 text-center" aria-hidden="true">
            <b>{String(active + 1).padStart(2, "0")}</b> / {String(N).padStart(2, "0")}
          </p>
          <button type="button" className="btn btn-line btn-sm" aria-label="Next technology" onClick={() => user(idx.current + 1)} data-cursor="NEXT">
            <ChevronRight aria-hidden="true" />
          </button>
          {!reduced && (
            <button
              type="button"
              className="btn btn-line btn-sm ml-3"
              aria-pressed={!auto}
              aria-label={auto ? "Pause automatic rotation" : "Resume automatic rotation"}
              onClick={() => setAuto((a) => !a)}
            >
              {auto ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              <span className="hidden sm:inline">{auto ? "Auto" : "Paused"}</span>
            </button>
          )}
        </div>

        {/* active skill detail */}
        <div aria-live="polite" className="brackets mx-auto mt-12 grid max-w-5xl gap-6 border border-graphite bg-coal/80 p-6 sm:p-8 md:grid-cols-[1fr_1.3fr_1fr] md:gap-10">
          <div>
            <p className="label">
              <b>{s.category}</b>
            </p>
            <h3 className="display mt-2 text-4xl sm:text-5xl">{s.name}</h3>
          </div>
          <p className="self-center text-bone/85">{s.description}</p>
          <ul className="self-center">
            {s.keywords.map((k) => (
              <li key={k} className="flex items-center gap-3 py-1 font-mono text-sm text-bone/85">
                <span aria-hidden="true" className="h-1.5 w-1.5 bg-crimson" />
                {k}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
