import { useId } from "react";

/**
 * The NK monogram — custom geometry, not a font. Interlocking N (brushed silver) and K (crimson)
 * with a crimson blade slashing through the join.
 *   metal → intro / hero: gradients, brushed grain, extrusion and rim light
 *   flat  → navbar: flat colour, stays legible at 28px
 *   mono  → single colour (currentColor) for light backgrounds or print
 */
export type NKVariant = "metal" | "flat" | "mono";

// Shared geometry (viewBox -8 -2 254 152)
const N_SHAPES = [
  "6,4 50,22 50,128 24,128 24,38", // left stem with blade spike
  "50,22 82,22 122,104 122,128 94,128 50,38", // diagonal
  "96,18 122,4 122,128 96,128", // right stem
];
const K_SHAPES = [
  "130,14 156,4 156,128 130,128", // spine
  "152,76 212,10 240,2 186,86", // upper blade
  "160,72 192,72 242,132 206,132", // lower leg
];
const BLADE = "0,139 162,56 170,68 20,141";

interface Props {
  variant?: NKVariant;
  className?: string;
  title?: string;
}

export default function NKMark({ variant = "flat", className, title = "NK monogram" }: Props) {
  const uid = useId().replace(/:/g, "");
  const g = (n: string) => `${n}-${uid}`;

  const shapes = (list: string[]) => list.map((p) => <polygon key={p} points={p} />);

  if (variant === "mono") {
    return (
      <svg viewBox="-8 -2 254 152" className={className} role="img" aria-label={title} fill="currentColor">
        {shapes(N_SHAPES)}
        {shapes(K_SHAPES)}
        <polygon points={BLADE} />
      </svg>
    );
  }

  if (variant === "flat") {
    return (
      <svg viewBox="-8 -2 254 152" className={className} role="img" aria-label={title}>
        <g fill="#e6e3de">{shapes(N_SHAPES)}</g>
        <g fill="#d10a2c">{shapes(K_SHAPES)}</g>
        <polygon points={BLADE} fill="#ff3b57" />
      </svg>
    );
  }

  // metal
  return (
    <svg viewBox="-8 -2 254 152" className={className} role="img" aria-label={title} overflow="visible">
      <defs>
        <linearGradient id={g("silver")} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="130" y2="135">
          <stop offset="0" stopColor="#fafafa" />
          <stop offset=".22" stopColor="#a9a9a9" />
          <stop offset=".42" stopColor="#ececec" />
          <stop offset=".64" stopColor="#7e7e7e" />
          <stop offset=".85" stopColor="#c9c9c9" />
          <stop offset="1" stopColor="#8a8a8a" />
        </linearGradient>
        <linearGradient id={g("red")} gradientUnits="userSpaceOnUse" x1="130" y1="0" x2="242" y2="135">
          <stop offset="0" stopColor="#ff4d66" />
          <stop offset=".45" stopColor="#d10a2c" />
          <stop offset="1" stopColor="#6e0014" />
        </linearGradient>
        <filter id={g("brush")} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.9" numOctaves="2" seed="4" result="t" />
          <feColorMatrix in="t" type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1" result="g" />
          <feBlend in="SourceGraphic" in2="g" mode="soft-light" result="b" />
          <feComposite in="b" in2="SourceAlpha" operator="in" />
        </filter>
        <filter id={g("glow")} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* extrusion (stacked, darkened copies) */}
      {Array.from({ length: 9 }, (_, i) => 9 - i).map((i) => (
        <g key={i} transform={`translate(${i * 0.7} ${i * 0.9})`} opacity={0.95}>
          <g fill="#262626">{shapes(N_SHAPES)}</g>
          <g fill="#4a0010">{shapes(K_SHAPES)}</g>
        </g>
      ))}
      <g fill={`url(#${g("silver")})`} filter={`url(#${g("brush")})`} stroke="#ffffff" strokeOpacity=".5" strokeWidth=".6" strokeLinejoin="miter">
        {shapes(N_SHAPES)}
      </g>
      <g fill={`url(#${g("red")})`} stroke="#ff8a9b" strokeOpacity=".55" strokeWidth=".6" strokeLinejoin="miter">
        {shapes(K_SHAPES)}
      </g>
      <polygon points={BLADE} fill="#ff2a4a" filter={`url(#${g("glow")})`} />
      <polygon points={BLADE} fill="#ffd4da" opacity=".5" transform="translate(0 -.4) scale(1 .45)" style={{ transformOrigin: "80px 100px" }} />
    </svg>
  );
}
