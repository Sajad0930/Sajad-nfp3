// V04 · Arash as a silhouette: slender body (forward kinematics), a long cloak and scarf in the wind, the bow and arrow.
// Local units: hip at (0,0), facing +x, ~360 px tall at s = 1.
import React from "react";

export type HPose = {
  x: number; y: number; s: number; dir: 1 | -1;
  torso: number; head: number; // degrees: + = lean forward / head down
  aF: [number, number]; aB: [number, number]; // shoulder, elbow (0 = hanging down, + = forward)
  lF: [number, number]; lB: [number, number]; // hip, knee (+ knee = shin backwards)
  wind: number; // 0 … 1 cloak flutter strength
  bow: number; // 0 none · 1 in the front hand
  draw: number; // 0 … 1 string pulled to the back hand
  arrow: boolean; // an arrow on the string
};
export const H_REST: HPose = { x: 0, y: 0, s: 1, dir: 1, torso: 0, head: 0, aF: [8, 6], aB: [-8, 6], lF: [6, 4], lB: [-6, 4], wind: 0.5, bow: 0, draw: 0, arrow: false };

const L = { torso: 118, neck: 16, headR: 19, upper: 64, fore: 60, thigh: 84, shin: 80 };
const rad = (d: number) => (d * Math.PI) / 180;
const dn = (p: [number, number], a: number, len: number): [number, number] => [p[0] + Math.sin(rad(a)) * len, p[1] + Math.cos(rad(a)) * len];

export const mixH = (a: HPose, b: HPose, k: number): HPose => {
  const l = (x: number, y: number) => x + (y - x) * k;
  const l2 = (x: [number, number], y: [number, number]): [number, number] => [l(x[0], y[0]), l(x[1], y[1])];
  return { ...b, x: l(a.x, b.x), y: l(a.y, b.y), s: l(a.s, b.s), torso: l(a.torso, b.torso), head: l(a.head, b.head), aF: l2(a.aF, b.aF), aB: l2(a.aB, b.aB), lF: l2(a.lF, b.lF), lB: l2(a.lB, b.lB), wind: l(a.wind, b.wind), bow: l(a.bow, b.bow), draw: l(a.draw, b.draw), arrow: k < 0.5 ? a.arrow : b.arrow };
};
/** keys [time, partial pose] → pose (each change eases over dur) */
export const hAt = (keys: [number, Partial<HPose>][], t: number, dur = 0.5): HPose => {
  let cur: HPose = { ...H_REST, ...keys[0][1] };
  for (let i = 1; i < keys.length; i++) {
    const [tk, p] = keys[i];
    if (t < tk) break;
    const k = Math.min(1, (t - tk) / dur);
    cur = mixH(cur, { ...cur, ...p }, k * k * (3 - 2 * k));
  }
  return cur;
};
/** a climbing / walking stride */
export const hStride = (ph: number, amp = 28): Partial<HPose> => {
  const s = Math.sin(ph * Math.PI * 2), c = Math.cos(ph * Math.PI * 2);
  return { lF: [s * amp + 8, Math.max(0, -c) * 55 + 6], lB: [-s * amp + 8, Math.max(0, c) * 55 + 6], aF: [-s * amp * 0.7, 14], aB: [s * amp * 0.7, 14], torso: 14 };
};

export const Hero: React.FC<{ p: HPose; t: number; color: string; rim?: string; glow?: number }> = ({ p, t, color, rim, glow = 0 }) => {
  const up = (len: number): [number, number] => [Math.sin(rad(p.torso)) * len, -Math.cos(rad(p.torso)) * len];
  const sh = up(L.torso);
  const neck = up(L.torso + L.neck);
  const hc = [neck[0] + Math.sin(rad(p.torso + p.head)) * L.headR, neck[1] - Math.cos(rad(p.torso + p.head)) * L.headR] as [number, number];
  const arm = ([s, e]: [number, number]) => {
    const a1 = s + p.torso * 0.6;
    const el = dn(sh, a1, L.upper);
    return [sh, el, dn(el, a1 + e, L.fore)] as [number, number][];
  };
  const leg = ([h, k]: [number, number]) => {
    const kn = dn([0, 0], h, L.thigh);
    return [[0, 0], kn, dn(kn, h - k, L.shin)] as [number, number][];
  };
  const aF = arm(p.aF), aB = arm(p.aB), lF = leg(p.lF), lB = leg(p.lB);
  const path = (pts: [number, number][]) => `M${pts.map((q) => q.join(",")).join(" L")}`;
  // cloak: from the shoulders back and down, its hem waving (12 fps)
  const w = p.wind;
  const wave = (i: number) => Math.sin(t * 9 + i * 1.3) * 14 * w;
  const back: [number, number] = [sh[0] - 10, sh[1] + 4];
  const hem = [0, 1, 2, 3, 4].map((i) => [back[0] - 40 - i * (34 + 30 * w) , back[1] + 150 - i * (16 + 26 * w) + wave(i)] as [number, number]);
  const cloak = `M${sh[0] + 8},${sh[1] - 2} L${back.join(",")} ${hem.map((h) => `L${h.join(",")}`).join(" ")} L${-14},${-6} Z`;
  // scarf: two tails streaming from the neck
  const scarf = [0, 1, 2, 3].map((i) => [neck[0] - 10 - i * (16 + 20 * w), neck[1] + 6 + i * (10 - 4 * w) + Math.sin(t * 11 + i * 1.4) * (4 + 9 * w) * (i / 3)] as [number, number]);
  // bow in the front hand, string to the back hand when drawn
  const hand = aF[2];
  const bowH = 150;
  const bowTop: [number, number] = [hand[0] - 6, hand[1] - bowH / 2];
  const bowBot: [number, number] = [hand[0] - 6, hand[1] + bowH / 2];
  const pull = aB[2];
  const stringMid: [number, number] = p.draw > 0.02 ? [lerpN(hand[0] - 10, pull[0], p.draw), lerpN(hand[1], pull[1], p.draw)] : [hand[0] - 12, hand[1]];
  const bend = 30 + 26 * p.draw;
  return (
    <g transform={`translate(${p.x},${p.y}) scale(${p.dir * p.s},${p.s})`}>
      {glow > 0 && <circle cx={sh[0]} cy={sh[1] + 30} r={260} fill="url(#heroGlow)" opacity={glow} />}
      <path d={cloak} fill={color} />
      <path d={`M${neck[0]},${neck[1] + 4} L${scarf[0].join(",")} Q${scarf[1].join(",")} ${scarf[2].join(",")} T${scarf[3].join(",")}`} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={path(lB)} stroke={color} strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={path(aB)} stroke={color} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* torso: a tapered wedge, broad shoulders */}
      <path d={`M${-11},0 L${11},0 L${sh[0] + 22 * Math.cos(rad(p.torso))},${sh[1] + 22 * Math.sin(rad(p.torso))} L${sh[0] - 22 * Math.cos(rad(p.torso))},${sh[1] - 22 * Math.sin(rad(p.torso))} Z`} fill={color} stroke={color} strokeWidth={8} strokeLinejoin="round" />
      <line x1={sh[0]} y1={sh[1]} x2={neck[0]} y2={neck[1]} stroke={color} strokeWidth={13} strokeLinecap="round" />
      <circle cx={hc[0]} cy={hc[1]} r={L.headR} fill={color} />
      {/* a small knot of hair / helmet tail */}
      <path d={`M${hc[0] - 8},${hc[1] - 12} q${-14 - 10 * w},${2 + Math.sin(t * 10) * 4} ${-24 - 14 * w},${14}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d={path(lF)} stroke={color} strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {p.bow > 0.5 && (
        <g>
          <path d={`M${bowTop.join(",")} Q${hand[0] + bend},${hand[1]} ${bowBot.join(",")}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={`M${bowTop.join(",")} L${stringMid.join(",")} L${bowBot.join(",")}`} stroke={rim ?? color} strokeWidth={2.5} fill="none" opacity={0.9} />
          {p.arrow && <line x1={stringMid[0]} y1={stringMid[1]} x2={hand[0] + 60} y2={hand[1] - 4} stroke={color} strokeWidth={5} strokeLinecap="round" />}
        </g>
      )}
      <path d={path(aF)} stroke={color} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {rim && (
        <g opacity={0.85}>
          <circle cx={hc[0]} cy={hc[1]} r={L.headR} fill="none" stroke={rim} strokeWidth={2} strokeDasharray={`${L.headR * 2} ${L.headR * 6}`} transform={`rotate(-80 ${hc[0]} ${hc[1]})`} />
        </g>
      )}
    </g>
  );
};
const lerpN = (a: number, b: number, k: number) => a + (b - a) * k;

/** the arrow, pointing +x, tip at (0,0) */
export const Arrow: React.FC<{ x: number; y: number; rot?: number; s?: number; color: string; fletch: string; streak?: number; streakCol?: string }> = ({ x, y, rot = 0, s = 1, color, fletch, streak = 0, streakCol = "#fff" }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {streak > 0 && (
      <>
        <path d={`M-160,0 L${-160 - 520 * streak},-5 L${-160 - 520 * streak},5 Z`} fill={streakCol} opacity={0.55} />
        {[-26, 22, -50, 46].map((dy, i) => (
          <line key={i} x1={-200 - i * 70} y1={dy} x2={-200 - i * 70 - 260 * streak} y2={dy} stroke={streakCol} strokeWidth={3} opacity={0.5} strokeLinecap="round" />
        ))}
      </>
    )}
    <line x1={-170} y1={0} x2={-12} y2={0} stroke={color} strokeWidth={7} strokeLinecap="round" />
    <path d="M0,0 L-30,-12 L-24,0 L-30,12 Z" fill={color} />
    <path d="M-150,0 L-182,-20 L-168,0 L-182,20 Z" fill={fletch} />
    <path d="M-132,0 L-162,-17 L-150,0 L-162,17 Z" fill={fletch} />
  </g>
);
