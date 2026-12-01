// V02 · the bean figure: a cream capsule body with a round head, thick two-segment limbs (forward kinematics) and a
// tiny face. The same rig draws the «shadow» (black body, red rim and eyes). Local units, hip at (0,0), facing +x.
import React from "react";
import { COL } from "./theme";

/** angles in degrees · limbs: 0 = hanging straight down, + = swung forward · bends: elbow + = forearm forward,
 *  knee + = shin backward · torso: 0 = upright, + = leaning forward */
export type Pose = {
  x: number; y: number; dir: 1 | -1; s: number;
  torso: number; head: number;
  aB: [number, number]; aF: [number, number]; // back arm / front arm: [shoulder, elbow]
  lB: [number, number]; lF: [number, number]; // back leg / front leg: [hip, knee]
  eyes: number; // 1 open … 0 closed
  brow: number; // −1 sad · 0 calm · 1 determined/angry
  mouth: number; // −1 frown · 0 flat · 1 smile · 2 open (effort)
  look: number; // −1 … 1 pupils left/right (in facing space)
};

export const REST: Pose = {
  x: 540, y: 1250 - 122, dir: 1, s: 1, torso: 0, head: 0,
  aB: [-6, 8], aF: [6, 8], lB: [-3, 2], lF: [3, 2], eyes: 1, brow: 0, mouth: 0, look: 0.3,
};

const L = { torso: 112, headR: 50, upper: 58, fore: 54, armW: 25, thigh: 62, shin: 60, legW: 28, bodyW: 74 };
export const HIP_TO_FOOT = L.thigh + L.shin;

const rad = (d: number) => (d * Math.PI) / 180;
/** point at distance len from p in direction angle a (0 = down, + = forward) */
const down = (p: [number, number], a: number, len: number): [number, number] => [p[0] + Math.sin(rad(a)) * len, p[1] + Math.cos(rad(a)) * len];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp2 = (a: [number, number], b: [number, number], k: number): [number, number] => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
export const mix = (a: Pose, b: Pose, k: number): Pose => ({
  x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), dir: k < 0.5 ? a.dir : b.dir, s: lerp(a.s, b.s, k),
  torso: lerp(a.torso, b.torso, k), head: lerp(a.head, b.head, k),
  aB: lerp2(a.aB, b.aB, k), aF: lerp2(a.aF, b.aF, k), lB: lerp2(a.lB, b.lB, k), lF: lerp2(a.lF, b.lF, k),
  eyes: lerp(a.eyes, b.eyes, k), brow: lerp(a.brow, b.brow, k), mouth: lerp(a.mouth, b.mouth, k), look: lerp(a.look, b.look, k),
});

/** pose keys [time, pose] → pose at t (each move: fast in, soft landing) */
export const poseAt = (keys: [number, Partial<Pose>][], t: number, base: Pose = REST, dur = 0.45): Pose => {
  let cur: Pose = { ...base, ...keys[0][1] };
  for (let i = 1; i < keys.length; i++) {
    const [tk, p] = keys[i];
    if (t < tk) break;
    const k = Math.min(1, (t - tk) / dur);
    const e = 1 - Math.pow(1 - k, 3);
    cur = mix(cur, { ...cur, ...p }, e);
  }
  return cur;
};

/** run / walk cycle (phase in cycles) */
export const stride = (ph: number, run: number): Partial<Pose> => {
  const s = Math.sin(ph * Math.PI * 2), c = Math.cos(ph * Math.PI * 2);
  const amp = lerp(24, 42, run);
  return {
    lF: [s * amp, Math.max(0, -c) * lerp(30, 85, run) + 6],
    lB: [-s * amp, Math.max(0, c) * lerp(30, 85, run) + 6],
    aF: [-s * amp * 0.9, lerp(20, 80, run)],
    aB: [s * amp * 0.9, lerp(20, 80, run)],
    torso: lerp(4, 14, run),
  };
};
/** the hip bobs twice per cycle */
export const bob = (ph: number, run: number) => -Math.abs(Math.cos(ph * Math.PI * 2)) * lerp(6, 16, run);

/** world position of a hand ("F" front / "B" back) — to put a phone or a book in it */
export const handPos = (p: Pose, which: "F" | "B" = "F"): [number, number] => {
  const tA = p.torso;
  const sh: [number, number] = [Math.sin(rad(tA)) * (L.torso - 22), -Math.cos(rad(tA)) * (L.torso - 22)];
  const [s, e] = which === "F" ? p.aF : p.aB;
  const a1 = s + tA * 0.6;
  const el = down(sh, a1, L.upper);
  const h = down(el, a1 + e, L.fore);
  return [p.x + h[0] * p.dir * p.s, p.y + h[1] * p.s];
};
/** world position of the head centre */
export const headPos = (p: Pose): [number, number] => {
  const len = L.torso + 20;
  return [p.x + Math.sin(rad(p.torso)) * len * p.dir * p.s, p.y - Math.cos(rad(p.torso)) * len * p.s];
};

type Variant = "me" | "shadow";

const Limb: React.FC<{ a: [number, number]; b: [number, number]; c: [number, number]; w: number; v: Variant }> = ({ a, b, c, w, v }) => {
  const d = `M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]}`;
  return (
    <>
      <path d={d} stroke={v === "me" ? COL.figEdge : COL.red} strokeWidth={w + (v === "me" ? 5 : 6)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={v === "me" ? COL.fig : COL.shadow} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
};

export const Figure: React.FC<{ p: Pose; v?: Variant; glow?: number; opacity?: number }> = ({ p, v = "me", glow = 1, opacity = 1 }) => {
  const hip: [number, number] = [0, 0];
  const tA = p.torso; // torso direction (up, leaning forward)
  const up = (len: number): [number, number] => [Math.sin(rad(tA)) * len, -Math.cos(rad(tA)) * len];
  const headC = up(L.torso + 20);
  const sh = up(L.torso - 22);
  const arm = ([s, e]: [number, number]) => {
    const a1 = s + tA * 0.6;
    const el = down(sh, a1, L.upper);
    return [sh, el, down(el, a1 + e, L.fore)] as [number, number][];
  };
  const leg = ([h, k]: [number, number]) => {
    const kn = down(hip, h, L.thigh);
    return [hip, kn, down(kn, h - k, L.shin)] as [number, number][];
  };
  const [bA, fA, bL, fL] = [arm(p.aB), arm(p.aF), leg(p.lB), leg(p.lF)];
  const back = v === "me" ? COL.figBack : "#050506";
  const fill = v === "me" ? COL.fig : COL.shadow;
  const edge = v === "me" ? COL.figEdge : COL.red;
  const LimbB: React.FC<{ pts: [number, number][]; w: number }> = ({ pts, w }) => (
    <g>
      <path d={`M${pts[0][0]},${pts[0][1]} L${pts[1][0]},${pts[1][1]} L${pts[2][0]},${pts[2][1]}`} stroke={edge} strokeWidth={w + 5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${pts[0][0]},${pts[0][1]} L${pts[1][0]},${pts[1][1]} L${pts[2][0]},${pts[2][1]}`} stroke={back} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  // face (facing +x): two dot eyes, short brows, a small mouth
  const eyeY = -4, ex = 10 + p.look * 8;
  const eyeH = Math.max(0.6, 9 * p.eyes);
  const browTilt = p.brow * 16; // + = inner end down (determined), − = inner end up (sad)
  const faceCol = v === "me" ? COL.face : COL.red;
  const mouthPath =
    p.mouth >= 1.5 ? null
      : `M${ex - 10},${20} Q${ex},${20 - p.mouth * 9} ${ex + 10},${20}`;
  return (
    <g opacity={opacity} transform={`translate(${p.x},${p.y}) scale(${p.dir * p.s},${p.s})`} filter={v === "shadow" ? `url(#redGlow)` : undefined}>
      {v === "shadow" && glow > 0 && (
        <g opacity={0.55 * glow}>
          <ellipse cx={headC[0] * 0.5} cy={headC[1] * 0.45} rx={120} ry={210} fill="url(#redHalo)" />
        </g>
      )}
      <LimbB pts={bL} w={L.legW} />
      <LimbB pts={bA} w={L.armW} />
      {/* body: capsule hip → neck, head circle on top */}
      <path d={`M0,8 L${headC[0] * 0.55},${headC[1] * 0.55}`} stroke={edge} strokeWidth={L.bodyW + 5} strokeLinecap="round" />
      <circle cx={headC[0]} cy={headC[1]} r={L.headR + 2.5} fill={edge} />
      <path d={`M0,8 L${headC[0] * 0.55},${headC[1] * 0.55}`} stroke={fill} strokeWidth={L.bodyW} strokeLinecap="round" />
      <circle cx={headC[0]} cy={headC[1]} r={L.headR} fill={fill} />
      <g transform={`translate(${headC[0]},${headC[1]}) rotate(${p.head})`}>
        {v === "me" ? (
          <>
            <ellipse cx={ex - 12} cy={eyeY} rx={4.6} ry={eyeH / 2} fill={faceCol} />
            <ellipse cx={ex + 12} cy={eyeY} rx={4.6} ry={eyeH / 2} fill={faceCol} />
            {Math.abs(p.brow) > 0.08 && (
              <>
                <line x1={ex - 20} y1={-17 - browTilt * 0.25} x2={ex - 6} y2={-17 + browTilt * 0.25} stroke={faceCol} strokeWidth={3.4} strokeLinecap="round" />
                <line x1={ex + 6} y1={-17 + browTilt * 0.25} x2={ex + 20} y2={-17 - browTilt * 0.25} stroke={faceCol} strokeWidth={3.4} strokeLinecap="round" />
              </>
            )}
            {mouthPath ? (
              <path d={mouthPath} stroke={faceCol} strokeWidth={3.2} fill="none" strokeLinecap="round" />
            ) : (
              <rect x={ex - 11} y={13} width={22} height={11} rx={4} fill={faceCol} />
            )}
          </>
        ) : (
          <>
            {/* the shadow: two red slits and a thin smirk */}
            <path d={`M${ex - 20},${-8} L${ex - 5},${-3}`} stroke={COL.red} strokeWidth={5} strokeLinecap="round" />
            <path d={`M${ex + 20},${-8} L${ex + 5},${-3}`} stroke={COL.red} strokeWidth={5} strokeLinecap="round" />
            <path d={`M${ex - 12},${17} Q${ex},${23} ${ex + 13},${14}`} stroke={COL.red} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
          </>
        )}
      </g>
      <Limb a={fL[0]} b={fL[1]} c={fL[2]} w={L.legW} v={v} />
      <Limb a={fA[0]} b={fA[1]} c={fA[2]} w={L.armW} v={v} />
    </g>
  );
};

/** shared SVG defs (glow filter, halo) — put once in every <svg> */
export const Defs: React.FC = () => (
  <defs>
    <filter id="redGlow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="9" result="b" />
      <feFlood floodColor={COL.red} floodOpacity="0.75" />
      <feComposite in2="b" operator="in" result="g" />
      <feMerge>
        <feMergeNode in="g" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <radialGradient id="redHalo">
      <stop offset="0" stopColor={COL.red} stopOpacity="0.35" />
      <stop offset="1" stopColor={COL.red} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="phoneGlow">
      <stop offset="0" stopColor={COL.phone} stopOpacity="0.55" />
      <stop offset="1" stopColor={COL.phone} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="warmGlow">
      <stop offset="0" stopColor={COL.warm} stopOpacity="0.5" />
      <stop offset="1" stopColor={COL.warm} stopOpacity="0" />
    </radialGradient>
    <linearGradient id="spot" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffffff" stopOpacity="0.0" />
      <stop offset="0.25" stopColor="#ffffff" stopOpacity="0.06" />
      <stop offset="1" stopColor="#ffffff" stopOpacity="0.13" />
    </linearGradient>
  </defs>
);
