import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Hero 3D developer workspace (React Three Fiber). Lazy-loaded; renders only while the Hero is visible.
 * Everything is procedural — no model files, no network requests. One canvas, no shadows.
 */

const CRIMSON = "#d10a2c";

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Generic, decorative snippets (not claims about any real project). */
const CODE = [
  '@RestController',
  '@RequestMapping("/api/projects")',
  'public class ProjectController {',
  '  private final ProjectService service;',
  '',
  '  @GetMapping',
  '  public List<Project> all() {',
  '    return service.findAll();',
  '  }',
  '}',
  '',
  'export function Projects() {',
  '  const [rows, setRows] = useState([]);',
  '  useEffect(() => {',
  '    fetch("/api/projects")',
  '      .then((r) => r.json())',
  '      .then(setRows);',
  '  }, []);',
  '  return <List items={rows} />;',
  '}',
];
const LOGS = ["GET  /api/projects      200  12ms", "POST /api/auth/login     200  38ms", "GET  /api/projects/3    200   9ms", "GET  /api/skills        200   7ms", "vite  hmr update /src/App.tsx"];
const KW = /\b(public|private|final|return|export|function|const|class|import|new)\b/g;
const COL = { kw: "#d10a2c", ann: "#ff5a73", str: "#f2eee8", txt: "#8f8f8f", num: "#c9c9c9" };

/** Draws one line with light syntax colouring */
function codeLine(g: CanvasRenderingContext2D, text: string, x: number, y: number) {
  if (text.trim().startsWith("@")) {
    g.fillStyle = COL.ann;
    g.fillText(text, x, y);
    return;
  }
  const parts: { t: string; c: string }[] = [];
  let last = 0;
  const pushPlain = (chunk: string) => {
    // strings
    chunk.split(/("[^"]*")/).forEach((seg) => seg && parts.push({ t: seg, c: seg.startsWith('"') ? COL.str : COL.txt }));
  };
  for (const m of text.matchAll(KW)) {
    pushPlain(text.slice(last, m.index));
    parts.push({ t: m[0], c: COL.kw });
    last = (m.index ?? 0) + m[0].length;
  }
  pushPlain(text.slice(last));
  let cx = x;
  for (const p of parts) {
    g.fillStyle = p.c;
    g.fillText(p.t, cx, y);
    cx += g.measureText(p.t).width;
  }
}

function createLiveScreen() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 614;
  const g = c.getContext("2d")!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const total = CODE.join("\n").length;

  const draw = (time: number) => {
    g.clearRect(0, 0, 1024, 614);
    g.fillStyle = "#0a0a0a";
    g.fillRect(0, 0, 1024, 614);
    // title bar
    g.fillStyle = "#151515";
    g.fillRect(0, 0, 1024, 44);
    ["#d10a2c", "#5a5a5a", "#5a5a5a"].forEach((col, i) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(28 + i * 24, 22, 7, 0, 7);
      g.fill();
    });
    g.fillStyle = "#1e1e1e";
    g.fillRect(150, 10, 170, 34);
    g.fillStyle = "#a3a3a3";
    g.font = "16px monospace";
    g.fillText("workspace.tsx", 168, 32);
    // explorer
    g.fillStyle = "#0f0f0f";
    g.fillRect(0, 44, 170, 570);
    for (let i = 0; i < 9; i++) {
      g.fillStyle = i === 2 ? "#d10a2c" : "#2a2a2a";
      g.fillRect(24 + (i % 3) * 14, 78 + i * 34, 60 + ((i * 37) % 70), 9);
    }
    // faint watermark glyph
    g.save();
    g.globalAlpha = 0.09;
    g.strokeStyle = "#d10a2c";
    g.lineWidth = 16;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(700, 190);
    g.lineTo(640, 250);
    g.lineTo(700, 310);
    g.moveTo(840, 190);
    g.lineTo(900, 250);
    g.lineTo(840, 310);
    g.moveTo(800, 180);
    g.lineTo(740, 320);
    g.stroke();
    g.restore();

    // typed code: types, holds, then restarts
    const cycle = total + 90;
    const n = Math.floor((time * 26) % cycle);
    const typed = CODE.join("\n").slice(0, Math.min(n, total));
    const lines = typed.split("\n");
    const maxLines = 11;
    const first = Math.max(0, lines.length - maxLines);
    g.font = "17px monospace";
    g.textBaseline = "alphabetic";
    lines.slice(first).forEach((ln, i) => {
      const y = 78 + i * 29;
      g.fillStyle = "#3a3a3a";
      g.fillText(String(first + i + 1).padStart(2, "0"), 188, y);
      codeLine(g, ln, 236, y);
    });
    // caret
    if (Math.floor(time * 2.4) % 2 === 0) {
      const ci = Math.min(lines.length - first, maxLines) - 1;
      g.fillStyle = "#ff5a73";
      g.fillRect(236 + g.measureText(lines[lines.length - 1]).width + 2, 78 + ci * 29 - 15, 9, 19);
    }

    // terminal strip with a scrolling request log
    g.fillStyle = "#0d0d0d";
    g.fillRect(170, 438, 854, 176);
    g.fillStyle = "#d10a2c";
    g.fillRect(170, 438, 854, 2);
    g.fillStyle = "#8f8f8f";
    g.font = "13px monospace";
    g.fillText("TERMINAL", 188, 462);
    const tick = Math.floor(time * 0.9);
    for (let i = 0; i < 4; i++) {
      const ln = LOGS[(tick + i) % LOGS.length];
      g.fillStyle = i === 3 ? "#f2eee8" : "#6b6b6b";
      g.fillText("> " + ln, 188, 490 + i * 24);
    }
    // activity bars
    for (let i = 0; i < 18; i++) {
      const h = 10 + ((Math.sin(time * 1.7 + i * 0.9) + 1) / 2) * 46 + ((i * 17) % 9);
      g.fillStyle = i % 5 === 0 ? "#d10a2c" : "#3a3a3a";
      g.fillRect(790 + i * 12, 600 - h, 7, h);
    }
    // diff gutter (a few "modified" lines) + minimap of the file
    for (let i = 0; i < Math.min(lines.length - first, maxLines); i++) {
      if ((first + i) % 7 === 3) {
        g.fillStyle = "#d10a2c";
        g.fillRect(176, 63 + i * 29, 3, 20);
      }
    }
    g.fillStyle = "#0d0d0d";
    g.fillRect(960, 44, 64, 394);
    for (let i = 0; i < 26; i++) {
      const w = 10 + ((i * 29 + 7) % 38);
      g.fillStyle = i < lines.length * 1.1 ? "#4a4a4a" : "#1d1d1d";
      g.fillRect(970, 56 + i * 13, w, 4);
    }
    g.fillStyle = "rgba(209,10,44,.18)";
    g.fillRect(962, 56 + Math.max(0, first) * 13, 60, 11 * 13);
    // status bar with a hot-reload pulse
    g.fillStyle = "#d10a2c";
    g.fillRect(0, 596, 1024, 18);
    g.fillStyle = "#0a0a0a";
    g.font = "11px monospace";
    g.fillText("main   0 errors   Ln " + Math.max(1, lines.length) + ", Col 1   UTF-8   TypeScript React", 10, 609);
    const pulse = (time * 0.35) % 1;
    g.fillStyle = "rgba(255,255,255,.55)";
    g.fillRect(pulse * 1024, 596, 40, 18);
    tex.needsUpdate = true;
  };
  draw(0);
  return { tex, draw };
}

function panelTexture(title: string, seed: number) {
  return canvasTexture(512, 320, (g) => {
    g.fillStyle = "rgba(10,10,10,0.82)";
    g.fillRect(0, 0, 512, 320);
    g.strokeStyle = "#d10a2c";
    g.lineWidth = 3;
    g.strokeRect(2, 2, 508, 316);
    g.fillStyle = "#d10a2c";
    g.fillRect(0, 0, 8, 320);
    g.fillStyle = "#f2eee8";
    g.font = "600 26px monospace";
    g.fillText(title, 32, 52);
    g.fillStyle = "#3a3a3a";
    g.fillRect(32, 70, 448, 2);
    for (let i = 0; i < 5; i++) {
      const w = 120 + ((i * 97 + seed * 53) % 280);
      g.fillStyle = "#2a2a2a";
      g.fillRect(32, 100 + i * 36, 448, 12);
      g.fillStyle = i === seed % 5 ? "#d10a2c" : "#a3a3a3";
      g.fillRect(32, 100 + i * 36, w, 12);
    }
  });
}

function auraTexture() {
  return canvasTexture(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, "rgba(209,10,44,0.55)");
    r.addColorStop(0.45, "rgba(133,0,25,0.22)");
    r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
  });
}

function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Laptop() {
  const live = useMemo(createLiveScreen, []);
  const screen = live.tex;
  const lastDraw = useRef(0);
  useEffect(() => () => screen.dispose(), [screen]);
  // ~8 fps is plenty for text and keeps the cost negligible; the canvas only runs while the Hero is visible
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (t - lastDraw.current > 0.12) {
      lastDraw.current = t;
      live.draw(t);
    }
  });
  const keys = useMemo(() => {
    const out: [number, number][] = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) out.push([-1.38 + c * 0.23, -0.35 + r * 0.2]);
    return out;
  }, []);
  const inst = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = inst.current;
    if (!m) return;
    const d = new THREE.Object3D();
    keys.forEach(([x, z], i) => {
      d.position.set(x, 0.07, z);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [keys]);

  return (
    <group>
      {/* base */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[3.2, 0.09, 2.1]} />
        <meshStandardMaterial color="#b9b9b9" metalness={1} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.047, 0.02]}>
        <boxGeometry args={[3.04, 0.01, 1.92]} />
        <meshStandardMaterial color="#0e0e0e" metalness={0.4} roughness={0.7} />
      </mesh>
      <instancedMesh ref={inst} args={[undefined, undefined, keys.length]}>
        <boxGeometry args={[0.19, 0.035, 0.16]} />
        <meshStandardMaterial color="#1b1b1b" metalness={0.3} roughness={0.6} emissive={CRIMSON} emissiveIntensity={0.06} />
      </instancedMesh>
      <mesh position={[0, 0.056, 0.78]}>
        <boxGeometry args={[0.9, 0.006, 0.4]} />
        <meshStandardMaterial color="#222" metalness={0.8} roughness={0.35} />
      </mesh>
      {/* lid */}
      <group position={[0, 0.05, -1.0]} rotation={[-0.2, 0, 0]}>
        <mesh position={[0, 1.0, 0]}>
          <boxGeometry args={[3.2, 2.0, 0.06]} />
          <meshStandardMaterial color="#a8a8a8" metalness={1} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.0, 0.032]}>
          <planeGeometry args={[3.04, 1.86]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </group>
      {/* screen light spill on the keyboard deck */}
      <pointLight position={[0, 1.2, 0.5]} color={CRIMSON} intensity={5} distance={4} decay={2} />
    </group>
  );
}

function Ring({ radius, tube = 0.012, tilt, speed, opacity = 1 }: { radius: number; tube?: number; tilt: [number, number, number]; speed: number; opacity?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * speed;
  });
  return (
    <group rotation={tilt}>
      <group ref={ref}>
        <mesh>
          <torusGeometry args={[radius, tube, 8, 256]} />
          <meshBasicMaterial color={CRIMSON} transparent opacity={opacity} toneMapped={false} />
        </mesh>
        {[0, 2.2, 4.1].map((a) => (
          <mesh key={a} position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]}>
            <sphereGeometry args={[0.026, 12, 12]} />
            <meshBasicMaterial color="#ff5a73" toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Halo() {
  const ticks = useMemo(() => {
    const pts: number[] = [];
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const l = i % 5 === 0 ? 0.16 : 0.07;
      pts.push(Math.cos(a) * 3.55, Math.sin(a) * 3.55, 0, Math.cos(a) * (3.55 + l), Math.sin(a) * (3.55 + l), 0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  useEffect(() => () => ticks.dispose(), [ticks]);
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z -= dt * 0.03;
  });
  return (
    <group position={[0, 0.9, -2.2]}>
      <mesh>
        <torusGeometry args={[3.2, 0.0045, 8, 320]} />
        <meshBasicMaterial color={CRIMSON} transparent opacity={0.5} toneMapped={false} />
      </mesh>
      <group ref={ref}>
        <lineSegments geometry={ticks}>
          <lineBasicMaterial color="#6b6b6b" transparent opacity={0.4} />
        </lineSegments>
      </group>
    </group>
  );
}

function Aura() {
  const t = useMemo(auraTexture, []);
  useEffect(() => () => t.dispose(), [t]);
  return (
    <mesh position={[0, 0.9, -2.6]}>
      <planeGeometry args={[11, 11]} />
      <meshBasicMaterial map={t} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  );
}

function Panel({ title, seed, position, rotY, scale = 1 }: { title: string; seed: number; position: [number, number, number]; rotY: number; scale?: number }) {
  const t = useMemo(() => panelTexture(title, seed), [title, seed]);
  useEffect(() => () => t.dispose(), [t]);
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.8 + seed) * 0.06;
  });
  return (
    <mesh ref={ref} position={position} rotation={[0, rotY, 0]} scale={scale}>
      <planeGeometry args={[1.5, 0.94]} />
      <meshBasicMaterial map={t} transparent opacity={0.92} toneMapped={false} />
    </mesh>
  );
}

function Particles() {
  const geo = useMemo(() => {
    const n = 80;
    const p = new Float32Array(n * 3);
    let s = 7;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2;
      const rad = 3 + r() * 3.5;
      p[i * 3] = Math.cos(a) * rad;
      p[i * 3 + 1] = (r() - 0.35) * 5;
      p[i * 3 + 2] = Math.sin(a) * rad - 1;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  const ref = useRef<THREE.Points>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.02;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#ff4d66" size={0.024} sizeAttenuation transparent opacity={0.55} depthWrite={false} />
    </points>
  );
}

function Rig({ pointer }: { pointer: React.RefObject<{ x: number; y: number }> }) {
  const group = useRef<THREE.Group>(null);
  const { camera } = useThree();
  useFrame(({ clock }, dt) => {
    const g = group.current;
    if (!g || !pointer.current) return;
    const k = 1 - Math.pow(0.001, dt);
    g.rotation.y += (0.42 + pointer.current.x * 0.2 - g.rotation.y) * k;
    g.rotation.x += (pointer.current.y * 0.07 - g.rotation.x) * k;
    g.position.y = -0.9 + Math.sin(clock.elapsedTime * 0.7) * 0.04;
    camera.position.x += (pointer.current.x * 0.35 - camera.position.x) * k;
    camera.lookAt(0, 0.35, 0);
  });
  return (
    <group ref={group} position={[0, -0.9, 0]}>
      {/* faceted rock pedestal */}
      <mesh position={[0, -0.95, 0.1]} scale={[1.75, 0.62, 1.35]}>
        <icosahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial color="#161616" roughness={0.92} metalness={0.1} flatShading />
      </mesh>
      <Laptop />
      <group position={[0, 1.0, 0]}>
        <Ring radius={2.75} tube={0.0032} tilt={[1.28, 0.1, 0.25]} speed={0.2} opacity={0.6} />
        <Ring radius={3.25} tube={0.002} tilt={[1.05, -0.35, -0.2]} speed={-0.12} opacity={0.3} />
      </group>
      <Panel title="SYSTEM STATUS" seed={1} position={[2.55, 2.45, -0.5]} rotY={-0.5} scale={0.78} />
      <Panel title="BUILD LOG" seed={3} position={[3.05, 0.3, 0.6]} rotY={-0.55} scale={0.8} />
    </group>
  );
}

export default function HeroScene({ active }: { active: boolean }) {
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.6]}
      camera={{ position: [0, 1.8, 9.3], fov: 36, near: 0.1, far: 40 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      style={{ background: "transparent" }}
      aria-hidden="true"
    >
      <Environment />
      <ambientLight intensity={0.25} />
      <directionalLight position={[-3, 5, 4]} intensity={2.4} />
      <pointLight position={[3.5, 1.5, 3]} color={CRIMSON} intensity={22} distance={12} decay={2} />
      <pointLight position={[0.5, 3.4, -3.2]} color="#ff2a4d" intensity={14} distance={9} decay={2} />
      <pointLight position={[-3, 0, -2]} color="#850019" intensity={20} distance={10} decay={2} />
      <Aura />
      <Halo />
      <Particles />
      <Rig pointer={pointer} />
    </Canvas>
  );
}
