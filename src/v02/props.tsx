// V02 · the rooms and things (flat shapes, thin lines, near-black) + the on-screen words (DOM, RTL).
import React from "react";
import { COL, FA_BIG, FA_TEXT, FLOOR, clamp, fa, ramp, rnd } from "./theme";

export const CLOCK_FONT = "V02Clock"; // Chakra Petch SemiBold, loaded in Video.tsx

export const Room: React.FC<{ light?: number }> = ({ light = 0 }) => (
  <>
    <rect x={0} y={0} width={1080} height={1920} fill={COL.bg} />
    <rect x={0} y={FLOOR} width={1080} height={1920 - FLOOR} fill="#0d0d0f" />
    <line x1={0} y1={FLOOR} x2={1080} y2={FLOOR} stroke={COL.floor} strokeWidth={3} />
    {light > 0 && <rect x={0} y={0} width={1080} height={1920} fill="#2a3550" opacity={0.18 * light} />}
  </>
);

export const Window: React.FC<{ x: number; y: number; dawn?: number; beam?: number }> = ({ x, y, dawn = 0, beam = 1 }) => {
  const sky = dawn > 0 ? `rgb(${30 + 70 * dawn},${36 + 60 * dawn},${66 + 70 * dawn})` : "#1c2238";
  return (
    <g>
      {beam > 0 && (
        <polygon points={`${x},${y + 220} ${x + 220},${y + 220} ${x - 60},${FLOOR} ${x - 330},${FLOOR}`} fill="#ffffff" opacity={0.035 * beam} />
      )}
      <rect x={x} y={y} width={220} height={220} rx={6} fill={sky} stroke={COL.line} strokeWidth={5} />
      <line x1={x + 110} y1={y} x2={x + 110} y2={y + 220} stroke={COL.line} strokeWidth={5} />
      <line x1={x} y1={y + 110} x2={x + 220} y2={y + 110} stroke={COL.line} strokeWidth={5} />
      {dawn < 0.5 && <circle cx={x + 165} cy={y + 52} r={20} fill="#E8E6DF" opacity={1 - dawn * 2} />}
    </g>
  );
};

export const Bed: React.FC<{ x?: number }> = ({ x = 200 }) => (
  <g>
    <rect x={x} y={1040} width={22} height={FLOOR - 1040} rx={8} fill="#2b2b32" stroke={COL.line} strokeWidth={3} />
    <rect x={x + 22} y={1205} width={650} height={FLOOR - 1205} fill="#18181d" />
    <rect x={x + 20} y={1168} width={660} height={50} rx={10} fill="#2a2a31" stroke={COL.line} strokeWidth={3} />
    <rect x={x + 640} y={1215} width={14} height={FLOOR - 1215} fill="#2b2b32" />
    <rect x={x + 30} y={1215} width={14} height={FLOOR - 1215} fill="#2b2b32" />
    <ellipse cx={x + 110} cy={1150} rx={72} ry={24} fill="#C9C3B5" />
  </g>
);

export const Blanket: React.FC<{ x?: number; breathe?: number }> = ({ x = 200, breathe = 0 }) => (
  <path
    d={`M${x + 170},${1125 - breathe} C${x + 260},${1085 - breathe} ${x + 360},${1098} ${x + 450},${1112} C${x + 540},${1124} ${x + 620},${1120} ${x + 690},${1150} L${x + 700},${1215} L${x + 160},${1215} Z`}
    fill={COL.blanket}
    stroke="#56618a"
    strokeWidth={3}
  />
);

/** a head lying on the pillow, face up (rot ~ −90) or turned away */
export const LyingHead: React.FC<{ x: number; y: number; rot: number; eyes: number; brow?: number; mouth?: number; lit?: number }> = ({ x, y, rot, eyes, brow = 0, mouth = 0, lit = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <circle r={52} fill={COL.figEdge} />
    <circle r={49.5} fill={COL.fig} />
    {lit > 0 && <circle r={49.5} fill={COL.phone} opacity={0.22 * lit} />}
    <ellipse cx={-2} cy={-6} rx={4.6} ry={Math.max(0.6, 4.5 * eyes)} fill={COL.face} />
    <ellipse cx={22} cy={-6} rx={4.6} ry={Math.max(0.6, 4.5 * eyes)} fill={COL.face} />
    {Math.abs(brow) > 0.05 && (
      <>
        <line x1={-10} y1={-19 + brow * 3} x2={4} y2={-19 - brow * 3} stroke={COL.face} strokeWidth={3.4} strokeLinecap="round" />
        <line x1={16} y1={-19 - brow * 3} x2={30} y2={-19 + brow * 3} stroke={COL.face} strokeWidth={3.4} strokeLinecap="round" />
      </>
    )}
    <path d={`M${0},16 Q${10},${16 - mouth * 7} ${20},16`} stroke={COL.face} strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>
);

export const Phone: React.FC<{ x: number; y: number; rot?: number; s?: number; on?: number; back?: boolean }> = ({ x, y, rot = 0, s = 1, on = 1, back = false }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {on > 0 && !back && <ellipse cx={0} cy={0} rx={210} ry={210} fill="url(#phoneGlow)" opacity={on} />}
    <rect x={-22} y={-40} width={44} height={80} rx={8} fill={back ? "#1a1a1f" : "#0f1320"} stroke={back ? "#3a3a44" : "#5d6c8f"} strokeWidth={3} />
    {!back && <rect x={-17} y={-33} width={34} height={64} rx={4} fill={COL.phone} opacity={0.35 + 0.55 * on} />}
    {back && <circle cx={-9} cy={-27} r={5} fill="#2c2c34" />}
  </g>
);

export const Nightstand: React.FC<{ x: number; time: string; blink?: boolean; t: number }> = ({ x, time, blink = false, t }) => (
  <g>
    <rect x={x} y={1180} width={118} height={FLOOR - 1180} rx={6} fill="#26262d" stroke={COL.line} strokeWidth={3} />
    <line x1={x + 12} y1={1228} x2={x + 106} y2={1228} stroke={COL.line} strokeWidth={3} />
    <circle cx={x + 59} cy={1252} r={4} fill={COL.line} />
    <rect x={x + 10} y={1128} width={98} height={50} rx={8} fill="#141418" stroke={COL.line} strokeWidth={3} />
    <text x={x + 59} y={1166} textAnchor="middle" fontFamily={CLOCK_FONT} fontSize={34} fill={COL.red} opacity={blink && Math.floor(t * 4) % 2 ? 0.25 : 1}>
      {time}
    </text>
  </g>
);

export const BigClock: React.FC<{ time: string; t: number; ring: number }> = ({ time, t, ring }) => {
  const sh = ring > 0 ? Math.sin(t * 70) * 7 * ring : 0;
  return (
    <g transform={`translate(${540 + sh},${1000}) rotate(${sh * 0.3})`}>
      <rect x={-260} y={-130} width={520} height={260} rx={30} fill="#141418" stroke={COL.line} strokeWidth={6} />
      <rect x={-110} y={-150} width={220} height={22} rx={8} fill="#26262d" />
      <text x={0} y={60} textAnchor="middle" fontFamily={CLOCK_FONT} fontSize={170} fill={COL.red} opacity={ring > 0 && Math.floor(t * 4) % 2 ? 0.3 : 1}>
        {time}
      </text>
      {ring > 0 &&
        [-1, 1].map((d) => (
          <g key={d} opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 9))}>
            <path d={`M${d * 300},-80 q${d * 30},80 0,160`} stroke={COL.white} strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d={`M${d * 335},-110 q${d * 45},110 0,220`} stroke={COL.white} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
          </g>
        ))}
    </g>
  );
};

/** the arm that comes in from the right edge (close-ups) */
export const BigArm: React.FC<{ hand: [number, number]; from: [number, number] }> = ({ hand, from }) => (
  <g>
    <path d={`M${from[0]},${from[1]} L${hand[0]},${hand[1]}`} stroke={COL.figEdge} strokeWidth={96} strokeLinecap="round" />
    <path d={`M${from[0]},${from[1]} L${hand[0]},${hand[1]}`} stroke={COL.fig} strokeWidth={88} strokeLinecap="round" />
  </g>
);

export const Desk: React.FC<{ lamp: number; t: number }> = ({ lamp, t }) => (
  <g>
    {lamp > 0 && <polygon points={`828,905 858,905 930,1088 690,1088`} fill={COL.warm} opacity={0.12 * lamp} />}
    {lamp > 0 && <ellipse cx={810} cy={1088} rx={170} ry={26} fill="url(#warmGlow)" opacity={lamp} />}
    <rect x={430} y={1088} width={490} height={18} rx={5} fill="#2c2c33" stroke={COL.line} strokeWidth={3} />
    <line x1={455} y1={1106} x2={455} y2={FLOOR} stroke={COL.line} strokeWidth={8} />
    <line x1={895} y1={1106} x2={895} y2={FLOOR} stroke={COL.line} strokeWidth={8} />
    {/* lamp */}
    <rect x={850} y={1076} width={56} height={12} rx={4} fill="#3a3a44" />
    <line x1={878} y1={1076} x2={900} y2={960} stroke="#3a3a44" strokeWidth={8} strokeLinecap="round" />
    <line x1={900} y1={960} x2={848} y2={908} stroke="#3a3a44" strokeWidth={8} strokeLinecap="round" />
    <path d="M818,912 L876,890 L868,930 Z" fill="#46464f" />
    {lamp > 0 && <circle cx={850} cy={918} r={9} fill={COL.warm} opacity={lamp} />}
    {/* books */}
    {[0, 1, 2].map((i) => (
      <rect key={i} x={690 + i * 4} y={1060 - i * 26} width={130 - i * 10} height={24} rx={4} fill={["#4b3a3a", "#3a4150", "#4a4636"][i]} stroke={COL.line} strokeWidth={2} />
    ))}
  </g>
);

export const Chair: React.FC<{ x: number }> = ({ x }) => (
  <g stroke={COL.line} strokeWidth={8} strokeLinecap="round" fill="none">
    <line x1={x - 70} y1={1222} x2={x + 40} y2={1222} />
    <line x1={x - 62} y1={1222} x2={x - 62} y2={FLOOR} />
    <line x1={x + 32} y1={1222} x2={x + 32} y2={FLOOR} />
    <line x1={x - 70} y1={1222} x2={x - 84} y2={1010} />
  </g>
);

export const WallClock: React.FC<{ x: number; y: number; t: number; speed: number }> = ({ x, y, t, speed }) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={52} fill="#1a1a1f" stroke={COL.line} strokeWidth={5} />
    <line x1={0} y1={0} x2={0} y2={-38} stroke={COL.white} strokeWidth={4} strokeLinecap="round" transform={`rotate(${t * speed})`} />
    <line x1={0} y1={0} x2={0} y2={-24} stroke={COL.white} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(t * speed) / 12 + 40})`} />
    <circle r={4} fill={COL.white} />
  </g>
);

export const OpenBook: React.FC<{ x: number; y: number; flip: number }> = ({ x, y, flip }) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M-90,0 Q-45,-16 0,-4 Q45,-16 90,0 L90,10 Q45,-6 0,6 Q-45,-6 -90,10 Z" fill="#E4DCC8" stroke="#9c9481" strokeWidth={2} />
    {[-70, -50, -30, 20, 40, 60].map((lx, i) => (
      <line key={i} x1={lx} y1={-4 - (i % 3) * 0} x2={lx + 16} y2={-6} stroke="#9c9481" strokeWidth={2} />
    ))}
    {flip > 0 && flip < 1 && (
      <path d={`M0,-4 Q${45 - 90 * flip},${-16 - 50 * Math.sin(flip * Math.PI)} ${90 - 180 * flip},${0 - 40 * Math.sin(flip * Math.PI)}`} stroke="#9c9481" strokeWidth={2} fill="#EFE8D6" />
    )}
  </g>
);

export const Spotlight: React.FC<{ x: number; k?: number }> = ({ x, k = 1 }) => (
  <g opacity={k}>
    <polygon points={`${x - 60},0 ${x + 60},0 ${x + 230},${FLOOR} ${x - 230},${FLOOR}`} fill="url(#spot)" />
    <ellipse cx={x} cy={FLOOR + 6} rx={240} ry={34} fill="#ffffff" opacity={0.07} />
  </g>
);

/** dawn city, scrolled by off (px) — two parallax layers + street lights */
export const City: React.FC<{ off: number }> = ({ off }) => {
  const far = Array.from({ length: 16 }, (_, i) => i);
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="#171a26" />
      <rect x={0} y={700} width={1080} height={600} fill="#1d2230" opacity={0.8} />
      {far.map((i) => {
        const w = 120 + rnd(i) * 90, h = 260 + rnd(i + 9) * 380;
        const x = ((i * 150 - off * 0.25) % 2400 + 2400) % 2400 - 300;
        return <rect key={`f${i}`} x={x} y={FLOOR - h} width={w} height={h} fill="#232838" />;
      })}
      {far.map((i) => {
        const w = 140 + rnd(i + 3) * 80, h = 180 + rnd(i + 21) * 300;
        const x = ((i * 170 - off * 0.55) % 2700 + 2700) % 2700 - 300;
        return (
          <g key={`n${i}`}>
            <rect x={x} y={FLOOR - h} width={w} height={h} fill="#1b1f2c" />
            {Array.from({ length: 6 }, (_, j) =>
              rnd(i * 7 + j) > 0.72 ? <rect key={j} x={x + 18 + (j % 3) * 40} y={FLOOR - h + 24 + Math.floor(j / 3) * 46} width={16} height={20} fill={COL.warm} opacity={0.55} /> : null,
            )}
          </g>
        );
      })}
      {Array.from({ length: 5 }, (_, i) => {
        const x = ((i * 420 - off) % 2100 + 2100) % 2100 - 200;
        return (
          <g key={`l${i}`}>
            <ellipse cx={x + 30} cy={FLOOR} rx={150} ry={28} fill={COL.warm} opacity={0.08} />
            <line x1={x} y1={FLOOR} x2={x} y2={FLOOR - 330} stroke="#3a3a44" strokeWidth={8} />
            <line x1={x} y1={FLOOR - 330} x2={x + 34} y2={FLOOR - 330} stroke="#3a3a44" strokeWidth={8} />
            <circle cx={x + 36} cy={FLOOR - 322} r={70} fill="url(#warmGlow)" />
            <circle cx={x + 36} cy={FLOOR - 324} r={9} fill={COL.warm} />
          </g>
        );
      })}
      <rect x={0} y={FLOOR} width={1080} height={1920 - FLOOR} fill="#0e1016" />
      <line x1={0} y1={FLOOR} x2={1080} y2={FLOOR} stroke={COL.floor} strokeWidth={3} />
      {Array.from({ length: 8 }, (_, i) => {
        const x = ((i * 220 - off * 1.0) % 1760 + 1760) % 1760 - 200;
        return <line key={`d${i}`} x1={x} y1={FLOOR + 90} x2={x + 90} y2={FLOOR + 90} stroke="#262a36" strokeWidth={6} />;
      })}
    </g>
  );
};

/** stairs rising to the right: step i top-left corner at (x0 + i·dx, y0 − i·dy) */
export const STAIR = { x0: 120, y0: 1400, dx: 96, dy: 64 };
export const Stairs: React.FC<{ n: number }> = ({ n }) => {
  const { x0, y0, dx, dy } = STAIR;
  let d = `M${x0 - 400},${y0}`;
  for (let i = 0; i < n; i++) d += ` L${x0 + i * dx},${y0 - i * dy} L${x0 + i * dx},${y0 - (i + 1) * dy}`;
  d += ` L${x0 + n * dx + 600},${y0 - n * dy} L${x0 + n * dx + 600},${y0 + 2000} L${x0 - 400},${y0 + 2000} Z`;
  return <path d={d} fill="#1c1c21" stroke={COL.line} strokeWidth={4} strokeLinejoin="round" />;
};

export const Sunrise: React.FC<{ k: number }> = ({ k }) => (
  <g>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#15121c" />
        <stop offset="0.55" stopColor={`rgb(${70 + 60 * k},${40 + 20 * k},${45})`} />
        <stop offset="0.78" stopColor={`rgb(${170 + 50 * k},${90 + 30 * k},${50})`} />
      </linearGradient>
      <radialGradient id="sunGlow">
        <stop offset="0" stopColor="#FFC27A" stopOpacity="0.8" />
        <stop offset="1" stopColor="#FF8A3D" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} fill="url(#sky)" />
    <circle cx={620} cy={1330 - 120 * k} r={330} fill="url(#sunGlow)" opacity={0.7} />
    <circle cx={620} cy={1330 - 120 * k} r={92} fill="#FFD9A0" opacity={0.95} />
    <path d="M-50,1380 C200,1290 420,1330 640,1300 C820,1276 960,1330 1130,1300 L1130,1920 L-50,1920 Z" fill="#3b2228" />
    <path d="M-50,1460 C160,1420 300,1250 480,1250 C640,1250 760,1420 1130,1440 L1130,1920 L-50,1920 Z" fill="#1d1216" />
  </g>
);

// ───────────────────────────── words (DOM, so Persian shapes correctly)
type TxtProps = { t: number; a: number; b?: number; y: number; size?: number; color?: string; font?: string; x?: number; w?: number; children: React.ReactNode; slam?: boolean };
export const Txt: React.FC<TxtProps> = ({ t, a, b = 999, y, size = 58, color = COL.white, font = FA_TEXT, x = 540, w = 860, children, slam = false }) => {
  if (t < a - 0.01 || t > b + 0.3) return null;
  const kin = ramp(t, a, a + (slam ? 0.18 : 0.3));
  const kout = 1 - ramp(t, b, b + 0.25);
  const sc = slam ? 1.35 - 0.35 * kin : 1;
  return (
    <div
      style={{
        position: "absolute", left: x - w / 2, width: w, top: y, textAlign: "center", direction: "rtl",
        fontFamily: font, fontSize: size, lineHeight: 1.35, color, opacity: clamp(kin * kout),
        transform: `translateY(${(1 - kin) * (slam ? 0 : 14)}px) scale(${sc})`,
        textShadow: color === COL.red ? `0 0 18px rgba(224,54,44,0.45)` : "0 2px 12px rgba(0,0,0,0.6)",
      }}
    >
      {children}
    </div>
  );
};

/** «روز ۱۲» in the top corner (right side for Persian, inside the Reels safe area) */
export const DayTag: React.FC<{ t: number; a: number; b: number; day: number }> = ({ t, a, b, day }) => (
  <Txt t={t} a={a} b={b} y={250} size={50} color="#C9C6BE" x={770} w={300}>
    <span style={{ fontFamily: FA_TEXT }}>روز {fa(day)}</span>
  </Txt>
);

export const BigNum: React.FC<{ t: number; a: number; b: number; n: number; y?: number }> = ({ t, a, b, n, y = 520 }) => (
  <Txt t={t} a={a} b={b} y={y} size={150} font={FA_BIG} slam>
    {fa(n)}
  </Txt>
);
