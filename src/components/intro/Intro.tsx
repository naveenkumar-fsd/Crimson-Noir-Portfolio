import { useEffect, useRef } from "react";
import { Volume2, VolumeX, SkipForward } from "lucide-react";
import { gsap, useGSAP } from "../../lib/gsap";
import { sound, useSoundEnabled, CUES } from "../../lib/audio";
import type { Cue } from "../../lib/audio";
import type { IntroMode } from "../../lib/introMode";
import NKMark from "../brand/NKMark";
import { createIntroRenderer, sceneLabel } from "./introScene";

/** When each cue starts on the intro clock (seconds) — matches the storyboard in the brief. */
const SCHEDULE: { cue: Cue; at: number }[] = [
  { cue: "iris", at: 0 },
  { cue: "dive", at: 1 },
  { cue: "energy", at: 3.45 },
  { cue: "reverse", at: 6.45 },
  { cue: "logo", at: 7.5 },
  { cue: "name", at: 8.5 },
];
const END = 10.1;
const SHORT_START = 5.4;
const IRIS_BLADES = 8;
const BLADE_FILL = ["#1d1d1d", "#121212", "#232323", "#0f0f0f", "#1a1a1a", "#141414", "#212121", "#101010"];

interface Props {
  mode: Exclude<IntroMode, "none">;
  /** Hero can start its own entrance now */
  onReveal: () => void;
  /** overlay is finished and can be unmounted */
  onDone: () => void;
}

export default function Intro({ mode, onReveal, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bladesRef = useRef<(SVGPolygonElement | null)[]>([]);
  const ringRef = useRef<SVGPolygonElement>(null);
  const irisRef = useRef<SVGSVGElement>(null);
  const telemetry = useRef<HTMLSpanElement>(null);
  const sceneEl = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const clock = useRef({ t: 0 });
  const finished = useRef(false);
  const soundOn = useSoundEnabled();
  const prevSound = useRef(soundOn);
  const skipBtn = useRef<HTMLButtonElement>(null);

  const finish = (instant = false) => {
    if (finished.current) return;
    finished.current = true;
    tlRef.current?.kill();
    sound.stopAll();
    onReveal();
    if (instant && root.current) {
      gsap.to(root.current, { opacity: 0, duration: 0.3, ease: "power2.out", onComplete: onDone });
    } else {
      onDone();
    }
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;

  const syncAudio = (t: number, partialOnly = false) => {
    for (const { cue, at } of SCHEDULE) {
      const end = at + CUES[cue].duration;
      if (t > at + 0.001 && t < end) sound.play(cue, t - at);
      else if (!partialOnly && t === at) sound.play(cue, 0);
    }
  };

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const H = window.innerHeight;
      const lite = window.matchMedia("(max-width: 767px)").matches;
      sound.stopAll();

      // ---------- reduced motion: a plain fade, no movement
      if (mode === "reduced") {
        gsap.set(q(".i-nk, .i-name"), { opacity: 0 });
        const tl = gsap.timeline({ onComplete: () => finishRef.current() });
        tl.to(q(".i-nk"), { opacity: 1, duration: 0.7 })
          .to(q(".i-name"), { opacity: 1, duration: 0.7 }, 0.5)
          .call(() => finishRef.current(), [], 2.6);
        tlRef.current = tl;
        return;
      }

      // ---------- cinematic timeline
      const renderer = createIntroRenderer(canvasRef.current!, lite);
      const onResize = () => renderer.resize();
      window.addEventListener("resize", onResize);

      const draw = (t: number) => {
        renderer.render(t);
        // iris (SVG): twisting 8-blade diaphragm that opens 0–1.1s and flies away by ~2.4s
        const open = t < 1.1 ? 3 + 59 * gsap.parseEase("power2.inOut")(t / 1.1) : 62 + 140 * Math.pow(Math.min((t - 1.1) / 1.3, 1), 2);
        const rot = (20 * Math.PI) / 180 * gsap.parseEase("power2.inOut")(Math.min(t / 1.4, 1));
        const R = 130;
        const tw = (62 * Math.PI) / 180;
        const hidden = t > 2.45;
        if (irisRef.current) irisRef.current.style.display = hidden ? "none" : "block";
        if (!hidden) {
          const pt = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`;
          for (let i = 0; i < IRIS_BLADES; i++) {
            const a0 = (i * 2 * Math.PI) / IRIS_BLADES + rot;
            const a1 = ((i + 1) * 2 * Math.PI) / IRIS_BLADES + rot;
            bladesRef.current[i]?.setAttribute("points", `${pt(open, a0)} ${pt(open, a1)} ${pt(R, a1 + tw)} ${pt(R, a0 + tw)}`);
          }
          const ring = Array.from({ length: IRIS_BLADES }, (_, i) => pt(open, (i * 2 * Math.PI) / IRIS_BLADES + rot)).join(" ");
          ringRef.current?.setAttribute("points", ring);
        }
        // telemetry readout during the dive
        if (telemetry.current) {
          const vel = t < 6.45 ? Math.round(Math.min(Math.max(t - 0.6, 0), 5.8) * 410) : 0;
          const depth = (Math.max(Math.min(t, 6.45) - 1, 0) * 78.3).toFixed(1).padStart(6, "0");
          telemetry.current.textContent = `VEL ${String(vel).padStart(4, "0")} KM/H · DEPTH ${depth} M`;
        }
        if (sceneEl.current) {
          const label = sceneLabel(t);
          if (sceneEl.current.textContent !== label) sceneEl.current.textContent = label;
        }
        if (bar.current) bar.current.style.transform = `scaleX(${Math.min(t / END, 1)})`;
      };

      const tl = gsap.timeline({ paused: true });
      tl.to(clock.current, { t: END, duration: END, ease: "none", onUpdate: () => draw(clock.current.t) }, 0);

      // title card in the aperture
      tl.fromTo(q(".i-title"), { opacity: 0, y: 12, letterSpacing: "0.7em" }, { opacity: 1, y: 0, letterSpacing: "0.42em", duration: 0.9, ease: "power3.out" }, 0.25)
        .to(q(".i-title"), { opacity: 0, duration: 0.5 }, 1.5);
      // HUD during dive
      tl.to(q(".i-hud"), { opacity: 1, duration: 0.5 }, 1.0).to(q(".i-hud"), { opacity: 0, duration: 0.25 }, 6.3);
      // (the core flash and shockwave are painted by the canvas scene itself)
      // NK emblem
      tl.fromTo(
        q(".i-nk"),
        { opacity: 0, scale: 0.35, filter: "blur(18px) brightness(2.4)" },
        { opacity: 1, scale: 1.12, filter: "blur(0px) brightness(1)", duration: 0.5, ease: "expo.out" },
        7.45,
      )
        .to(q(".i-nk"), { scale: 1, duration: 0.55, ease: "power2.out" }, 7.95)
        .fromTo(q(".i-nk-sweep"), { xPercent: -120, opacity: 0 }, { xPercent: 420, opacity: 1, duration: 1.0, ease: "power2.inOut" }, 7.7)
        .to(q(".i-nk"), { y: -H * 0.24, scale: 0.82, duration: 0.9, ease: "power3.inOut" }, 8.5);
      // NAVEEN wordmark
      tl.fromTo(q(".i-wm-i"), { yPercent: 112 }, { yPercent: 0, duration: 0.95, stagger: 0.06, ease: "power4.out" }, 8.5)
        .fromTo(q(".i-name"), { opacity: 0, letterSpacing: "0.2em" }, { opacity: 1, letterSpacing: "0.015em", duration: 1.4, ease: "power3.out" }, 8.5)
        .fromTo(q(".i-wm-i"), { "--sx": "170%" }, { "--sx": "-70%", duration: 1.1, stagger: 0.09, ease: "power2.inOut" }, 8.95)
        .fromTo(q(".i-sub"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 }, 9.2)
        .fromTo(q(".i-rule"), { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "power3.inOut" }, 8.9);
      // hand over to the Hero
      tl.call(() => onReveal(), [], 9.45)
        .to(el, { opacity: 0, duration: 0.6, ease: "power2.inOut" }, 9.5)
        .call(() => finishRef.current(), [], END);

      // audio cues
      for (const { cue, at } of SCHEDULE) tl.call(() => sound.play(cue, 0), [], at);

      // QA hook: ?introSeek=5.5 freezes the intro at that time
      const seek = Number(new URLSearchParams(window.location.search).get("introSeek"));
      const start = mode === "short" ? SHORT_START : 0;
      if (seek > 0) {
        tl.time(seek, true);
        clock.current.t = seek;
        draw(seek);
        tl.pause();
      } else {
        tl.time(start, true);
        clock.current.t = start;
        draw(start);
        if (start > 0) syncAudio(start, true);
        tl.play();
      }
      tlRef.current = tl;

      const onVis = () => {
        if (document.hidden) {
          tl.pause();
          sound.stopAll();
        } else if (seek <= 0 && !finished.current) {
          tl.resume();
          syncAudio(clock.current.t);
        }
      };
      document.addEventListener("visibilitychange", onVis);
      return () => {
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", onVis);
        sound.stopAll();
      };
    },
    { scope: root, dependencies: [mode] },
  );

  // turning sound ON mid-intro: jump in on whichever cue should be playing right now
  useEffect(() => {
    if (soundOn && !prevSound.current && tlRef.current?.isActive()) syncAudio(clock.current.t);
    prevSound.current = soundOn;
  }, [soundOn]);

  // lock page scroll while the overlay is up; Escape skips
  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finishRef.current(true);
    };
    window.addEventListener("keydown", onKey);
    skipBtn.current?.focus({ preventScroll: true });
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const letters = "NAVEEN".split("");

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="Introduction animation. Press Escape or the Skip button to skip."
      className="fixed inset-0 z-[100] overflow-hidden bg-noir"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

      {/* mechanical iris */}
      <svg
        ref={irisRef}
        aria-hidden="true"
        viewBox="-100 -100 200 200"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[150vmax] w-[150vmax] -translate-x-1/2 -translate-y-1/2"
        style={{ overflow: "visible", display: mode === "reduced" ? "none" : "block" }}
      >
        {Array.from({ length: IRIS_BLADES }, (_, i) => (
          <polygon
            key={i}
            ref={(n) => {
              bladesRef.current[i] = n;
            }}
            fill={BLADE_FILL[i]}
            stroke="#3a3a3a"
            strokeWidth=".25"
            strokeLinejoin="round"
          />
        ))}
        <polygon ref={ringRef} fill="none" stroke="#d10a2c" strokeOpacity=".85" strokeWidth=".35" style={{ filter: "drop-shadow(0 0 1.2px rgba(209,10,44,.95))" }} />
      </svg>

      {/* title card in the aperture */}
      <div className="i-title pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center opacity-0" aria-hidden="true">
        <p className="font-mono text-[clamp(.8rem,1.6vw,1.1rem)] uppercase text-bone">
  NAVEENKUMAR M
</p>
<p className="mt-3 font-mono text-[.6rem] tracking-[.4em] text-mute">
  CRAFTING DIGITAL EXPERIENCES
</p>
      </div>

      {/* HUD */}
      <div className="i-hud pointer-events-none absolute inset-0 opacity-0" aria-hidden="true">
        {["left-5 top-5 border-l border-t", "right-5 top-5 border-r border-t", "left-5 bottom-16 border-b border-l", "right-5 bottom-16 border-b border-r"].map((c) => (
          <span key={c} className={`absolute size-6 border-crimson ${c}`} />
        ))}
        <p className="label absolute left-9 top-8">
          <b>●</b> <span ref={sceneEl}>CAM-01 // APERTURE</span>
        </p>
        <p className="label absolute bottom-[4.9rem] left-9">
          <span ref={telemetry}>VEL 0000 KM/H · DEPTH 000000 M</span>
        </p>
      </div>


      {/* NK emblem */}
      <div className="i-nk pointer-events-none absolute left-1/2 top-1/2 w-[clamp(200px,30vw,420px)] -translate-x-1/2 -translate-y-1/2 opacity-0" style={{ willChange: "transform, opacity, filter" }}>
        <NKMark variant="metal" title="NK monogram" />
        {/* controlled specular sweep across the emblem */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden mix-blend-screen">
          <div className="i-nk-sweep absolute inset-y-0 left-0 w-1/3 opacity-0" style={{ background: "linear-gradient(100deg, transparent 0%, rgba(255,255,255,.55) 50%, transparent 100%)", transform: "skewX(-18deg)" }} />
        </div>
      </div>

      {/* NAVEEN wordmark (real text, exact spelling) */}
      <div className="pointer-events-none absolute inset-x-0 top-[61%] -translate-y-1/2 text-center">
        <p
          className="i-name display m-0 inline-block opacity-0"
          style={{
            fontSize: "clamp(76px, 21vw, 290px)",
            lineHeight: 0.9,
            filter: "drop-shadow(0 5px 0 rgba(133,0,25,.7)) drop-shadow(0 0 22px rgba(209,10,44,.28))",
          }}
        >
          <span className="sr-only">NAVEEN</span>
          {letters.map((l, i) => (
            <span key={i} className="inline-block overflow-hidden align-top" aria-hidden="true">
              {/* the metallic fill + travelling highlight live on the letter itself (background-clip:text breaks on transformed children otherwise) */}
              <span
                className="i-wm-i inline-block"
                style={{
                  ["--sx" as string]: "170%",
                  backgroundImage:
                    "linear-gradient(105deg, transparent 42%, rgba(255,255,255,.95) 50%, transparent 58%), repeating-linear-gradient(0deg, rgba(0,0,0,.10) 0 1px, rgba(255,255,255,.07) 1px 3px), linear-gradient(180deg,#ffffff 0%,#dcd9d4 26%,#6e6c70 49%,#f3f1ee 54%,#9a979a 78%,#d6d3ce 100%)",
                  backgroundSize: "260% 100%, 100% 100%, 100% 100%",
                  backgroundRepeat: "no-repeat, repeat, no-repeat",
                  backgroundPosition: "var(--sx) 0%, 0% 0%, 0% 0%",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                {l}
              </span>
            </span>
          ))}
        </p>
        <div className="i-rule mx-auto mt-3 h-px w-[min(60vw,520px)] origin-center bg-crimson" style={{ boxShadow: "0 0 12px #d10a2c" }} />
        <p className="i-sub label mt-4 opacity-0 !text-bone">FULL STACK DEVELOPER</p>
      </div>

      {/* controls — always available */}
      <div className="absolute bottom-5 right-5 z-10 flex items-center gap-2 sm:bottom-6 sm:right-6">
        <button
          type="button"
          className="btn btn-line btn-sm bg-noir/60 backdrop-blur-sm"
          aria-pressed={soundOn}
          aria-label={soundOn ? "Turn intro sound off" : "Turn intro sound on"}
          onClick={() => sound.setEnabled(!soundOn)}
        >
          {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          Sound {soundOn ? "on" : "off"}
        </button>
        <button ref={skipBtn} type="button" className="btn btn-solid btn-sm" onClick={() => finish(true)}>
          Skip intro <SkipForward aria-hidden="true" />
        </button>
      </div>
      <div ref={bar} className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-crimson" style={{ transform: "scaleX(0)" }} aria-hidden="true" />
    </div>
  );
}
