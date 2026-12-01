// V04 · «آرش» — ten scenes, each a pure function of t (already stepped to 12 fps). Cuts on the score's bars.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Arrow, Hero, hAt, hStride, H_REST, type HPose } from "./hero";
import { BAR, C, NASTALIQ, RELEASE, clamp, lerp, ramp, rnd } from "./theme";
import { FONT_NUM } from "../fonts";

// ───────────────────────────── shared pieces
const Defs: React.FC = () => (
  <defs>
    <radialGradient id="heroGlow">
      <stop offset="0" stopColor="#FFF6D8" stopOpacity="0.9" />
      <stop offset="1" stopColor="#FFF6D8" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="sunHalo">
      <stop offset="0.55" stopColor="#FFF1C4" stopOpacity="0.55" />
      <stop offset="1" stopColor="#FFF1C4" stopOpacity="0" />
    </radialGradient>
  </defs>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <Defs />
    {children}
  </svg>
);
const Cam: React.FC<{ z?: number; x?: number; y?: number; cx?: number; cy?: number; children: React.ReactNode }> = ({ z = 1, x = 0, y = 0, cx = 960, cy = 540, children }) => (
  <g transform={`translate(${x},${y}) translate(${cx},${cy}) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>
);
/** jagged ridge polygon (flat fill), deterministic */
const ridge = (seed: number, x0: number, x1: number, base: number, amp: number, step: number, bottom = 1200) => {
  let d = `M${x0},${bottom} L${x0},${base}`;
  for (let x = x0, i = 0; x <= x1 + step; x += step, i++) d += ` L${x},${base - rnd(seed + i) * amp - (i % 2 ? amp * 0.15 : 0)}`;
  return d + ` L${x1 + step},${bottom} Z`;
};
/** smooth hills */
const hills = (seed: number, x0: number, x1: number, base: number, amp: number, step: number, bottom = 1200) => {
  let d = `M${x0},${bottom} L${x0},${base}`;
  for (let x = x0, i = 0; x <= x1; x += step, i++) {
    const y = base - rnd(seed + i) * amp;
    d += ` Q${x + step / 2},${y - amp * 0.3} ${x + step},${base - rnd(seed + i + 1) * amp}`;
  }
  return d + ` L${x1 + step},${bottom} Z`;
};
/** an endlessly scrolling layer: tile [0, tw) drawn twice */
const Scroll: React.FC<{ off: number; tw: number; children: React.ReactNode }> = ({ off, tw, children }) => {
  const o = ((off % tw) + tw) % tw;
  return (
    <g transform={`translate(${-o},0)`}>
      {children}
      <g transform={`translate(${tw},0)`}>{children}</g>
    </g>
  );
};
const Cloud: React.FC<{ x: number; y: number; s: number; fill: string; shade?: string }> = ({ x, y, s, fill, shade }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {shade && <path d="M-170,30 Q-150,-30 -90,-20 Q-70,-80 0,-60 Q60,-110 110,-40 Q170,-50 180,30 Z" fill={shade} transform="translate(8,14)" />}
    <path d="M-170,30 Q-150,-30 -90,-20 Q-70,-80 0,-60 Q60,-110 110,-40 Q170,-50 180,30 Z" fill={fill} />
  </g>
);
const Bands: React.FC<{ cols: [string, number][] }> = ({ cols }) => (
  <>
    {cols.map(([c, y], i) => (
      <rect key={i} x={-200} y={y} width={2400} height={(cols[i + 1]?.[1] ?? 1300) - y} fill={c} />
    ))}
  </>
);
const Stars: React.FC<{ t: number; n?: number; col?: string }> = ({ t, n = 70, col = C.cream }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <circle key={i} cx={rnd(i * 3.3) * 1920} cy={rnd(i * 5.1) * 620} r={1 + rnd(i * 7.7) * 2.2} fill={col} opacity={0.4 + 0.6 * Math.abs(Math.sin(t * (1 + rnd(i) * 3) + i))} />
    ))}
  </>
);

// ───────────────────────────── A · 0–4.8 · two armies before Damavand
const Army: React.FC<{ side: -1 | 1; banner: string; t: number }> = ({ side, banner, t }) => {
  const x0 = side < 0 ? 0 : 1180;
  const rows = [0, 1, 2];
  return (
    <g>
      <path d={side < 0 ? "M-50,1100 L-50,860 Q260,800 640,850 Q720,880 760,1100 Z" : "M1160,1100 Q1200,880 1280,850 Q1660,800 1970,860 L1970,1100 Z"} fill="#2B1F6E" />
      {rows.map((r) =>
        Array.from({ length: 14 }, (_, i) => {
          const x = x0 + 40 + i * 44 + (r % 2) * 22;
          const y = 880 - r * 24 + Math.sin(i * 1.7) * 6;
          return (
            <g key={`${r}-${i}`}>
              <line x1={x} y1={y} x2={x + side * -6} y2={y - 90} stroke={C.ink} strokeWidth={3} />
              <circle cx={x} cy={y + 8} r={11} fill={C.ink} />
              <rect x={x - 10} y={y + 14} width={20} height={26} fill={C.ink} />
            </g>
          );
        }),
      )}
      {[0, 1, 2, 3].map((i) => {
        const x = x0 + 120 + i * 170;
        const wv = Math.sin(t * 7 + i) * 8;
        return (
          <g key={i}>
            <line x1={x} y1={860} x2={x} y2={680} stroke={C.ink} strokeWidth={5} />
            <path d={`M${x},686 Q${x + side * -40},${672 + wv} ${x + side * -84},${692 + wv} L${x + side * -78},${740 + wv} Q${x + side * -40},${730 - wv} ${x},${742} Z`} fill={banner} />
          </g>
        );
      })}
    </g>
  );
};
const Damavand: React.FC<{ x: number; base: number; peak: number; w: number; body: string; shade: string; snow: string }> = ({ x, base, peak, w, body, shade, snow }) => (
  <g>
    <path d={`M${x - w / 2},${base} L${x - 70},${peak + 10} L${x + 60},${peak} L${x + w / 2},${base} Z`} fill={body} />
    <path d={`M${x + 60},${peak} L${x + w / 2},${base} L${x + 120},${base} L${x + 10},${peak + 120} Z`} fill={shade} />
    <path d={`M${x - 70},${peak + 10} L${x + 60},${peak} L${x + 150},${peak + 110} L${x + 100},${peak + 92} L${x + 60},${peak + 140} L${x + 10},${peak + 96} L${x - 40},${peak + 150} L${x - 90},${peak + 104} L${x - 160},${peak + 130} Z`} fill={snow} />
  </g>
);
export const SceneA: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, 0, 4.8);
  return (
    <AbsoluteFill>
      <Svg>
        <Cam z={lerp(1.0, 1.08, k)} cy={560}>
          <Bands cols={[[C.deep, -200], [C.blue, 250], ["#4C79E8", 470], [C.sky, 600]]} />
          <Cloud x={420 + t * 12} y={300} s={1.1} fill={C.cream} shade="#C9BFE8" />
          <Cloud x={1500 - t * 8} y={220} s={0.8} fill={C.cream} shade="#C9BFE8" />
          <Damavand x={960} base={760} peak={250} w={1500} body="#6E7BEA" shade="#5560D4" snow={C.snow} />
          <path d={ridge(11, -100, 2100, 740, 60, 70)} fill={C.deep} />
          <rect x={-200} y={760} width={2400} height={500} fill={C.grass} />
          {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-200} y={780 + i * i * 9} width={2400} height={4 + i * 2} fill="#357F33" />)}
          <Army side={-1} banner={C.cyan} t={t} />
          <Army side={1} banner={C.red} t={t} />
        </Cam>
      </Svg>
    </AbsoluteFill>
  );
};

// ───────────────────────────── B / I · the frieze (Persian tile border + figures in a strip)
const Border: React.FC<{ y: number; off: number }> = ({ y, off }) => (
  <g transform={`translate(${-off % 120},0)`}>
    <rect x={-200} y={y} width={2600} height={74} fill="#E2CFA0" />
    <line x1={-200} y1={y + 4} x2={2400} y2={y + 4} stroke={C.brown} strokeWidth={4} />
    <line x1={-200} y1={y + 70} x2={2400} y2={y + 70} stroke={C.brown} strokeWidth={4} />
    {Array.from({ length: 24 }, (_, i) => {
      const x = -120 + i * 120;
      return (
        <g key={i}>
          <rect x={x + 36} y={y + 13} width={48} height={48} transform={`rotate(45 ${x + 60} ${y + 37})`} fill={i % 2 ? "#2A8F9A" : "#2B3FA8"} stroke={C.brown} strokeWidth={3} />
          <circle cx={x + 60} cy={y + 37} r={8} fill={i % 2 ? C.red : C.ochre} />
          <path d={`M${x},${y + 37} q15,-16 30,0 q-15,16 -30,0`} fill={C.ochre} stroke={C.brown} strokeWidth={2} />
        </g>
      );
    })}
  </g>
);
const Robe: React.FC<{ x: number; y: number; col: string; crown?: boolean; s?: number; arm?: number; flip?: boolean }> = ({ x, y, col, crown, s = 1, arm = 0, flip }) => (
  <g transform={`translate(${x},${y}) scale(${(flip ? -1 : 1) * s},${s})`} stroke={C.brown} strokeWidth={4} strokeLinejoin="round">
    <path d="M-38,0 L-24,-150 L24,-150 L38,0 Z" fill={col} />
    <path d="M-24,-150 L24,-150 L18,-120 L-18,-120 Z" fill={C.cream} />
    <circle cx={0} cy={-178} r={26} fill={C.cream} />
    <path d="M10,-176 l12,4" fill="none" />
    {crown && <path d="M-24,-198 L-24,-224 L-12,-208 L0,-232 L12,-208 L24,-224 L24,-198 Z" fill={C.gold} />}
    <path d={`M18,-130 L${50 + arm * 10},${-100 - arm * 60}`} fill="none" strokeWidth={10} stroke={col} />
    <path d={`M18,-130 L${50 + arm * 10},${-100 - arm * 60}`} fill="none" strokeWidth={3} />
  </g>
);
const FriezeStrip: React.FC<{ t: number; part: "tale" | "end" }> = ({ t, part }) => (
  <g>
    {part === "tale" ? (
      <>
        {/* the pact: two kings under a canopy */}
        <path d="M200,700 Q560,520 920,700" fill="none" stroke={C.brown} strokeWidth={5} />
        <path d="M230,690 L230,840 M890,690 L890,840" stroke={C.brown} strokeWidth={5} />
        <Robe x={420} y={840} col="#2B3FA8" crown arm={0.6} />
        <Robe x={700} y={840} col={C.red} crown arm={0.6} flip />
        <path d="M480,700 L640,700" stroke={C.brown} strokeWidth={3} strokeDasharray="8 8" />
        {/* the rule: a bow and an arrow raised */}
        <Robe x={1350} y={840} col="#2A8F9A" arm={1.2} />
        <path d="M1400,560 q60,60 0,150" fill="none" stroke={C.brown} strokeWidth={7} />
        <line x1={1395} y1={560} x2={1395} y2={710} stroke={C.brown} strokeWidth={2} />
        <path d="M1300,600 L1520,600" stroke={C.brown} strokeWidth={5} />
        <path d="M1520,600 l-18,-9 l0,18 Z" fill={C.brown} />
        {/* Damavand, the sun and a small climber */}
        <path d="M1850,840 L2150,470 L2450,840 Z" fill="#6E7BEA" stroke={C.brown} strokeWidth={5} />
        <path d="M2080,556 L2150,470 L2222,560 L2190,546 L2160,580 L2130,548 L2100,572 Z" fill={C.snow} stroke={C.brown} strokeWidth={3} />
        <circle cx={2390} cy={420} r={58} fill={C.gold} stroke={C.brown} strokeWidth={4} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2 + t * 0.3;
          return <line key={i} x1={2390 + Math.cos(a) * 70} y1={420 + Math.sin(a) * 70} x2={2390 + Math.cos(a) * 96} y2={420 + Math.sin(a) * 96} stroke={C.brown} strokeWidth={4} />;
        })}
        <Robe x={2210} y={640} col="#2A8F9A" s={0.45} />
        {/* Arash, tall, drawing the bow toward the right */}
        <g transform="translate(3200,0)">
          <path d="M-50,840 L-30,520 L30,520 L50,840 Z" fill="#2A8F9A" stroke={C.brown} strokeWidth={5} />
          <circle cx={0} cy={480} r={40} fill={C.cream} stroke={C.brown} strokeWidth={5} />
          <path d="M-20,446 q-50,-20 -90,10" fill="none" stroke={C.brown} strokeWidth={8} />
          <path d="M20,560 L200,540" stroke={C.brown} strokeWidth={9} strokeLinecap="round" />
          <path d="M-20,560 L60,546" stroke={C.brown} strokeWidth={9} strokeLinecap="round" />
          <path d="M200,420 Q260,540 200,660" fill="none" stroke={C.brown} strokeWidth={9} />
          <path d="M200,420 L60,546 L200,660" fill="none" stroke={C.brown} strokeWidth={2.5} />
          <path d="M60,546 L330,540" stroke={C.red} strokeWidth={5} />
          <path d="M330,540 l-22,-11 l0,22 Z" fill={C.red} />
          {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={400 + i * 70} cy={530 - Math.sin(i / 3) * 40} r={5} fill={C.red} />)}
        </g>
      </>
    ) : (
      <>
        {/* the river, the tree with the arrow, people raising banners */}
        {Array.from({ length: 5 }, (_, i) => (
          <path key={i} d={`M100,${640 + i * 26} q60,-18 120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0`} fill="none" stroke="#2B3FA8" strokeWidth={5} />
        ))}
        <path d="M1200,840 L1200,560" stroke={C.brown} strokeWidth={34} />
        <circle cx={1200} cy={480} r={150} fill={C.grass} stroke={C.brown} strokeWidth={5} />
        <circle cx={1110} cy={540} r={90} fill={C.green} stroke={C.brown} strokeWidth={5} />
        <path d="M1050,620 L1186,620" stroke={C.red} strokeWidth={6} />
        {[500, 700, 900, 1500, 1700, 1900].map((x, i) => (
          <g key={x}>
            <Robe x={x} y={840} col={i % 2 ? "#2B3FA8" : "#2A8F9A"} arm={1 + 0.3 * Math.sin(t * 6 + i)} s={0.85} />
            <line x1={x + 50} y1={760 - 60 * (1 + 0.3 * Math.sin(t * 6 + i))} x2={x + 50} y2={560 - 60 * Math.sin(t * 6 + i) * 0.3} stroke={C.brown} strokeWidth={5} />
            <path d={`M${x + 50},${566 - 18 * Math.sin(t * 6 + i)} l70,12 l-70,24 Z`} fill={C.cyan} stroke={C.brown} strokeWidth={3} />
          </g>
        ))}
        <circle cx={1650} cy={300} r={50} fill={C.gold} stroke={C.brown} strokeWidth={4} />
      </>
    )}
  </g>
);
const Paper: React.FC<{ seed?: number }> = ({ seed = 1 }) => (
  <>
    <rect x={-200} y={-200} width={2400} height={1500} fill={C.cream} />
    {Array.from({ length: 18 }, (_, i) => (
      <ellipse key={i} cx={rnd(seed + i) * 1920} cy={rnd(seed + i * 3) * 1080} rx={60 + rnd(i * 5) * 200} ry={30 + rnd(i * 7) * 90} fill="#D9C79A" opacity={0.18} />
    ))}
  </>
);
export const SceneFrieze: React.FC<{ t: number; a: number; b: number; part: "tale" | "end"; travel: number }> = ({ t, a, b, part, travel }) => {
  const off = travel * ramp(t, a, b) * 0.96 + travel * 0.04 * ((t - a) / (b - a));
  return (
    <AbsoluteFill>
      <Svg>
        <Paper />
        <Border y={110} off={off} />
        <Border y={896} off={off} />
        <g transform={`translate(${-off},0)`}>
          <g transform="translate(0,862) scale(1.45) translate(0,-862)">
            <FriezeStrip t={t} part={part} />
          </g>
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

// ───────────────────────────── C / J · illuminated cards
const Corner: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x},${y}) rotate(${r})`} stroke={C.brown} strokeWidth={3}>
    <path d="M0,0 L170,0 L170,22 L22,22 L22,170 L0,170 Z" fill="#2A8F9A" />
    <circle cx={60} cy={60} r={30} fill={C.gold} />
    <circle cx={60} cy={60} r={14} fill={C.red} />
    <path d="M100,40 q40,-6 60,24 q-30,6 -60,-24" fill={C.ochre} />
    <path d="M40,100 q-6,40 24,60 q6,-30 -24,-60" fill={C.ochre} />
  </g>
);
export const SceneCard: React.FC<{ t: number; a: number; lines: React.ReactNode[]; big?: boolean; out?: number }> = ({ t, a, lines, big, out = 0 }) => (
  <AbsoluteFill style={{ background: C.cream }}>
    <Svg>
      <Paper seed={7} />
      <Corner x={70} y={70} r={0} />
      <Corner x={1850} y={70} r={90} />
      <Corner x={1850} y={1010} r={180} />
      <Corner x={70} y={1010} r={270} />
    </Svg>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: big ? 10 : 30 }}>
      {lines.map((l, i) => {
        const k = ramp(t, a + 0.3 + i * 1.1, a + 1.0 + i * 1.1);
        return (
          <div key={i} style={{ direction: "rtl", fontFamily: NASTALIQ, fontSize: big && i === 0 ? 170 : 90, lineHeight: big && i === 0 ? 1.9 : 2.1, color: C.brown, opacity: k, transform: `translateY(${(1 - k) * 10}px)` }}>
            {l}
          </div>
        );
      })}
    </AbsoluteFill>
    {out > 0 && <AbsoluteFill style={{ background: "#000", opacity: out }} />}
  </AbsoluteFill>
);

// ───────────────────────────── D · 16.85–21.63 · the climb at night
export const SceneD: React.FC<{ t: number }> = ({ t }) => {
  const a = BAR[7], b = BAR[9];
  const k = (t - a) / (b - a);
  const hx = lerp(520, 980, k);
  const slope = (x: number) => 1040 - (x - 120) * 0.47; // ridge line
  const p: HPose = { ...H_REST, ...hStride((t - a) * 1.1, 24), x: hx, y: slope(hx) - 162 * 0.85 - 6, s: 0.85, wind: 1, bow: 1 };
  p.torso = 22;
  const camY = lerp(80, 220, k), camX = lerp(-40, -240, k);
  return (
    <AbsoluteFill>
      <Svg>
        <Bands cols={[[C.night, -200], [C.violet, 380], ["#2C1F86", 640]]} />
        <Stars t={t} />
        <circle cx={1540} cy={200} r={64} fill={C.cream} />
        <circle cx={1566} cy={186} r={58} fill={C.violet} />
        <g transform={`translate(${camX},${camY})`}>
          <path d={ridge(31, -100, 2200, 760, 120, 90)} fill="#2A23B8" />
          <path d={`M-100,1300 L-100,${slope(-100)} L2200,${slope(2200)} L2200,1300 Z`} fill="#CFE0FF" />
          {Array.from({ length: 10 }, (_, i) => {
            const x = -100 + i * 240;
            return <path key={i} d={`M${x},${slope(x) + 30 + (i % 3) * 30} L${x + 260},${slope(x + 260) + 34 + (i % 3) * 30}`} stroke="#A9BDF2" strokeWidth={10 + (i % 2) * 8} strokeLinecap="round" />;
          })}
          <Hero p={p} t={t} color={C.ink} />
        </g>
        {Array.from({ length: 60 }, (_, i) => {
          const x = ((rnd(i) * 2200 - t * (500 + rnd(i * 3) * 600)) % 2200 + 2200) % 2200 - 100;
          const y = rnd(i * 9) * 1080 + Math.sin(t * 3 + i) * 10;
          return <rect key={i} x={x} y={y} width={18 + rnd(i) * 26} height={3} fill={C.snow} opacity={0.6} />;
        })}
      </Svg>
    </AbsoluteFill>
  );
};

// ───────────────────────────── E/F · 21.63–31.2 · dawn on the summit, the draw, the release
const DawnSky: React.FC<{ k: number; bright?: number }> = ({ k, bright = 0 }) => (
  <Bands cols={[[lerp(0, 1, k) > 0.5 ? C.blue : C.deep, -200], ["#4C79E8", 260], [C.cyan, 470], [C.gold, 650], [C.orange, 760]]} />
);
const summitKeys: [number, Partial<HPose>][] = [
  [0, { x: 900, y: 0, s: 0.78, torso: 2, wind: 0.8, bow: 1, aF: [10, 4], aB: [-8, 6] }],
  [22.9, { aF: [82, 0], aB: [40, 60], head: -4 }],
  [23.8, { arrow: true, aB: [70, 110], draw: 0.15 }],
  [24.6, { draw: 0.85, aB: [70, 150], torso: -4 }],
];
const summitPose = (t: number) => {
  const p = hAt(summitKeys, t, 0.7);
  if (t >= 24.6) p.draw = lerp(0.3, 0.98, ramp(t, 24.6, RELEASE - 0.15));
  return p;
};
export const SceneE: React.FC<{ t: number }> = ({ t }) => {
  const close = t >= BAR[11];
  const k = ramp(t, BAR[9], RELEASE);
  const sunY = lerp(760, 640, k);
  const p = summitPose(t);
  const PEAK_Y = 640;
  if (!close) {
    p.y = PEAK_Y - 205;
    return (
      <AbsoluteFill>
        <Svg>
          <Cam z={lerp(1, 1.1, ramp(t, BAR[9], BAR[11]))} cy={560}>
            <DawnSky k={k} />
            <circle cx={980} cy={sunY} r={420} fill="url(#sunHalo)" />
            <circle cx={980} cy={sunY} r={250} fill={C.sun} />
            <Cloud x={300} y={820} s={1.6} fill={C.cream} shade="#E7B98C" />
            <Cloud x={1650} y={860} s={1.4} fill={C.cream} shade="#E7B98C" />
            <path d={`M300,1200 L860,${PEAK_Y} L940,${PEAK_Y - 14} L1020,${PEAK_Y} L1700,1200 Z`} fill={C.violet} />
            <path d={`M860,${PEAK_Y} L940,${PEAK_Y - 14} L1020,${PEAK_Y} L990,${PEAK_Y + 60} L940,${PEAK_Y + 30} L900,${PEAK_Y + 70} Z`} fill="#8D9BF0" />
            <Hero p={p} t={t} color={C.ink} rim={C.sun} />
          </Cam>
        </Svg>
      </AbsoluteFill>
    );
  }
  // the close shot: shoulders, bow and string against the huge sun
  const cp: HPose = { ...p, x: 760, y: 900, s: 2.2, wind: 0.3, lF: [4, 2], lB: [-4, 2] };
  const tremble = Math.sin(t * 40) * 3 * ramp(t, 26.8, RELEASE);
  cp.x += tremble;
  return (
    <AbsoluteFill>
      <Svg>
        <Cam z={lerp(1, 1.06, ramp(t, BAR[11], RELEASE))} cx={900} cy={500}>
          <DawnSky k={1} />
          <circle cx={1060} cy={560} r={600} fill="url(#sunHalo)" />
          <circle cx={1060} cy={560} r={400} fill={C.sun} />
          <Hero p={cp} t={t} color={C.ink} rim={C.sun} />
        </Cam>
      </Svg>
    </AbsoluteFill>
  );
};
export const SceneF: React.FC<{ t: number }> = ({ t }) => {
  const PEAK_Y = 640;
  const p = summitPose(RELEASE - 0.01);
  p.y = PEAK_Y - 205;
  p.draw = 0;
  p.arrow = false;
  p.aB = [lerp(70, 20, ramp(t, RELEASE, RELEASE + 0.25)), lerp(150, 30, ramp(t, RELEASE, RELEASE + 0.25))];
  const fade = ramp(t, RELEASE + 0.5, RELEASE + 2.4);
  const fly = (t - RELEASE) / 0.5;
  const hand: [number, number] = [p.x + 120, p.y - 120];
  return (
    <AbsoluteFill>
      <Svg>
        <Cam z={1.1} cy={560}>
          <DawnSky k={1} />
          <circle cx={980} cy={640} r={460 + 60 * fade} fill="url(#sunHalo)" />
          <circle cx={980} cy={640} r={250 + 20 * fade} fill={C.sun} />
          <Cloud x={300} y={820} s={1.6} fill={C.cream} shade="#E7B98C" />
          <Cloud x={1650} y={860} s={1.4} fill={C.cream} shade="#E7B98C" />
          <path d={`M300,1200 L860,${PEAK_Y} L940,${PEAK_Y - 14} L1020,${PEAK_Y} L1700,1200 Z`} fill={C.violet} />
          <path d={`M860,${PEAK_Y} L940,${PEAK_Y - 14} L1020,${PEAK_Y} L990,${PEAK_Y + 60} L940,${PEAK_Y + 30} L900,${PEAK_Y + 70} Z`} fill="#8D9BF0" />
          <g opacity={1 - fade}>
            <Hero p={p} t={t} color={C.ink} rim={C.sun} />
          </g>
          {fade > 0 && fade < 1 && <Hero p={p} t={t} color="#FFF4D2" glow={Math.sin(fade * Math.PI)} />}
          {/* light flakes leaving him, drifting up and right with the wind */}
          {Array.from({ length: 40 }, (_, i) => {
            const st = RELEASE + 0.5 + rnd(i) * 1.6;
            if (t < st) return null;
            const u = t - st;
            const x = p.x + (rnd(i * 3) - 0.5) * 60 + u * (180 + rnd(i * 5) * 260);
            const y = p.y - 120 + (rnd(i * 7) - 0.5) * 240 - u * (80 + rnd(i * 9) * 120);
            return <rect key={i} x={x} y={y} width={10} height={10} fill="#FFF4D2" opacity={Math.max(0, 1 - u / 1.6)} transform={`rotate(45 ${x} ${y})`} />;
          })}
          {fly < 1.2 && <Arrow x={lerp(hand[0] + 60, 2200, clamp(fly))} y={hand[1] - 40 * fly} rot={-8} s={0.8} color={C.ink} fletch={C.red} streak={0.8} streakCol="#FFF4D2" />}
        </Cam>
      </Svg>
    </AbsoluteFill>
  );
};

// ───────────────────────────── G · 31.2–48.01 · the arrow's flight over the land
type Biome = { sky: [string, number][]; far: string; mid: string; near: string; sun?: [number, number, string]; clouds?: string; snow?: boolean; river?: boolean; trees?: boolean; dunes?: boolean; streak: string };
const BIOMES: [number, Biome][] = [
  [BAR[13], { sky: [[C.cyan, -200]], far: "#8DB4F5", mid: C.blue, near: C.deep, sun: [1650, 180, C.cream], clouds: C.cream, streak: "#ffffff" }],
  [BAR[14], { sky: [["#BFD8F5", -200], ["#DDEBFA", 520]], far: "#A9C3EE", mid: "#EAF4FF", near: "#7F9BE0", snow: true, streak: "#ffffff" }],
  [BAR[16], { sky: [[C.sun, -200], ["#FFD27A", 420], [C.orange, 640]], far: "#E6A24E", mid: C.ochre, near: "#B8732A", sun: [1500, 260, "#FFF6D8"], dunes: true, streak: "#FFF6D8" }],
  [BAR[17], { sky: [[C.sky, -200], ["#8ED0F5", 480]], far: "#5FA0D8", mid: C.green, near: C.grass, clouds: C.cream, river: true, trees: true, streak: "#ffffff" }],
  [BAR[19], { sky: [[C.red, -200], [C.orange, 380], [C.gold, 600]], far: "#7A2A55", mid: "#4A1A40", near: C.ink, sun: [1400, 640, C.sun], river: true, streak: C.sun }],
];
export const SceneG: React.FC<{ t: number }> = ({ t }) => {
  let bi = 0;
  for (let i = 0; i < BIOMES.length; i++) if (t >= BIOMES[i][0]) bi = i;
  const [a0, B] = BIOMES[bi];
  const lt = t - BAR[13];
  const slow = ramp(t, BAR[19], BAR[20]);
  const off = lt * 1500 - slow * slow * 900;
  const ay = 500 + Math.sin(t * 2.4) * 18 + (bi === 4 ? 160 * ramp(t, BAR[19] + 0.6, BAR[20]) : 0);
  const arot = Math.cos(t * 2.4) * 2 + (bi === 4 ? 8 * ramp(t, BAR[19] + 0.6, BAR[20]) : 0);
  return (
    <AbsoluteFill>
      <Svg>
        <Bands cols={B.sky} />
        {B.sun && <circle cx={B.sun[0]} cy={B.sun[1]} r={130} fill={B.sun[2]} />}
        {B.clouds && (
          <Scroll off={off * 0.2} tw={2400}>
            <Cloud x={300} y={220} s={1.2} fill={B.clouds} />
            <Cloud x={1300} y={150} s={0.9} fill={B.clouds} />
            <Cloud x={2000} y={300} s={1.0} fill={B.clouds} />
          </Scroll>
        )}
        <Scroll off={off * 0.25} tw={2400}>
          {B.dunes ? <path d={hills(a0, 0, 2400, 700, 160, 400)} fill={B.far} /> : <path d={ridge(a0 * 3, 0, 2400, 680, 260, 120)} fill={B.far} />}
        </Scroll>
        {B.snow && (
          <Scroll off={off * 0.45} tw={2400}>
            <path d={ridge(77, 0, 2400, 820, 220, 160)} fill={B.mid} />
            {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${i * 160},${820 - rnd(77 + i) * 220} l60,120 l-90,40 Z`} fill="#B9CDF2" />)}
          </Scroll>
        )}
        {!B.snow && (
          <Scroll off={off * 0.5} tw={2400}>
            {B.dunes ? <path d={hills(a0 + 5, 0, 2400, 860, 120, 300)} fill={B.mid} /> : <path d={hills(a0 + 9, 0, 2400, 860, 120, 260)} fill={B.mid} />}
          </Scroll>
        )}
        {B.river && (
          <>
            <rect x={-10} y={900} width={1940} height={90} fill={bi === 4 ? "#7A2A55" : "#3A6FD8"} />
            <Scroll off={off * 0.75} tw={2400}>
              {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 150 + rnd(i) * 60} y={918 + rnd(i * 4) * 54} width={70} height={4} fill={bi === 4 ? C.gold : "#BFE3FF"} />)}
            </Scroll>
          </>
        )}
        <Scroll off={off * 1.0} tw={2400}>
          {B.dunes ? <path d={hills(a0 + 17, 0, 2400, 1000, 70, 300)} fill={B.near} /> : <path d={ridge(a0 * 5 + 1, 0, 2400, 1010, 90, 140)} fill={B.near} />}
          {B.trees &&
            Array.from({ length: 10 }, (_, i) => (
              <g key={i}>
                <rect x={i * 240 + 40} y={860} width={14} height={140} fill={C.brown} />
                <ellipse cx={i * 240 + 47} cy={820} rx={34} ry={110} fill={i % 2 ? C.grass : "#2E7A30"} />
              </g>
            ))}
        </Scroll>
        {B.snow &&
          Array.from({ length: 70 }, (_, i) => {
            const x = ((rnd(i) * 2100 - t * (900 + rnd(i * 2) * 900)) % 2100 + 2100) % 2100 - 100;
            const y = (rnd(i * 5) * 1080 + t * (60 + rnd(i) * 80)) % 1080;
            return <circle key={i} cx={x} cy={y} r={3 + rnd(i * 3) * 4} fill="#fff" opacity={0.85} />;
          })}
        {B.dunes &&
          Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${((i * 380 - off * 0.6) % 2200 + 2200) % 2200 - 100},${760 + i * 22} q40,-10 80,0 t80,0`} stroke="#FFF6D8" strokeWidth={3} fill="none" opacity={0.5} />)}
        <Arrow x={1080} y={ay} rot={arot} s={1.7} color={C.ink} fletch={C.red} streak={1 - 0.5 * slow} streakCol={B.streak} />
      </Svg>
    </AbsoluteFill>
  );
};

// ───────────────────────────── H · 48.01–52.81 · the arrow strikes the tree on the riverbank
export const SceneH: React.FC<{ t: number }> = ({ t }) => {
  const a = BAR[20];
  const HIT = a + 0.25;
  const fly = clamp((t - a) / 0.25);
  const ax = lerp(-200, 1238, fly), ay = lerp(520, 628, fly);
  const after = t - HIT;
  const quiver = after > 0 ? Math.sin(after * 50) * 6 * Math.exp(-after * 4) : 0;
  const shake = after > 0 && after < 0.4 ? Math.sin(after * 80) * 10 * (1 - after / 0.4) : 0;
  const z = lerp(1.25, 1.0, ramp(t, a + 1.2, BAR[22]));
  return (
    <AbsoluteFill>
      <Svg>
        <Cam z={z} cx={1240} cy={640} x={shake} y={shake * 0.6}>
          <Bands cols={[[C.red, -200], [C.orange, 330], [C.gold, 520]]} />
          <circle cx={700} cy={640} r={150} fill={C.sun} />
          <path d={hills(5, -200, 2200, 700, 50, 300)} fill="#7A2A55" />
          <rect x={-200} y={720} width={2400} height={130} fill="#4A1A40" />
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-100 + i * 160 + Math.sin(t * 2 + i) * 10} y={740 + rnd(i) * 90} width={80} height={4} fill={C.gold} opacity={0.8} />)}
          <path d="M-200,850 Q600,820 2200,860 L2200,1400 L-200,1400 Z" fill={C.ink} />
          {/* the tree */}
          <path d="M1240,860 L1250,520 L1290,520 L1300,860 Z" fill="#3A1A26" />
          <path d="M1270,560 Q1180,470 1120,480 M1275,540 Q1380,450 1440,470" stroke="#3A1A26" strokeWidth={22} fill="none" />
          <ellipse cx={1270} cy={420} rx={260} ry={150} fill="#2A1430" />
          <ellipse cx={1150} cy={470} rx={150} ry={100} fill="#2A1430" />
          <ellipse cx={1400} cy={460} rx={160} ry={110} fill="#2A1430" />
          {/* leaves shaken loose */}
          {after > 0 &&
            Array.from({ length: 26 }, (_, i) => {
              const x = 1050 + rnd(i) * 440 + Math.sin(after * 3 + i) * 30 + after * 20;
              const y = 380 + rnd(i * 3) * 160 + after * (90 + rnd(i * 5) * 120);
              return y < 900 ? <rect key={i} x={x} y={y} width={12} height={7} fill={i % 3 ? "#5A2A4A" : C.gold} transform={`rotate(${after * 200 + i * 40} ${x} ${y})`} /> : null;
            })}
          <Arrow x={ax} y={ay} rot={4 + quiver} s={1} color={C.ink} fletch={C.red} streak={fly < 1 ? 0.8 : 0} streakCol={C.sun} />
        </Cam>
      </Svg>
    </AbsoluteFill>
  );
};

// ───────────────────────────── the whole film
export const sceneAt = (t: number): React.ReactNode => {
  if (t < BAR[2]) return <SceneA t={t} />;
  if (t < BAR[5]) return <SceneFrieze t={t} a={BAR[2]} b={BAR[5]} part="tale" travel={3920} />;
  if (t < BAR[7])
    return (
      <SceneCard
        t={t}
        a={BAR[5]}
        lines={[
          <>
            <span style={{ color: C.red }}>پیمان</span> بستند که
          </>,
          <>مرزِ دو سرزمین، همان‌جا باشد که تیرِ آرش فرود آید.</>,
        ]}
      />
    );
  if (t < BAR[9]) return <SceneD t={t} />;
  if (t < RELEASE) return <SceneE t={t} />;
  if (t < BAR[13]) return <SceneF t={t} />;
  if (t < BAR[20]) return <SceneG t={t} />;
  if (t < BAR[22]) return <SceneH t={t} />;
  if (t < BAR[23]) return <SceneFrieze t={t} a={BAR[22]} b={BAR[23]} part="end" travel={700} />;
  return (
    <SceneCard
      t={t}
      a={BAR[23]}
      big
      out={ramp(t, 59.1, 60)}
      lines={[
        <span style={{ color: C.red }}>آرشِ کمانگیر</span>,
        <>و مرزِ ایران، تا آن‌جا شد که تیرِ او نشست.</>,
      ]}
    />
  );
};
export { FONT_NUM };
