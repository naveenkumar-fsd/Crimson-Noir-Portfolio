import { useId } from "react";
import type { ProjectEnvName } from "../../types/portfolio";

/**
 * Project-specific visual environments, drawn as lightweight inline SVG (no WebGL canvas, no image files).
 * They are VISUAL CONCEPTS for each project, not screenshots, and they make no claims about functionality.
 * Animations are CSS-only and pause automatically when `active` is false.
 */
interface Props {
  name: ProjectEnvName;
  active: boolean;
}

const stars = [
  [60, 50], [140, 110], [230, 40], [330, 90], [420, 30], [520, 70], [610, 40], [700, 100], [760, 36], [90, 190], [680, 200],
];

function Stars() {
  return (
    <g fill="#f2eee8" opacity=".55">
      {stars.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.6 : 1} className="pulse-soft" style={{ animationDelay: `${i * 0.3}s` }} />
      ))}
    </g>
  );
}

function Solar({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#090909" />
          <stop offset="1" stopColor="#2b0009" />
        </linearGradient>
        <radialGradient id={`${id}-sun`} cx=".42" cy=".38" r=".7">
          <stop offset="0" stopColor="#ff4a66" />
          <stop offset=".5" stopColor="#d10a2c" />
          <stop offset="1" stopColor="#5a0010" />
        </radialGradient>
        <pattern id={`${id}-cells`} width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M22 0H0V22" fill="none" stroke="#d10a2c" strokeOpacity=".55" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="800" height="450" fill={`url(#${id}-sky)`} />
      <Stars />
      <circle cx="560" cy="165" r="150" fill="#850019" opacity=".16" />
      <circle cx="560" cy="165" r="104" fill={`url(#${id}-sun)`} />
      <g className="spin-slow">
        <circle cx="560" cy="165" r="150" fill="none" stroke="#d10a2c" strokeWidth="1.2" strokeDasharray="3 9" />
      </g>
      <g className="spin-slower">
        <circle cx="560" cy="165" r="186" fill="none" stroke="#a3a3a3" strokeOpacity=".35" strokeWidth="1" strokeDasharray="1 7" />
        <circle cx="746" cy="165" r="5" fill="#f2eee8" />
      </g>
      {/* sun rays */}
      <g className="spin-slower" opacity=".5">
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2;
          return <line key={i} x1={560 + Math.cos(a) * 118} y1={165 + Math.sin(a) * 118} x2={560 + Math.cos(a) * (i % 2 ? 210 : 250)} y2={165 + Math.sin(a) * (i % 2 ? 210 : 250)} stroke="#ff4a66" strokeOpacity=".28" strokeWidth="1" />;
        })}
      </g>
      {/* ridge line */}
      <path d="M0 450V338L82 304 160 340 262 292 352 344 468 306 566 354 676 300 800 336V450Z" fill="#060606" stroke="#d10a2c" strokeOpacity=".4" />
      {/* distant solar farm receding into the haze */}
      <g opacity=".7">
        {[0, 1].map((row) =>
          Array.from({ length: 9 - row * 2 }, (_, i) => (
            <g key={`${row}-${i}`} transform={`translate(${40 + i * (86 + row * 18) + row * 40} ${328 - row * 14}) skewY(-10)`}>
              <rect width={60 - row * 14} height={26 - row * 6} fill="#12080b" stroke="#a3a3a3" strokeOpacity={0.5 - row * 0.18} />
              <path d={`M${(60 - row * 14) / 2} 0V${26 - row * 6}`} stroke="#d10a2c" strokeOpacity=".45" />
            </g>
          )),
        )}
      </g>
      {/* tilted solar array */}
      <g className="bob">
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${130 + i * 176} ${338 - i * 38}) skewY(-14)`}>
            <rect width="164" height="96" fill="#12080b" stroke="#a3a3a3" strokeOpacity=".7" />
            <rect width="164" height="96" fill={`url(#${id}-cells)`} />
            <path d="M0 0H164" stroke="#f2eee8" strokeOpacity=".6" />
            <path d="M82 96V122M30 96L20 122M134 96L144 122" stroke="#a3a3a3" strokeOpacity=".6" />
          </g>
        ))}
      </g>
      {/* energy flow from array to sun */}
      <path d="M300 288C380 240 430 200 490 176" fill="none" stroke="#ff4a66" strokeWidth="2" className="dash-flow" />
      <path d="M480 250C520 226 540 214 560 200" fill="none" stroke="#ff4a66" strokeWidth="2" className="dash-flow" />
    </>
  );
}

function Workflow({ id }: { id: string }) {
  const nodes: { x: number; y: number; w: number; label: string }[] = [
    { x: 70, y: 225, w: 84, label: "REQUEST" },
    { x: 230, y: 120, w: 110, label: "REVIEW" },
    { x: 230, y: 330, w: 110, label: "VALIDATE" },
    { x: 470, y: 225, w: 110, label: "APPROVE?" },
    { x: 640, y: 120, w: 110, label: "APPROVED" },
    { x: 650, y: 335, w: 110, label: "REJECTED" },
  ];
  const links = [
    "M105 225C150 225 170 120 175 120",
    "M105 225C150 225 170 330 175 330",
    "M285 120C360 120 380 225 415 225",
    "M285 330C360 330 380 225 415 225",
    "M525 225C580 225 585 120 585 120",
    "M525 225C580 225 595 335 595 335",
  ];
  return (
    <>
      <defs>
        <radialGradient id={`${id}-glow`} cx=".5" cy=".5" r=".6">
          <stop offset="0" stopColor="#850019" stopOpacity=".55" />
          <stop offset="1" stopColor="#090909" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-dots`} width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#a3a3a3" opacity=".35" />
        </pattern>
      </defs>
      <rect width="800" height="450" fill="#090909" />
      <rect width="800" height="450" fill={`url(#${id}-dots)`} />
      <ellipse cx="470" cy="225" rx="320" ry="210" fill={`url(#${id}-glow)`} />
      <g fill="none" stroke="#d10a2c" strokeWidth="2">
        {links.map((d) => (
          <path key={d} d={d} className="dash-flow" />
        ))}
      </g>
      {nodes.map((n, i) =>
        i === 3 ? (
          <g key={n.label}>
            <path d={`M${n.x} ${n.y - 54}L${n.x + 66} ${n.y}L${n.x} ${n.y + 54}L${n.x - 66} ${n.y}Z`} fill="#121212" stroke="#d10a2c" strokeWidth="1.6" className="pulse-soft" />
            <text x={n.x} y={n.y + 4} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#f2eee8" letterSpacing="1.5">
              {n.label}
            </text>
          </g>
        ) : (
          <g key={n.label}>
            <rect x={n.x - n.w / 2} y={n.y - 26} width={n.w} height="52" fill="#121212" stroke={i % 2 ? "#a3a3a3" : "#d10a2c"} strokeOpacity={i % 2 ? 0.7 : 1} />
            <rect x={n.x - n.w / 2} y={n.y - 26} width="6" height="52" fill="#d10a2c" />
            <text x={n.x + 4} y={n.y + 4} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#f2eee8" letterSpacing="1.5">
              {n.label}
            </text>
          </g>
        ),
      )}
      <g className="spin-slower">
        <circle cx="470" cy="225" r="96" fill="none" stroke="#d10a2c" strokeOpacity=".5" strokeDasharray="2 10" />
      </g>
    </>
  );
}

function Watch({ id }: { id: string }) {
  const cx = 400;
  const cy = 225;
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  return (
    <>
      <defs>
        <radialGradient id={`${id}-halo`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#850019" stopOpacity=".6" />
          <stop offset="1" stopColor="#090909" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2f2f2" />
          <stop offset=".35" stopColor="#777" />
          <stop offset=".6" stopColor="#d8d8d8" />
          <stop offset="1" stopColor="#4a4a4a" />
        </linearGradient>
        <linearGradient id={`${id}-strap`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0d0d0d" />
          <stop offset=".5" stopColor="#242424" />
          <stop offset="1" stopColor="#0d0d0d" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="#090909" />
      <circle cx={cx} cy={cy} r="280" fill={`url(#${id}-halo)`} />
      <g className="spin-slower">
        <circle cx={cx} cy={cy} r="196" fill="none" stroke="#d10a2c" strokeOpacity=".55" strokeDasharray="2 11" />
      </g>
      {/* straps */}
      <path d="M342 82 L458 82 L446 20 L354 20Z" fill={`url(#${id}-strap)`} stroke="#3a3a3a" />
      <path d="M342 368 L458 368 L446 430 L354 430Z" fill={`url(#${id}-strap)`} stroke="#3a3a3a" />
      {/* crown */}
      <rect x="548" y="213" width="22" height="24" fill={`url(#${id}-metal)`} />
      {/* case */}
      <circle cx={cx} cy={cy} r="152" fill={`url(#${id}-metal)`} />
      <circle cx={cx} cy={cy} r="140" fill="#0b0b0b" stroke="#d10a2c" strokeOpacity=".6" />
      {ticks.map((i) => {
        const a = (i * 6 * Math.PI) / 180;
        const major = i % 5 === 0;
        const r1 = major ? 112 : 120;
        return (
          <line
            key={i}
            x1={cx + Math.sin(a) * r1}
            y1={cy - Math.cos(a) * r1}
            x2={cx + Math.sin(a) * 128}
            y2={cy - Math.cos(a) * 128}
            stroke={major ? "#f2eee8" : "#a3a3a3"}
            strokeWidth={major ? 2.4 : 1}
            strokeOpacity={major ? 1 : 0.6}
          />
        );
      })}
      <text x={cx} y={cy - 54} textAnchor="middle" fontFamily="Barlow Condensed, sans-serif" fontWeight="700" fontSize="20" letterSpacing="6" fill="#f2eee8">
        CHRONOS
      </text>
      {/* hour + minute (static pose) */}
      <line x1={cx} y1={cy} x2={cx - 40} y2={cy - 40} stroke="#f2eee8" strokeWidth="6" strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={cx + 62} y2={cy - 66} stroke="#f2eee8" strokeWidth="4" strokeLinecap="round" />
      {/* real-time seconds hand: one revolution per 60 s */}
      <g className="spin-slow">
        <circle cx={cx} cy={cy} r="104" fill="none" />
        <line x1={cx} y1={cy + 24} x2={cx} y2={cy - 104} stroke="#d10a2c" strokeWidth="2" />
      </g>
      <circle cx={cx} cy={cy} r="7" fill="#d10a2c" />
      {/* reflection */}
      <path d={`M${cx - 120} ${cy - 40}A130 130 0 0 1 ${cx - 20} ${cy - 128}`} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function Ledger({ id }: { id: string }) {
  const heights = [70, 120, 95, 160, 130, 205, 175, 240];
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bar`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8334f" />
          <stop offset="1" stopColor="#5a0010" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx=".5" cy="1" r=".9">
          <stop offset="0" stopColor="#850019" stopOpacity=".5" />
          <stop offset="1" stopColor="#090909" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="450" fill="#090909" />
      <rect width="800" height="450" fill={`url(#${id}-glow)`} />
      <g stroke="#a3a3a3" strokeOpacity=".16">
        {[90, 160, 230, 300, 370].map((y) => (
          <line key={y} x1="70" x2="740" y1={y} y2={y} />
        ))}
      </g>
      <line x1="70" x2="740" y1="370" y2="370" stroke="#a3a3a3" strokeOpacity=".6" />
      {heights.map((h, i) => (
        <rect key={i} x={100 + i * 80} y={370 - h} width="42" height={h} fill={`url(#${id}-bar)`} className="rise" style={{ animationDelay: `${i * 0.25}s` }} />
      ))}
      {/* transaction path */}
      <path d="M121 300 L201 250 L281 282 L361 206 L441 236 L521 150 L601 190 L681 112" fill="none" stroke="#f2eee8" strokeWidth="2" className="dash-flow" />
      {[
        [121, 300], [201, 250], [281, 282], [361, 206], [441, 236], [521, 150], [601, 190], [681, 112],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5" fill="#090909" stroke="#f2eee8" strokeWidth="2" className="pulse-soft" style={{ animationDelay: `${i * 0.2}s` }} />
      ))}
      <g className="spin-slower">
        <circle cx="640" cy="120" r="70" fill="none" stroke="#d10a2c" strokeOpacity=".55" strokeDasharray="2 9" />
      </g>
    </>
  );
}


function Property({ id }: { id: string }) {
  return <>
    <rect width="800" height="450" fill="#090909" />
    <g stroke="#a3a3a3" strokeOpacity=".18">{[90,170,250,330,410].map(y=><line key={y} x1="40" x2="760" y1={y} y2={y}/>)}</g>
    <circle cx="620" cy="112" r="90" fill="#d10a2c" opacity=".12" />
    {[0,1,2,3].map((n)=><g key={n} transform={`translate(${110+n*145} ${180-(n%2)*45})`} className="bob" style={{animationDelay:`${n*.2}s`}}>
      <rect width="105" height="190" fill="#12080b" stroke="#d10a2c" strokeWidth="2"/><path d="M0 35H105M0 80H105M0 125H105M35 0V190M70 0V190" stroke="#a3a3a3" strokeOpacity=".5"/>
      <path d="M-12 0L52 -42L117 0" fill="none" stroke="#f2eee8" strokeOpacity=".7" strokeWidth="2"/>
    </g>)}
    <path d="M80 390C220 330 300 365 420 300S620 260 730 180" fill="none" stroke="#ff4a66" strokeWidth="2" className="dash-flow"/>
    <circle cx="730" cy="180" r="8" fill="#d10a2c" className="pulse-soft"/>
  </>;
}
function Estate({ id }: { id: string }) {
  return <>
    <rect width="800" height="450" fill="#090909"/><circle cx="400" cy="220" r="175" fill="none" stroke="#d10a2c" strokeOpacity=".2" strokeDasharray="4 10" className="spin-slow"/>
    <path d="M90 355L210 255L330 355V430H90Z M300 355L430 225L560 355V430H300Z M520 355L630 270L740 355V430H520Z" fill="#16090d" stroke="#d10a2c" strokeWidth="2"/>
    {[150,360,590].map((x,i)=><g key={i} stroke="#f2eee8" strokeOpacity=".65"><rect x={x} y={i===1?300:325} width="34" height="45" fill="#d10a2c" fillOpacity=".18"/><rect x={x+48} y={i===1?300:325} width="34" height="45" fill="#d10a2c" fillOpacity=".18"/></g>)}
    <path d="M400 70V145M370 108H430" stroke="#ff4a66" strokeWidth="3"/><circle cx="400" cy="108" r="24" fill="none" stroke="#ff4a66" className="pulse-soft"/>
  </>;
}
function Fitness({ id }: { id: string }) {
  return <>
    <rect width="800" height="450" fill="#090909"/><g stroke="#a3a3a3" strokeOpacity=".16">{[100,180,260,340].map(y=><line key={y} x1="50" x2="750" y1={y} y2={y}/>)}</g>
    <g className="bob" stroke="#f2eee8" strokeWidth="12" strokeLinecap="round" fill="none"><path d="M400 125V265M400 160L300 220M400 160L500 220M400 265L330 365M400 265L470 365"/><circle cx="400" cy="85" r="34" stroke="#d10a2c"/></g>
    <g stroke="#d10a2c" strokeWidth="8"><path d="M230 175V265M210 190V250M570 175V265M590 190V250"/><path d="M230 220H300M500 220H570"/></g>
    <path d="M120 390H680" stroke="#a3a3a3" strokeOpacity=".5"/><circle cx="400" cy="390" r="5" fill="#ff4a66" className="pulse-soft"/>
  </>;
}
function Service({ id }: { id: string }) {
  const nodes=[[130,220],[330,110],[330,330],[570,220],[700,220]];
  return <>
    <rect width="800" height="450" fill="#090909"/><g fill="none" stroke="#d10a2c" strokeWidth="2" className="dash-flow"><path d="M130 220L330 110L570 220L700 220M130 220L330 330L570 220"/></g>
    {nodes.map(([x,y],i)=><g key={i}><rect x={x-48} y={y-34} width="96" height="68" rx="8" fill="#17080c" stroke={i===3?"#ff4a66":"#a3a3a3"} strokeWidth="2"/><circle cx={x} cy={y} r="7" fill="#d10a2c"/><path d={`M${x-22} ${y+17}H${x+22}`} stroke="#f2eee8" strokeOpacity=".65"/></g>)}
    <g fill="#f2eee8" fontFamily="IBM Plex Mono, monospace" fontSize="12" textAnchor="middle"><text x="130" y="275">REQUEST</text><text x="330" y="165">MATCH</text><text x="330" y="385">SCHEDULE</text><text x="570" y="275">SERVICE</text><text x="700" y="275">DONE</text></g>
  </>;
}
function Studio({ id }: { id: string }) {
  return <>
    <rect width="800" height="450" fill="#090909"/><g className="spin-slow" transform="translate(400 220)"><rect x="-145" y="-145" width="290" height="290" fill="none" stroke="#d10a2c" strokeWidth="2"/><rect x="-105" y="-105" width="210" height="210" fill="none" stroke="#a3a3a3" strokeOpacity=".55" transform="rotate(22.5)"/></g>
    <path d="M180 320L330 130L430 250L520 115L650 320Z" fill="#d10a2c" fillOpacity=".14" stroke="#ff4a66" strokeWidth="2"/>
    <circle cx="400" cy="220" r="48" fill="#090909" stroke="#f2eee8" strokeWidth="2"/><path d="M375 220H425M400 195V245" stroke="#d10a2c" strokeWidth="4"/>
    <g fill="#a3a3a3">{[0,1,2,3,4,5].map(i=><circle key={i} cx={130+i*108} cy={390-(i%2)*22} r="4" className="pulse-soft" style={{animationDelay:`${i*.2}s`}}/>)}</g>
  </>;
}
function Developer({ id }: { id: string }) {
  return <>
    <rect width="800" height="450" fill="#090909"/><g stroke="#a3a3a3" strokeOpacity=".12">{Array.from({length:9},(_,i)=><line key={i} x1={i*100} x2={i*100} y1="0" y2="450"/>)}{[75,150,225,300,375].map(y=><line key={y} x1="0" x2="800" y1={y} y2={y}/>)}</g>
    <rect x="145" y="80" width="510" height="285" rx="10" fill="#12080b" stroke="#d10a2c" strokeWidth="2"/><rect x="165" y="102" width="470" height="235" fill="#090909" stroke="#a3a3a3" strokeOpacity=".45"/>
    <g fontFamily="IBM Plex Mono, monospace" fontSize="22" fill="#f2eee8"><text x="205" y="165">&lt;developer&gt;</text><text x="235" y="215" fill="#ff4a66">build( )</text><text x="235" y="265" fill="#a3a3a3">create · learn · ship</text><text x="205" y="310">&lt;/developer&gt;</text></g>
    <path d="M330 365L300 405H500L470 365" fill="#16090d" stroke="#d10a2c" strokeWidth="2"/><path d="M270 410H530" stroke="#f2eee8" strokeOpacity=".55" strokeWidth="4"/>
  </>;
}

export default function ProjectEnv({ name, active }: Props) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className="env absolute inset-0 h-full w-full" data-active={active} viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {name === "solar" && <Solar id={id} />}
      {name === "workflow" && <Workflow id={id} />}
      {name === "watch" && <Watch id={id} />}
      {name === "ledger" && <Ledger id={id} />}
      {name === "property" && <Property id={id} />}
      {name === "estate" && <Estate id={id} />}
      {name === "fitness" && <Fitness id={id} />}
      {name === "service" && <Service id={id} />}
      {name === "studio" && <Studio id={id} />}
      {name === "developer" && <Developer id={id} />}
    </svg>
  );
}
