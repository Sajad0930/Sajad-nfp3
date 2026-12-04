// Lantern Log · Ep.1 «The Last Train Stopped at -40°» — ChatGPT backgrounds (public/v06/bg/bgNN.png, no people)
// + the mascot and passengers animated in code + white explainer cards + headcounts. Every cue sits on a word of vo.json.
import React from "react";
import { AbsoluteFill, Composition, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { MascotDefs, Stick, S_REST, sStride, type Kind, type SPose } from "./mascot";
import VO from "./vo.json";

const FPS = 30;
const DUR = VO.total;
const FRAMES = Math.round(DUR * FPS);
type W = { w: string; s: number; e: number; line: number };
const WORDS = VO.words as W[];
const S = (n: number) => VO.segs.find((s) => s.n === n)!.start;
const at = (line: number, txt: string, k = 0) => WORDS.filter((w) => w.line === line && w.w.toLowerCase().includes(txt.toLowerCase()))[k].s;

const HAND = "LLHand", BIG = "LLBig", NOTE = "LLNote";
const useFonts = () => {
  const [h] = React.useState(() => delayRender("v06 fonts"));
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
const pose = (p: Partial<SPose>): SPose => ({ ...S_REST, ...p });

// ───────────────────────────── building blocks
const BG: React.FC<{ id: string; t: number; a: number; b: number; z?: [number, number]; fx?: number; fy?: number; dim?: number }> = ({ id, t, a, b, z = [1.0, 1.06], fx = 0.5, fy = 0.5, dim = 0 }) => {
  const k = ramp(t, a, b);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile(`v06/bg/${id}.png`)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", maxWidth: "none", transform: `scale(${lerp(z[0], z[1], k)})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }} />
      {dim > 0 && <AbsoluteFill style={{ background: `rgba(2,4,14,${dim})` }} />}
    </AbsoluteFill>
  );
};
const Snow: React.FC<{ t: number; n?: number; wind?: number; size?: number; op?: number }> = ({ t, n = 120, wind = 0.15, size = 1, op = 0.85 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: n }, (_, i) => {
      const sp = 60 + rnd(i * 3) * 90;
      const y = ((rnd(i) * 1200 + t * sp) % 1200) - 60;
      const x = (((rnd(i * 7) * 2200 - t * sp * wind * 6 + Math.sin(t + i) * 12) % 2200) + 2200) % 2200 - 140;
      const r = (1.5 + rnd(i * 11) * 3) * size;
      return wind > 0.6 ? <line key={i} x1={x} y1={y} x2={x + 26 * size} y2={y - 6 * size} stroke="#EAF0FF" strokeWidth={r} opacity={op} strokeLinecap="round" /> : <circle key={i} cx={x} cy={y} r={r} fill="#EAF0FF" opacity={op} />;
    })}
  </svg>
);
type Actor = { p: SPose; kind?: Kind; hat?: string; opacity?: number };
const Stage: React.FC<{ t: number; actors: Actor[]; children?: React.ReactNode }> = ({ t, actors, children }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    <MascotDefs />
    {children}
    {[...actors].sort((a, b) => a.p.y - b.p.y).map((a, i) => <Stick key={i} p={a.p} t={t} kind={a.kind} hat={a.hat} opacity={a.opacity} />)}
  </svg>
);
/** darkness with a warm hole around a lantern */
const Dark: React.FC<{ x: number; y: number; r: number; amount: number; id: string }> = ({ x, y, r, amount, id }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <radialGradient id={id} cx={x} cy={y} r={r} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#000" stopOpacity={0} />
        <stop offset="0.55" stopColor="#000" stopOpacity={amount * 0.35} />
        <stop offset="1" stopColor="#000" stopOpacity={amount} />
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
const OUT = "0 0 2px #0a0f22, 3px 4px 0 #0a0f22, -2px -2px 0 #0a0f22, 2px -2px 0 #0a0f22, -2px 2px 0 #0a0f22";
const Card: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: "#F7F6F2" }}>
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <MascotDefs />
      {children}
    </svg>
  </AbsoluteFill>
);
const T: React.FC<{ x: number; y: number; t: number; a: number; size?: number; color?: string; font?: string; anchor?: "start" | "middle" | "end"; children: React.ReactNode }> = ({ x, y, t, a, size = 64, color = "#1A1A22", font = NOTE, anchor = "middle", children }) =>
  t < a ? null : (
    <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={size} fill={color} opacity={ramp(t, a, a + 0.25)}>
      {children}
    </text>
  );

// ───────────────────────────── scenes
const sc: { a: number; render: (t: number) => React.ReactNode }[] = [];
const scene = (a: number, render: (t: number) => React.ReactNode) => sc.push({ a, render });

// 1 · the stopped train  (0 – 16.2)
scene(0, (t) => (
  <>
    <BG id="bg01" t={t} a={0} b={16} z={[1.0, 1.08]} fx={0.3} fy={0.75} />
    <Snow t={t} n={110} />
    <Stage t={t} actors={[{ p: pose({ x: 330, y: 860, s: 0.85, aF: [40, 60], look: 0.7, head: -4, brow: -0.3, glow: 0.9 }) }]} />
    <Pop t={t} a={1.2} b={7.4} style={{ left: 640, top: 90 }}>
      <div style={{ fontFamily: BIG, fontSize: 190, color: "#fff", textShadow: OUT, lineHeight: 1 }}>-40°</div>
    </Pop>
    <Pop t={t} a={4.2} b={7.4} style={{ left: 980, top: 130 }}>
      <div style={{ fontFamily: BIG, fontSize: 88, color: "#FFC768", textShadow: OUT, lineHeight: 1.1 }}>
        -40°C = -40°F
      </div>
    </Pop>
  </>
));
// 2 · inside the car, the conductor, the cold  (16.2 – 32.6)
scene(S(3) - 0.1, (t) => {
  const a = S(3) - 0.1;
  const k = clamp((t - a) / 8);
  const cond: Actor = { kind: "conductor", p: pose({ ...sStride((t - a) * 0.9), x: lerp(930, 640, k), y: lerp(720, 1000, k), s: lerp(0.6, 1.0, k), dir: 1, look: 0.2, brow: 0, mouth: t > S(3) && t < S(3) + 7 ? (Math.sin(t * 18) > 0 ? 1.6 : 0.3) : 0, lantern: null }), opacity: 1 - ramp(t, a + 8.5, a + 9.3) };
  const me: Actor = { p: pose({ x: 1360, y: 1010, s: 0.95, dir: -1, aF: [20, 60], look: 0.5, brow: t > S(4) ? -0.8 : -0.2, mouth: t > S(4) ? -0.8 : 0, glow: 0.8 }) };
  const breath = t > S(5) && t < S(6) ? ((t - S(5)) % 1.4) / 1.4 : -1;
  return (
    <>
      <BG id="bg02" t={t} a={a} b={S(6)} z={[1.0, 1.06]} />
      <Stage t={t} actors={[cond, me]}>
        {breath >= 0 && <ellipse cx={1290 - breath * 60} cy={735 - breath * 30} rx={18 + breath * 40} ry={10 + breath * 18} fill="#F4F7FF" opacity={0.7 * (1 - breath)} />}
      </Stage>
      <Pop t={t} a={at(4, "fourteen")} b={S(5) - 0.3} style={{ left: 0, right: 0, top: 120, textAlign: "center" }}>
        <div style={{ fontFamily: BIG, fontSize: 150, color: "#fff", textShadow: OUT }}>14 HOURS TO SUNRISE</div>
      </Pop>
    </>
  );
});
// 3 · card: 46 people, 6 cars  (32.6 – 40.0)
scene(S(6) - 0.1, (t) => {
  const a = S(6) - 0.1;
  return (
    <Card>
      <T x={960} y={190} t={t} a={at(6, "forty-six")} size={96}>46 people</T>
      <T x={960} y={300} t={t} a={at(6, "six", 1)} size={72} color="#C7302B">6 cars</T>
      {[0, 1, 2, 3, 4, 5].map((c) => (
        <g key={c} opacity={ramp(t, a + 0.2 + c * 0.12, a + 0.5 + c * 0.12)}>
          <rect x={150 + c * 280} y={470} width={250} height={150} rx={18} fill={t > at(6, "too") ? "#DDE8FA" : "#fff"} stroke="#1A1A22" strokeWidth={6} />
          {[0, 1].map((w) => <circle key={w} cx={190 + c * 280 + w * 170} cy={640} r={20} fill="#fff" stroke="#1A1A22" strokeWidth={6} />)}
          {Array.from({ length: c === 2 ? 9 : 7 + (c % 2) }, (_, i) => (
            <circle key={i} cx={180 + c * 280 + rnd(c * 13 + i) * 190} cy={500 + rnd(c * 7 + i * 3) * 90} r={10} fill="#C7302B" />
          ))}
        </g>
      ))}
      <T x={960} y={820} t={t} a={at(6, "too")} size={80} color="#2D5BB8">too many to keep warm</T>
    </Card>
  );
});
// 4 · the rules on the frosted window  (40.0 – 55.0)
const RULES: [string, number][] = [];
scene(S(7) - 0.1, (t) => {
  const a = S(7) - 0.1;
  if (!RULES.length) RULES.push(["Rule 1: Nobody goes outside alone.", at(8, "one")], ["Rule 2: Everyone sleeps in one car.", at(8, "two")], ["Rule 3: Count everyone, every hour.", at(8, "three")]);
  return (
    <>
      <BG id="bg03" t={t} a={a} b={S(9)} z={[1.0, 1.05]} fy={0.35} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          {RULES.map(([, s], i) => (
            <clipPath key={i} id={`rule${i}`}>
              <rect x={330} y={170 + i * 120} width={1300 * ramp(t, s - 0.3, s + 1.3)} height={120} />
            </clipPath>
          ))}
        </defs>
        {RULES.map(([txt], i) => (
          <text key={i} x={340} y={255 + i * 120} fontFamily={HAND} fontSize={88} fill="#F3F7FF" opacity={0.92} clipPath={`url(#rule${i})`} style={{ filter: "drop-shadow(0 0 6px rgba(200,220,255,0.6))" }}>
            {txt}
          </text>
        ))}
      </svg>
    </>
  );
});
// 5 · card: body heat  (55.0 – 67.5)
scene(S(9) - 0.1, (t) => (
  <Card>
    <T x={960} y={150} t={t} a={S(9)} size={84}>Why rule 2 matters</T>
    <g opacity={ramp(t, at(9, "resting"), at(9, "resting") + 0.3)}>
      <Stick p={pose({ x: 360, y: 640, s: 0.8, lantern: null, look: 0.3, mouth: 0.5 })} kind="person" />
      <circle cx={360} cy={480} r={170} fill="none" stroke="#FF9F3A" strokeWidth={6} strokeDasharray="14 14" opacity={0.7} />
    </g>
    <T x={360} y={880} t={t} a={at(9, "hundred")} size={92} color="#E26A10">≈ 100 W</T>
    <g opacity={ramp(t, at(9, "forty-six"), at(9, "forty-six") + 0.4)}>
      {Array.from({ length: 46 }, (_, i) => (
        <g key={i} transform={`translate(${760 + (i % 10) * 46},${360 + Math.floor(i / 10) * 70})`}>
          <circle cx={0} cy={0} r={14} fill="#fff" stroke="#1A1A22" strokeWidth={4} />
          <line x1={0} y1={14} x2={0} y2={40} stroke="#1A1A22" strokeWidth={4} />
        </g>
      ))}
    </g>
    <T x={980} y={800} t={t} a={at(9, "five")} size={92} color="#E26A10">× 46 ≈ 4,600 W</T>
    <g opacity={ramp(t, at(9, "four"), at(9, "four") + 0.3)}>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${1400 + (i % 2) * 190},${380 + Math.floor(i / 2) * 200})`}>
          <rect x={0} y={0} width={150} height={130} rx={16} fill="#fff" stroke="#1A1A22" strokeWidth={6} />
          {[0, 1, 2, 3].map((b) => <line key={b} x1={26 + b * 32} y1={24} x2={26 + b * 32} y2={106} stroke="#FF8A2A" strokeWidth={10} strokeLinecap="round" />)}
        </g>
      ))}
    </g>
    <T x={1590} y={880} t={t} a={at(9, "four")} size={72}>= 4 space heaters</T>
  </Card>
));
// 6 · the dining car shelter  (67.5 – 76.4) and again for the lantern (89.4 – 94.7)
const CROWD: Actor[] = [
  [330, 960, 0.75, 1, "#3E5C9A"], [600, 900, 0.62, 1, null], [760, 860, 0.52, -1, "#8A4B2E"], [1130, 860, 0.52, -1, null], [1300, 910, 0.64, -1, "#2F7A5B"],
  [520, 1060, 0.85, 1, null], [1560, 1050, 0.82, -1, "#6B3E8C"], [940, 830, 0.44, 1, null],
].map(([x, y, s, dir, hat], i) => ({
  kind: "person" as Kind,
  hat: (hat as string) || undefined,
  p: pose({ x: x as number, y: y as number, s: s as number, dir: dir as 1 | -1, lF: [80, 85], lB: [76, 80], aF: [40, 70], aB: [30, 60], lantern: null, look: 0.4, eyes: i % 3 === 0 ? 0.3 : 1, mouth: 0.3 }),
}));
const Dining: React.FC<{ t: number; a: number; b: number; lift: boolean }> = ({ t, a, b, lift }) => (
  <>
    <BG id="bg04" t={t} a={a} b={b} z={[1.0, 1.05]} fy={0.7} />
    {/* the stove in the picture is put out: no fire in a sealed car */}
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="stoveOut">
          <stop offset="0" stopColor="#0B1126" stopOpacity="0.92" />
          <stop offset="1" stopColor="#0B1126" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={1236} cy={520} rx={120} ry={110} fill="url(#stoveOut)" />
    </svg>
    <Stage t={t} actors={[...CROWD, { p: pose({ x: 1010, y: 1040, s: 0.9, dir: -1, aF: lift ? [120, -10] : [30, 70], look: 0.4, brow: 0.3, mouth: 0.4, glow: 1.1 }) }]} />
  </>
);
scene(S(10) - 0.1, (t) => <Dining t={t} a={S(10) - 0.1} b={S(11)} lift={false} />);
// 7 · card: carbon monoxide  (76.4 – 89.4)
scene(S(11) - 0.1, (t) => (
  <Card>
    <g transform="translate(420,520)" opacity={ramp(t, S(11), S(11) + 0.3)}>
      <rect x={-110} y={40} width={220} height={60} rx={12} fill="#9AA3B5" stroke="#1A1A22" strokeWidth={6} />
      <rect x={-70} y={10} width={140} height={34} rx={8} fill="#5B6478" stroke="#1A1A22" strokeWidth={6} />
      <path d={`M-30,10 Q-40,-60 0,-${100 + Math.sin(t * 9) * 8} Q40,-60 30,10 Z`} fill="#FF8A2A" stroke="#1A1A22" strokeWidth={5} />
      {t > at(11, "stop") && <path d="M-170,-170 L170,170 M170,-170 L-170,170" stroke="#D2302A" strokeWidth={26} strokeLinecap="round" opacity={ramp(t, at(11, "stop"), at(11, "stop") + 0.2)} />}
    </g>
    <T x={420} y={820} t={t} a={at(11, "camping")} size={72}>camping stove</T>
    <g opacity={ramp(t, at(11, "carbon"), at(11, "carbon") + 0.4)} transform="translate(1260,380)">
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-160 + i * 80} cy={Math.sin(i * 1.7) * 30} r={90} fill="#C9CCD4" opacity={0.75} />)}
      <text x={0} y={30} textAnchor="middle" fontFamily={BIG} fontSize={150} fill="#3A3F4C">CO</text>
    </g>
    <T x={1260} y={620} t={t} a={at(11, "carbon")} size={64} color="#3A3F4C">carbon monoxide</T>
    <T x={1260} y={730} t={t} a={at(11, "see")} size={60} color="#D2302A">can't see it</T>
    <T x={1260} y={810} t={t} a={at(11, "smell")} size={60} color="#D2302A">can't smell it</T>
    <T x={1260} y={900} t={t} a={at(11, "asleep")} size={60} color="#D2302A">you just fall asleep</T>
  </Card>
));
scene(S(12) - 0.1, (t) => (
  <>
    <Dining t={t} a={S(12) - 0.1} b={S(13)} lift={t > at(12, "lantern") - 0.3} />
    <Pop t={t} a={at(12, "battery")} style={{ left: 1430, top: 110 }}>
      <div style={{ fontFamily: BIG, fontSize: 96, color: "#9BF59B", textShadow: OUT }}>BATTERY ✓</div>
    </Pop>
    <Pop t={t} a={at(12, "fire")} style={{ left: 1430, top: 220 }}>
      <div style={{ fontFamily: BIG, fontSize: 96, color: "#FF6B5B", textShadow: OUT }}>FIRE ✗</div>
    </Pop>
  </>
));
// 8 · the farmhouse lights  (94.7 – 104.4)
scene(S(13) - 0.1, (t) => (
  <>
    <BG id="bg05" t={t} a={S(13) - 0.1} b={S(14)} z={[1.0, 1.14]} fx={0.64} fy={0.5} />
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {t > at(13, "two") && (
        <g opacity={ramp(t, at(13, "two"), at(13, "two") + 0.4)}>
          <path d="M420,930 Q900,720 1250,560" stroke="#FFD27A" strokeWidth={7} strokeDasharray="20 18" fill="none" />
          <text x={820} y={720} fontFamily={BIG} fontSize={110} fill="#fff" style={{ filter: "drop-shadow(3px 4px 0 #0a0f22)" }}>2 KM</text>
        </g>
      )}
    </svg>
  </>
));
// 9 · card: frostbite vs the walk  (104.4 – 114.4)
scene(S(14) - 0.1, (t) => (
  <Card>
    <g transform="translate(330,250)" opacity={ramp(t, at(14, "thermometer"), at(14, "thermometer") + 0.3)}>
      <rect x={-30} y={0} width={60} height={460} rx={30} fill="#fff" stroke="#1A1A22" strokeWidth={7} />
      <circle cx={0} cy={500} r={62} fill="#2D5BB8" stroke="#1A1A22" strokeWidth={7} />
      <rect x={-14} y={380} width={28} height={130} fill="#2D5BB8" />
      {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={30} y1={40 + i * 70} x2={54} y2={40 + i * 70} stroke="#1A1A22" strokeWidth={5} />)}
      <text x={0} y={-30} textAnchor="middle" fontFamily={BIG} fontSize={96} fill="#2D5BB8">-40°</text>
      {[0, 1, 2].map((i) => <path key={i} d={`M120,${160 + i * 70} q60,-20 120,0 t120,0`} stroke="#7FA3E0" strokeWidth={8} fill="none" strokeLinecap="round" opacity={ramp(t, at(14, "wind"), at(14, "wind") + 0.3)} transform={`translate(${((t * 80 + i * 40) % 60) - 30},0)`} />)}
    </g>
    <T x={1180} y={360} t={t} a={at(14, "skin")} size={64}>bare skin freezes in</T>
    <g opacity={ramp(t, at(14, "ten"), at(14, "ten") + 0.3)}>
      <rect x={860} y={400} width={120 * ramp(t, at(14, "ten"), at(14, "ten") + 0.6)} height={70} rx={12} fill="#D2302A" />
      <text x={1000} y={455} fontFamily={BIG} fontSize={64} fill="#D2302A">&lt; 10 MIN</text>
    </g>
    <T x={1180} y={620} t={t} a={at(14, "two")} size={64}>2 km in deep snow takes</T>
    <g opacity={ramp(t, at(14, "hour"), at(14, "hour") + 0.3)}>
      <rect x={860} y={660} width={720 * ramp(t, at(14, "hour"), at(14, "hour") + 1)} height={70} rx={12} fill="#2D5BB8" />
      <text x={1600} y={715} fontFamily={BIG} fontSize={64} fill="#2D5BB8">60 MIN</text>
    </g>
  </Card>
));
// 10 · he sits back down  (114.4 – 118.0)
scene(S(15) - 0.1, (t) => {
  const a = S(15) - 0.1;
  const sit = ramp(t, a + 0.6, a + 1.6);
  return (
    <>
      <BG id="bg02" t={t} a={a} b={S(16)} z={[1.06, 1.1]} />
      <Stage t={t} actors={[
        { kind: "person", hat: "#3E5C9A", p: pose({ x: 640, y: lerp(980, 1010, sit), s: 0.95, dir: 1, lF: [lerp(4, 80, sit), lerp(3, 85, sit)], lB: [lerp(-4, 76, sit), lerp(3, 80, sit)], aF: [10, 10], lantern: null, look: 0.3, brow: -0.4, mouth: -0.4 }) },
        { p: pose({ x: 1300, y: 1010, s: 0.95, dir: -1, aF: [30, 60], look: 0.5, brow: 0.4, glow: 0.9 }) },
      ]} />
    </>
  );
});
// 11 · the headcount: 45  (118.0 – 125.6)
const Count: React.FC<{ t: number; n: string; a: number; color?: string; sub?: string; subA?: number }> = ({ t, n, a, color = "#fff", sub, subA = 0 }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #18264F, #060A1A 75%)" }}>
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <MascotDefs />
      <Stick p={pose({ x: 300, y: 1000, s: 0.75, aF: [60, 40], look: 0.6, brow: -0.5, glow: 0.9 })} t={t} />
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", fontFamily: BIG, fontSize: 420, lineHeight: 1, color, textShadow: "8px 10px 0 #02040c", opacity: ramp(t, a, a + 0.2), transform: `scale(${1.25 - 0.25 * ramp(t, a, a + 0.25)})` }}>{n}</div>
    {sub && t > subA && <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center", fontFamily: NOTE, fontSize: 70, color: "#C8D4F5", opacity: ramp(t, subA, subA + 0.3) }}>{sub}</div>}
  </AbsoluteFill>
);
scene(S(16) - 0.1, (t) => <Count t={t} n="45" a={at(16, "forty")} color={t > S(17) ? "#FF6B5B" : "#fff"} sub={t > S(17) ? "…again" : "hour 9 · the count"} subA={t > S(17) ? at(17, "again") : S(16)} />);
// 12 · car four is empty of her  (125.6 – 132.3)
scene(S(18) - 0.1, (t) => <BG id="bg07" t={t} a={S(18) - 0.1} b={S(19)} z={[1.0, 1.1]} fx={0.7} fy={0.6} />);
// 13 · the rope, the blizzard  (132.3 – 142.8)
scene(S(19) - 0.1, (t) => {
  const a = S(19) - 0.1;
  const k = clamp((t - (at(19, "step") - 0.2)) / 5.5);
  const x = lerp(360, 1240, k);
  const me = pose({ ...sStride((t - a) * 0.8), x, y: lerp(870, 930, k), s: 0.8, torso: 18, aF: [70, 30], look: 0.8, brow: 0.8, mouth: -0.3, glow: 1 });
  const wrist: [number, number] = [x - 40, me.y - 150];
  return (
    <>
      <BG id="bg06" t={t} a={a} b={S(20)} z={[1.0, 1.05]} fy={0.7} />
      <Stage t={t} actors={t > at(19, "step") - 0.3 ? [{ p: me }] : []}>
        {t > at(19, "rope") && <path d={`M300,560 Q${(300 + wrist[0]) / 2},${Math.max(560, wrist[1]) + 60} ${wrist[0]},${wrist[1]}`} stroke="#C99A5B" strokeWidth={7} fill="none" opacity={ramp(t, at(19, "rope"), at(19, "rope") + 0.3)} />}
      </Stage>
      <Snow t={t} n={220} wind={1} size={1.3} op={0.75} />
    </>
  );
});
// 14 · the lantern finds her  (142.8 – 153.5)
scene(S(20) - 0.1, (t) => {
  const a = S(20) - 0.1;
  const inK = ramp(t, a, at(20, "finds"));
  const back = ramp(t, at(20, "carry"), at(20, "carry") + 3);
  const mx = lerp(lerp(150, 760, inK), 200, back);
  const walking = (t < at(20, "finds")) || t > at(20, "carry");
  const me = pose({ ...(walking ? sStride((t - a) * 0.9) : {}), x: mx, y: 990, s: 0.95, dir: back > 0 ? -1 : 1, aF: walking ? [60, 40] : [110, 0], look: 0.8, brow: -0.2, glow: 1.2 });
  const girlOn = t > at(20, "asleep") - 0.2;
  const gx = back > 0 ? mx + 120 : 1080;
  const girl = pose({ ...(back > 0 ? sStride((t - a) * 1.1) : { lF: [80, 85], lB: [76, 80] }), x: gx, y: back > 0 ? 1000 : 900, s: 0.6, dir: back > 0 ? -1 : -1, lantern: null, eyes: back > 0 ? 1 : 0.1, aF: [20, 30], mouth: back > 0 ? 0.2 : 0, brow: -0.3 });
  const lx = mx + (back > 0 ? -150 : 150), ly = 760;
  return (
    <>
      <BG id="bg07" t={t} a={a} b={S(21)} z={[1.05, 1.0]} />
      <Dark x={lx} y={ly} r={620} amount={0.85} id="d14" />
      <Stage t={t} actors={[{ p: me }, ...(girlOn ? [{ kind: "girl" as Kind, p: girl, opacity: ramp(t, at(20, "asleep") - 0.2, at(20, "asleep") + 0.4) }] : [])]} />
    </>
  );
});
// 15 · 46  (153.5 – 155.8)
scene(S(21) - 0.1, (t) => <Count t={t} n="46" a={at(21, "forty")} color="#FFC768" />);
// 16 · lantern off, stories in the dark  (155.8 – 170.1)
scene(S(22) - 0.1, (t) => {
  const off = ramp(t, at(22, "off"), at(22, "off") + 0.4);
  return (
    <>
      <BG id="bg08" t={t} a={S(22) - 0.1} b={S(23)} z={[1.0, 1.06]} />
      <Stage t={t} actors={[...CROWD.map((c) => ({ ...c, opacity: 0.55 })), { p: pose({ x: 1000, y: 1040, s: 0.9, dir: -1, aF: [30, 70], look: 0.4, mouth: 0.3, glow: 1 - off * 0.85 }) }]} />
      <Dark x={1000} y={900} r={700} amount={0.35 + off * 0.45} id="d16" />
      <Pop t={t} a={at(22, "battery")} b={at(22, "off")} style={{ left: 1420, top: 110 }}>
        <svg width={260} height={120}>
          <rect x={6} y={16} width={210} height={90} rx={14} fill="none" stroke="#fff" strokeWidth={8} />
          <rect x={218} y={44} width={22} height={34} rx={4} fill="#fff" />
          <rect x={22} y={32} width={44} height={58} rx={6} fill="#FF6B5B" />
        </svg>
      </Pop>
    </>
  );
});
// 17 · the rescue engine  (170.1 – 179.0)
scene(S(23) - 0.1, (t) => {
  const h = at(23, "horn");
  const shake = t > h && t < h + 0.8 ? Math.sin(t * 70) * 6 * (1 - (t - h) / 0.8) : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.5}px)` }}>
      <BG id="bg09" t={t} a={S(23) - 0.1} b={S(24)} z={[1.0, 1.12]} fx={0.6} fy={0.35} />
      <Snow t={t} n={60} op={0.6} />
    </AbsoluteFill>
  );
});
// 18 · boarding, counting  (179.0 – 191.7)
scene(S(24) - 0.1, (t) => {
  const a = S(24) - 0.1;
  const walkers: Actor[] = Array.from({ length: 6 }, (_, i) => {
    const st = a + i * 1.6;
    const k = clamp((t - st) / 4.2);
    return { kind: "person" as Kind, hat: ["#3E5C9A", undefined, "#8A4B2E", "#2F7A5B", undefined, "#6B3E8C"][i], opacity: t < st ? 0 : 1 - ramp(t, st + 4.0, st + 4.3), p: pose({ ...sStride((t - st) * 0.9), x: lerp(120, 1330, k), y: lerp(1000, 820, k), s: lerp(0.75, 0.5, k), dir: 1, lantern: null, look: 0.5 }) };
  });
  const nums: [string, number, string][] = [["44", at(25, "four"), "#fff"], ["45", at(25, "five"), "#fff"], ["46", at(25, "six"), "#fff"], ["47", at(26, "seven"), "#FF4B3B"]];
  const cur = [...nums].reverse().find(([, s]) => t >= s);
  return (
    <>
      <BG id="bg10" t={t} a={a} b={S(27)} z={[1.0, 1.06]} fx={0.75} fy={0.7} />
      <Stage t={t} actors={[...walkers, { p: pose({ x: 1120, y: 960, s: 0.78, dir: -1, aF: [60, 40], look: 0.6, brow: cur && cur[0] === "47" ? -1 : 0.2, mouth: cur && cur[0] === "47" ? 2 : 0.2, eyes: 1, glow: 0.9 }) }]} />
      <Snow t={t} n={50} op={0.5} />
      {cur && (
        <div key={cur[0]} style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: BIG, fontSize: 260, color: cur[2], textShadow: "8px 10px 0 #0a0f22", opacity: ramp(t, cur[1], cur[1] + 0.15), transform: `scale(${1.2 - 0.2 * ramp(t, cur[1], cur[1] + 0.2)})` }}>{cur[0]}</div>
      )}
    </>
  );
});
// 19 · the stranger at the back of the line  (191.7 – 197.8)
scene(S(27) - 0.1, (t) => (
  <>
    <BG id="bg11" t={t} a={S(27) - 0.1} b={S(28)} z={[1.0, 1.25]} fx={0.33} fy={0.45} />
    <Stage t={t} actors={[{ kind: "stranger", p: pose({ x: 560, y: 470, s: 0.32, dir: 1, lantern: null, aF: [4, 4], aB: [-4, 4], torso: Math.sin(t * 0.8) * 1.5 }), opacity: ramp(t, at(27, "stranger") - 0.4, at(27, "stranger") + 0.6) }]} />
    <Snow t={t} n={40} op={0.4} />
  </>
));
// 20 · end card: the next night  (197.8 – end)
scene(S(28) - 0.1, (t) => (
  <>
    <BG id="bg12" t={t} a={S(28) - 0.1} b={DUR} z={[1.06, 1.0]} />
    <Snow t={t} n={70} op={0.55} />
    <Pop t={t} a={S(28) + 0.3} style={{ left: 0, right: 0, top: 560, textAlign: "center" }}>
      <div style={{ fontFamily: BIG, fontSize: 170, color: "#FFF6E0", textShadow: OUT, letterSpacing: 6 }}>LANTERN LOG</div>
    </Pop>
    <Pop t={t} a={at(28, "forty")} style={{ left: 0, right: 0, top: 760, textAlign: "center" }}>
      <div style={{ fontFamily: NOTE, fontSize: 72, color: "#FFC768", textShadow: OUT }}>Night 2 · The 47th Passenger</div>
    </Pop>
    {t > DUR - 1 && <AbsoluteFill style={{ background: "#000", opacity: (t - (DUR - 1)) / 1 }} />}
  </>
));

export const Episode01: React.FC<{ times?: number[] }> = ({ times }) => {
  useFonts();
  const frame = useCurrentFrame();
  const t = times ? times[Math.min(frame, times.length - 1)] : frame / FPS;
  let cur = sc[0];
  for (const s of sc) if (t >= s.a) cur = s;
  return <AbsoluteFill style={{ background: "#000" }}>{cur.render(t)}</AbsoluteFill>;
};

export const LOOK06 = [1.5, 5.5, 18, 22, 26, 34.5, 38.6, 52.5, 60.0, 63.2, 66.0, 70, 82, 88.8, 93.9, 102.5, 111.5, 116, 121, 124, 128, 135, 140, 145, 148, 151.5, 154, 158.5, 163, 172, 175, 182, 186.5, 190.3, 195, 200, 204];
export const EpisodeCompositions: React.FC = () => (
  <>
    <Composition id="LL-Ep01" component={Episode01} durationInFrames={FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{}} />
    <Composition id="LL-Ep01-Look" component={Episode01} durationInFrames={LOOK06.length} fps={FPS} width={1920} height={1080} defaultProps={{ times: LOOK06 }} />
  </>
);

/** YouTube thumbnail 1280×720: the night train, the mascot scared in front, the stranger behind, «WHO'S #47?» */
export const Thumb01: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img src={staticFile("v06/bg/bg01.png")} style={{ position: "absolute", width: 1600, height: 900, left: -260, top: -120, objectFit: "cover", maxWidth: "none", filter: "saturate(1.2) contrast(1.1) brightness(0.9)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(4,8,24,0.0) 35%, rgba(4,8,24,0.65) 100%)" }} />
      <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
        <MascotDefs />
        <Stick p={pose({ x: 1010, y: 560, s: 0.62, dir: -1, lantern: null, aF: [4, 4], aB: [-4, 4] })} kind="stranger" />
        <Stick p={pose({ x: 300, y: 660, s: 1.2, dir: 1, torso: -6, aF: [70, 30], look: 0.9, head: -6, brow: -1, mouth: 2, eyes: 1, glow: 1.3 })} t={1} />
      </svg>
      <div style={{ position: "absolute", right: 40, top: 40, width: 640, textAlign: "center", fontFamily: BIG, lineHeight: 0.92, color: "#fff", textShadow: "0 0 3px #050816, 7px 9px 0 #050816, -3px -3px 0 #050816, 3px -3px 0 #050816, -3px 3px 0 #050816" }}>
        <div style={{ fontSize: 150 }}>WHO'S</div>
        <div style={{ fontSize: 250, color: "#FF3B30" }}>#47?</div>
      </div>
    </AbsoluteFill>
  );
};
export const ThumbCompositions: React.FC = () => <Composition id="LL-Ep01-Thumb" component={Thumb01} durationInFrames={1} fps={30} width={1280} height={720} />;

/** thumbnail v2, in the reference channel's layout: huge stacked condensed title top-left (white number, yellow line), character big on the right */
export const Thumb01b: React.FC = () => {
  useFonts();
  const stroke = "0 0 4px #050816, 8px 10px 0 #050816, -4px -4px 0 #050816, 4px -4px 0 #050816, -4px 4px 0 #050816, 4px 4px 0 #050816";
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img src={staticFile("v06/bg/bg01.png")} style={{ position: "absolute", width: 1500, height: 844, left: -120, top: -80, objectFit: "cover", maxWidth: "none", filter: "saturate(1.25) contrast(1.12) brightness(0.95)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(4,8,24,0.72) 0%, rgba(4,8,24,0.35) 42%, rgba(4,8,24,0) 60%)" }} />
      <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
        <MascotDefs />
        <Stick p={pose({ x: 1170, y: 600, s: 0.75, dir: -1, lantern: null, aF: [4, 4], aB: [-4, 4] })} kind="stranger" />
        <Stick p={pose({ x: 930, y: 790, s: 1.35, dir: -1, torso: -8, aF: [80, 20], look: -0.9, head: 6, brow: -1, mouth: 2, eyes: 1, glow: 1.4 })} t={1} />
      </svg>
      <div style={{ position: "absolute", left: 36, top: 14, fontFamily: BIG, lineHeight: 0.86, textShadow: stroke }}>
        <div style={{ fontSize: 300, color: "#FFFFFF" }}>-40°</div>
        <div style={{ fontSize: 150, color: "#FFC531" }}>ONE TOO</div>
        <div style={{ fontSize: 150, color: "#FFC531" }}>MANY</div>
      </div>
    </AbsoluteFill>
  );
};
export const ThumbCompositions2: React.FC = () => <Composition id="LL-Ep01-Thumb2" component={Thumb01b} durationInFrames={1} fps={30} width={1280} height={720} />;
