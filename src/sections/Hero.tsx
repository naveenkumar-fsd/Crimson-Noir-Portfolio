import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Mail, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import { portfolio } from "../data/portfolio";
import { gsap, useGSAP } from "../lib/gsap";
import { sound, useSoundEnabled } from "../lib/audio";
import { hasWebGL } from "../lib/webgl";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useIntro } from "../components/intro/IntroContext";
import ErrorBoundary from "../components/ErrorBoundary";
import HeroFallback from "./hero/HeroFallback";

const loadScene = () => import("./hero/HeroScene");
const HeroScene = lazy(loadScene);

const STATUS = [
  ["Frontend", "React · TypeScript"],
  ["Backend", "Java · Spring Boot"],
  ["Database", "MySQL"],
  ["Location", portfolio.location],
] as const;

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const sceneBox = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const { ready, playing, replay } = useIntro();
  const soundOn = useSoundEnabled();
  const reduced = useReducedMotion();
  const wide = useMediaQuery("(min-width: 768px)");
  const inView = useInView(root, { margin: "0px 0px -10% 0px" });
  const [canGL] = useState(hasWebGL);
  const use3D = wide && !reduced && canGL;

  // warm the 3D chunk while the intro plays
  useEffect(() => {
    if (use3D) void loadScene();
  }, [use3D]);

  // entrance timeline — built paused (so nothing flashes), played when the intro hands over
  useGSAP(
    () => {
      const q = gsap.utils.selector(root.current);
      const t = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
      t.from(q(".h-label"), { opacity: 0, y: 14, duration: 0.7 }, 0)
        .from(q(".h-name .line-in"), { yPercent: 108, duration: 1.2, stagger: 0.05 }, 0.05)
        .from(q(".h-head .line-in"), { yPercent: 110, duration: 1, stagger: 0.12 }, 0.35)
        .from(q(".h-fade"), { opacity: 0, y: 18, duration: 0.8, stagger: 0.1, ease: "power3.out" }, 0.7)
        .from(q(".h-scene"), { opacity: 0, scale: 1.06, duration: 1.6, ease: "power2.out" }, 0.1)
        .from(q(".h-hud"), { opacity: 0, duration: 0.9, stagger: 0.12, ease: "none" }, 1.0);
      tl.current = t;

      // controlled parallax (desktop pointer only)
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const nameX = gsap.quickTo(q(".h-par-a"), "x", { duration: 0.9, ease: "power3" });
        const nameY = gsap.quickTo(q(".h-par-a"), "y", { duration: 0.9, ease: "power3" });
        const sceneX = gsap.quickTo(q(".h-scene"), "x", { duration: 1.2, ease: "power3" });
        const sceneY = gsap.quickTo(q(".h-scene"), "y", { duration: 1.2, ease: "power3" });
        const onMove = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          nameX(nx * -10);
          nameY(ny * -6);
          sceneX(nx * 18);
          sceneY(ny * 12);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
      });
    },
    { scope: root },
  );

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    if (reduced) t.progress(1).pause();
    else if (ready) t.restart();
    else t.pause(0);
  }, [ready, reduced]);

  return (
    <section ref={root} id="home" aria-label="Introduction" className="noise relative min-h-[100svh] overflow-hidden bg-noir">
      <div className="grid-bg absolute inset-0 opacity-80" aria-hidden="true" />
      <div className="absolute inset-0" aria-hidden="true" style={{ background: "radial-gradient(60% 55% at 72% 48%, rgba(209,10,44,.16), transparent 70%)" }} />

      {/* 3D workspace (desktop) / SVG fallback */}
      <div ref={sceneBox} className="h-scene absolute inset-y-0 right-0 w-full md:w-[68%] lg:w-[60%]" aria-hidden="true">
        {use3D ? (
          ready || !playing ? (
            <ErrorBoundary fallback={<HeroFallback className="absolute inset-0 m-auto h-full w-full max-w-[760px]" />}>
              <Suspense fallback={null}>
                <HeroScene active={inView} />
              </Suspense>
            </ErrorBoundary>
          ) : null
        ) : (
          <HeroFallback className="absolute bottom-[8%] right-0 w-[92%] max-w-[560px] opacity-90 md:inset-0 md:m-auto md:h-full md:w-full md:max-w-[760px]" />
        )}
      </div>
      {/* keep text readable over the scene */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-noir via-noir/70 to-transparent md:w-[62%]" aria-hidden="true" />

      <div className="container-x relative z-10 flex min-h-[100svh] flex-col justify-center px-[var(--pad-x)] pb-32 pt-[calc(var(--nav-h)+3rem)] sm:pb-36">
        <div className="h-par-a">
          <p className="h-label label mb-6 sm:mb-9">
            <b>//</b> {portfolio.role}
          </p>
          <h1 className="m-0">
            <span className="h-name display block text-bone" style={{ fontSize: "clamp(4.4rem, 16.6vw, 14.6rem)" }}>
              <span className="line">
                <span className="line-in">NAVEEN</span>
              </span>
            </span>
            <span className="sr-only"> — </span>
            <span className="h-head display mt-4 block text-[clamp(1.5rem,3.7vw,3.15rem)] text-bone sm:mt-5" style={{ lineHeight: 0.95 }}>
              <span className="line">
                <span className="line-in">
                  ENGINEERING THE <span className="text-crimson">WEB,</span>
                </span>
              </span>
              <span className="line">
                <span className="line-in">ONE SYSTEM AT A TIME.</span>
              </span>
            </span>
          </h1>
          <p className="h-fade mt-8 max-w-[32rem] text-[1.02rem] text-mute sm:text-lg">{portfolio.hero.intro}</p>
          <div className="h-fade mt-8 flex flex-wrap gap-3">
            <a href="#projects" className="btn btn-solid" data-cursor="EXPLORE">
              View projects <ArrowUpRight className="arrow" aria-hidden="true" />
            </a>
            <a href="#contact" className="btn btn-line" data-cursor="CONTACT">
              Get in touch <Mail aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* technical HUD */}
      <div className="h-hud absolute bottom-6 left-[var(--pad-x)] z-20 hidden items-center gap-2 sm:flex">
        <button type="button" onClick={replay} className="btn btn-line btn-sm bg-noir/60 backdrop-blur-sm" data-cursor="REPLAY">
          <RotateCcw aria-hidden="true" /> Replay intro
        </button>
        <button
          type="button"
          onClick={() => sound.setEnabled(!soundOn)}
          aria-pressed={soundOn}
          aria-label={soundOn ? "Turn intro sound off" : "Turn intro sound on"}
          className="btn btn-line btn-sm bg-noir/60 backdrop-blur-sm"
        >
          {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          Sound {soundOn ? "on" : "off"}
        </button>
      </div>

      <a href="#about" aria-label="Scroll to About" className="h-hud absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex" data-cursor="SCROLL">
        <span className="label">Scroll</span>
        <span className="relative block h-9 w-px overflow-hidden bg-graphite">
          <span className="scroll-hint-line absolute inset-0 bg-crimson" />
        </span>
      </a>

      <aside aria-label="System status" className="h-hud brackets absolute bottom-6 right-[var(--pad-x)] z-20 hidden w-[17.5rem] border border-graphite bg-noir/70 p-4 backdrop-blur-sm lg:block">
        <p className="label mb-3 !text-bone">
          System status <span className="float-right text-crimson-hi">● Online</span>
        </p>
        <dl className="space-y-1.5">
          {STATUS.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 font-mono text-[.72rem]">
              <dt className="uppercase tracking-[.14em] text-mute">{k}</dt>
              <dd className="text-right text-bone">{v}</dd>
            </div>
          ))}
        </dl>
      </aside>
      <p className="label h-hud absolute right-[var(--pad-x)] top-[calc(var(--nav-h)+1rem)] z-20 hidden text-right lg:block" aria-hidden="true">
        N 13.0827° <b>/</b> E 80.2707°
      </p>
    </section>
  );
}
