/** Lightweight SVG workspace used on phones, with reduced motion, or when WebGL is unavailable. */
export default function HeroFallback({ className }: { className?: string }) {
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  return (
    <svg viewBox="0 0 600 520" className={className} role="img" aria-label="Illustration of a developer laptop inside a crimson ring">
      <defs>
        <radialGradient id="hf-aura" cx="50%" cy="46%" r="50%">
          <stop offset="0" stopColor="#d10a2c" stopOpacity=".42" />
          <stop offset="1" stopColor="#d10a2c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hf-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9e9e9" />
          <stop offset=".5" stopColor="#8f8f8f" />
          <stop offset="1" stopColor="#c8c8c8" />
        </linearGradient>
      </defs>
      <rect width="600" height="520" fill="url(#hf-aura)" />
      <circle cx="300" cy="230" r="196" fill="none" stroke="#d10a2c" strokeWidth="3" />
      <g stroke="#6b6b6b" strokeWidth="1.2">
        {ticks.map((i) => {
          const a = (i / 60) * Math.PI * 2;
          const l = i % 5 === 0 ? 14 : 6;
          return <line key={i} x1={300 + Math.cos(a) * 214} y1={230 + Math.sin(a) * 214} x2={300 + Math.cos(a) * (214 + l)} y2={230 + Math.sin(a) * (214 + l)} />;
        })}
      </g>
      <ellipse cx="300" cy="230" rx="236" ry="62" fill="none" stroke="#d10a2c" strokeOpacity=".5" transform="rotate(-14 300 230)" />
      {/* rock */}
      <polygon points="120,430 190,372 300,392 420,366 492,420 400,470 220,472" fill="#161616" stroke="#2a2a2a" />
      {/* laptop */}
      <polygon points="170,150 430,150 448,350 152,350" fill="#101010" stroke="url(#hf-metal)" strokeWidth="5" strokeLinejoin="round" />
      <g stroke="#d10a2c" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <polyline points="268,212 238,248 268,284" />
        <polyline points="332,212 362,248 332,284" />
        <line x1="316" y1="204" x2="284" y2="292" />
      </g>
      <g fill="#3a3a3a">
        <rect x="190" y="176" width="70" height="6" />
        <rect x="190" y="196" width="46" height="6" fill="#d10a2c" />
        <rect x="190" y="216" width="58" height="6" />
        <rect x="190" y="236" width="40" height="6" />
      </g>
      <polygon points="120,360 480,360 516,392 84,392" fill="url(#hf-metal)" />
      <polygon points="84,392 516,392 516,402 84,402" fill="#4a4a4a" />
    </svg>
  );
}
