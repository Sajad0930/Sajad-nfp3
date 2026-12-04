// V04 · Arash, a full-colour cel-shaded character in the reference's spirit: dark ink outlines, two-tone shading,
// a profile face, long hair and a red headband, turquoise tunic, cloth belt, loose trousers, wrapped shins and wrists,
// a red cloak. Built as cut-out parts on a forward-kinematics rig (each part drawn ink-then-fill for a clean outline).
// Local units: hip at (0,0), facing +x, ~370 px tall at s = 1.
import React from "react";

export type HPose = {
  x: number; y: number; s: number; dir: 1 | -1;
  torso: number; head: number; // degrees: + = lean forward / head down
  aF: [number, number]; aB: [number, number]; // shoulder, elbow (0 = hanging down, + = forward)
  lF: [number, number]; lB: [number, number]; // hip, knee (+ knee = shin backwards)
  wind: number; // 0 … 1 cloak / hair / headband flutter
  bow: number; // 0 none · 1 in the front hand
  draw: number; // 0 … 1 string pulled to the back hand
  arrow: boolean; // an arrow on the string
};
export const H_REST: HPose = { x: 0, y: 0, s: 1, dir: 1, torso: 0, head: 0, aF: [8, 6], aB: [-8, 6], lF: [6, 4], lB: [-6, 4], wind: 0.5, bow: 0, draw: 0, arrow: false };

export const mixH = (a: HPose, b: HPose, k: number): HPose => {
  const l = (x: number, y: number) => x + (y - x) * k;
  const l2 = (x: [number, number], y: [number, number]): [number, number] => [l(x[0], y[0]), l(x[1], y[1])];
  return { ...b, x: l(a.x, b.x), y: l(a.y, b.y), s: l(a.s, b.s), torso: l(a.torso, b.torso), head: l(a.head, b.head), aF: l2(a.aF, b.aF), aB: l2(a.aB, b.aB), lF: l2(a.lF, b.lF), lB: l2(a.lB, b.lB), wind: l(a.wind, b.wind), bow: l(a.bow, b.bow), draw: l(a.draw, b.draw), arrow: k < 0.5 ? a.arrow : b.arrow };
};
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
export const hStride = (ph: number, amp = 28): Partial<HPose> => {
  const s = Math.sin(ph * Math.PI * 2), c = Math.cos(ph * Math.PI * 2);
  return { lF: [s * amp + 8, Math.max(0, -c) * 55 + 6], lB: [-s * amp + 8, Math.max(0, c) * 55 + 6], aF: [-s * amp * 0.7, 14], aB: [s * amp * 0.7, 14], torso: 14 };
};

// ───────────────────────────── palette
type Pal = { skin: string; skinS: string; tunic: string; tunicS: string; trou: string; trouS: string; wrap: string; wrapS: string; belt: string; cloak: string; cloakS: string; hair: string; hairH: string; band: string; bow: string; ink: string; string: string };
const COLOR: Pal = {
  skin: "#E3AE86", skinS: "#B98262", tunic: "#2A9AA4", tunicS: "#1D6F7C", trou: "#EFE4C8", trouS: "#C9BC9A",
  wrap: "#6E4B30", wrapS: "#4C321F", belt: "#8E5B2E", cloak: "#B8262B", cloakS: "#7C171D", hair: "#2B1A14", hairH: "#4A2E22",
  band: "#C9302C", bow: "#6E4B30", ink: "#1A0F24", string: "#F1E6C8",
};
const LIGHT: Pal = Object.fromEntries(Object.keys(COLOR).map((k) => [k, k === "ink" ? "#FFE8A8" : "#FFF4D6"])) as Pal;

const rad = (d: number) => (d * Math.PI) / 180;
type V = [number, number];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
const dn = (p: V, a: number, len: number): V => [p[0] + Math.sin(rad(a)) * len, p[1] + Math.cos(rad(a)) * len];
const f = (v: V) => `${v[0].toFixed(1)},${v[1].toFixed(1)}`;

/** a tapered limb segment A→B with round ends; returns [outline path, shadow-half path] */
const seg = (A: V, B: V, wA: number, wB: number) => {
  const dx = B[0] - A[0], dy = B[1] - A[1];
  const len = Math.hypot(dx, dy) || 1;
  const m: V = [-dy / len, dx / len];
  const a1 = add(A, mul(m, wA / 2)), b1 = add(B, mul(m, wB / 2)), b2 = add(B, mul(m, -wB / 2)), a2 = add(A, mul(m, -wA / 2));
  const full = `M${f(a1)} L${f(b1)} A${wB / 2},${wB / 2} 0 0 1 ${f(b2)} L${f(a2)} A${wA / 2},${wA / 2} 0 0 1 ${f(a1)} Z`;
  const shade = `M${f(A)} L${f(B)} L${f(b2)} L${f(a2)} Z`;
  return { full, shade };
};
/** draw a part ink-first (thick stroke) then fill, so the outline sits outside the shape */
const Part: React.FC<{ d: string; fill: string; ink: string; lw: number; shade?: string; shadeFill?: string }> = ({ d, fill, ink, lw, shade, shadeFill }) => (
  <>
    <path d={d} fill={ink} stroke={ink} strokeWidth={lw * 2} strokeLinejoin="round" />
    <path d={d} fill={fill} />
    {shade && shadeFill && <path d={shade} fill={shadeFill} clipPath="none" />}
  </>
);
const Limb: React.FC<{ A: V; B: V; wA: number; wB: number; c: string; cs: string; ink: string; lw: number; bands?: number }> = ({ A, B, wA, wB, c, cs, ink, lw, bands = 0 }) => {
  const { full, shade } = seg(A, B, wA, wB);
  return (
    <g>
      <path d={full} fill={ink} stroke={ink} strokeWidth={lw * 2} strokeLinejoin="round" />
      <path d={full} fill={c} />
      <path d={shade} fill={cs} />
      {bands > 0 &&
        Array.from({ length: bands }, (_, i) => {
          const k = 0.25 + (i / bands) * 0.7;
          const P: V = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
          const len = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
          const m: V = [-(B[1] - A[1]) / len, (B[0] - A[0]) / len];
          const w = (wA + (wB - wA) * k) / 2;
          return <line key={i} x1={P[0] + m[0] * w} y1={P[1] + m[1] * w} x2={P[0] - m[0] * w + (B[0] - A[0]) / len * 6} y2={P[1] - m[1] * w + (B[1] - A[1]) / len * 6} stroke={ink} strokeWidth={lw * 0.8} />;
        })}
    </g>
  );
};

export const Hero: React.FC<{ p: HPose; t: number; mode?: "color" | "light"; rim?: string; glow?: number; dim?: number }> = ({ p, t, mode = "color", rim, glow = 0, dim = 1 }) => {
  const P = mode === "light" ? LIGHT : COLOR;
  const lw = 2.6;
  const T = p.torso;
  const u: V = [Math.sin(rad(T)), -Math.cos(rad(T))]; // up the spine
  const n: V = [Math.cos(rad(T)), Math.sin(rad(T))]; // forward
  const S = mul(u, 112); // shoulder pivot
  const N = mul(u, 124);
  const w = p.wind;
  // arms and legs
  const arm = ([s, e]: [number, number], side: number) => {
    const sh = add(S, mul(n, side * 6));
    const a1 = s + T * 0.6;
    const el = dn(sh, a1, 62);
    return [sh, el, dn(el, a1 + e, 58)] as V[];
  };
  const leg = ([h, k]: [number, number], side: number) => {
    const hp: V = mul(n, side * 7);
    const kn = dn(hp, h, 84);
    return [hp, kn, dn(kn, h - k, 80)] as V[];
  };
  const aF = arm(p.aF, 1), aB = arm(p.aB, -1), lF = leg(p.lF, 1), lB = leg(p.lB, -1);
  const foot = (L: V[], c: string, cs: string) => {
    const ank = L[2];
    const d = `M${f(add(ank, [-10, -8]))} L${f(add(ank, [14, -6]))} Q${f(add(ank, [32, -2]))} ${f(add(ank, [32, 8]))} L${f(add(ank, [-12, 10]))} Z`;
    return <Part d={d} fill={c} ink={P.ink} lw={lw} shade={`M${f(add(ank, [-12, 2]))} L${f(add(ank, [32, 4]))} L${f(add(ank, [32, 8]))} L${f(add(ank, [-12, 10]))} Z`} shadeFill={cs} />;
  };
  const leg3 = (L: V[]) => (
    <g>
      <Limb A={L[0]} B={L[1]} wA={38} wB={30} c={P.trou} cs={P.trouS} ink={P.ink} lw={lw} />
      <Limb A={L[1]} B={L[2]} wA={26} wB={20} c={P.wrap} cs={P.wrapS} ink={P.ink} lw={lw} bands={4} />
      {foot(L, P.wrap, P.wrapS)}
    </g>
  );
  const arm3 = (A: V[]) => (
    <g>
      <Limb A={A[0]} B={A[1]} wA={27} wB={22} c={P.skin} cs={P.skinS} ink={P.ink} lw={lw} />
      <Limb A={A[1]} B={A[2]} wA={21} wB={17} c={P.skin} cs={P.skinS} ink={P.ink} lw={lw} />
      <Limb A={[A[1][0] + (A[2][0] - A[1][0]) * 0.45, A[1][1] + (A[2][1] - A[1][1]) * 0.45]} B={A[2]} wA={22} wB={19} c={P.trou} cs={P.trouS} ink={P.ink} lw={lw} bands={3} />
      <circle cx={A[2][0]} cy={A[2][1]} r={11} fill={P.ink} />
      <circle cx={A[2][0]} cy={A[2][1]} r={8.6} fill={P.skin} />
    </g>
  );
  // torso in its own frame (x forward, y up the spine), rotated by T around the hip
  const torsoD = "M-24,6 L24,6 L27,-38 L38,-92 L31,-118 L-31,-118 L-36,-92 L-27,-38 Z";
  const skirt = `M-27,-6 L27,-6 L${36 + Math.sin(t * 8) * 3 * w},44 L${-38 - 6 * w},${44 + Math.sin(t * 8 + 1) * 4 * w} Z`;
  // cloak: from behind the shoulders, streaming back and down
  const cb = add(S, mul(n, -24));
  const hem = [0, 1, 2, 3, 4, 5].map((i) => {
    const k = i / 5;
    return [cb[0] - 30 - k * (90 + 120 * w) + Math.sin(t * 9 + i * 1.2) * 10 * w, cb[1] + 210 - k * (40 + 150 * w) + Math.sin(t * 9 + i) * 12 * w] as V;
  });
  const cloak = `M${f(add(S, mul(n, 10)))} L${f(cb)} L${f(hem[0])} ${hem.slice(1).map((h) => `L${f(h)}`).join(" ")} L${f(add(cb, [-30 - 120 * w, 20 - 40 * w]))} Z`;
  const cloakS = `M${f(cb)} L${f(hem[0])} ${hem.slice(1, 4).map((h) => `L${f(h)}`).join(" ")} L${f(add(cb, [-24, 30]))} Z`;
  // head (profile, facing +x) in its own frame at Hc
  const Hc = add(N, mul([Math.sin(rad(T + p.head)), -Math.cos(rad(T + p.head))], 26));
  const hairTail = [0, 1, 2, 3].map((i) => [-24 - i * (18 + 22 * w), 6 + i * (12 - 6 * w) + Math.sin(t * 10 + i * 1.3) * (3 + 8 * w) * (i / 3)] as V);
  const bandTail = [0, 1, 2].map((i) => [-26 - i * (16 + 20 * w), -8 + i * 6 + Math.sin(t * 12 + i * 1.6) * (3 + 7 * w) * (i / 2)] as V);
  // bow
  const hand = aF[2];
  const pull = aB[2];
  const bowH = 168;
  const bt: V = [hand[0] - 4, hand[1] - bowH / 2], bb: V = [hand[0] - 4, hand[1] + bowH / 2];
  const sm: V = p.draw > 0.02 ? [hand[0] - 10 + (pull[0] - hand[0] + 10) * p.draw, hand[1] + (pull[1] - hand[1]) * p.draw] : [hand[0] - 12, hand[1]];
  const bend = 30 + 26 * p.draw;
  const bowPath = `M${f(bt)} Q${hand[0] + bend},${hand[1]} ${f(bb)}`;
  return (
    <g transform={`translate(${p.x},${p.y}) scale(${p.dir * p.s},${p.s})`} style={dim !== 1 ? { filter: `brightness(${dim}) saturate(${0.6 + 0.4 * dim})` } : undefined}>
      {glow > 0 && <circle cx={S[0]} cy={S[1] + 30} r={280} fill="url(#heroGlow)" opacity={glow} />}
      <Part d={cloak} fill={P.cloak} ink={P.ink} lw={lw} shade={cloakS} shadeFill={P.cloakS} />
      {leg3(lB)}
      {arm3(aB)}
      <g transform={`rotate(${T})`}>
        <Part d={skirt} fill={P.tunic} ink={P.ink} lw={lw} shade="M-27,-6 L-4,-6 L-6,44 L-38,44 Z" shadeFill={P.tunicS} />
        <Part d={torsoD} fill={P.tunic} ink={P.ink} lw={lw} shade="M-24,6 L-4,6 L-6,-118 L-31,-118 L-36,-92 L-27,-38 Z" shadeFill={P.tunicS} />
        {/* V neck, chest line, belt with a knot */}
        <path d="M14,-118 L4,-92 L-10,-118 Z" fill={P.skin} stroke={P.ink} strokeWidth={lw} strokeLinejoin="round" />
        <path d="M28,-78 Q10,-70 -6,-80" fill="none" stroke={P.ink} strokeWidth={lw * 0.8} />
        <path d="M-27,-30 L27,-30 L26,-8 L-26,-8 Z" fill={P.belt} stroke={P.ink} strokeWidth={lw} strokeLinejoin="round" />
        <path d={`M-20,-12 q-8,${20 + Math.sin(t * 9) * 4 * w} ${-18 - 10 * w},${34}`} fill="none" stroke={P.ink} strokeWidth={9} strokeLinecap="round" />
        <path d={`M-20,-12 q-8,${20 + Math.sin(t * 9) * 4 * w} ${-18 - 10 * w},${34}`} fill="none" stroke={P.belt} strokeWidth={5} strokeLinecap="round" />
      </g>
      {/* neck */}
      <Limb A={add(S, mul(u, -4))} B={N} wA={20} wB={18} c={P.skin} cs={P.skinS} ink={P.ink} lw={lw} />
      {/* head */}
      <g transform={`translate(${f(Hc)}) rotate(${T + p.head})`}>
        {/* hair mass behind + tail in the wind */}
        <path d={`M-4,-26 Q-30,-24 -28,4 L${f(hairTail[0])} Q${f(hairTail[1])} ${f(hairTail[2])} T${f(hairTail[3])} L${hairTail[3][0] + 6},${hairTail[3][1] + 8} Q${hairTail[1][0]},${hairTail[1][1] + 18} -18,22 Q-6,20 -2,8 Z`} fill={P.hair} stroke={P.ink} strokeWidth={lw} strokeLinejoin="round" />
        {/* skull + face profile */}
        <path d="M-20,-4 Q-22,-26 0,-28 Q18,-28 20,-12 L22,-6 L29,4 L22,6 L23,11 L20,13 L21,18 Q14,24 2,22 L-6,26 L-14,14 Q-22,8 -20,-4 Z" fill={P.ink} stroke={P.ink} strokeWidth={lw * 2} strokeLinejoin="round" />
        <path d="M-20,-4 Q-22,-26 0,-28 Q18,-28 20,-12 L22,-6 L29,4 L22,6 L23,11 L20,13 L21,18 Q14,24 2,22 L-6,26 L-14,14 Q-22,8 -20,-4 Z" fill={P.skin} />
        <path d="M-14,14 Q-4,20 2,22 L-6,26 Z" fill={P.skinS} />
        {/* hair on top, fringe falling over the forehead */}
        <path d="M-22,-6 Q-24,-30 2,-31 Q22,-30 22,-14 Q14,-20 10,-12 Q4,-20 -2,-12 Q-8,-18 -12,-6 Z" fill={P.hair} stroke={P.ink} strokeWidth={lw} strokeLinejoin="round" />
        <path d="M-8,-27 Q4,-30 14,-24" fill="none" stroke={P.hairH} strokeWidth={2.4} strokeLinecap="round" />
        {/* headband + tails */}
        <path d="M-22,-14 Q0,-22 21,-15 L21,-9 Q0,-16 -22,-8 Z" fill={P.band} stroke={P.ink} strokeWidth={lw * 0.8} strokeLinejoin="round" />
        <path d={`M-22,-11 L${f(bandTail[0])} Q${f(bandTail[1])} ${f(bandTail[2])}`} fill="none" stroke={P.ink} strokeWidth={7} strokeLinecap="round" />
        <path d={`M-22,-11 L${f(bandTail[0])} Q${f(bandTail[1])} ${f(bandTail[2])}`} fill="none" stroke={P.band} strokeWidth={4} strokeLinecap="round" />
        {/* ear, eye, brow, jaw line */}
        <path d="M-6,-2 q-6,4 -1,10" fill={P.skinS} stroke={P.ink} strokeWidth={lw * 0.8} />
        <path d="M10,-4 L17,-3" stroke={P.ink} strokeWidth={3} strokeLinecap="round" />
        <path d="M8,-9 L19,-8" stroke={P.ink} strokeWidth={3.2} strokeLinecap="round" />
        <path d="M18,12 L14,13" stroke={P.ink} strokeWidth={1.6} strokeLinecap="round" />
      </g>
      {leg3(lF)}
      {p.bow > 0.5 && (
        <g>
          <path d={bowPath} stroke={P.ink} strokeWidth={11} fill="none" strokeLinecap="round" />
          <path d={bowPath} stroke={P.bow} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d={`M${f(bt)} L${f(sm)} L${f(bb)}`} stroke={rim ?? P.string} strokeWidth={2} fill="none" />
          {p.arrow && (
            <g>
              <line x1={sm[0]} y1={sm[1]} x2={hand[0] + 70} y2={hand[1] - 3} stroke={P.ink} strokeWidth={6} strokeLinecap="round" />
              <line x1={sm[0]} y1={sm[1]} x2={hand[0] + 70} y2={hand[1] - 3} stroke={P.trou} strokeWidth={3} strokeLinecap="round" />
              <path d={`M${hand[0] + 78},${hand[1] - 3} l-12,-6 l0,12 Z`} fill={P.ink} />
            </g>
          )}
        </g>
      )}
      {arm3(aF)}
      {rim && mode === "color" && (
        <g opacity={0.9}>
          <path d={`M${f(add(Hc, [-22, -10]))} Q${f(add(Hc, [-4, -34]))} ${f(add(Hc, [18, -24]))}`} stroke={rim} strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d={`M${f(add(S, [-30, 4]))} L${f(add(S, [-34, 30]))}`} stroke={rim} strokeWidth={3} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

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
    <line x1={-170} y1={0} x2={-12} y2={0} stroke={color} strokeWidth={9} strokeLinecap="round" />
    <line x1={-170} y1={0} x2={-12} y2={0} stroke="#E8D9B0" strokeWidth={4} strokeLinecap="round" />
    <path d="M0,0 L-30,-12 L-24,0 L-30,12 Z" fill={color} />
    <path d="M-150,0 L-182,-20 L-168,0 L-182,20 Z" fill={fletch} stroke={color} strokeWidth={2} />
    <path d="M-132,0 L-162,-17 L-150,0 L-162,17 Z" fill={fletch} stroke={color} strokeWidth={2} />
  </g>
);
