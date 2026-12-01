import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Github } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { portfolio } from "../data/portfolio";
import { gsap, useGSAP } from "../lib/gsap";
import { setupReveals } from "../lib/animate";
import { cleanUrl, externalLinkProps } from "../lib/links";
import { useMediaQuery } from "../hooks/useMediaQuery";
import SectionLabel from "../components/SectionLabel";
import Slot from "../components/Slot";
import ProjectEnv from "./projects/ProjectEnv";

const projects = portfolio.projects;
const N = projects.length;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "Project universe": one large focus-frame stage whose environment changes per project,
 * plus a thumbnail rail and a detail panel. Only verified data is shown; empty fields are hidden
 * (and flagged with ADD-markers in `npm run dev`).
 */
export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");
  const p = projects[active];
  const github = cleanUrl(p.githubUrl);
  const live = cleanUrl(p.liveUrl);

  useGSAP(
    () => {
      if (!root.current) return;
      setupReveals(root.current, !!reduced);
      if (reduced || !stage.current) return;
      gsap.from(stage.current, {
        clipPath: "inset(0 100% 0 0)",
        duration: 1.3,
        ease: "power4.inOut",
        scrollTrigger: { trigger: stage.current, start: "top 85%", once: true },
      });
    },
    { scope: root, dependencies: [reduced] },
  );

  const go = (i: number) => setActive(((i % N) + N) % N);

  const onKey = (e: KeyboardEvent) => {
    const next = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!next) return;
    e.preventDefault();
    const i = ((active + next) % N + N) % N;
    setActive(i);
    document.getElementById(`proj-tab-${projects[i].id}`)?.focus();
  };

  // subtle pointer tilt of the focus frame (fine pointers only)
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!fine || reduced || !tilt.current || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(tilt.current, { rotateY: x * 5, rotateX: -y * 4, duration: 0.6, ease: "power3.out", overwrite: true });
  };
  const onLeave = () => {
    if (tilt.current) gsap.to(tilt.current, { rotateY: 0, rotateX: 0, duration: 0.8, ease: "power3.out" });
  };

  return (
    <section ref={root} id="projects" aria-labelledby="projects-title" className="section noise overflow-hidden bg-noir !pb-0">
      <div className="container-x">
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <div>
            <SectionLabel index="03" className="mb-6">
              PROJECTS
            </SectionLabel>
            <h2 id="projects-title" data-lines className="display text-[clamp(2.5rem,6.6vw,5.8rem)]" aria-label="Project universe">
              <span className="line" aria-hidden="true">
                <span className="line-in">PROJECT</span>
              </span>
              <span className="line" aria-hidden="true">
                <span className="line-in text-crimson-hi">UNIVERSE.</span>
              </span>
            </h2>
          </div>
          <p className="max-w-sm text-bone/75" data-reveal>
            Nine projects, each with its own visual environment. Select one to bring it into focus; use the arrow keys to explore the collection.
          </p>
        </div>

        {/* focus-frame stage */}
        <div className="relative z-10 mt-12 lg:ml-[7%] [perspective:1400px]" onPointerMove={onMove} onPointerLeave={onLeave}>
          <p aria-hidden="true" className="label absolute -left-[4.5%] top-1 hidden rotate-180 whitespace-nowrap [writing-mode:vertical-rl] lg:block">
            <b>//</b> PROJECT UNIVERSE
          </p>
          <div ref={tilt} className="will-change-transform [transform-style:preserve-3d]">
            <div
              ref={stage}
              className="brackets relative aspect-[4/3] max-h-[540px] w-full overflow-hidden border border-graphite bg-noir text-bone shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)] sm:aspect-[16/9] lg:aspect-[2.4/1]"
              data-cursor="VIEW PROJECT"
            >
              {projects.map((pr, i) => (
                <div
                  key={pr.id}
                  aria-hidden="true"
                  data-active={i === active}
                  className="env-cam absolute inset-0 opacity-0 transition-opacity duration-[900ms] ease-[var(--ease-out-expo)] data-[active=true]:opacity-100"
                >
                  <ProjectEnv name={pr.env} active={i === active} />
                </div>
              ))}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(9_9_9/0.9),transparent_55%),linear-gradient(to_right,rgb(9_9_9/0.55),transparent_45%)]" />

              <p className="label absolute left-5 top-5 !text-bone/80 sm:left-7 sm:top-6">
                <b>ENV.{pad(active + 1)}</b>
                <span className="hidden sm:inline"> · visual concept, not a screenshot</span>
              </p>
              <p className="label absolute right-5 top-5 !text-bone/80 sm:right-7 sm:top-6" aria-hidden="true">
                <b>{pad(active + 1)}</b> / {pad(N)}
              </p>

              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 sm:bottom-7 sm:left-7 sm:right-7">
                <div>
                  <p className="label !text-bone/80">{p.tagline}</p>
                  <p key={p.id} className="display enter mt-2 text-[clamp(2rem,5.4vw,4.6rem)] text-bone" aria-hidden="true">
                    {p.title}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" className="btn btn-sm !border-bone/50 !bg-noir/60 !text-bone hover:!border-crimson" aria-label="Previous project" onClick={() => go(active - 1)} data-cursor="PREV">
                    <ChevronLeft aria-hidden="true" />
                  </button>
                  <button type="button" className="btn btn-sm !border-bone/50 !bg-noir/60 !text-bone hover:!border-crimson" aria-label="Next project" onClick={() => go(active + 1)} data-cursor="NEXT">
                    <ChevronRight aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="label mt-3 sm:hidden">Visual concept, not a screenshot.</p>

      </div>

      {/* slanted editorial band: the stage straddles the noir → bone edge (crimson wipe line along the cut) */}
      <div className="proj-band on-bone relative -mt-[clamp(3rem,8vw,6.5rem)] pb-[clamp(5rem,9vw,8rem)] pt-[calc(clamp(3rem,8vw,6.5rem)+clamp(3rem,5vw,4.5rem))] text-noir">
        <span aria-hidden="true" className="proj-cut proj-cut-line absolute inset-0 bg-crimson" />
        <span aria-hidden="true" className="proj-cut absolute inset-0 bg-bone" />
        <div className="container-x relative grid gap-10 px-[var(--pad-x)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div role="tablist" aria-label="Projects" onKeyDown={onKey} className="grid grid-cols-2 gap-3 self-start">
            {projects.map((pr, i) => {
              const on = i === active;
              return (
                <button
                  key={pr.id}
                  id={`proj-tab-${pr.id}`}
                  role="tab"
                  type="button"
                  aria-selected={on}
                  aria-controls="proj-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(i)}
                  data-cursor="EXPLORE"
                  className={`group relative overflow-hidden border p-4 text-left transition-colors duration-300 ${on ? "border-crimson bg-noir text-bone" : "border-noir/30 hover:border-noir"}`}
                >
                  <span className={`label block ${on ? "!text-crimson-hi" : ""}`}>
                    <b className={on ? "!text-crimson-hi" : ""}>{pad(i + 1)}</b>
                  </span>
                  <span className="display mt-2 block break-words text-[1.7rem] sm:text-3xl">{pr.title}</span>
                  <span className={`mt-1 block text-sm ${on ? "text-bone/70" : "text-noir/65"}`}>{pr.tagline}</span>
                  <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-[3px] origin-left bg-crimson transition-transform duration-500 ${on ? "scale-x-100" : "scale-x-0"}`} />
                </button>
              );
            })}
          </div>

          <div id="proj-panel" role="tabpanel" aria-labelledby={`proj-tab-${p.id}`} aria-live="polite" key={p.id} className="enter">
            <h3 className="display text-4xl sm:text-5xl">{p.title}</h3>

            {p.description ? <p className="mt-4 max-w-2xl text-lg text-noir/85">{p.description}</p> : <p className="mt-4 text-noir/70">{p.tagline}.</p>}
            {!p.description && <div className="mt-3"><Slot>description in src/data/portfolio.ts</Slot></div>}

            {p.technologies.length > 0 ? (
              <div className="mt-6">
                <p className="label mb-2">
                  <b>//</b> Technologies
                </p>
                <ul className="flex flex-wrap gap-2">
                  {p.technologies.map((t, ti) => (
                    <li key={t} className="chip chip-in !border-noir/40 !text-noir" style={{ ["--i" as string]: ti }}>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="mt-6"><Slot>technologies</Slot></div>
            )}

            {p.features.length > 0 ? (
              <div className="mt-6">
                <p className="label mb-2">
                  <b>//</b> Features
                </p>
                <ul className="space-y-1.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3 text-noir/85">
                      <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-crimson" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="mt-6"><Slot>features (only ones that exist in the project)</Slot></div>
            )}

            {p.contribution ? (
              <div className="mt-6">
                <p className="label mb-2">
                  <b>//</b> My contribution
                </p>
                <p className="max-w-2xl text-noir/85">{p.contribution}</p>
              </div>
            ) : (
              <div className="mt-6"><Slot>contribution</Slot></div>
            )}
            {p.challenge && (
              <div className="mt-6">
                <p className="label mb-2">
                  <b>//</b> Technical challenge
                </p>
                <p className="max-w-2xl text-noir/85">{p.challenge}</p>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {live && (
                <a href={live} {...externalLinkProps} className="btn btn-solid" data-cursor="OPEN">
                  Live demo <ArrowUpRight className="arrow" aria-hidden="true" />
                </a>
              )}
              {github && (
                <a href={github} {...externalLinkProps} className="btn btn-line" data-cursor="OPEN">
                  <Github aria-hidden="true" /> GitHub
                </a>
              )}
              {!live && !github && <p className="label">Repository and demo links are not published yet.</p>}
            </div>
            {!live && !github && <div className="mt-3"><Slot>githubUrl / liveUrl (leave blank if there is none; no fake links)</Slot></div>}
            {p.confirm && <div className="mt-3"><Slot>confirm: copy for this project came from the design mock-up. Check it, then remove `confirm`.</Slot></div>}
          </div>
        </div>
      </div>
    </section>
  );
}
