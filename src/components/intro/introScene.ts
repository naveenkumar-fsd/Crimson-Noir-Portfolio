/**
 * Crimson Noir intro — "THE CRIMSON ENGINEERING WORLD".
 *
 * A small deterministic 3D engine on a 2D canvas: real world coordinates, a keyframed camera path,
 * perspective projection with near-plane clipping, painter's-algorithm sorting, text/graphics mapped onto
 * 3D quads, and temporal super-sampling for motion blur. render(t) is a PURE function of the intro clock
 * (seconds), so it can be scrubbed, skipped, restarted and screenshotted at any time (?introSeek=4.8).
 *
 * Storyboard (clock seconds)
 *   0 – 1.0   mechanical iris (SVG overlay) — near-black world, crimson light through the aperture
 *   1 – 2.5   DIGITAL LANDSCAPE  — fly over a vast circuit board: trace "roads", chips, data pulses
 *   2.5 – 4   SERVER CANYON      — pass between server-rack skyscrapers, LEDs, data streams, gantries
 *   4 – 5.5   DEVELOPER ECOSYSTEM— terminals, code, keycap towers, technology tiles (original motifs)
 *   5.5 – 6.5 ENERGY CORE        — accelerate toward a giant processor, charge, flash at ~6.4
 *   6.5 – 7.5 REVERSE ZOOM       — camera snaps backwards, the world collapses into a vortex, shockwave
 *   7.5 – 10  targeting rings behind the NK emblem / NAVEEN wordmark (DOM overlay)
 */
const TAU = Math.PI * 2;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mod = (n: number, m: number) => ((n % m) + m) % m;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = {
  in3: (x: number) => x * x * x,
  out3: (x: number) => 1 - Math.pow(1 - x, 3),
  io3: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  smooth: (x: number) => x * x * (3 - 2 * x),
};

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Piecewise smooth interpolation through [time, value] keys */
function kf(t: number, keys: readonly (readonly [number, number])[]): number {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1];
      const [t1, v1] = keys[i];
      return lerp(v0, v1, ease.smooth((t - t0) / (t1 - t0)));
    }
  }
  return keys[keys.length - 1][1];
}

/** Human-readable scene name for the HUD */
export function sceneLabel(t: number): string {
  if (t < 1) return "CAM-01 // APERTURE";
  if (t < 2.5) return "CAM-01 // DIGITAL LANDSCAPE";
  if (t < 4) return "CAM-01 // SERVER CANYON";
  if (t < 5.5) return "CAM-01 // DEVELOPER ECOSYSTEM";
  if (t < 6.5) return "CAM-01 // CORE APPROACH";
  return "CAM-01 // REVERSE";
}

/** Camera speed in world units / second */
function speed(t: number): number {
  if (t < 1) return 8 + 2 * t;
  if (t < 2.5) return 10 + 62 * ease.io3((t - 1) / 1.5);
  if (t < 4) return 72 + 40 * ease.io3((t - 2.5) / 1.5);
  if (t < 5.5) return 112 - 56 * ease.io3((t - 4) / 1.5);
  if (t < 6.4) return 56 + 110 * ease.in3((t - 5.5) / 0.9);
  if (t < 6.5) return 166 * (1 - (t - 6.4) / 0.1);
  if (t < 7.4) return -140 * (1 - ease.out3((t - 6.5) / 0.9)) - 6;
  return 0;
}
const STEP = 1 / 120;
const ZTABLE: number[] = [0];
for (let i = 1; i <= 10.5 / STEP; i++) ZTABLE.push(ZTABLE[i - 1] + speed(i * STEP) * STEP);
const camZ = (t: number) => {
  const f = clamp(t, 0, 10.5) / STEP;
  const i = Math.floor(f);
  return ZTABLE[i] + (ZTABLE[Math.min(i + 1, ZTABLE.length - 1)] - ZTABLE[i]) * (f - i);
};

const KEYS_Y = [[0, 10], [1, 9], [2.5, 6], [3.3, 9], [4, 24], [4.7, 11], [5.4, 13], [6.0, 28], [6.4, 50], [6.5, 50], [7.4, 96]] as const;
const KEYS_P = [[0, 0.12], [1, 0.2], [2.5, 0.1], [4, 0.02], [5.4, 0.1], [6.0, 0.36], [6.4, 0.95], [6.5, 0.95], [7.4, 0.5]] as const;

const intensity = (t: number) => (t < 6.4 ? clamp(0.25 + ((t - 1) / 5.4) * 0.75, 0.25, 1) : clamp(1 - (t - 6.4) * 0.8, 0.1, 1));

type V3 = [number, number, number];
const NEAR = 0.6;
const FOG = 400;

interface Cam {
  x: number;
  y: number;
  z: number;
  cyaw: number;
  syaw: number;
  cp: number;
  sp: number;
  roll: number;
  f: number;
  ox: number;
  oy: number;
}

interface Item {
  kind: "chip" | "pylon" | "rack" | "keycap" | "term" | "frag" | "tile" | "table" | "core" | "beam";
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  a?: number;
  accent?: boolean;
  text?: string;
  idx?: number;
  leds?: [number, number, number][];
  side?: number;
  level?: number;
}
interface Trace {
  pts: [number, number][];
  cum: number[];
  len: number;
  v: number;
  off: number;
  hot: boolean;
}

export interface IntroRenderer {
  resize: () => void;
  render: (t: number) => void;
}

const FRAGMENTS = ["{ }", "</>", "@RestController", "useState()", "SELECT *", "public class", "git commit", "async/await", "@Entity", "JOIN", "npm run dev", "<App />", "mvn package", "findAll()", "props.map()", "INSERT INTO"];
const CHIP_LABELS = ["NK-01", "SPR-BOOT", "MYSQL", "REACT", "JVM", "API-GW", "CACHE", "I/O-7", "DEV-OPS", "REST", "ALU-3", "CRIMSON"];
const KEY_LABELS = ["N", "K", "{", "}", "<", ">", "/", "⏎", "J", "R", "S", "Q"];
const TERMS: string[][] = [
  ["$ mvn spring-boot:run", "  Started App in 3.1 s", "  Tomcat on port 8080", "> GET /api/projects  200"],
  ["$ npm run dev", "  VITE ready in 412 ms", "  Local: localhost:5173", "  press h to show help"],
  ["SELECT id, title", "  FROM projects", "  WHERE active = 1;", "-- OK"],
  ["public class App {", "  public static void", "    main(String[] a) {", "    run(a);  }  }"],
  ["const [rows, set] =", "  useState([]);", "useEffect(() => {", "  load().then(set); });"],
];

export function createIntroRenderer(canvas: HTMLCanvasElement, lite: boolean): IntroRenderer {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  let W = 0;
  let H = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.25);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  // ------------------------------------------------------------------ world layout (generated once)
  const rnd = mulberry32(77);
  const R = (a: number, b: number) => a + (b - a) * rnd();
  const Z25 = camZ(2.5);
  const Z4 = camZ(4);
  const ZC = camZ(6.4) + 36; // centre of the processor core
  const R0 = Z25 + 5;
  const R1 = Z4 + 45;
  const E0 = Z4 + 15;
  const E1 = ZC - 80;
  const items: Item[] = [];
  const traces: Trace[] = [];

  // chips + pylons across the board
  for (let z = -30; z < ZC + 160; z += lite ? 18 : 13) {
    for (const side of [-1, 1]) {
      const inRack = z > R0 - 20 && z < R1 + 20;
      const minX = inRack ? 85 : z > E1 ? 90 : 16;
      const tall = rnd() < 0.16;
      items.push({ kind: "chip", x: side * (minX + R(0, 110)), y: 0, z: z + R(-4, 4), w: R(8, 28), d: R(8, 28), h: tall ? R(8, 24) : R(1.5, 6), accent: rnd() < 0.3 });
    }
  }
  for (let z = 10; z < R0; z += 22) items.push({ kind: "chip", x: R(-12, 12), y: 0, z, w: R(5, 10), d: R(5, 10), h: R(0.8, 1.8), accent: rnd() < 0.5 });
  for (let z = 0; z < ZC + 120; z += 34) {
    const side = rnd() < 0.5 ? -1 : 1;
    const inRack = z > R0 - 30 && z < R1 + 30;
    items.push({ kind: "chip", x: side * (inRack ? R(110, 190) : R(48, 170)), y: 0, z, w: R(50, 110), d: R(40, 90), h: R(2, 4), accent: rnd() < 0.5 });
  }
  for (let i = 0; i < (lite ? 24 : 44); i++) {
    const side = rnd() < 0.5 ? -1 : 1;
    items.push({ kind: "pylon", x: side * R(32, 190), y: 0, z: R(0, ZC + 60), w: R(2.5, 4.5), d: R(2.5, 4.5), h: R(30, 95) });
  }

  // circuit traces: Manhattan routing with 45° jogs
  const addTrace = (pts: [number, number][], hot: boolean) => {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    traces.push({ pts, cum, len: cum[cum.length - 1], v: R(26, 70), off: R(0, 400), hot });
  };
  for (let i = 0; i < (lite ? 46 : 84); i++) {
    let x = R(-190, 190);
    let z = R(-30, ZC - 30);
    const pts: [number, number][] = [[x, z]];
    for (let s = 0; s < R(3, 6); s++) {
      z += R(30, 80);
      pts.push([x, z]);
      const jog = (rnd() < 0.5 ? -1 : 1) * R(8, 30);
      x += jog;
      z += Math.abs(jog);
      pts.push([x, z]);
    }
    addTrace(pts, rnd() < 0.4);
  }
  // spokes converging on the core
  for (let i = 0; i < (lite ? 20 : 36); i++) {
    const a = (i / (lite ? 20 : 36)) * TAU + R(-0.05, 0.05);
    addTrace(
      [
        [Math.cos(a) * 430, ZC + Math.sin(a) * 430],
        [Math.cos(a) * 140, ZC + Math.sin(a) * 140],
        [Math.cos(a) * 76, ZC + Math.sin(a) * 76],
      ],
      true,
    );
  }

  // server racks (the canyon)
  for (let z = R0; z < R1; z += lite ? 24 : 19) {
    for (const side of [-1, 1]) {
      const mk = (x: number, w: number, d: number, h: number): Item => {
        const leds: [number, number, number][] = [];
        for (let k = 0; k < (lite ? 30 : 56); k++) leds.push([rnd(), rnd(), rnd()]);
        return { kind: "rack", x, y: 0, z, w, d, h, leds, side };
      };
      items.push(mk(side * 30, 16, 13, R(55, 125)));
      items.push(mk(side * (62 + R(0, 6)), 22, 15, R(100, 190)));
    }
  }
  for (let z = R0 + 20; z < R1; z += 55) items.push({ kind: "beam", x: 0, y: 96, z, w: 84, h: 1.4, d: 1.6 });

  // developer ecosystem
  const nTerm = lite ? 9 : 16;
  for (let i = 0; i < nTerm; i++) {
    const side = i % 2 ? 1 : -1;
    const w = R(15, 20);
    items.push({ kind: "term", x: side * R(11, 34), y: R(7, 34), z: E0 + ((i + 0.5) / nTerm) * (E1 - E0), w, h: w * 0.62, d: 0, a: side * R(0.3, 0.75), idx: i });
  }
  for (let i = 0; i < (lite ? 9 : 15); i++) {
    const text = FRAGMENTS[i % FRAGMENTS.length];
    const side = rnd() < 0.5 ? -1 : 1;
    items.push({ kind: "frag", x: side * R(9, 44), y: R(5, 38), z: R(E0, E1), w: text.length * 0.6 + 3, h: 2.4, d: 0, a: side * R(0.2, 0.6), text, accent: rnd() < 0.4 });
  }
  const tiles = ["JAVA", "REACT", "SPRING BOOT", "MYSQL"];
  tiles.forEach((text, i) => items.push({ kind: "tile", x: (i % 2 ? 1 : -1) * R(24, 29), y: 15, z: E0 + (0.12 + i * 0.25) * (E1 - E0), w: 20, h: 24, d: 0, a: (i % 2 ? 1 : -1) * 0.5, text, idx: i }));
  for (let i = 0; i < 3; i++) items.push({ kind: "table", x: (i % 2 ? 1 : -1) * R(22, 30), y: R(18, 30), z: E0 + (0.3 + i * 0.28) * (E1 - E0), w: 18, h: 12, d: 0, a: (i % 2 ? 1 : -1) * 0.5, idx: i });
  for (let b = 0; b < 5; b++) {
    const side = b % 2 ? 1 : -1;
    const bx = side * R(26, 44);
    const bz = E0 + ((b + 0.4) / 5) * (E1 - E0);
    for (let i = 0; i < (lite ? 6 : 9); i++) for (let j = 0; j < 3; j++) items.push({ kind: "keycap", x: bx + i * 3.4, y: 0, z: bz + j * 3.4, w: 2.8, h: 1.3, d: 2.8, text: KEY_LABELS[(i * 3 + j + b) % KEY_LABELS.length] });
  }
  for (let i = 0; i < 6; i++) items.push({ kind: "keycap", x: (i % 2 ? 1 : -1) * R(14, 24), y: 0, z: E0 + ((i + 0.5) / 6) * (E1 - E0), w: 7, h: R(12, 20), d: 7, text: ["N", "K", "{", "}", "</>", "/"][i], accent: true });

  // the processor core
  items.push({ kind: "core", x: 0, y: 0, z: ZC - 70, w: 140, h: 5, d: 140, level: 0 });
  items.push({ kind: "core", x: 0, y: 5, z: ZC - 52, w: 104, h: 9, d: 104, level: 1 });
  items.push({ kind: "core", x: 0, y: 14, z: ZC - 34, w: 68, h: 12, d: 68, level: 2 });
  items.push({ kind: "core", x: 0, y: 26, z: ZC - 18, w: 36, h: 10, d: 36, level: 3 });

  // ------------------------------------------------------------------ colour helpers
  const crimson = (a: number) => `rgba(209,10,44,${clamp(a)})`;
  const hot = (a: number) => `rgba(255,86,112,${clamp(a)})`;
  const bone = (a: number) => `rgba(242,238,232,${clamp(a)})`;
  const steel = (a: number) => `rgba(150,150,156,${clamp(a)})`;
  const MONO = '"IBM Plex Mono", ui-monospace, Menlo, monospace';

  // ------------------------------------------------------------------ projection
  let cam: Cam;
  const makeCam = (t: number): Cam => {
    const inten = intensity(t);
    const canyon = clamp((t - 2.5) / 0.5) * (1 - clamp((t - 4) / 0.6));
    const yaw = Math.sin(t * 0.9) * 0.035 * inten + Math.sin(t * 2.1) * 0.03 * canyon;
    const pitch = kf(t, KEYS_P);
    const roll = Math.sin(t * 1.5) * 0.1 * canyon + (t > 4 && t < 5.6 ? Math.sin((t - 4) * 1.3) * 0.07 : 0);
    const f = Math.min(H * 0.95, W * 1.05) * (t > 6.5 ? lerp(1, 0.72, clamp((t - 6.5) / 0.6)) : 1);
    return {
      x: Math.sin(t * 1.1) * 3 * canyon + Math.sin(t * 0.7) * 1.2,
      y: kf(t, KEYS_Y),
      z: camZ(t),
      cyaw: Math.cos(yaw),
      syaw: Math.sin(yaw),
      cp: Math.cos(pitch),
      sp: Math.sin(pitch),
      roll,
      f,
      ox: W / 2,
      oy: H / 2,
    };
  };
  const toCam = (x: number, y: number, z: number): V3 => {
    const dx = x - cam.x;
    const dy = y - cam.y;
    const dz = z - cam.z;
    const x1 = dx * cam.cyaw - dz * cam.syaw;
    const z1 = dx * cam.syaw + dz * cam.cyaw;
    return [x1, dy * cam.cp + z1 * cam.sp, -dy * cam.sp + z1 * cam.cp];
  };
  const scr = (p: V3): [number, number] => {
    const sx = (p[0] / p[2]) * cam.f;
    const sy = (-p[1] / p[2]) * cam.f;
    const c = Math.cos(cam.roll);
    const s = Math.sin(cam.roll);
    return [cam.ox + sx * c - sy * s, cam.oy + sx * s + sy * c];
  };
  const clipNear = (pts: V3[]): V3[] => {
    const out: V3[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const ai = a[2] >= NEAR;
      const bi = b[2] >= NEAR;
      if (ai) out.push(a);
      if (ai !== bi) {
        const k = (NEAR - a[2]) / (b[2] - a[2]);
        out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NEAR]);
      }
    }
    return out;
  };
  const fade = (zc: number) => clamp(1 - zc / FOG) * clamp(zc / 2.5);

  /** Fill/stroke a world-space polygon */
  const poly = (world: V3[], fill: string | null, stroke: string | null, lw: number, alpha: number) => {
    if (alpha <= 0.01) return;
    const c = clipNear(world.map((p) => toCam(p[0], p[1], p[2])));
    if (c.length < 3) return;
    const s = c.map(scr);
    let minX = 1e9;
    let maxX = -1e9;
    let minY = 1e9;
    let maxY = -1e9;
    for (const [x, y] of s) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    if (maxX < -40 || minX > W + 40 || maxY < -40 || minY > H + 40) return;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(s[0][0], s[0][1]);
    for (let i = 1; i < s.length; i++) ctx.lineTo(s[i][0], s[i][1]);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  /** Draw a world-space line (clipped to the near plane) */
  const line = (a: V3, b: V3, style: string, lw: number, alpha = 1) => {
    let ca = toCam(a[0], a[1], a[2]);
    let cb = toCam(b[0], b[1], b[2]);
    if (ca[2] < NEAR && cb[2] < NEAR) return;
    if (ca[2] < NEAR) {
      const k = (NEAR - ca[2]) / (cb[2] - ca[2]);
      ca = [ca[0] + (cb[0] - ca[0]) * k, ca[1] + (cb[1] - ca[1]) * k, NEAR];
    } else if (cb[2] < NEAR) {
      const k = (NEAR - cb[2]) / (ca[2] - cb[2]);
      cb = [cb[0] + (ca[0] - cb[0]) * k, cb[1] + (ca[1] - cb[1]) * k, NEAR];
    }
    const sa = scr(ca);
    const sb = scr(cb);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = style;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(sa[0], sa[1]);
    ctx.lineTo(sb[0], sb[1]);
    ctx.stroke();
    ctx.globalAlpha = 1;
  };

  /** A 3D box (x centred, y from the ground up, z from the near edge) */
  const drawBox = (x: number, y: number, z: number, w: number, h: number, d: number, alpha: number, accent: boolean, glow = 0) => {
    const x0 = x - w / 2;
    const x1 = x + w / 2;
    const y1 = y + h;
    const z1 = z + d;
    const edge = accent ? crimson(0.85) : steel(0.45);
    const lw = clamp((cam.f * 0.6) / Math.max(10, z - cam.z + 20), 0.5, 2);
    // side faces first (they are further than the front when seen from the side)
    if (cam.x < x0) poly([[x0, y, z], [x0, y, z1], [x0, y1, z1], [x0, y1, z]], "#0b0b0c", edge, lw, alpha);
    else if (cam.x > x1) poly([[x1, y, z], [x1, y, z1], [x1, y1, z1], [x1, y1, z]], "#0b0b0c", edge, lw, alpha);
    poly([[x0, y, z], [x1, y, z], [x1, y1, z], [x0, y1, z]], "#131315", edge, lw, alpha);
    if (cam.y > y1) poly([[x0, y1, z], [x1, y1, z], [x1, y1, z1], [x0, y1, z1]], glow > 0 ? `rgba(${Math.round(40 + glow * 120)},${Math.round(8 + glow * 8)},${Math.round(14 + glow * 20)},1)` : "#1c1c1f", accent ? hot(0.7) : steel(0.5), lw, alpha);
  };

  /** Map a 2D local drawing space onto a world quad (affine from three screen corners) */
  const onQuad = (c: V3[], lw: number, lh: number, fn: () => void, alpha: number): [number, number][] | null => {
    const cc = c.map((p) => toCam(p[0], p[1], p[2]));
    if (cc.some((p) => p[2] < NEAR)) return null;
    const s = cc.map(scr);
    const wpx = Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]);
    if (wpx < 6 || s.every(([x]) => x < -200) || s.every(([x]) => x > W + 200)) return null;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.transform((s[1][0] - s[0][0]) / lw, (s[1][1] - s[0][1]) / lw, (s[3][0] - s[0][0]) / lh, (s[3][1] - s[0][1]) / lh, s[0][0], s[0][1]);
    fn();
    ctx.restore();
    return s;
  };
  /** corners (TL, TR, BR, BL) of a vertical panel centred at (x,y,z), yawed by `a` */
  const panel = (it: Item): V3[] => {
    const rx = Math.cos(it.a ?? 0) * (it.w / 2);
    const rz = Math.sin(it.a ?? 0) * (it.w / 2);
    const y0 = it.y + it.h / 2;
    const y1 = it.y - it.h / 2;
    return [
      [it.x - rx, y0, it.z - rz],
      [it.x + rx, y0, it.z + rz],
      [it.x + rx, y1, it.z + rz],
      [it.x - rx, y1, it.z - rz],
    ];
  };

  // ------------------------------------------------------------------ per-kind drawing
  const drawTerm = (it: Item, t: number, al: number) => {
    const lines = TERMS[(it.idx ?? 0) % TERMS.length];
    const q = panel(it);
    const s = onQuad(
      q,
      200,
      124,
      () => {
        ctx.fillStyle = "rgba(10,10,11,0.92)";
        ctx.fillRect(0, 0, 200, 124);
        ctx.strokeStyle = crimson(0.95);
        ctx.lineWidth = 2.2;
        ctx.strokeRect(1, 1, 198, 122);
        ctx.fillStyle = "rgba(30,30,32,1)";
        ctx.fillRect(2, 2, 196, 16);
        ["#d10a2c", "#585858", "#585858"].forEach((c, i) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(11 + i * 11, 10, 3, 0, TAU);
          ctx.fill();
        });
        ctx.font = `10px ${MONO}`;
        ctx.textBaseline = "top";
        lines.forEach((ln, i) => {
          ctx.fillStyle = ln.startsWith("$") || ln.startsWith(">") ? hot(1) : ln.startsWith("--") ? steel(0.9) : bone(0.92);
          ctx.fillText(ln, 10, 28 + i * 15);
        });
        // data rows + blinking caret
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = i === 1 ? crimson(0.9) : "rgba(120,120,126,.6)";
          ctx.fillRect(10, 92 + i * 9, 40 + ((i * 53 + (it.idx ?? 0) * 31) % 110), 3);
        }
        if (Math.floor(t * 2.4) % 2 === 0) {
          ctx.fillStyle = hot(1);
          ctx.fillRect(10 + lines[lines.length - 1].length * 6, 28 + (lines.length - 1) * 15, 5, 10);
        }
      },
      al,
    );
    if (s) {
      ctx.globalAlpha = al * 0.35;
      ctx.strokeStyle = crimson(1);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(s[0][0], s[0][1]);
      s.slice(1).forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  };
  const drawFrag = (it: Item, al: number) => {
    const text = it.text ?? "";
    onQuad(
      panel(it),
      text.length * 8 + 12,
      30,
      () => {
        ctx.font = `600 22px ${MONO}`;
        ctx.textBaseline = "middle";
        ctx.shadowColor = it.accent ? "#d10a2c" : "rgba(0,0,0,0)";
        ctx.shadowBlur = it.accent ? 14 : 0;
        ctx.fillStyle = it.accent ? hot(1) : bone(0.85);
        ctx.fillText(text, 4, 16);
      },
      al * 0.95,
    );
  };
  const drawTile = (it: Item, t: number, al: number) => {
    const label = it.text ?? "";
    onQuad(
      panel(it),
      200,
      240,
      () => {
        ctx.fillStyle = "rgba(12,12,13,0.9)";
        ctx.fillRect(0, 0, 200, 240);
        ctx.strokeStyle = crimson(1);
        ctx.lineWidth = 3;
        ctx.strokeRect(1.5, 1.5, 197, 237);
        ctx.fillStyle = crimson(1);
        ctx.fillRect(0, 0, 200, 5);
        ctx.save();
        ctx.translate(100, 98);
        ctx.strokeStyle = hot(1);
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.shadowColor = "#d10a2c";
        ctx.shadowBlur = 16;
        const i = it.idx ?? 0;
        if (i === 1) {
          // atom motif
          for (let k = 0; k < 3; k++) {
            ctx.beginPath();
            ctx.ellipse(0, 0, 60, 22, (k * Math.PI) / 3 + t * 0.3, 0, TAU);
            ctx.stroke();
          }
          ctx.fillStyle = hot(1);
          ctx.beginPath();
          ctx.arc(0, 0, 8, 0, TAU);
          ctx.fill();
        } else if (i === 0) {
          // cup + steam
          ctx.beginPath();
          ctx.moveTo(-34, -6);
          ctx.lineTo(30, -6);
          ctx.lineTo(24, 40);
          ctx.quadraticCurveTo(0, 50, -28, 40);
          ctx.closePath();
          ctx.moveTo(30, 4);
          ctx.quadraticCurveTo(52, 8, 44, 28);
          ctx.moveTo(-14, -18);
          ctx.quadraticCurveTo(-24, -32, -12, -44);
          ctx.moveTo(6, -18);
          ctx.quadraticCurveTo(-4, -32, 8, -44);
          ctx.stroke();
        } else if (i === 2) {
          // leaf + ring
          ctx.beginPath();
          ctx.arc(0, 0, 52, 0, TAU);
          ctx.moveTo(-30, 24);
          ctx.bezierCurveTo(-34, -28, 8, -36, 32, -30);
          ctx.bezierCurveTo(34, 4, 8, 34, -30, 24);
          ctx.moveTo(-30, 24);
          ctx.lineTo(4, -8);
          ctx.stroke();
        } else {
          // database cylinders
          for (let k = 0; k < 3; k++) {
            const y = -34 + k * 30;
            ctx.beginPath();
            ctx.ellipse(0, y, 46, 13, 0, 0, TAU);
            ctx.moveTo(-46, y);
            ctx.lineTo(-46, y + 24);
            ctx.moveTo(46, y);
            ctx.lineTo(46, y + 24);
            ctx.stroke();
          }
        }
        ctx.restore();
        ctx.shadowBlur = 0;
        ctx.textAlign = "center";
        ctx.fillStyle = bone(1);
        ctx.font = `700 ${label.length > 7 ? 20 : 26}px ${MONO}`;
        ctx.fillText(label, 100, 196);
        ctx.fillStyle = steel(1);
        ctx.font = `10px ${MONO}`;
        ctx.fillText(["// BACKEND", "// FRONTEND", "// BACKEND", "// DATABASE"][it.idx ?? 0], 100, 218);
      },
      al,
    );
  };
  const drawTable = (it: Item, al: number) => {
    onQuad(
      panel(it),
      180,
      120,
      () => {
        ctx.fillStyle = "rgba(10,10,11,0.9)";
        ctx.fillRect(0, 0, 180, 120);
        ctx.strokeStyle = steel(0.8);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(1, 1, 178, 118);
        ctx.fillStyle = crimson(1);
        ctx.fillRect(1, 1, 178, 14);
        ctx.fillStyle = bone(1);
        ctx.font = `9px ${MONO}`;
        ctx.textBaseline = "middle";
        ctx.fillText("id   name        status", 8, 8);
        for (let r = 0; r < 6; r++) {
          ctx.fillStyle = r % 2 ? "rgba(255,255,255,.04)" : "rgba(255,255,255,.0)";
          ctx.fillRect(2, 18 + r * 16, 176, 16);
          ctx.fillStyle = steel(1);
          ctx.fillText(`0${r + 1}`, 8, 26 + r * 16);
          ctx.fillStyle = bone(0.85);
          ctx.fillRect(40, 23 + r * 16, 40 + ((r * 37 + (it.idx ?? 0) * 17) % 40), 5);
          ctx.fillStyle = r === 2 ? hot(1) : crimson(0.7);
          ctx.fillRect(130, 23 + r * 16, 28, 5);
        }
      },
      al,
    );
  };
  const drawKeycap = (it: Item, al: number) => {
    const tall = it.h > 5;
    const x0 = it.x - it.w / 2;
    const x1 = it.x + it.w / 2;
    const y1 = it.y + it.h;
    const z1 = it.z + it.d;
    const edge = it.accent ? crimson(0.9) : steel(0.5);
    if (cam.x < x0) poly([[x0, 0, it.z], [x0, 0, z1], [x0, y1, z1], [x0, y1, it.z]], "#0d0d0e", edge, 0.8, al);
    else if (cam.x > x1) poly([[x1, 0, it.z], [x1, 0, z1], [x1, y1, z1], [x1, y1, it.z]], "#0d0d0e", edge, 0.8, al);
    poly([[x0, 0, it.z], [x1, 0, it.z], [x1, y1, it.z], [x0, y1, it.z]], "#171719", edge, 0.8, al);
    if (cam.y > y1) {
      const top: V3[] = [[x0, y1, it.z], [x1, y1, it.z], [x1, y1, z1], [x0, y1, z1]];
      poly(top, "#cfcfd4", "#ffffff", 0.7, al * 0.9);
      onQuad(
        [top[3], top[2], top[1], top[0]],
        40,
        40,
        () => {
          ctx.fillStyle = it.accent ? "#d10a2c" : "#3a3a3e";
          ctx.font = `700 ${(it.text ?? "").length > 1 ? 16 : 26}px ${MONO}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(it.text ?? "", 20, 22);
        },
        al,
      );
    }
    if (tall) line([it.x, y1 + 0.2, it.z], [it.x, y1 + 0.2, z1], hot(1), 1.5, al);
  };
  const drawChip = (it: Item, t: number, al: number) => {
    drawBox(it.x, it.y, it.z, it.w, it.h, it.d, al, !!it.accent);
    if (it.h > 8 || cam.y < it.h) return;
    const yt = it.h + 0.05;
    const x0 = it.x - it.w / 2;
    const x1 = it.x + it.w / 2;
    const z1 = it.z + it.d;
    // pins along the near edge + inner die marking
    const n = Math.min(10, Math.floor(it.w / 2.4));
    for (let i = 0; i < n; i++) {
      const px = x0 + ((i + 0.5) / n) * it.w;
      line([px, 0.1, it.z - 1.6], [px, 0.1, it.z], steel(0.7), 0.8, al);
    }
    // silkscreen marking on the larger packages (text mapped onto the chip's top face)
    if (it.w >= 20 && it.h < 7 && cam.y > yt) {
      const lab = CHIP_LABELS[Math.abs(Math.floor(it.x * 7 + it.z * 3)) % CHIP_LABELS.length];
      const top: V3[] = [[x0, yt, it.z], [x1, yt, it.z], [x1, yt, z1], [x0, yt, z1]];
      const lw = 120;
      const lh = Math.max(40, Math.round((lw * it.d) / it.w));
      onQuad(
        [top[3], top[2], top[1], top[0]],
        lw,
        lh,
        () => {
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = it.accent ? hot(0.95) : bone(0.7);
          ctx.font = `600 ${lab.length > 6 ? 13 : 17}px ${MONO}`;
          ctx.fillText(lab, lw / 2, lh / 2 - 4);
          ctx.fillStyle = steel(0.8);
          ctx.font = `8px ${MONO}`;
          ctx.fillText("● REV A", lw / 2, lh / 2 + 12);
          ctx.strokeStyle = it.accent ? crimson(0.9) : steel(0.6);
          ctx.lineWidth = 1.2;
          ctx.strokeRect(4, 4, lw - 8, lh - 8);
        },
        al * 0.85,
      );
    }
    const inset = Math.min(it.w, it.d) * 0.22;
    poly([[x0 + inset, yt, it.z + inset], [x1 - inset, yt, it.z + inset], [x1 - inset, yt, z1 - inset], [x0 + inset, yt, z1 - inset]], null, it.accent ? hot(0.8 + 0.2 * Math.sin(t * 3 + it.x)) : steel(0.4), 0.8, al);
  };
  const drawRack = (it: Item, t: number, al: number) => {
    const side = it.side ?? 1;
    const near = side * (Math.abs(it.x) - it.w / 2); // corridor-facing plane
    const z1 = it.z + it.d;
    const edge = steel(0.38);
    const lw = clamp((cam.f * 0.55) / Math.max(10, it.z - cam.z + 20), 0.5, 2);
    // corridor-facing side (with LEDs), then the near face
    const faceW: V3[] = [[near, 0, it.z], [near, 0, z1], [near, it.h, z1], [near, it.h, it.z]];
    poly(faceW, "#0e0e10", edge, lw, al);
    const cc = faceW.map((p) => toCam(p[0], p[1], p[2]));
    if (cc.every((p) => p[2] > NEAR)) {
      const s = cc.map(scr); // [bottom-near, bottom-far, top-far, top-near]
      const sizeX = Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]);
      if (sizeX > 2) {
        ctx.globalAlpha = al;
        // rack-unit lines
        for (let k = 1; k < 9; k++) {
          const v = k / 9;
          ctx.strokeStyle = k % 3 === 0 ? crimson(0.4) : "rgba(255,255,255,.07)";
          ctx.lineWidth = k % 3 === 0 ? 1.4 : 1;
          ctx.beginPath();
          ctx.moveTo(lerp(s[0][0], s[3][0], v), lerp(s[0][1], s[3][1], v));
          ctx.lineTo(lerp(s[1][0], s[2][0], v), lerp(s[1][1], s[2][1], v));
          ctx.stroke();
        }
        // blinking LEDs (bilinear on the projected face)
        const cell = Math.max(1.2, sizeX * 0.075);
        for (const [u, v, r] of it.leds ?? []) {
          const on = Math.sin(t * (2 + r * 5) + r * 40) > -0.2;
          if (!on) continue;
          const px = lerp(lerp(s[0][0], s[1][0], u), lerp(s[3][0], s[2][0], u), v);
          const py = lerp(lerp(s[0][1], s[1][1], u), lerp(s[3][1], s[2][1], u), v);
          ctx.fillStyle = r > 0.78 ? bone(0.95) : r > 0.3 ? hot(0.95) : crimson(0.9);
          ctx.fillRect(px - cell / 2, py - cell / 2, cell, cell * 0.7);
        }
        // a rising data stream
        for (let k = 0; k < 2; k++) {
          const u = 0.3 + k * 0.4;
          const v0 = mod(t * 0.55 + k * 0.5 + it.z * 0.013, 1);
          const v1 = Math.min(1, v0 + 0.14);
          const at = (u2: number, v2: number): [number, number] => [lerp(lerp(s[0][0], s[1][0], u2), lerp(s[3][0], s[2][0], u2), v2), lerp(lerp(s[0][1], s[1][1], u2), lerp(s[3][1], s[2][1], u2), v2)];
          const a = at(u, v0);
          const b = at(u, v1);
          ctx.strokeStyle = hot(0.9);
          ctx.lineWidth = Math.max(1, sizeX * 0.012);
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }
    poly([[it.x - it.w / 2, 0, it.z], [it.x + it.w / 2, 0, it.z], [it.x + it.w / 2, it.h, it.z], [it.x - it.w / 2, it.h, it.z]], "#141416", edge, lw, al);
    // crimson cap light
    line([it.x - it.w / 2, it.h, it.z], [it.x + it.w / 2, it.h, it.z], crimson(0.9), lw * 1.6, al);
  };
  const drawCore = (it: Item, t: number, charge: number, al: number) => {
    const lvl = it.level ?? 0;
    drawBox(it.x, it.y, it.z, it.w, it.h, it.d, al, true, charge * (0.35 + lvl / 3));
    {
      // lit top edges + vertical light slits on the near face: the stack reads as an energised processor
      const x0 = it.x - it.w / 2;
      const x1 = it.x + it.w / 2;
      const yT = it.y + it.h;
      const z1c = it.z + it.d;
      const glowA = (0.35 + charge * 0.6) * al;
      line([x0, yT, it.z], [x1, yT, it.z], hot(1), 2.2, glowA);
      line([x0, yT, z1c], [x1, yT, z1c], hot(1), 1.4, glowA * 0.7);
      line([x0, yT, it.z], [x0, yT, z1c], hot(1), 1.4, glowA * 0.7);
      line([x1, yT, it.z], [x1, yT, z1c], hot(1), 1.4, glowA * 0.7);
      const n = lvl === 0 ? 12 : 8;
      for (let i = 0; i < n; i++) {
        const u = x0 + ((i + 0.5) / n) * it.w;
        const f = 0.55 + 0.45 * Math.sin(t * 7 + i * 1.7 + lvl);
        line([u, it.y + it.h * 0.18, it.z - 0.05], [u, yT - it.h * 0.18, it.z - 0.05], hot(1), 2, (0.2 + charge * 0.7) * f * al);
      }
    }
    if (lvl === 0 && t > 4.4) {
      // expanding energy shock rings travelling across the board toward the core
      for (let k = 0; k < 3; k++) {
        const rr = 84 + mod(t * 46 + k * 42, 126);
        const a = (1 - (rr - 84) / 126) * (0.12 + charge * 0.6) * al;
        poly([[-rr, 0.2, ZC - rr], [rr, 0.2, ZC - rr], [rr, 0.2, ZC + rr], [-rr, 0.2, ZC + rr]], null, hot(1), 1.6, a);
      }
    }
    if (lvl === 0 && cam.z + 260 > it.z) {
      for (let i = 0; i < 28; i++) {
        const u = it.x - it.w / 2 + ((i + 0.5) / 28) * it.w;
        line([u, 2.5, it.z], [u, 2.5, it.z - 7], steel(0.7), 1, al);
        line([-it.w / 2 - 7, 2.5, it.z + ((i + 0.5) / 28) * it.d], [-it.w / 2, 2.5, it.z + ((i + 0.5) / 28) * it.d], steel(0.6), 1, al);
        line([it.w / 2 + 7, 2.5, it.z + ((i + 0.5) / 28) * it.d], [it.w / 2, 2.5, it.z + ((i + 0.5) / 28) * it.d], steel(0.6), 1, al);
      }
    }
    if (lvl === 3) {
      // glowing die at the top of the stack
      const y = it.y + it.h + 0.1;
      const pulse = 0.65 + 0.35 * Math.sin(t * 9);
      poly([[-10, y, ZC - 10], [10, y, ZC - 10], [10, y, ZC + 10], [-10, y, ZC + 10]], `rgba(255,${Math.round(70 + charge * 120)},${Math.round(90 + charge * 120)},1)`, "#fff", 1.5, clamp(0.5 + charge * 0.5) * pulse + 0.2);
      for (let k = 1; k < 4; k++) {
        const r = 10 + k * 5.5;
        poly([[-r, y, ZC - r], [r, y, ZC - r], [r, y, ZC + r], [-r, y, ZC + r]], null, hot(0.35 + charge * 0.4), 1, al);
      }
    }
  };

  // ------------------------------------------------------------------ world render
  const world = (t: number) => {
    cam = makeCam(t);
    const inten = intensity(t);
    const charge = clamp((t - 5.0) / 1.4);
    ctx.fillStyle = "#090909";
    ctx.fillRect(0, 0, W, H);

    // horizon haze
    {
      const hc = toCam(cam.x, 0, cam.z + 4000);
      const hy = hc[2] > 0 ? scr(hc)[1] : H * 0.4;
      const g = ctx.createLinearGradient(0, hy - H * 0.32, 0, hy + H * 0.12);
      g.addColorStop(0, "rgba(133,0,25,0)");
      g.addColorStop(0.75, `rgba(133,0,25,${0.12 + inten * 0.2})`);
      g.addColorStop(1, "rgba(133,0,25,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // lit board surface: warm crimson wash fading toward the camera
    {
      const hc2 = toCam(cam.x, 0, cam.z + 4000);
      const hy2 = hc2[2] > 0 ? scr(hc2)[1] : H * 0.4;
      if (hy2 < H) {
        const bgd = ctx.createLinearGradient(0, hy2, 0, H);
        bgd.addColorStop(0, `rgba(133,0,25,${0.2 + inten * 0.18})`);
        bgd.addColorStop(0.5, `rgba(60,0,12,${0.12 + inten * 0.08})`);
        bgd.addColorStop(1, "rgba(9,9,9,0)");
        ctx.fillStyle = bgd;
        ctx.fillRect(0, Math.max(0, hy2), W, H - Math.max(0, hy2));
      }
    }

    // ground grid
    const g0 = Math.floor(cam.z / 8) * 8;
    ctx.lineCap = "butt";
    const gridA = 0.05 + inten * 0.05;
    for (let z = g0 - 8; z < cam.z + FOG; z += 8) line([-220, 0, z], [220, 0, z], crimson(1), 1, gridA * clamp(1 - (z - cam.z) / FOG));
    for (let x = -216; x <= 216; x += 8) line([x, 0, cam.z - 8], [x, 0, cam.z + FOG], crimson(1), 1, gridA * 0.8);

    // circuit traces with travelling pulses
    for (const tr of traces) {
      const zMin = Math.min(tr.pts[0][1], tr.pts[tr.pts.length - 1][1]);
      const zMax = Math.max(tr.pts[0][1], tr.pts[tr.pts.length - 1][1]);
      if (zMax < cam.z - 6 || zMin > cam.z + FOG) continue;
      for (let i = 1; i < tr.pts.length; i++) {
        const [ax, az] = tr.pts[i - 1];
        const [bx, bz] = tr.pts[i];
        const zm = (az + bz) / 2 - cam.z;
        if (zm < -30 || zm > FOG) continue;
        const a = clamp(1 - zm / FOG);
        line([ax, 0.05, az], [bx, 0.05, bz], crimson(1), tr.hot ? 9 : 6, a * (tr.hot ? 0.12 : 0.05) * (0.6 + inten));
        line([ax, 0.05, az], [bx, 0.05, bz], tr.hot ? hot(1) : steel(1), tr.hot ? 1.7 : 1.3, a * (tr.hot ? 0.78 : 0.36));
        // via / solder pad at every bend
        const vc = toCam(bx, 0.08, bz);
        if (vc[2] > NEAR && vc[2] < FOG * 0.7) {
          const [vx, vy] = scr(vc);
          const vr = clamp((cam.f * 0.9) / vc[2], 1.2, 12);
          ctx.globalAlpha = a * 0.85;
          ctx.strokeStyle = tr.hot ? hot(1) : steel(1);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(vx, vy, vr, 0, TAU);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      const s = mod(t * tr.v + tr.off, tr.len + 12) - 6;
      const sample = (d: number): V3 => {
        const dd = clamp(d, 0, tr.len);
        let i = 1;
        while (i < tr.cum.length - 1 && tr.cum[i] < dd) i++;
        const k = (dd - tr.cum[i - 1]) / Math.max(0.001, tr.cum[i] - tr.cum[i - 1]);
        return [lerp(tr.pts[i - 1][0], tr.pts[i][0], k), 0.12, lerp(tr.pts[i - 1][1], tr.pts[i][1], k)];
      };
      for (let k = 0; k < 3; k++) {
        const pa = sample(s - k * 6);
        const pb = sample(s - k * 6 + 6);
        const zd = pa[2] - cam.z;
        if (zd > 0 && zd < FOG) line(pa, pb, k === 0 ? "#ffd9df" : hot(1), 2.8 - k * 0.6, clamp(1 - zd / FOG) * (0.85 - k * 0.28) * (0.6 + inten * 0.4));
      }
    }

    // gather + sort solid objects (far → near)
    const charge2 = charge;
    const list: { zc: number; it: Item }[] = [];
    for (const it of items) {
      const c = toCam(it.x, it.y + it.h / 2, it.z + it.d / 2);
      const reach = Math.max(it.w, it.d, it.h) * 0.6 + 6;
      if (c[2] < -reach || c[2] > FOG + reach) continue;
      list.push({ zc: c[2], it });
    }
    list.sort((a, b) => b.zc - a.zc);
    const gate = (kind: Item["kind"]): number => {
      if (kind === "rack" || kind === "beam") return ease.smooth(clamp((t - 1.9) / 0.7)) * (1 - ease.smooth(clamp((t - 4.2) / 0.6)));
      if (kind === "term" || kind === "frag" || kind === "tile" || kind === "table" || kind === "keycap") return ease.smooth(clamp((t - 3.6) / 0.7)) * (1 - ease.smooth(clamp((t - 6.15) / 0.25)));
      if (kind === "core") return ease.smooth(clamp((t - 4.3) / 0.9));
      return 1;
    };
    for (const { zc, it } of list) {
      const al = fade(zc + 2) * gate(it.kind);
      if (al <= 0.01) continue;
      switch (it.kind) {
        case "chip":
          drawChip(it, t, al);
          break;
        case "pylon":
          drawBox(it.x, 0, it.z, it.w, it.h, it.d, al, true);
          line([it.x, it.h + 0.5, it.z], [it.x, it.h + 5, it.z], hot(1), 2.5, al * (0.5 + 0.5 * Math.sin(t * 4 + it.z)));
          break;
        case "rack":
          drawRack(it, t, al);
          break;
        case "beam":
          drawBox(0, it.y, it.z, it.w, it.h, it.d, al, true);
          for (const x of [-30, -10, 10, 30]) {
            line([x, it.y, it.z], [x, it.y - 9, it.z], hot(1), 1.4, al * 0.8);
            ctx.globalCompositeOperation = "lighter";
            poly([[x - 0.6, it.y - 9, it.z], [x + 0.6, it.y - 9, it.z], [x + 11, 0, it.z + 2], [x - 11, 0, it.z + 2]], "rgba(209,10,44,0.11)", null, 0, al);
            ctx.globalCompositeOperation = "source-over";
          }
          break;
        case "term":
          drawTerm(it, t, al);
          break;
        case "frag":
          drawFrag(it, al);
          break;
        case "tile":
          drawTile(it, t, al);
          break;
        case "table":
          drawTable(it, al);
          break;
        case "keycap":
          drawKeycap(it, al);
          break;
        case "core":
          drawCore(it, t, charge2, al);
          break;
      }
    }

    // lightning arcs on the charged core
    if (t > 5.4 && t < 6.5) {
      const seed = Math.floor(t * 24);
      const r2 = mulberry32(seed);
      for (let k = 0; k < 5; k++) {
        const a0 = r2() * TAU;
        let px = Math.cos(a0) * 16;
        let pz = ZC + Math.sin(a0) * 16;
        let py = 36;
        for (let sgm = 0; sgm < 6; sgm++) {
          const nx = px + (r2() - 0.5) * 22 + Math.cos(a0) * 9;
          const nz = pz + (r2() - 0.5) * 22 + Math.sin(a0) * 9;
          const ny = py + (r2() - 0.35) * 14;
          line([px, py, pz], [nx, ny, nz], hot(1), 2, charge * 0.9);
          line([px, py, pz], [nx, ny, nz], "#fff", 0.8, charge * 0.9);
          px = nx;
          py = ny;
          pz = nz;
        }
      }
    }

    // energy column + core glow in screen space
    if (t > 4.6 && t < 7.4) {
      const c = toCam(0, 34, ZC);
      if (c[2] > NEAR) {
        const [sx, sy] = scr(c);
        const rr = Math.min(Math.max(W, H) * 0.8, (cam.f / c[2]) * 60 * (0.6 + charge * 0.8));
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rr);
        const gl = charge * (1 - 0.75 * clamp((t - 6.0) / 0.4));
        g.addColorStop(0, `rgba(255,244,246,${gl})`);
        g.addColorStop(0.2, `rgba(255,70,98,${gl * 0.85})`);
        g.addColorStop(0.6, `rgba(209,10,44,${gl * 0.35})`);
        g.addColorStop(1, "rgba(209,10,44,0)");
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = g;
        ctx.fillRect(sx - rr, sy - rr, rr * 2, rr * 2);
        const col = ctx.createLinearGradient(0, 0, 0, sy);
        col.addColorStop(0, "rgba(209,10,44,0)");
        col.addColorStop(1, `rgba(255,70,98,${gl * 0.55})`);
        ctx.fillStyle = col;
        const cw = Math.max(4, (cam.f / c[2]) * 9);
        ctx.fillRect(sx - cw / 2, 0, cw, sy);
        ctx.globalCompositeOperation = "source-over";
      }
    }

    // centre glow
    const bg = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7);
    bg.addColorStop(0, crimson(0.05 + inten * 0.1));
    bg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
  };

  // ------------------------------------------------------------------ frame
  function render(t: number) {
    const dt = clamp(t, 0, 10.5);
    const inten = intensity(dt);
    const maxR = Math.hypot(W, H) * 0.55;

    const shake = (at: number, len: number, amp: number) => {
      const p = (dt - at) / len;
      return p > 0 && p < 1 ? (1 - p) * amp : 0;
    };
    const sk = shake(6.4, 0.35, 12) + shake(7.5, 0.3, 8) + shake(8.5, 0.3, 6);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#090909";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const dpr = canvas.width / Math.max(1, W);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (dt < 7.5) {
      ctx.save();
      if (sk) ctx.translate((mulberry32(Math.floor(dt * 60))() - 0.5) * sk, (mulberry32(Math.floor(dt * 60) + 9)() - 0.5) * sk);
      // reverse: whole world collapses into a point while spinning
      if (dt >= 6.5) {
        const p = clamp((dt - 6.5) / 0.95);
        const k = Math.max(0.0001, 1 - ease.in3(p) * 0.995);
        ctx.translate(W / 2, H / 2);
        ctx.rotate(-ease.io3(p) * 0.9);
        ctx.scale(k, k);
        ctx.translate(-W / 2, -H / 2);
      }
      // temporal super-sampling = motion blur on the fast moves (core approach + reverse)
      const blur = !lite && ((dt > 5.9 && dt < 6.5) || (dt >= 6.5 && dt < 7.3));
      world(dt);
      if (blur) {
        ctx.globalCompositeOperation = "lighter";
        for (let i = 1; i <= 2; i++) {
          ctx.globalAlpha = 0.26;
          world(Math.max(0, dt - i * 0.022));
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.restore();
    }

    // flash at the core + converging energy during the reverse
    if (dt > 6.2 && dt < 7.5) {
      const a = dt < 6.4 ? clamp((dt - 6.2) / 0.2) : clamp(1 - (dt - 6.4) / 0.55);
      if (a > 0) {
        const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, maxR);
        g.addColorStop(0, `rgba(255,244,246,${a})`);
        g.addColorStop(0.3, `rgba(255,70,98,${a * 0.9})`);
        g.addColorStop(1, `rgba(209,10,44,${a * 0.1})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
    }
    if (dt >= 6.45 && dt < 7.55) {
      const p = clamp((dt - 6.5) / 1);
      const r = mulberry32(5);
      ctx.lineCap = "round";
      for (let i = 0; i < (lite ? 40 : 72); i++) {
        const ang = r() * TAU;
        const o = r() * 0.5;
        const l = 0.15 + r() * 0.3;
        const pp = clamp((p - o * 0.4) / (1 - o * 0.4));
        const r0 = maxR * (1 - ease.in3(pp) * 0.99);
        const len = maxR * l * (1 - pp);
        ctx.strokeStyle = o > 0.3 ? hot(0.8 * (1 - pp * 0.4)) : bone(0.55 * (1 - pp));
        ctx.lineWidth = 1 + (1 - pp) * 1.5;
        ctx.beginPath();
        ctx.moveTo(W / 2 + Math.cos(ang) * r0, H / 2 + Math.sin(ang) * r0);
        ctx.lineTo(W / 2 + Math.cos(ang) * (r0 - len), H / 2 + Math.sin(ang) * (r0 - len));
        ctx.stroke();
      }
      ctx.lineCap = "butt";
    }

    // shock ring + targeting HUD behind the NK / NAVEEN
    if (dt >= 7.45) {
      const cx = W / 2;
      const cy = H / 2;
      const p = clamp((dt - 7.5) / 1.1);
      ctx.strokeStyle = crimson((1 - p) * 0.9);
      ctx.lineWidth = 3 * (1 - p) + 0.5;
      ctx.beginPath();
      ctx.arc(cx, cy, ease.out3(p) * maxR * 0.85, 0, TAU);
      ctx.stroke();

      const reveal = clamp((dt - 7.7) / 0.8);
      const lift = ease.io3(clamp((dt - 8.5) / 0.9)) * H * 0.24;
      const R0r = Math.min(W, H * 1.5) * (0.27 - 0.04 * clamp((dt - 8.5) / 0.9));
      ctx.save();
      ctx.translate(cx, cy - lift);
      ctx.globalAlpha = reveal;
      ctx.strokeStyle = crimson(0.55);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, R0r, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = "rgba(242,238,232,0.35)";
      ctx.beginPath();
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * TAU + dt * 0.05;
        const l = i % 6 === 0 ? 12 : 5;
        ctx.moveTo(Math.cos(a) * (R0r - l), Math.sin(a) * (R0r - l));
        ctx.lineTo(Math.cos(a) * R0r, Math.sin(a) * R0r);
      }
      ctx.stroke();
      ctx.strokeStyle = hot(0.9);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, R0r * 1.12, dt * 0.7, dt * 0.7 + 0.9);
      ctx.stroke();
      ctx.strokeStyle = "rgba(242,238,232,0.5)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, R0r * 1.12, dt * 0.7 + 3.1, dt * 0.7 + 3.9);
      ctx.stroke();
      ctx.strokeStyle = "rgba(242,238,232,0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      const c = R0r * 1.32;
      for (const [x, y, x2, y2] of [[-c, 0, -c + 26, 0], [c, 0, c - 26, 0], [0, -c, 0, -c + 26], [0, c, 0, c - 26]] as const) {
        ctx.moveTo(x, y);
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();
      ctx.restore();
    }

    // vignette
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.8);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, `rgba(0,0,0,${0.7 - inten * 0.1})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  resize();
  return { resize, render };
}
