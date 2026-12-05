// Lantern Log · Ep.2 «What If a Giant Sandstorm Covered the Entire World?» — ChatGPT backgrounds (public/v07/bg)
// + the mascot (mask, goggles, flashlight), Omar and the old woman animated in code + white explainer cards.
// Every cue sits on a word of vo.json.
import React from "react";
import { AbsoluteFill, Composition, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { MascotDefs, Stick, S_REST, sStride, type Gear, type Kind, type SPose } from "../v06/mascot";
import VO from "./vo.json";

const FPS = 30;
const DUR = VO.total;
const FRAMES = Math.round(DUR * FPS);
type W = { w: string; s: number; e: number; line: number };
const WORDS = VO.words as W[];
const S = (n: number) => VO.segs.find((s) => s.n === n)!.start;
const E = (n: number) => VO.segs.find((s) => s.n === n)!.end;
const at = (line: number, txt: string, k = 0) => {
  const m = WORDS.filter((w) => w.line === line && w.w.toLowerCase().includes(txt.toLowerCase()));
  if (!m[k]) throw new Error(`no «${txt}» in line ${line}`);
  return m[k].s;
};

const HAND = "SSHand", BIG = "SSBig", NOTE = "SSNote";
const useFonts = () => {
  const [h] = React.useState(() => delayRender("v07 fonts"));
  React.useEffect(() => {
    Promise.all([
      new FontFace(HAND, `url('${staticFile("fonts/Caveat.ttf")}')`).load(),
      new FontFace(BIG, `url('${staticFile("fonts/BebasNeue-Regular.ttf")}')`).load(),
      new FontFace(NOTE, `url('${staticFile("fonts/PatrickHand-Regular.ttf")}')`).load(),
    ])
      .then((fs) => fs.forEach((f) => document.fonts.add(f)))
      .finally(() => continueRender(h));
  }, [h]);
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pose = (p: Partial<SPose>): SPose => ({ ...S_REST, lantern: null, ...p });
const OUT = "0 0 2px #1a0d04, 4px 5px 0 #1a0d04, -2px -2px 0 #1a0d04, 2px -2px 0 #1a0d04, -2px 2px 0 #1a0d04";
const GEAR: Gear = { mask: true, goggles: true, torch: true };

// ───────────────────────────── building blocks
const BG: React.FC<{ id: string; t: number; a: number; b: number; z?: [number, number]; fx?: number; fy?: number; dim?: number; shake?: number }> = ({ id, t, a, b, z = [1.0, 1.06], fx = 0.5, fy = 0.5, dim = 0, shake = 0 }) => {
  const k = ramp(t, a, b);
  const sx = shake ? Math.sin(t * 61) * shake : 0, sy = shake ? Math.cos(t * 53) * shake * 0.7 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile(`v07/bg/${id}.png`)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", maxWidth: "none", transform: `translate(${sx}px,${sy}px) scale(${lerp(z[0], z[1], k)})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }} />
      {dim > 0 && <AbsoluteFill style={{ background: `rgba(10,4,0,${dim})` }} />}
    </AbsoluteFill>
  );
};
/** wind-driven dust: streaks + specks, density 0..1 */
const Dust: React.FC<{ t: number; n?: number; wind?: number; op?: number; fog?: number }> = ({ t, n = 120, wind = 1, op = 0.55, fog = 0 }) => (
  <>
    {fog > 0 && <AbsoluteFill style={{ background: `rgba(196,98,34,${fog})` }} />}
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const sp = (300 + rnd(i * 3) * 700) * wind;
        const x = (((rnd(i * 7) * 2300 + t * sp) % 2300) + 2300) % 2300 - 190;
        const y = rnd(i) * 1080 + Math.sin(t * 2 + i) * 14;
        const len = 18 + rnd(i * 5) * 70 * wind;
        return <line key={i} x1={x} y1={y} x2={x - len} y2={y + len * 0.12} stroke={i % 3 ? "#F3B27A" : "#FFD7A8"} strokeWidth={1.5 + rnd(i * 11) * 2.5} opacity={op * (0.4 + rnd(i * 13) * 0.6)} strokeLinecap="round" />;
      })}
    </svg>
  </>
);
type Actor = { p: SPose; kind?: Kind; hat?: string; opacity?: number; gear?: Gear };
const Stage: React.FC<{ t: number; actors: Actor[]; children?: React.ReactNode; after?: React.ReactNode }> = ({ t, actors, children, after }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    <MascotDefs />
    {children}
    {[...actors].sort((a, b) => a.p.y - b.p.y).map((a, i) => <Stick key={i} p={a.p} t={t} kind={a.kind} hat={a.hat} opacity={a.opacity} gear={a.gear} />)}
    {after}
  </svg>
);
const Dark: React.FC<{ x: number; y: number; r: number; amount: number; id: string; col?: string }> = ({ x, y, r, amount, id, col = "#000" }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <radialGradient id={id} cx={x} cy={y} r={r} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={col} stopOpacity={0} />
        <stop offset="0.55" stopColor={col} stopOpacity={amount * 0.4} />
        <stop offset="1" stopColor={col} stopOpacity={amount} />
      </radialGradient>
    </defs>
    <rect width={1920} height={1080} fill={`url(#${id})`} />
  </svg>
);
const Pop: React.FC<{ t: number; a: number; b?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, a, b = 1e9, children, style }) => {
  if (t < a || t > b + 0.3) return null;
  const k = ramp(t, a, a + 0.25) * (1 - ramp(t, b, b + 0.3));
  return <div style={{ position: "absolute", opacity: k, transform: `scale(${0.85 + 0.15 * ramp(t, a, a + 0.25)})`, ...style }}>{children}</div>;
};
const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 150, color = "#FFF6E6" }) => (
  <div style={{ fontFamily: BIG, fontSize: size, color, textShadow: OUT, lineHeight: 1, letterSpacing: 2 }}>{children}</div>
);
const Card: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = "#F7F3EC" }) => (
  <AbsoluteFill style={{ background: bg }}>
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <MascotDefs />
      {children}
    </svg>
  </AbsoluteFill>
);
const T: React.FC<{ x: number; y: number; t: number; a: number; size?: number; color?: string; font?: string; anchor?: "start" | "middle" | "end"; children: React.ReactNode }> = ({ x, y, t, a, size = 64, color = "#22150C", font = NOTE, anchor = "middle", children }) =>
  t < a ? null : (
    <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={size} fill={color} opacity={ramp(t, a, a + 0.25)}>
      {children}
    </text>
  );
const Bottle: React.FC<{ x: number; y: number; s?: number; fill?: number; cross?: boolean; rot?: number }> = ({ x, y, s = 1, fill = 1, cross, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <clipPath id={`bc${Math.round(x)}${Math.round(y)}`}><rect x={-22} y={-60} width={44} height={120} rx={12} /></clipPath>
    <rect x={-22} y={-60} width={44} height={120} rx={12} fill="#EAF6FF" stroke="#22150C" strokeWidth={5} />
    <rect x={-22} y={60 - 112 * fill} width={44} height={112 * fill} fill="#7FC6F0" clipPath={`url(#bc${Math.round(x)}${Math.round(y)})`} />
    <rect x={-10} y={-78} width={20} height={18} rx={4} fill="#2F6FB5" stroke="#22150C" strokeWidth={4} />
    {cross && <path d="M-40,-70 L40,70 M40,-70 L-40,70" stroke="#D2302A" strokeWidth={12} strokeLinecap="round" />}
  </g>
);

// ───────────────────────────── scenes
const sc: { a: number; render: (t: number) => React.ReactNode }[] = [];
const scene = (a: number, render: (t: number) => React.ReactNode) => sc.push({ a, render });

// 1 · HOOK: the window, no sun, ten minutes  (0 – 8.2)
scene(0, (t) => {
  const left = Math.max(0, 600 - Math.max(0, t - at(1, "ten")) * 9);
  const mm = Math.floor(left / 60), ss = Math.floor(left % 60);
  return (
    <>
      <BG id="bg01" t={t} a={0} b={8.2} z={[1.0, 1.12]} fx={0.6} fy={0.35} />
      <Dust t={t} n={50} wind={0.5} op={0.35} />
      <Stage t={t} actors={[{ p: pose({ x: 330, y: 720, s: 0.95, dir: 1, look: 0.9, head: -6, brow: -1, mouth: 2, eyes: 1, aF: [20, 30], aB: [-10, 20] }) }]} />
      <Pop t={t} a={0.4} b={at(1, "ten") - 0.1} style={{ left: 640, top: 70 }}><Big size={130}>THE SUN IS GONE</Big></Pop>
      <Pop t={t} a={at(1, "ten")} style={{ left: 1290, top: 60 }}>
        <div style={{ background: "rgba(20,6,0,0.72)", border: "5px solid #FF5A3C", borderRadius: 22, padding: "8px 30px" }}><Big size={150} color="#FF5A3C">{`${mm}:${String(ss).padStart(2, "0")}`}</Big></div>
      </Pop>
      <Pop t={t} a={at(1, "forty")} style={{ left: 120, top: 70 }}><Big size={120} color="#FFD27A">40 COUNTRIES</Big></Pop>
    </>
  );
});
// 2 · the phone: news, three continents, «nobody knows»  (8.2 – 19.8)
const Notif: React.FC<{ t: number; a: number; y: number; icon: string; text: string; col?: string }> = ({ t, a, y, icon, text, col = "#22150C" }) =>
  t < a ? null : (
    <g transform={`translate(0,${(1 - ramp(t, a, a + 0.25)) * -40})`} opacity={ramp(t, a, a + 0.25)}>
      <rect x={600} y={y} width={720} height={96} rx={20} fill="#FFFFFF" stroke="#22150C" strokeWidth={4} />
      <text x={640} y={y + 64} fontFamily={NOTE} fontSize={48}>{icon}</text>
      <text x={715} y={y + 66} fontFamily={BIG} fontSize={62} fill={col}>{text}</text>
    </g>
  );
export const Continents: React.FC<{ hot: number }> = ({ hot }) => {
  const blobs: [string, number][] = [
    ["M180,330 Q260,240 380,270 Q430,330 380,420 Q330,520 270,520 Q190,470 180,330 Z", 0], // N. America
    ["M330,560 Q400,540 420,620 Q400,760 340,820 Q300,700 330,560 Z", 0], // S. America
    ["M1500,300 Q1620,260 1700,320 Q1690,380 1600,400 Q1520,380 1500,300 Z", 0], // Europe
    ["M1520,430 Q1640,420 1690,520 Q1660,680 1580,760 Q1520,640 1500,520 Q1500,460 1520,430 Z", 1], // Africa
    ["M1700,340 Q1800,300 1860,380 Q1840,470 1760,470 Q1700,430 1700,340 Z", 1], // Asia
  ];
  return (
    <g>
      {blobs.map(([d, i], k) => (
        <path key={k} d={d} fill={(i && hot > 0) || (k === 0 && hot > 0.66) ? "#F08A3C" : "#C9BBA6"} stroke="#22150C" strokeWidth={4} opacity={0.95} />
      ))}
    </g>
  );
};
scene(S(2) - 0.1, (t) => (
  <Card bg="#2A140A">
    <circle cx={960} cy={540} r={700} fill="#F08A3C" opacity={0.18 * ramp(t, at(2, "three"), at(2, "three") + 0.6)} />
    <rect x={570} y={60} width={780} height={960} rx={60} fill="#151018" stroke="#000" strokeWidth={8} />
    <rect x={590} y={110} width={740} height={880} rx={36} fill="#3B2416" />
    <text x={960} y={200} textAnchor="middle" fontFamily={BIG} fontSize={90} fill="#FFD27A" transform={`translate(${Math.sin(t * 40) * (t < S(2) + 1 ? 4 : 0)},0)`}>BREAKING</text>
    <Notif t={t} a={at(2, "airports")} y={260} icon="✈" text="AIRPORTS CLOSED" />
    <Notif t={t} a={at(2, "highways")} y={380} icon="🛣" text="HIGHWAYS SHUT" />
    <Notif t={t} a={at(2, "three")} y={500} icon="🌍" text="ORANGE SKY ON 3 CONTINENTS" col="#C2410C" />
    <Notif t={t} a={at(3, "nobody")} y={620} icon="⏳" text="STORM ENDS: UNKNOWN" col="#D2302A" />
  </Card>
));
// 3 · six hours earlier: the kitchen  (19.8 – 33.0)
scene(S(4) - 0.1, (t) => {
  const swipe = ramp(t, at(5, "swipe"), at(5, "swipe") + 0.4);
  return (
    <>
      <BG id="bg02" t={t} a={S(4)} b={S(6)} z={[1.0, 1.05]} fx={0.4} fy={0.6} />
      <Stage t={t} actors={[{ p: pose({ x: 980, y: 700, s: 1.0, dir: -1, aF: [60, 70], look: 0.4, mouth: 0.6, brow: 0 }) }]}>
        {t > S(5) && (
          <g transform={`translate(${lerp(0, 900, swipe)},0)`} opacity={1 - swipe}>
            <rect x={1180} y={360} width={520} height={110} rx={22} fill="#FFFFFF" stroke="#22150C" strokeWidth={5} />
            <text x={1210} y={428} fontFamily={NOTE} fontSize={46} fill="#B45309">⚠ High winds · desert</text>
          </g>
        )}
      </Stage>
      <Pop t={t} a={S(4)} b={S(5) - 0.2} style={{ left: 80, top: 60 }}><Big size={150}>6 HOURS EARLIER</Big></Pop>
    </>
  );
});
// 4 · the sky turns yellow  (33.0 – 45.7)
scene(S(6) - 0.1, (t) => {
  const a = S(6) - 0.1;
  const k = ramp(t, a, a + 4);
  return (
    <>
      <BG id="bg03" t={t} a={a} b={S(8)} z={[1.0, 1.25]} fx={0.55} fy={0.32} />
      <Stage t={t} actors={[{ p: pose({ ...(k < 1 ? sStride((t - a) * 0.9) : {}), x: lerp(200, 470, k), y: 760, s: 0.95, dir: 1, look: 0.9, head: -8, brow: t > S(7) ? -1 : -0.3, mouth: t > S(7) ? 2 : 0 }) }]} />
    </>
  );
});
// 5 · card: HABOOB  (45.7 – 53.6)
scene(S(8) - 0.1, (t) => {
  const a = S(8) - 0.1;
  const k = ramp(t, a, E(8));
  return (
    <Card>
      <rect x={0} y={760} width={1920} height={320} fill="#E8D3B0" />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={140 + i * 120} y={760 - (60 + rnd(i) * 200)} width={90} height={60 + rnd(i) * 200} fill="#8A7B6A" stroke="#22150C" strokeWidth={4} />)}
      <g transform={`translate(${lerp(-1700, 0, k)},0)`}>
        <rect x={-400} y={180} width={1300} height={600} fill="#B5602A" />
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={900 + Math.sin(i * 1.7) * 40} cy={200 + i * 70} r={110 + (i % 3) * 30} fill={i % 2 ? "#B5602A" : "#C26A30"} />)}
        {Array.from({ length: 8 }, (_, i) => <circle key={`t${i}`} cx={-300 + i * 160} cy={200 + Math.sin(i) * 20} r={120} fill="#C26A30" />)}
      </g>
      <T x={1400} y={260} t={t} a={at(8, "haboob")} size={150} font={BIG} color="#B45309">HABOOB</T>
      <T x={1400} y={370} t={t} a={at(8, "visibility")} size={60}>visibility → almost zero</T>
      <T x={1400} y={450} t={t} a={at(8, "seconds")} size={60} color="#D2302A">in seconds</T>
    </Card>
  );
});
// 6 · the street: sirens, shutters, panic  (53.6 – 71.2)
const Runners: React.FC<{ t: number; a: number }> = ({ t, a }) => (
  <>
    {Array.from({ length: 7 }, (_, i) => {
      const k = ((t - a) * (0.08 + rnd(i) * 0.06) + rnd(i * 3)) % 1;
      return <Stick key={i} p={pose({ ...sStride((t - a) * 1.6 + i, 1), x: lerp(1500, 300, k), y: 610 + (i % 3) * 40, s: 0.28, dir: -1, look: -0.5, mouth: 2 })} t={t} kind="person" hat={["#3E5C9A", "", "#8A4B2E", "#2F7A5B"][i % 4] || undefined} />;
    })}
  </>
);
scene(S(9) - 0.1, (t) => {
  const a = S(9) - 0.1;
  const flash = Math.sin(t * 14) > 0;
  return (
    <>
      <BG id="bg04" t={t} a={a} b={S(12)} z={[1.0, 1.08]} fx={0.5} fy={0.6} />
      <AbsoluteFill style={{ background: flash ? "rgba(255,40,40,0.10)" : "rgba(40,80,255,0.10)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><MascotDefs /><Runners t={t} a={a} /></svg>
      <Dust t={t} n={40} wind={0.7} op={0.3} />
      <Pop t={t} a={at(10, "outrun")} style={{ left: 90, top: 70 }}><Big size={110} color="#FFD27A">DON'T OUTRUN IT</Big></Pop>
      <Pop t={t} a={at(10, "inside")} style={{ left: 90, top: 190 }}><Big size={110}>GET INSIDE</Big></Pop>
      <Pop t={t} a={at(10, "stay")} style={{ left: 90, top: 310 }}><Big size={110}>STAY INSIDE</Big></Pop>
    </>
  );
});
// 7 · impact  (71.2 – 83.8)
scene(S(12) - 0.1, (t) => {
  const hit = at(12, "slams");
  const sh = t > hit ? 16 * Math.exp(-(t - hit) * 0.6) + 3 : 2;
  return (
    <>
      <BG id="bg05" t={t} a={S(12)} b={S(14)} z={[1.05, 1.15]} fx={0.6} shake={sh} />
      <Dust t={t} n={260} wind={2.2} op={0.75} fog={t > hit ? 0.12 + 0.2 * ramp(t, at(13, "vanishes"), at(13, "vanishes") + 2) : 0} />
      {t > hit && t < hit + 0.15 && <AbsoluteFill style={{ background: "rgba(255,190,120,0.35)" }} />}
    </>
  );
});
// 8 · sealing the door  (83.8 – 88.9)
scene(S(14) - 0.1, (t) => (
  <>
    <BG id="bg06" t={t} a={S(14)} b={S(15)} z={[1.05, 1.12]} fx={0.85} fy={0.75} />
    <Stage t={t} actors={[{ p: pose({ x: 1320, y: 860, s: 0.95, dir: 1, torso: 40, lF: [60, 110], lB: [20, 80], aF: [100, 30], aB: [80, 40], look: 0.6, brow: 0.6, mouth: -0.2 }) }]} />
    <Dust t={t} n={20} wind={0.2} op={0.25} />
  </>
));
// 9 · card: PM2.5 and the wet cloth  (88.9 – 109.7)
scene(S(15) - 0.1, (t) => (
  <Card>
    <T x={960} y={140} t={t} a={S(15)} size={84}>How small is the dust?</T>
    <g opacity={ramp(t, at(15, "smallest"), at(15, "smallest") + 0.4)}>
      <circle cx={500} cy={500} r={260} fill="#F1D9B5" stroke="#22150C" strokeWidth={6} />
      <text x={500} y={510} textAnchor="middle" fontFamily={NOTE} fontSize={50}>human hair</text>
      <text x={500} y={570} textAnchor="middle" fontFamily={NOTE} fontSize={40} fill="#6B5A4A">(width)</text>
      <circle cx={900} cy={720} r={9} fill="#B45309" />
      <path d="M915,710 L1010,640" stroke="#B45309" strokeWidth={4} />
      <text x={1020} y={640} fontFamily={BIG} fontSize={80} fill="#B45309">PM2.5</text>
    </g>
    <g opacity={ramp(t, at(15, "lungs"), at(15, "lungs") + 0.4)} transform="translate(1450,520)">
      <path d="M-20,-160 L-20,-60 Q-160,-90 -170,80 Q-160,200 -40,170 Q-10,80 -20,-60 Z" fill="#F4A6A6" stroke="#22150C" strokeWidth={6} />
      <path d="M20,-160 L20,-60 Q160,-90 170,80 Q160,200 40,170 Q10,80 20,-60 Z" fill="#F4A6A6" stroke="#22150C" strokeWidth={6} />
      {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 260} cy={-40 + rnd(i * 3) * 200} r={5} fill="#B45309" />)}
    </g>
    <T x={1450} y={760} t={t} a={at(15, "deep")} size={56} color="#D2302A">deep into your lungs</T>
    {t > S(16) && (
      <AbsoluteFill>
        <rect x={0} y={0} width={1920} height={1080} fill="#F7F3EC" opacity={ramp(t, S(16), S(16) + 0.3)} />
        <g opacity={ramp(t, S(16), S(16) + 0.3)} transform="translate(620,560)">
          <path d="M-200,-90 Q0,-140 200,-90 L180,90 Q0,140 -180,90 Z" fill="#9FC7E8" stroke="#22150C" strokeWidth={6} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-150 + i * 100},-60 q10,40 0,80`} stroke="#5A8FC0" strokeWidth={5} fill="none" />)}
          {t > at(16, "isn't") && <path d="M-240,-180 L240,180 M240,-180 L-240,180" stroke="#D2302A" strokeWidth={24} strokeLinecap="round" />}
        </g>
        <T x={620} y={840} t={t} a={S(16)} size={64}>wet cloth</T>
        <T x={1300} y={520} t={t} a={at(16, "health")} size={60}>vs particles</T>
        <T x={1300} y={600} t={t} a={at(16, "health")} size={60}>this small:</T>
        <T x={1300} y={720} t={t} a={at(16, "nothing")} size={110} font={BIG} color="#D2302A">ALMOST NOTHING</T>
      </AbsoluteFill>
    )}
  </Card>
));
// 10 · power dies, the tap, 12%  (109.7 – 125.0)
scene(S(17) - 0.1, (t) => {
  const off = ramp(t, at(17, "power"), at(17, "power") + 0.2);
  return (
    <>
      <BG id={off > 0.5 ? "bg07" : "bg06"} t={t} a={S(17)} b={S(19)} z={[1.0, 1.06]} fx={0.4} fy={0.6} />
      <Stage t={t} actors={[{ p: pose({ x: 820, y: 800, s: 0.95, dir: 1, aF: [92, 60], look: 0.5, brow: -0.6, mouth: -0.4, eyes: 1 }) }]}>
        {/* phone in hand */}
        <rect x={905} y={590} width={44} height={74} rx={8} fill="#1b1b22" stroke="#000" strokeWidth={3} />
        <rect x={910} y={597} width={34} height={58} rx={4} fill="#BFE3FF" />
        <circle cx={927} cy={626} r={200} fill="url(#lanternGlow)" opacity={off * 0.5} />
      </Stage>
      <Pop t={t} a={at(17, "tap")} b={S(18) - 0.2} style={{ left: 1260, top: 90 }}><Big size={100} color="#FFD27A">TAP: EMPTY</Big></Pop>
      <Pop t={t} a={at(17, "pumps")} b={S(18) - 0.2} style={{ left: 1260, top: 200 }}><Big size={70}>PUMPS NEED POWER</Big></Pop>
      <Pop t={t} a={S(18)} style={{ left: 1320, top: 90 }}>
        <svg width={360} height={160}>
          <rect x={8} y={20} width={290} height={120} rx={20} fill="none" stroke="#fff" strokeWidth={10} />
          <rect x={300} y={56} width={30} height={48} rx={6} fill="#fff" />
          <rect x={26} y={38} width={44} height={84} rx={8} fill="#FF4B3B" />
          <text x={150} y={102} fontFamily={BIG} fontSize={72} fill="#FF4B3B">12%</text>
        </svg>
      </Pop>
    </>
  );
});
// 11 · Sam's message  (125.0 – 131.9)
scene(S(19) - 0.1, (t) => {
  const msg = "If you're still outside, don't come back...";
  const n = Math.floor(clamp((t - S(19)) / 2.2) * msg.length);
  return (
    <Card bg="#1E120B">
      <rect x={560} y={40} width={800} height={1000} rx={70} fill="#151018" stroke="#000" strokeWidth={8} />
      <rect x={585} y={100} width={750} height={900} rx={40} fill="#2C1C12" />
      <circle cx={680} cy={190} r={44} fill="#5B8DEF" />
      <text x={680} y={206} textAnchor="middle" fontFamily={BIG} fontSize={52} fill="#fff">S</text>
      <text x={750} y={206} fontFamily={NOTE} fontSize={54} fill="#fff">Sam</text>
      <rect x={630} y={300} width={660} height={190} rx={34} fill="#3A3F4C" />
      <text x={670} y={380} fontFamily={NOTE} fontSize={48} fill="#fff">{msg.slice(0, Math.min(n, 24))}</text>
      <text x={670} y={440} fontFamily={NOTE} fontSize={48} fill="#fff">{n > 25 ? msg.slice(25, n) : ""}</text>
      {t > S(20) && (
        <g opacity={ramp(t, S(20), S(20) + 0.3)}>
          <text x={960} y={720} textAnchor="middle" fontFamily={BIG} fontSize={110} fill="#FF4B3B">NO SIGNAL</text>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={860 + i * 50} y={860 - i * 30} width={34} height={40 + i * 30} rx={6} fill="#5A4A40" />)}
          <path d="M830,780 L1070,900" stroke="#FF4B3B" strokeWidth={12} />
        </g>
      )}
    </Card>
  );
});
// 12 · six bottles, the three rules in the dust  (131.9 – 150.5)
const RULES: [string, () => number][] = [
  ["01 · NEVER GO OUTSIDE WITHOUT PROTECTION", () => at(22, "one")],
  ["02 · SEAL EVERY OPENING", () => at(22, "two")],
  ["03 · NEVER WASTE CLEAN WATER", () => at(22, "three")],
];
scene(S(21) - 0.1, (t) => (
  <>
    <BG id="bg08" t={t} a={S(21)} b={S(23)} z={[1.0, 1.04]} />
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {t < S(22) &&
        [0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i} opacity={ramp(t, at(21, "six") + i * 0.1, at(21, "six") + i * 0.1 + 0.25)}>
            <Bottle x={560 + i * 160} y={520} s={1.4} fill={i >= 4 ? 0 : 1} cross={i >= 4 && t > at(21, "two")} />
          </g>
        ))}
      {t > S(22) - 0.4 && (
        <text x={330} y={240} fontFamily={HAND} fontSize={110} fill="#FFF1DC" opacity={ramp(t, S(22) - 0.4, S(22))} style={{ filter: "drop-shadow(0 0 6px rgba(80,30,0,0.8))" }}>THE 3 RULES</text>
      )}
      <defs>
        {RULES.map(([, s], i) => (
          <clipPath key={i} id={`rr${i}`}><rect x={300} y={290 + i * 150} width={1400 * ramp(t, s() - 0.2, s() + 1.8)} height={150} /></clipPath>
        ))}
      </defs>
      {RULES.map(([txt], i) => (
        <text key={i} x={300} y={390 + i * 150} fontFamily={HAND} fontSize={68} fill="#FFF1DC" clipPath={`url(#rr${i})`} style={{ filter: "drop-shadow(0 0 5px rgba(80,30,0,0.8))" }}>{txt}</text>
      ))}
    </svg>
  </>
));
// 13 · day three: the last bottle, the vents  (150.5 – 173.1)
scene(S(23) - 0.1, (t) => {
  const shake = t > at(24, "shake") && t < at(24, "shake") + 1.6 ? Math.sin(t * 30) * 14 : 0;
  return (
    <>
      <BG id="bg09" t={t} a={S(23)} b={S(27)} z={[1.0, 1.06]} fx={0.6} fy={0.4} />
      <Stage t={t} actors={[{ p: pose({ x: 760, y: 790, s: 0.95, dir: 1, aF: [120, -30], look: 0.3, head: -10, brow: -0.8, mouth: -0.6, eyes: 0.7 }) }]}
        after={t > at(24, "lift") ? <Bottle x={890 + shake} y={500} s={0.8} fill={0.04} rot={shake * 0.8} /> : null}>
        {t > S(26) && Array.from({ length: 40 }, (_, i) => {
          const k = ((t - S(26)) * 0.4 + rnd(i)) % 1;
          return <circle key={i} cx={1410 + (rnd(i * 3) - 0.5) * 140 + k * 60} cy={140 + k * 500} r={2 + rnd(i * 5) * 3} fill="#F3B27A" opacity={1 - k} />;
        })}
      </Stage>
      <Pop t={t} a={S(23)} b={S(24) - 0.2} style={{ left: 80, top: 60 }}><Big size={170}>DAY 3</Big></Pop>
      <Pop t={t} a={at(25, "gallon")} b={S(26) - 0.2} style={{ left: 1180, top: 70 }}>
        <div style={{ background: "#FFF8EE", border: "5px solid #22150C", borderRadius: 24, padding: "18px 30px", fontFamily: NOTE, fontSize: 50, color: "#22150C", lineHeight: 1.25 }}>
          Store at least <b>1 gallon</b><br />per person, per day<br /><span style={{ fontSize: 34, color: "#6B5A4A" }}>drinking + hygiene · Ready.gov</span>
        </div>
      </Pop>
      <Pop t={t} a={at(25, "six")} b={S(26) - 0.2} style={{ left: 1180, top: 370 }}><Big size={80} color="#FF5A3C">YOU: 6 BOTTLES / WEEK</Big></Pop>
    </>
  );
});
// 14 · rule one: the N95, gear up  (173.1 – 197.9)
scene(S(27) - 0.1, (t) => (
  <Card>
    <T x={960} y={130} t={t} a={at(27, "rule")} size={90} font={BIG} color="#B45309">RULE 1 · PROTECTION</T>
    <g opacity={ramp(t, at(28, "n95"), at(28, "n95") + 0.4)} transform="translate(560,560)">
      <path d="M-230,-60 Q-240,170 0,200 Q240,170 230,-60 Q0,-130 -230,-60 Z" fill="#FFFFFF" stroke="#22150C" strokeWidth={8} />
      <path d="M-230,-40 L-340,-120 M-230,60 L-340,120 M230,-40 L340,-120 M230,60 L340,120" stroke="#22150C" strokeWidth={6} />
      <path d="M-90,-95 Q0,-120 90,-95" stroke="#8A8F99" strokeWidth={14} fill="none" strokeLinecap="round" />
      <text x={0} y={70} textAnchor="middle" fontFamily={BIG} fontSize={90} fill="#22150C">N95</text>
    </g>
    <T x={1380} y={430} t={t} a={at(28, "ninety")} size={130} font={BIG} color="#2F7A5B">≥ 95%</T>
    <T x={1380} y={510} t={t} a={at(28, "test")} size={52}>of test particles</T>
    <T x={1380} y={640} t={t} a={at(28, "only")} size={64} color="#D2302A">only if it SEALS</T>
    {t > at(28, "pinch") && [-1, 1].map((d) => <path key={d} d={`M${560 + d * 170},${420 - 60 * Math.sin(t * 6)} l${-d * 40},40`} stroke="#D2302A" strokeWidth={10} strokeLinecap="round" opacity={0.9} />)}
    {t > S(29) - 0.2 && (
      <g opacity={ramp(t, S(29) - 0.2, S(29) + 0.2)}>
        <rect x={0} y={0} width={1920} height={1080} fill="#2A140A" />
        <Stick p={pose({ x: 960, y: 640, s: 1.25, aF: [70, 30], look: 0.6, brow: 0.8, glow: ramp(t, at(29, "flashlight"), at(29, "flashlight") + 0.3) })} t={t} gear={{ mask: true, goggles: t > at(29, "goggles") - 0.2, torch: t > at(29, "flashlight") - 0.2 }} />
        <T x={420} y={300} t={t} a={at(29, "goggles")} size={90} font={BIG} color="#FFD27A">GOGGLES</T>
        <T x={1520} y={300} t={t} a={at(29, "flashlight")} size={90} font={BIG} color="#FFD27A">FLASHLIGHT</T>
        <T x={960} y={1010} t={t} a={at(29, "door")} size={90} font={BIG} color="#FFF6E6">DOOR</T>
      </g>
    )}
  </Card>
));
// 15 · the hallway, the old woman calling  (197.9 – 209.1)
scene(S(30) - 0.1, (t) => {
  const a = S(30) - 0.1;
  const k = ramp(t, a, a + 6);
  return (
    <>
      <BG id="bg10" t={t} a={a} b={S(32)} z={[1.0, 1.1]} fx={0.65} fy={0.6} />
      <Dust t={t} n={40} wind={0.15} op={0.3} />
      <Stage t={t} actors={[{ gear: GEAR, p: pose({ ...(k < 1 ? sStride((t - a) * 0.8) : {}), x: lerp(380, 900, k), y: 880, s: 0.85, dir: 1, aF: [70, 20], look: 0.7, brow: 0.4, glow: 1 }) }]} />
      <Pop t={t} a={at(30, "help")} style={{ left: 1280, top: 330 }}>
        <div style={{ background: "#FFF8EE", border: "5px solid #22150C", borderRadius: 30, padding: "10px 26px", fontFamily: NOTE, fontSize: 60, color: "#22150C" }}>“Help…!”</div>
      </Pop>
      <Pop t={t} a={at(31, "back")} style={{ left: 300, top: 200 }}>
        <div style={{ fontFamily: NOTE, fontSize: 58, color: "#FFF1DC", textShadow: OUT }}>“I'll come back.”</div>
      </Pop>
    </>
  );
});
// 16 · the buried street, the store  (209.1 – 219.7)
scene(S(32) - 0.1, (t) => {
  const a = S(32) - 0.1;
  const inStore = t > at(32, "store") - 0.15;
  const k = ramp(t, a, at(32, "store"));
  return inStore ? (
    <>
      <BG id="bg12" t={t} a={at(32, "store")} b={S(34)} z={[1.0, 1.22]} fx={0.62} fy={0.45} />
      <Stage t={t} actors={[{ gear: { ...GEAR, beam: -0.1 }, p: pose({ x: 360, y: 860, s: 0.95, dir: 1, aF: [80, 10], look: 0.8, brow: -0.4, glow: 1 }) }]} />
      {t > S(33) && <AbsoluteFill style={{ background: `rgba(0,0,0,${0.25 + 0.1 * Math.sin(t * 25)})` }} />}
    </>
  ) : (
    <>
      <BG id="bg11" t={t} a={a} b={at(32, "store")} z={[1.0, 1.08]} />
      <Dust t={t} n={140} wind={1.2} op={0.5} />
      <Stage t={t} actors={[{ gear: GEAR, p: pose({ ...sStride((t - a) * 0.8), x: lerp(500, 980, k), y: 900, s: 0.8, dir: 1, aF: [70, 20], look: 0.7, brow: 0.6, glow: 1 }) }]} />
    </>
  );
});
// 17 · Omar  (219.7 – 238.3)
const omarTalk = (t: number) => [[S(37), E(37)], [S(39), E(39)], [S(41), E(41)], [at(42, "someone"), E(42)]].some(([a, b]) => t > a && t < b);
const OmarRoom: React.FC<{ t: number; a: number; b: number; bottles?: boolean }> = ({ t, a, b, bottles }) => (
  <>
    <BG id="bg13" t={t} a={a} b={b} z={[1.0, 1.06]} fx={0.55} fy={0.6} />
    <Stage t={t} actors={[
      { kind: "omar", p: pose({ x: 1590, y: 760, s: 0.9, dir: -1, lF: [80, 85], lB: [76, 80], aF: [40, 70], aB: [30, 60], look: 0.5, brow: -0.2, mouth: omarTalk(t) ? (Math.sin(t * 16) > 0 ? 1.6 : 0.4) : 0 }) },
      { gear: { ...GEAR, beam: 0.05 }, p: pose({ x: 330, y: 860, s: 0.95, dir: 1, aF: [70, 20], look: 0.8, brow: 0, glow: 0.6 }) },
    ]} after={bottles && t > at(42, "hands") ? <g><Bottle x={470} y={720} s={0.6} /><Bottle x={510} y={730} s={0.6} /></g> : null} />
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {[[S(35), E(35)], [S(43), E(44)]].some(([x, y]) => t > x && t < y) &&
        Array.from({ length: 12 }, (_, i) => <rect key={i} x={480 + i * 14} y={560 - Math.abs(Math.sin(t * 20 + i)) * 50} width={8} height={Math.abs(Math.sin(t * 20 + i)) * 100} fill="#FFD27A" />)}
    </svg>
  </>
);
scene(S(34) - 0.1, (t) => (
  <>
    <OmarRoom t={t} a={S(34)} b={S(38)} />
    <Pop t={t} a={at(34, "omar")} b={S(35) - 0.2} style={{ left: 1420, top: 330 }}><Big size={90} color="#FFD27A">OMAR</Big></Pop>
    <Pop t={t} a={at(37, "one")} style={{ left: 640, top: 70 }}><Big size={120}>NOT ONE STORM</Big></Pop>
  </>
));
// 18 · card: Sahara → Amazon (NASA)  (238.3 – 257.8)
scene(S(38) - 0.1, (t) => {
  const k = ramp(t, at(39, "sahara"), at(39, "amazon"));
  return (
    <Card bg="#DCEBF5">
      <path d="M1180,260 Q1420,200 1620,280 Q1700,420 1640,600 Q1560,820 1440,900 Q1340,760 1260,600 Q1150,420 1180,260 Z" fill="#E8C78F" stroke="#22150C" strokeWidth={6} />
      <path d="M1210,300 Q1420,250 1600,320 Q1620,420 1500,430 Q1320,430 1230,400 Z" fill="#F2B45A" />
      <text x={1410} y={380} textAnchor="middle" fontFamily={BIG} fontSize={64} fill="#7A3E0C">SAHARA</text>
      <path d="M220,420 Q380,360 520,440 Q600,560 540,720 Q470,880 380,960 Q300,800 260,640 Q200,520 220,420 Z" fill="#7FBF6A" stroke="#22150C" strokeWidth={6} />
      <text x={400} y={600} textAnchor="middle" fontFamily={BIG} fontSize={64} fill="#1F5A26">AMAZON</text>
      <text x={860} y={760} textAnchor="middle" fontFamily={NOTE} fontSize={54} fill="#3C6E9C">Atlantic Ocean</text>
      <path d={`M1240,380 Q860,${180} 480,560`} stroke="#C2410C" strokeWidth={10} fill="none" strokeDasharray="1400" strokeDashoffset={1400 * (1 - k)} strokeLinecap="round" />
      {Array.from({ length: 50 }, (_, i) => {
        const u = ((t * 0.18 + rnd(i)) % 1) * k;
        const x = lerp(1240, 480, u), y = 380 + (180 - 380) * 2 * u * (1 - u) * 2 + (560 - 380) * u * u + (rnd(i * 3) - 0.5) * 50;
        return <circle key={i} cx={x} cy={y} r={4 + rnd(i * 5) * 4} fill="#D97A2B" opacity={0.7} />;
      })}
      <T x={960} y={150} t={t} a={at(39, "nasa")} size={110} font={BIG} color="#B45309">≈ 27.7 MILLION TONS / YEAR</T>
      <T x={960} y={225} t={t} a={at(39, "nasa")} size={46} color="#3A3F4C">of Saharan dust settles on the Amazon · NASA</T>
      <T x={960} y={1010} t={t} a={at(39, "imagine")} size={80} font={BIG} color="#D2302A">NOW IMAGINE IT NEVER STOPS</T>
    </Card>
  );
});
// 19 · card: the city map, Shelter 7  (257.8 – 271.1)
scene(S(40) - 0.1, (t) => {
  const c = ramp(t, at(40, "circles"), at(40, "circles") + 1.2);
  return (
    <Card bg="#EADBB8">
      {Array.from({ length: 9 }, (_, i) => <line key={`h${i}`} x1={0} y1={160 + i * 100} x2={1920} y2={140 + i * 104} stroke="#C9B48C" strokeWidth={10} />)}
      {Array.from({ length: 12 }, (_, i) => <line key={`v${i}`} x1={120 + i * 150} y1={1080} x2={160 + i * 150} y2={300} stroke="#C9B48C" strokeWidth={10} />)}
      <rect x={300} y={560} width={900} height={440} fill="#F08A3C" opacity={0.35} />
      <text x={750} y={800} textAnchor="middle" fontFamily={BIG} fontSize={80} fill="#9A3412" opacity={0.8}>CITY</text>
      <path d="M700,1080 L760,700 L900,420 L1180,230" stroke="#3A2A20" strokeWidth={14} fill="none" />
      <path d="M700,1080 L760,700 L900,420 L1180,230" stroke="#EADBB8" strokeWidth={6} fill="none" strokeDasharray="18 16" />
      <g transform="translate(1250,180)">
        <rect x={-50} y={-70} width={100} height={70} rx={14} fill="#7A4A2A" stroke="#22150C" strokeWidth={5} />
        <path d="M-40,0 L-60,110 M40,0 L60,110 M-50,40 L50,80 M50,40 L-50,80" stroke="#22150C" strokeWidth={6} />
      </g>
      <circle cx={1250} cy={200} r={150} fill="none" stroke="#D2302A" strokeWidth={14} strokeDasharray={942} strokeDashoffset={942 * (1 - c)} strokeLinecap="round" />
      <T x={1460} y={170} t={t} a={at(40, "seven")} size={180} font={BIG} color="#D2302A">7</T>
      <T x={1480} y={440} t={t} a={at(41, "official")} size={58} color="#22150C">not on the official list</T>
      <T x={1250} y={560} t={t} a={at(41, "follow")} size={70} font={BIG} color="#22150C">FOLLOW THE RAIL NORTH ↑</T>
      <T x={1250} y={640} t={t} a={at(41, "hatch")} size={58} color="#22150C">hatch under the water tower</T>
    </Card>
  );
});
// 20 · two bottles, «shelters full»  (271.1 – 286.7)
scene(S(42) - 0.1, (t) => (
  <>
    <OmarRoom t={t} a={S(42)} b={S(46)} bottles />
    {t > at(43, "capacity") && <AbsoluteFill style={{ background: "rgba(120,0,0,0.18)" }} />}
    <Pop t={t} a={at(43, "capacity")} style={{ left: 0, right: 0, top: 80, textAlign: "center" }}><Big size={130} color="#FF4B3B">ALL SHELTERS: FULL</Big></Pop>
    {t > S(44) && t < S(45) && <AbsoluteFill style={{ background: `rgba(255,255,255,${0.08 + 0.08 * Math.sin(t * 90)})` }} />}
  </>
));
// 21 · day seven  (286.7 – 304.9)
scene(S(46) - 0.1, (t) => (
  <>
    <BG id="bg14" t={t} a={S(46)} b={S(49)} z={[1.0, 1.06]} />
    <Stage t={t} actors={[{ p: pose({ x: 960, y: 800, s: 0.95, dir: -1, torso: 10, head: 12, aF: [20, 20], aB: [-10, 20], look: -0.2, brow: -1, mouth: -0.8, eyes: 0.6 }) }]} />
    <Pop t={t} a={S(46)} b={at(46, "radio")} style={{ left: 80, top: 60 }}><Big size={170}>DAY 7</Big></Pop>
    <Pop t={t} a={at(46, "flights")} b={S(47) - 0.2} style={{ left: 80, top: 90 }}><Big size={70} color="#FFD27A">✈ FLIGHTS GROUNDED</Big></Pop>
    <Pop t={t} a={at(46, "farms")} b={S(47) - 0.2} style={{ left: 80, top: 180 }}><Big size={70} color="#FFD27A">🌾 FARMS BURIED</Big></Pop>
    <Pop t={t} a={at(46, "solar")} b={S(47) - 0.2} style={{ left: 80, top: 270 }}><Big size={70} color="#FFD27A">☀ SOLAR CHOKING</Big></Pop>
    <Pop t={t} a={at(47, "gone")} b={S(48) - 0.1} style={{ left: 1300, top: 100 }}><Big size={110} color="#FF4B3B">WATER: 0</Big></Pop>
    <Pop t={t} a={at(48, "mask")} style={{ left: 1240, top: 100 }}><Big size={90}>MASK</Big></Pop>
    <Pop t={t} a={at(48, "goggles")} style={{ left: 1240, top: 200 }}><Big size={90}>GOGGLES</Big></Pop>
    <Pop t={t} a={at(48, "map")} style={{ left: 1240, top: 300 }}><Big size={90} color="#FFD27A">MAP</Big></Pop>
  </>
));
// 22 · the note on her door  (304.9 – 314.2)
scene(S(49) - 0.1, (t) => (
  <>
    <BG id="bg10" t={t} a={S(49)} b={S(51)} z={[1.15, 1.45]} fx={0.08} fy={0.55} />
    <Stage t={t} actors={[{ gear: GEAR, p: pose({ x: 820, y: 880, s: 0.95, dir: -1, aF: t > at(49, "knock") && t < at(49, "answer") ? [100, 30 + 30 * Math.sin(t * 18)] : [40, 30], look: 0.6, glow: 0.8 }) }]} />
    <Pop t={t} a={at(49, "note")} style={{ left: 250, top: 380 }}>
      <div style={{ background: "#FFF6D6", border: "3px solid #8A7B6A", padding: "22px 30px", transform: "rotate(-4deg)", boxShadow: "6px 8px 0 rgba(0,0,0,0.35)", fontFamily: HAND, fontSize: 72, color: "#22150C" }}>Gone to Shelter 7</div>
    </Pop>
  </>
));
// 23 · the rails  (314.2 – 320.5)
scene(S(51) - 0.1, (t) => {
  const a = S(51) - 0.1;
  const k = ramp(t, a, S(52));
  return (
    <>
      <BG id="bg15" t={t} a={a} b={S(52)} z={[1.0, 1.08]} fy={0.45} />
      <Dust t={t} n={120} wind={0.9} op={0.45} fog={0.06} />
      <Stage t={t} actors={[{ gear: GEAR, p: pose({ ...sStride((t - a) * 0.8), x: lerp(1000, 960, k), y: lerp(840, 700, k), s: lerp(0.7, 0.45, k), dir: 1, aF: [60, 20], look: 0.6, glow: 0.8 }) }]} />
    </>
  );
});
// 24 · the lull, the pale sun  (320.5 – 329.7)
scene(S(52) - 0.1, (t) => (
  <>
    <BG id="bg16" t={t} a={S(52)} b={S(54)} z={[1.0, 1.06]} fy={0.3} />
    <Dust t={t} n={20} wind={0.2} op={0.2} />
    <Stage t={t} actors={[{ gear: { mask: true, goggles: false }, p: pose({ x: 960, y: 760, s: 0.65, dir: 1, head: -18, aF: [20, 20], look: 0.2, brow: -0.2, mouth: 0.6, eyes: 1 }) }]} />
  </>
));
// 25 · the second wall  (329.7 – 338.4)
scene(S(54) - 0.1, (t) => (
  <>
    <BG id="bg17" t={t} a={S(54)} b={S(56)} z={[1.0, 1.18]} fy={0.4} shake={t > S(55) ? 4 : 1} />
    <Dust t={t} n={160} wind={1.6} op={0.55} />
    <Stage t={t} actors={[{ gear: { mask: true, goggles: true }, p: pose({ x: 960, y: 820, s: 0.95, dir: t > at(55, "turn") ? -1 : 1, torso: -4, aF: [40, 90], aB: [50, 100], look: -0.6, brow: -1, mouth: 2, eyes: 1 }) }]} />
    <Pop t={t} a={at(54, "second")} b={S(55) - 0.1} style={{ left: 0, right: 0, top: 70, textAlign: "center" }}><Big size={110} color="#FF4B3B">“SECOND DUST FRONT APPROACHING”</Big></Pop>
    <Pop t={t} a={at(55, "taller")} style={{ left: 120, top: 80 }}><Big size={130}>TALLER.</Big></Pop>
    <Pop t={t} a={at(55, "darker")} style={{ left: 120, top: 210 }}><Big size={130} color="#FFB06B">DARKER.</Big></Pop>
  </>
));
// 26 · blind: following the rail by touch  (338.4 – 357.0)
scene(S(56) - 0.1, (t) => {
  const a = S(56) - 0.1;
  const crawl = t > at(57, "knees");
  const k = clamp((t - at(57, "knees")) / 14);
  const fog = 0.18 + 0.22 * ramp(t, a, a + 2);
  return (
    <>
      <BG id="bg15" t={t} a={a} b={S(59)} z={[1.2, 1.35]} fy={0.85} />
      <Stage t={t} actors={[{ gear: GEAR, p: crawl
        ? pose({ x: lerp(760, 1080, k), y: 900, s: 0.9, dir: 1, torso: 70 + 4 * Math.sin(t * 4), lF: [70, 110 + 15 * Math.sin(t * 4)], lB: [40, 120 - 15 * Math.sin(t * 4)], aF: [120 + 10 * Math.sin(t * 4), 10], aB: [100 - 10 * Math.sin(t * 4), 20], look: 0.6, brow: 1, glow: 0.7 })
        : pose({ ...sStride((t - a) * 1.6, 1), x: lerp(600, 760, ramp(t, a, at(57, "knees"))), y: 860, s: 0.9, dir: 1, aF: [30, 90], look: 0.8, brow: -1, mouth: 2, glow: 0.7 }) }]} />
      <Dust t={t} n={240} wind={2.4} op={0.7} fog={fog} />
      <Dark x={lerp(900, 1220, k)} y={800} r={620} amount={0.45} id="d26" col="#3A1A08" />
      {t > at(58, "hits") && t < at(58, "hits") + 0.12 && <AbsoluteFill style={{ background: "rgba(255,230,190,0.5)" }} />}
    </>
  );
});
// 27 · the tower, the hatch, the dig  (357.0 – 375.5)
scene(S(59) - 0.1, (t) => {
  const pound = t > at(61, "pound") && t < S(62) ? Math.abs(Math.sin(t * 7)) : 0;
  const fall = ramp(t, at(63, "fall"), at(63, "fall") + 0.5);
  return (
    <>
      <BG id="bg18" t={t} a={S(59)} b={S(63)} z={[1.0, 1.15]} fx={0.72} fy={0.75} shake={pound * 3} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <text x={1268} y={798} textAnchor="middle" fontFamily={HAND} fontSize={88} fill="#FFF1DC" opacity={ramp(t, at(60, "seven"), at(60, "seven") + 0.4)} transform="rotate(-3 1268 770)" style={{ filter: "drop-shadow(0 0 4px rgba(0,0,0,0.6))" }}>7</text>
      </svg>
      <Dust t={t} n={160} wind={1.4} op={0.5} fog={0.12} />
      <Stage t={t} actors={[{ gear: GEAR, opacity: 1 - fall, p: pose({ x: 880, y: lerp(820, 900, fall), s: 0.9, dir: 1, torso: 45, lF: [70, 100], lB: [30, 90], aF: [110 - 60 * pound, 20 + 40 * pound], aB: [90 + 20 * Math.sin(t * 6), 30], look: 0.8, brow: 1, mouth: t > S(62) ? 2 : -0.3, glow: 0.6 }) }]} />
      {t > at(63, "slam") && <AbsoluteFill style={{ background: `rgba(0,0,0,${ramp(t, at(63, "slam"), at(63, "slam") + 0.15)})` }} />}
    </>
  );
});
// 28 · inside Shelter 7  (375.5 – 388.2)
scene(S(64) - 0.1, (t) => {
  const people: Actor[] = [
    [250, 900, 0.75, 1, "#3E5C9A"], [520, 860, 0.6, 1, null], [700, 830, 0.5, -1, "#8A4B2E"], [1220, 830, 0.5, 1, "#2F7A5B"], [1480, 870, 0.62, -1, null], [1700, 920, 0.78, -1, "#6B3E8C"],
  ].map(([x, y, s, dir, hat], i) => ({ kind: "person" as Kind, hat: (hat as string) || undefined, p: pose({ x: x as number, y: y as number, s: s as number, dir: dir as 1 | -1, lF: [80, 85], lB: [76, 80], aF: [40, 70], aB: [30, 60], look: 0.4, eyes: i % 2 ? 0.4 : 1, mouth: 0.2 }) }));
  const elder: Actor = { kind: "elder", p: pose({ x: 1090, y: 860, s: 0.7, dir: -1, lF: [80, 85], lB: [76, 80], aF: [40, 70], look: 0.3, mouth: t > S(65) ? 1 : 0, head: t > S(65) ? -6 : 8 }) };
  const me: Actor = { gear: { mask: false, goggles: false }, p: pose({ x: 960, y: 960, s: 1.0, dir: 1, aF: [20, 20], look: 0.5, brow: -0.2, mouth: t > E(65) - 1.5 ? 1 : 0.3 }) };
  return (
    <>
      <BG id="bg19" t={t} a={S(64)} b={S(66)} z={[1.0, 1.06]} />
      <Stage t={t} actors={[...people, elder, me]} />
      <Pop t={t} a={at(65, "hoped")} style={{ left: 1150, top: 470 }}>
        <div style={{ background: "#FFF8EE", border: "5px solid #22150C", borderRadius: 30, padding: "10px 24px", fontFamily: NOTE, fontSize: 46, color: "#22150C" }}>“I hoped you'd find my note.”</div>
      </Pop>
      <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - ramp(t, S(64) - 0.1, S(64) + 0.8)})` }} />
    </>
  );
});
// 29 · weeks later: the city under sand  (388.2 – 414.8)
scene(S(66) - 0.1, (t) => (
  <>
    <BG id="bg20" t={t} a={S(66)} b={S(70)} z={[1.12, 1.0]} fx={0.6} fy={0.5} />
    <Dust t={t} n={30} wind={0.25} op={0.25} />
    <Stage t={t} actors={[{ p: pose({ x: 560, y: 770, s: 0.8, dir: 1, aF: [10, 10], look: 0.7, brow: -0.3, mouth: -0.2 }) }]} />
    <Pop t={t} a={S(66)} b={S(67)} style={{ left: 720, top: 80 }}><Big size={150}>WEEKS LATER</Big></Pop>
  </>
));
// 30 · the radio: Shelter Three, Sam  (414.8 – 431.6)
scene(S(70) - 0.1, (t) => {
  const talk = t > S(71) && t < E(71);
  const dead = t > at(73, "nothing");
  return (
    <>
      <BG id="bg19" t={t} a={S(70)} b={S(74)} z={[1.15, 1.6]} fx={0.88} fy={0.55} dim={dead ? 0.55 : 0} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {!dead && Array.from({ length: 22 }, (_, i) => {
          const h = talk ? Math.abs(Math.sin(t * 16 + i * 0.7)) * 140 + 10 : 8 + rnd(Math.floor(t * 20) + i) * 30;
          return <rect key={i} x={520 + i * 40} y={540 - h / 2} width={22} height={h} rx={8} fill={talk ? "#7CF0C5" : "#FFD27A"} opacity={0.85} />;
        })}
      </svg>
      <Pop t={t} a={at(70, "shelter")} b={S(71) - 0.1} style={{ left: 0, right: 0, top: 90, textAlign: "center" }}><Big size={140} color="#FFD27A">SHELTER 3</Big></Pop>
      {talk && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", fontFamily: NOTE, fontSize: 64, color: "#E9FFF6", textShadow: OUT }}>
          {["If anyone can hear me...", "I'm still alive...", "but something is wrong here."].filter((_, i) => t > [at(71, "anyone"), at(71, "still"), at(71, "something")][i] - 0.1).join(" ")}
        </div>
      )}
      <Pop t={t} a={S(72)} b={S(73)} style={{ left: 0, right: 0, top: 90, textAlign: "center" }}><Big size={170} color="#7CF0C5">SAM</Big></Pop>
      {t > S(73) && t < at(73, "nothing") && <AbsoluteFill style={{ background: `rgba(255,255,255,${0.1 + 0.1 * Math.sin(t * 90)})` }} />}
    </>
  );
});
// 31 · end card  (431.6 – end)
scene(S(74) - 0.1, (t) => (
  <>
    <BG id="bg20" t={t} a={S(74)} b={DUR} z={[1.0, 1.05]} dim={0.45} />
    <Dust t={t} n={30} wind={0.25} op={0.25} />
    <Pop t={t} a={S(74) + 0.2} style={{ left: 0, right: 0, top: 300, textAlign: "center" }}><Big size={170}>LANTERN LOG</Big></Pop>
    <Pop t={t} a={at(74, "orange")} style={{ left: 0, right: 0, top: 500, textAlign: "center" }}><Big size={90} color="#FFD27A">WHERE WOULD YOU GO?</Big></Pop>
    <Pop t={t} a={at(74, "night")} style={{ left: 0, right: 0, top: 640, textAlign: "center" }}><div style={{ fontFamily: NOTE, fontSize: 70, color: "#FFF1DC", textShadow: OUT }}>Night 3 · Shelter Three</div></Pop>
    {t > DUR - 1 && <AbsoluteFill style={{ background: "#000", opacity: t - (DUR - 1) }} />}
  </>
));

export const Episode02: React.FC<{ times?: number[] }> = ({ times }) => {
  useFonts();
  const frame = useCurrentFrame();
  const t = times ? times[Math.min(frame, times.length - 1)] : frame / FPS;
  let cur = sc[0];
  for (const s of sc) if (t >= s.a) cur = s;
  return <AbsoluteFill style={{ background: "#000" }}>{cur.render(t)}</AbsoluteFill>;
};

export const LOOK07 = [2, 6.5, 12, 17, 22, 30, 38, 44, 50, 57, 64, 74, 80, 86, 93, 104, 113, 122, 127, 130, 136, 146, 152, 156, 163, 170, 176, 186, 196, 202, 207, 212, 217, 223, 236, 245, 254, 261, 268, 274, 280, 290, 297, 303, 310, 317, 325, 332, 337, 340, 350, 359, 368, 372, 379, 385, 395, 407, 418, 425, 429, 435];
export const Episode02Compositions: React.FC = () => (
  <>
    <Composition id="LL-Ep02" component={Episode02} durationInFrames={FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{}} />
    <Composition id="LL-Ep02-Look" component={Episode02} durationInFrames={LOOK07.length} fps={FPS} width={1920} height={1080} defaultProps={{ times: LOOK07 }} />
  </>
);

/** YouTube thumbnail 1280×720 in the reference channel's layout: huge stacked title left, the masked mascot right */
export const Thumb02: React.FC = () => {
  useFonts();
  const stroke = "0 0 4px #1a0802, 8px 10px 0 #1a0802, -4px -4px 0 #1a0802, 4px -4px 0 #1a0802, -4px 4px 0 #1a0802, 4px 4px 0 #1a0802";
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img src={staticFile("v07/bg/bg17.png")} style={{ position: "absolute", width: 1460, height: 822, left: -90, top: -60, objectFit: "cover", maxWidth: "none", filter: "saturate(1.3) contrast(1.15)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(30,8,0,0.75) 0%, rgba(30,8,0,0.35) 45%, rgba(30,8,0,0) 62%)" }} />
      <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
        <MascotDefs />
        <Stick p={pose({ x: 980, y: 520, s: 1.15, dir: -1, torso: -8, aF: [70, 40], aB: [50, 100], look: -0.9, head: 6, brow: -1, mouth: 2, eyes: 1, glow: 1.2 })} t={1} gear={{ goggles: true, torch: true, beam: 0.2 }} />
      </svg>
      <div style={{ position: "absolute", left: 40, top: 20, fontFamily: BIG, lineHeight: 0.86, textShadow: stroke }}>
        <div style={{ fontSize: 270, color: "#FFFFFF" }}>NO SUN</div>
        <div style={{ fontSize: 170, color: "#FFC531" }}>FOR 7</div>
        <div style={{ fontSize: 170, color: "#FFC531" }}>DAYS</div>
      </div>
    </AbsoluteFill>
  );
};
export const Thumb02Compositions: React.FC = () => <Composition id="LL-Ep02-Thumb" component={Thumb02} durationInFrames={1} fps={30} width={1280} height={720} />;
