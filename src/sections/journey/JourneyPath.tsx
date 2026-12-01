import type { RefObject } from "react";

/**
 * Perspective "journey road": a crimson path receding to a horizon, one platform per milestone,
 * a moon and a skyline of dark monoliths. Pure SVG (no WebGL). Geometry is computed once at module load.
 * The parent drives the traveller orb and the camera push through `orb` / `cam` refs, so nothing re-renders on scroll.
 */
const VB = { w: 400, h: 300, vx: 200, vy: 72 };

type P = { x: number; y: number; f: number };

const bez = (p0: number[], p1: number[], p2: number[], p3: number[], t: number): [number, number] => {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
};

/** Centreline sampled from the near edge (bottom) to the horizon; f = 1 (near) → 0 (far). */
const CENTRE: P[] = (() => {
  const segs: number[][][] = [
    [[262, 304], [110, 262], [330, 214], [196, 168]],
    [[196, 168], [120, 136], [250, 112], [204, 76]],
  ];
  const out: P[] = [];
  segs.forEach((s, si) => {
    for (let i = si === 0 ? 0 : 1; i <= 36; i++) {
      const [x, y] = bez(s[0], s[1], s[2], s[3], i / 36);
      out.push({ x, y, f: Math.max(0, (y - VB.vy) / (VB.h - VB.vy)) });
    }
  });
  return out;
})();

const width = (f: number) => 2 + 78 * f * f;
const edge = (side: -1 | 1) => CENTRE.map((p) => `${(p.x + (side * width(p.f)) / 2).toFixed(1)},${p.y.toFixed(1)}`);
const ROAD = [...edge(-1), ...edge(1).reverse()].join(" ");
const LEFT = edge(-1).join(" ");
const RIGHT = edge(1).join(" ");
const MID = CENTRE.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

const pointAt = (u: number): P => {
  const k = Math.min(Math.max(u, 0), 1) * (CENTRE.length - 1);
  const i = Math.floor(k);
  const a = CENTRE[i];
  const b = CENTRE[Math.min(i + 1, CENTRE.length - 1)];
  const t = k - i;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, f: a.f + (b.f - a.f) * t };
};

/** where milestone i of n sits along the road (0 = near, 1 = horizon) */
const stopU = (i: number, n: number) => 0.2 + (i / Math.max(1, n - 1)) * 0.66;

/** Called by the parent on scroll: moves the orb + pushes the camera. progress is 0…1 */
export function driveJourney(progress: number, orb: SVGGElement | null, cam: SVGGElement | null, lane: SVGPolylineElement | null, n: number) {
  const u = 0.08 + progress * (stopU(n - 1, n) - 0.08 + 0.02);
  const p = pointAt(u);
  if (orb) orb.setAttribute("transform", `translate(${p.x.toFixed(1)} ${(p.y - 3).toFixed(1)}) scale(${(0.5 + p.f * 0.9).toFixed(2)})`);
  if (cam) cam.setAttribute("transform", `translate(${VB.vx} ${VB.vy}) scale(${(1 + progress * 0.08).toFixed(3)}) translate(${-VB.vx} ${(-VB.vy + progress * 6).toFixed(1)})`);
  if (lane) lane.style.strokeDashoffset = String(-progress * 220);
}

interface Props {
  n: number;
  reached: number;
  orbRef: RefObject<SVGGElement | null>;
  camRef: RefObject<SVGGElement | null>;
  laneRef: RefObject<SVGPolylineElement | null>;
  labels: string[];
}

const GRID_H = Array.from({ length: 11 }, (_, k) => VB.vy + (VB.h - VB.vy) * Math.pow(k / 10, 2));
const GRID_V = Array.from({ length: 15 }, (_, j) => (j - 7) * 70);
const MONOLITHS = [
  [26, 52, 18], [52, 38, 14], [78, 60, 12], [112, 30, 20], [286, 36, 16], [314, 58, 12], [338, 42, 18], [366, 30, 14],
] as const;

export default function JourneyPath({ n, reached, orbRef, camRef, laneRef, labels }: Props) {
  return (
    <svg viewBox={`0 0 ${VB.w} ${VB.h}`} className="h-full w-full" role="img" aria-label={`Journey road with ${n} milestones, ${reached} reached`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="jp-moon" cx=".38" cy=".35" r=".8">
          <stop offset="0" stopColor="#ff4a66" />
          <stop offset=".55" stopColor="#a30a28" />
          <stop offset="1" stopColor="#3a0010" />
        </radialGradient>
        <radialGradient id="jp-halo" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#d10a2c" stopOpacity=".55" />
          <stop offset="1" stopColor="#d10a2c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="jp-road" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#1c1012" />
          <stop offset="1" stopColor="#0a0a0a" />
        </linearGradient>
        <linearGradient id="jp-beam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff4a66" stopOpacity=".7" />
          <stop offset="1" stopColor="#ff4a66" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="jp-fade" cx=".5" cy=".62" r=".7">
          <stop offset=".35" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask id="jp-mask">
          <rect width={VB.w} height={VB.h} fill="url(#jp-fade)" />
        </mask>
      </defs>

      <rect width={VB.w} height={VB.h} fill="#0a0a0a" />
      {/* the whole world sits in one group so the camera can push in on scroll */}
      <g ref={camRef}>
        <g mask="url(#jp-mask)">
          {/* moon + halo */}
          <circle cx="292" cy="46" r="62" fill="url(#jp-halo)" />
          <circle cx="292" cy="46" r="26" fill="url(#jp-moon)" />
          {/* skyline of monoliths */}
          {MONOLITHS.map(([x, h, w], i) => (
            <g key={i}>
              <rect x={x} y={VB.vy - h} width={w} height={h} fill="#121214" stroke="#292929" strokeWidth=".6" />
              <line x1={x} x2={x + w} y1={VB.vy - h} y2={VB.vy - h} stroke="#d10a2c" strokeOpacity=".7" strokeWidth=".8" />
              {Array.from({ length: Math.floor(h / 9) }, (_, k) => (
                <rect key={k} x={x + 3 + ((k * 5) % Math.max(2, w - 6))} y={VB.vy - h + 6 + k * 9} width="2" height="1.5" fill="#d10a2c" opacity={0.25 + ((k * 37) % 5) * 0.1} />
              ))}
            </g>
          ))}
          {/* perspective floor grid */}
          <g stroke="#d10a2c" strokeOpacity=".22" strokeWidth=".6">
            {GRID_H.map((y) => (
              <line key={y} x1="0" x2={VB.w} y1={y} y2={y} />
            ))}
            {GRID_V.map((dx) => (
              <line key={dx} x1={VB.vx} y1={VB.vy} x2={VB.vx + dx * 3.2} y2={VB.h + 4} />
            ))}
          </g>
        </g>
        <line x1="0" x2={VB.w} y1={VB.vy} y2={VB.vy} stroke="#d10a2c" strokeOpacity=".55" strokeWidth=".8" />

        {/* the road */}
        <polygon points={ROAD} fill="url(#jp-road)" />
        <polyline points={LEFT} fill="none" stroke="#d10a2c" strokeWidth="1.4" style={{ filter: "drop-shadow(0 0 3px rgba(209,10,44,.9))" }} />
        <polyline points={RIGHT} fill="none" stroke="#d10a2c" strokeWidth="1.4" style={{ filter: "drop-shadow(0 0 3px rgba(209,10,44,.9))" }} />
        <polyline ref={laneRef} points={MID} fill="none" stroke="#f2eee8" strokeOpacity=".6" strokeWidth="1.2" strokeDasharray="7 11" />

        {/* milestone platforms (far → near so nearer ones overlap) */}
        {Array.from({ length: n }, (_, k) => n - 1 - k).map((i) => {
          const p = pointAt(stopU(i, n));
          const rx = 10 + 34 * p.f;
          const ry = rx * 0.34;
          const on = i < reached;
          return (
            <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>
              {on && <rect x={-rx * 0.5} y={-86 * (0.45 + p.f)} width={rx} height={86 * (0.45 + p.f)} fill="url(#jp-beam)" className="pulse-soft" />}
              <ellipse cx="0" cy={ry * 0.55} rx={rx} ry={ry} fill="#050505" stroke="#292929" strokeWidth=".8" />
              <ellipse cx="0" cy="0" rx={rx} ry={ry} fill={on ? "#d10a2c" : "#17171a"} stroke={on ? "#ff4a66" : "#a3a3a3"} strokeOpacity={on ? 1 : 0.55} strokeWidth="1" style={{ transition: "fill .5s, stroke .5s" }} />
              <ellipse cx="0" cy="0" rx={rx * 0.55} ry={ry * 0.55} fill="none" stroke={on ? "#f2eee8" : "#a3a3a3"} strokeOpacity=".55" strokeWidth=".7" />
              <text x="0" y={-ry - 4} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize={7 + p.f * 4} letterSpacing="1.2" fill={on ? "#f2eee8" : "#a3a3a3"}>
                {labels[i]}
              </text>
            </g>
          );
        })}

        {/* traveller */}
        <g ref={orbRef} transform="translate(262 300)">
          <circle r="14" fill="url(#jp-halo)" />
          <circle r="4.2" fill="#f2eee8" />
          <circle r="7.5" fill="none" stroke="#ff4a66" strokeWidth="1" className="pulse-soft" />
        </g>
      </g>
    </svg>
  );
}
