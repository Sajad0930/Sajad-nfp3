// V06 · the channel mascot: a thin-line stickman with a big round white head, a red knit beanie and a hand lantern
// whose warm glow lights his face. Forward kinematics, local units: hip at (0,0), facing +x, ~430 px tall at s = 1.
import React from "react";
import { AbsoluteFill, Composition } from "remotion";

export type SPose = {
  x: number; y: number; s: number; dir: 1 | -1;
  torso: number; head: number;
  aF: [number, number]; aB: [number, number]; // shoulder, elbow
  lF: [number, number]; lB: [number, number]; // hip, knee
  eyes: number; brow: number; mouth: number; look: number; // brow −1 worried … 1 determined · mouth −1 … 1, 2 = open
  lantern: "F" | "B" | null; glow: number;
};
export const S_REST: SPose = { x: 0, y: 0, s: 1, dir: 1, torso: 0, head: 0, aF: [10, 10], aB: [-8, 8], lF: [5, 3], lB: [-5, 3], eyes: 1, brow: 0, mouth: 0, look: 0.2, lantern: "F", glow: 1 };

const INK = "#15131A";
const L = { torso: 120, neck: 10, headR: 62, upper: 66, fore: 62, thigh: 86, shin: 84 };
const rad = (d: number) => (d * Math.PI) / 180;
const dn = (p: [number, number], a: number, len: number): [number, number] => [p[0] + Math.sin(rad(a)) * len, p[1] + Math.cos(rad(a)) * len];

export type Kind = "mascot" | "person" | "conductor" | "girl" | "stranger" | "omar" | "elder";
export type Gear = { mask?: boolean; goggles?: boolean; torch?: boolean; beam?: number };
export const Stick: React.FC<{ p: SPose; t?: number; kind?: Kind; hat?: string; opacity?: number; gear?: Gear }> = ({ p, t = 0, kind = "mascot", hat, opacity = 1, gear = {} }) => {
  const INKc = kind === "stranger" ? "#05060C" : INK;
  const up = (len: number): [number, number] => [Math.sin(rad(p.torso)) * len, -Math.cos(rad(p.torso)) * len];
  const sh = up(L.torso);
  const neck = up(L.torso + L.neck);
  const hc: [number, number] = [neck[0] + Math.sin(rad(p.torso + p.head)) * L.headR * 0.92, neck[1] - Math.cos(rad(p.torso + p.head)) * L.headR * 0.92];
  const arm = ([s, e]: [number, number]) => { const a1 = s + p.torso * 0.6; const el = dn(sh, a1, L.upper); return [sh, el, dn(el, a1 + e, L.fore)] as [number, number][]; };
  const leg = ([h, k]: [number, number]) => { const kn = dn([0, 0], h, L.thigh); return [[0, 0], kn, dn(kn, h - k, L.shin)] as [number, number][]; };
  const aF = arm(p.aF), aB = arm(p.aB), lF = leg(p.lF), lB = leg(p.lB);
  const path = (pts: [number, number][]) => `M${pts.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" L")}`;
  const lh = p.lantern === "F" ? aF[2] : p.lantern === "B" ? aB[2] : null;
  const flick = 1 + 0.04 * Math.sin(t * 13) * Math.sin(t * 7.1);
  const ex = 14 + p.look * 14;
  return (
    <g opacity={opacity} transform={`translate(${p.x},${p.y}) scale(${p.dir * p.s},${p.s})`}>
      {kind === "stranger" && <path d={`M${sh[0] - 34},${sh[1] - 6} L${sh[0] + 34},${sh[1] - 6} L52,150 L-52,150 Z`} fill="#090A12" />}
      {lh && p.glow > 0 && !gear.torch && <circle cx={lh[0]} cy={lh[1] + 30} r={330 * flick} fill="url(#lanternGlow)" opacity={p.glow} />}
      {lh && gear.torch && p.glow > 0 && (
        <path d={`M${lh[0] + 22},${lh[1] - 6} L${lh[0] + 22 + 760},${lh[1] - 6 - 230 + (gear.beam ?? 0) * 300} L${lh[0] + 22 + 760},${lh[1] - 6 + 230 + (gear.beam ?? 0) * 300} Z`} fill="url(#torchBeam)" opacity={p.glow} />
      )}
      {/* rim light under the ink lines (readable on dark backgrounds) */}
      {kind !== "stranger" && (
        <g stroke="#DCE6FF" strokeOpacity={0.55} strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={path(lB)} />
          <path d={path(aB)} />
          <line x1={0} y1={0} x2={neck[0]} y2={neck[1]} />
          <path d={path(lF)} />
          <path d={path(aF)} />
        </g>
      )}
      {/* body: thin ink lines */}
      <path d={path(lB)} stroke={INKc} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={path(aB)} stroke={INKc} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <line x1={0} y1={0} x2={neck[0]} y2={neck[1]} stroke={INKc} strokeWidth={10} strokeLinecap="round" />
      <path d={path(lF)} stroke={INKc} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* scarf: a small red knot at the neck, tail in the wind */}
      {(kind === "mascot" || kind === "girl") && (
        <>
          <path d={`M${sh[0] - 14},${sh[1] + 6} L${sh[0] + 14},${sh[1] + 4}`} stroke={kind === "girl" ? "#E8B04A" : "#C7302B"} strokeWidth={12} strokeLinecap="round" />
          <path d={`M${sh[0] - 8},${sh[1] + 8} q-18,${20 + Math.sin(t * 8) * 4} -34,${26}`} stroke={kind === "girl" ? "#E8B04A" : "#C7302B"} strokeWidth={10} fill="none" strokeLinecap="round" />
        </>
      )}
      {/* head */}
      <g transform={`translate(${hc[0]},${hc[1]}) rotate(${p.head})`}>
        {kind === "girl" && <path d={`M${-L.headR + 6},-10 Q${-L.headR - 30},10 ${-L.headR - 18},60`} stroke="#3B2A20" strokeWidth={18} fill="none" strokeLinecap="round" />}
        <circle r={L.headR} fill={kind === "stranger" ? "#0B0C14" : "#FBFBF8"} stroke={INKc} strokeWidth={6} />
        {lh && <circle r={L.headR - 3} fill="#FFB547" opacity={0.18 * p.glow} />}
        {kind === "conductor" && (
          <g>
            <path d={`M${-L.headR + 2},-22 L${-L.headR + 8},${-L.headR - 6} L${L.headR - 8},${-L.headR - 6} L${L.headR - 2},-22 Z`} fill="#1E2A4A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M-10,-22 L74,-14 L66,-4 L-6,-12 Z" fill="#111827" stroke={INK} strokeWidth={4} />
            <circle cx={0} cy={-46} r={7} fill="#E8B04A" />
          </g>
        )}
        {kind === "person" && hat && (
          <path d={`M${-L.headR + 4},-16 Q${-L.headR + 8},${-L.headR - 24} 0,${-L.headR - 26} Q${L.headR - 8},${-L.headR - 24} ${L.headR - 4},-16 Z`} fill={hat} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        )}
        {kind === "girl" && <circle cx={-L.headR + 4} cy={-L.headR + 22} r={12} fill="#E8B04A" stroke={INK} strokeWidth={4} />}
        {kind === "omar" && (
          <g>
            <path d={`M${-L.headR + 2},-20 Q0,${-L.headR - 22} ${L.headR - 2},-20 Z`} fill="#2F5D50" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M10,-22 L84,-16 L76,-6 L8,-12 Z" fill="#244a40" stroke={INK} strokeWidth={4} />
            <path d={`M${ex - 26},24 Q${ex},62 ${ex + 26},24`} fill="#5b4636" stroke={INK} strokeWidth={4} />
          </g>
        )}
        {kind === "elder" && (
          <g>
            <path d={`M${-L.headR + 2},-6 Q${-L.headR},${-L.headR - 10} 0,${-L.headR - 4} Q${L.headR},${-L.headR - 10} ${L.headR - 2},-6 Q${L.headR - 20},-30 0,-34 Q${-L.headR + 20},-30 ${-L.headR + 2},-6 Z`} fill="#D9D6CF" stroke={INK} strokeWidth={5} />
            <circle cx={-L.headR + 10} cy={-L.headR + 8} r={16} fill="#D9D6CF" stroke={INK} strokeWidth={5} />
            <circle cx={ex - 18} cy={10} r={13} fill="none" stroke={INK} strokeWidth={3} />
            <circle cx={ex + 18} cy={10} r={13} fill="none" stroke={INK} strokeWidth={3} />
          </g>
        )}
        {kind === "mascot" && (<>
        {/* beanie: red knit cap with a folded cuff and a pompom */}
        <path d={`M${-L.headR + 4},-18 Q${-L.headR + 8},${-L.headR - 30} 0,${-L.headR - 34} Q${L.headR - 8},${-L.headR - 30} ${L.headR - 4},-18 Z`} fill="#C7302B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={-L.headR + 2} y={-30} width={(L.headR - 2) * 2} height={22} rx={10} fill="#A8231F" stroke={INK} strokeWidth={6} />
        {[-40, -20, 0, 20, 40].map((x) => <line key={x} x1={x} y1={-27} x2={x} y2={-12} stroke="#7E1714" strokeWidth={3} />)}
        <circle cx={-6} cy={-L.headR - 38} r={15} fill="#EDE6DA" stroke={INK} strokeWidth={5} />
        </>)}
        {/* face */}
        {kind !== "stranger" && (<>
        <ellipse cx={ex - 18} cy={10} rx={6.5} ry={Math.max(1, 9 * p.eyes)} fill={INK} />
        <ellipse cx={ex + 18} cy={10} rx={6.5} ry={Math.max(1, 9 * p.eyes)} fill={INK} />
        {Math.abs(p.brow) > 0.05 && (
          <>
            <line x1={ex - 30} y1={-6 - p.brow * 4} x2={ex - 10} y2={-6 + p.brow * 4} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
            <line x1={ex + 10} y1={-6 + p.brow * 4} x2={ex + 30} y2={-6 - p.brow * 4} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
          </>
        )}
        {p.mouth >= 1.5 ? <ellipse cx={ex} cy={36} rx={9} ry={11} fill={INK} /> : <path d={`M${ex - 12},34 Q${ex},${34 + p.mouth * 12} ${ex + 12},34`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />}
        </>)}
        {kind === "stranger" && <path d={`M${-L.headR - 6},-4 Q0,${-L.headR - 40} ${L.headR + 6},-4 L${L.headR + 24},4 L${-L.headR - 24},4 Z`} fill="#05060C" />}
        {gear.mask && (
          <g>
            <path d={`M${ex - 30},18 Q${ex - 34},54 ${ex},58 Q${ex + 34},54 ${ex + 30},18 Q${ex},10 ${ex - 30},18 Z`} fill="#F2F2EE" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <line x1={ex - 30} y1={22} x2={-L.headR + 4} y2={12} stroke={INK} strokeWidth={3} />
            <line x1={ex - 26} y1={44} x2={-L.headR + 10} y2={36} stroke={INK} strokeWidth={3} />
            <circle cx={ex + 6} cy={40} r={6} fill="#C9C9C3" stroke={INK} strokeWidth={2} />
          </g>
        )}
        {gear.goggles && (
          <g>
            <path d={`M${-L.headR + 2},2 L${ex - 34},4`} stroke="#3B3A40" strokeWidth={9} />
            <rect x={ex - 36} y={-6} width={72} height={30} rx={14} fill="#7FC3E8" fillOpacity={0.55} stroke={INK} strokeWidth={5} />
            <line x1={ex} y1={-6} x2={ex} y2={24} stroke={INK} strokeWidth={4} />
            <path d={`M${ex - 26},0 L${ex - 16},0`} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
          </g>
        )}
      </g>
      {/* flashlight */}
      {lh && gear.torch && (
        <g transform={`translate(${lh[0]},${lh[1]})`}>
          <rect x={-16} y={-14} width={34} height={18} rx={5} fill="#2B2B31" stroke={INK} strokeWidth={3} />
          <rect x={16} y={-18} width={10} height={26} rx={3} fill="#FFF1B8" stroke={INK} strokeWidth={3} />
        </g>
      )}
      {/* lantern */}
      {lh && !gear.torch && (
        <g transform={`translate(${lh[0]},${lh[1]})`}>
          <path d="M-10,0 Q0,-14 10,0" stroke={INK} strokeWidth={4} fill="none" />
          <rect x={-17} y={2} width={34} height={8} rx={3} fill="#3B3A40" stroke={INK} strokeWidth={3} />
          <rect x={-14} y={10} width={28} height={40} rx={6} fill="#FFD27A" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={31} rx={7} ry={11 * flick} fill="#FFF3C4" />
          <line x1={-14} y1={30} x2={14} y2={30} stroke={INK} strokeWidth={2.5} />
          <rect x={-18} y={50} width={36} height={8} rx={3} fill="#3B3A40" stroke={INK} strokeWidth={3} />
        </g>
      )}
      <path d={path(aF)} stroke={INKc} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

export const MascotDefs: React.FC = () => (
  <defs>
    <linearGradient id="torchBeam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#FFF1C4" stopOpacity="0.55" />
      <stop offset="1" stopColor="#FFF1C4" stopOpacity="0" />
    </linearGradient>
    <radialGradient id="lanternGlow">
      <stop offset="0" stopColor="#FFC768" stopOpacity="0.75" />
      <stop offset="0.4" stopColor="#FF9F3A" stopOpacity="0.25" />
      <stop offset="1" stopColor="#FF9F3A" stopOpacity="0" />
    </radialGradient>
  </defs>
);

// ───────────────────────────── the character sheet
const Label: React.FC<{ x: number; text: string }> = ({ x, text }) => (
  <text x={x} y={1010} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={30} fill="#5A5560">{text}</text>
);
export const MascotSheet: React.FC = () => {
  const base = 820;
  const poses: [string, Partial<SPose>][] = [
    ["calm", { x: 200, look: 0.1, aF: [12, 70], lantern: "F", brow: 0, mouth: 0.6 }],
    ["walking", { x: 520, torso: 8, lF: [26, 10], lB: [-22, 40], aB: [24, 14], aF: [-4, 80], look: 0.6, brow: 0.6 }],
    ["lantern up", { x: 860, aF: [118, -20], aB: [-14, 10], look: 0.8, head: -6, brow: -0.4, mouth: -0.3, eyes: 1 }],
    ["scared", { x: 1190, torso: -6, aF: [40, 100], aB: [60, 110], lF: [10, 6], lB: [-14, 10], look: -0.6, brow: -1, mouth: 2 }],
    ["running", { x: 1540, torso: 18, lF: [48, 20], lB: [-40, 80], aF: [-30, 90], aB: [40, 70], look: 0.8, brow: 0.9, mouth: 2 }],
  ];
  return (
    <AbsoluteFill style={{ background: "#ECEAE4" }}>
      <svg width={1920} height={1080}>
        <MascotDefs />
        <text x={960} y={92} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={54} fill="#15131A">Mascot · red beanie + lantern</text>
        <line x1={80} y1={base + 170} x2={1840} y2={base + 170} stroke="#C9C5BD" strokeWidth={3} />
        {poses.map(([name, p]) => (
          <g key={name}>
            <Stick p={{ ...S_REST, ...p, y: base, s: 0.95, glow: 0.55 } as SPose} t={1} />
            <Label x={p.x ?? 0} text={name} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
/** the same character in a night scene, to judge the look in the film */
export const MascotScene: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B1430" }}>
    <svg width={1920} height={1080}>
      <MascotDefs />
      <defs>
        <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0A1230" />
          <stop offset="1" stopColor="#1C2E5C" />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#nightSky)" />
      {Array.from({ length: 90 }, (_, i) => {
        const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * 1920, y = (Math.sin(i * 37.3) * 0.5 + 0.5) * 1080;
        return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#E8EEFF" opacity={0.75} />;
      })}
      {/* snowy ground and a stopped train in the distance */}
      <path d="M-50,760 Q600,700 1100,740 T1980,720 L1980,1100 L-50,1100 Z" fill="#DCE6F5" />
      <path d="M-50,800 Q700,760 1980,800 L1980,1100 L-50,1100 Z" fill="#C3D2EA" />
      <g transform="translate(1080,600)">
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${i * 230},0)`}>
            <rect x={0} y={0} width={220} height={120} rx={10} fill="#2A3554" stroke="#141B30" strokeWidth={5} />
            {[0, 1, 2].map((w) => <rect key={w} x={18 + w * 66} y={24} width={48} height={40} rx={4} fill={i === 0 && w === 1 ? "#FFD27A" : "#3E4C74"} />)}
          </g>
        ))}
      </g>
      <Stick p={{ ...S_REST, x: 640, y: 690, s: 1.05, torso: 6, aF: [70, 40], look: 0.7, brow: -0.4, mouth: 0, glow: 1 }} t={1} />
    </svg>
  </AbsoluteFill>
);

export const MascotCompositions: React.FC = () => (
  <>
    <Composition id="Mascot-Sheet" component={MascotSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="Mascot-Scene" component={MascotScene} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);

/** walk / run cycle for the stick figures (phase in cycles) */
export const sStride = (ph: number, run = 0): Partial<SPose> => {
  const a = Math.sin(ph * Math.PI * 2), c = Math.cos(ph * Math.PI * 2);
  const amp = 22 + 20 * run;
  return { lF: [a * amp, Math.max(0, -c) * (28 + 50 * run) + 4], lB: [-a * amp, Math.max(0, c) * (28 + 50 * run) + 4], aB: [a * amp * 0.8, 12 + 40 * run], torso: 4 + 12 * run };
};
