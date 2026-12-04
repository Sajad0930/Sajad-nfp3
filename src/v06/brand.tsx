// Lantern Log · channel art drawn in code with the mascot: avatar 800×800, banner 2560×1440 (title inside the
// 1546×423 all-devices safe area).
import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { MascotDefs, Stick, S_REST } from "./mascot";

const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TITLE = "'Arial Black', 'Helvetica Neue', Arial, sans-serif";

const Night: React.FC<{ w: number; h: number; stars?: number }> = ({ w, h, stars = 120 }) => (
  <>
    <defs>
      <linearGradient id="bnSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#070C22" />
        <stop offset="0.65" stopColor="#14244F" />
        <stop offset="1" stopColor="#25407A" />
      </linearGradient>
    </defs>
    <rect width={w} height={h} fill="url(#bnSky)" />
    {Array.from({ length: stars }, (_, i) => (
      <circle key={i} cx={rnd(i) * w} cy={rnd(i * 3.1) * h * 0.8} r={1.5 + rnd(i * 7) * 2.5} fill="#E8EEFF" opacity={0.35 + rnd(i * 5) * 0.6} />
    ))}
  </>
);

export const LLAvatar: React.FC = () => (
  <AbsoluteFill style={{ background: "#0A1230" }}>
    <svg width={800} height={800} viewBox="0 0 800 800">
      <MascotDefs />
      <Night w={800} h={800} stars={40} />
      <circle cx={400} cy={400} r={392} fill="none" stroke="#FFB547" strokeWidth={10} opacity={0.9} />
      {/* a big close-up: head, beanie and the lantern lifted beside the face */}
      <g transform="translate(0,0)">
        <Stick p={{ ...S_REST, x: 340, y: 940, s: 2.6, aF: [62, 70], look: 0.55, brow: 0.3, mouth: 0.5, glow: 1.2 }} t={1} />
      </g>
    </svg>
  </AbsoluteFill>
);

export const LLBanner: React.FC = () => {
  const W = 2560, H = 1440;
  return (
    <AbsoluteFill style={{ background: "#0A1230" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <MascotDefs />
        <Night w={W} h={H} />
        {/* far snowy hills and a stopped night train across the whole width (seen on TVs and desktops) */}
        <path d={`M0,${H * 0.66} Q${W * 0.25},${H * 0.6} ${W * 0.5},${H * 0.64} T${W},${H * 0.62} L${W},${H} L0,${H} Z`} fill="#C9D6EE" />
        <g transform={`translate(2060,${H * 0.535})`}>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(${i * 250},0)`}>
              <rect width={238} height={120} rx={12} fill="#26324F" stroke="#121A30" strokeWidth={6} />
              {[0, 1, 2].map((wi) => <rect key={wi} x={20 + wi * 72} y={24} width={52} height={42} rx={5} fill={(i + wi) % 4 === 1 ? "#FFD27A" : "#3B4870"} />)}
            </g>
          ))}
        </g>
        <path d={`M0,${H * 0.72} Q${W * 0.4},${H * 0.68} ${W},${H * 0.73} L${W},${H} L0,${H} Z`} fill="#DCE6F5" />
        {/* safe-area content: mascot + title */}
        <g>
          <rect x={(W - 1460) / 2} y={(H - 380) / 2} width={1460} height={380} rx={34} fill="rgba(8,12,34,0.72)" stroke="#FFB547" strokeWidth={5} />
          <Stick p={{ ...S_REST, x: 740, y: 800, s: 0.62, aF: [70, 40], look: 0.6, brow: 0.3, mouth: 0.4, glow: 1 }} t={1} />
          <text x={1400} y={H / 2 + 14} textAnchor="middle" fontFamily={TITLE} fontWeight={900} fontSize={128} fill="#FFF6E0" letterSpacing={4}>LANTERN LOG</text>
          <text x={1400} y={H / 2 + 100} textAnchor="middle" fontFamily={TITLE} fontWeight={700} fontSize={48} fill="#FFB547" letterSpacing={2}>Survival stories, one night at a time</text>
        </g>
        {Array.from({ length: 160 }, (_, i) => <circle key={`s${i}`} cx={rnd(i * 11) * W} cy={rnd(i * 13) * H} r={2 + rnd(i * 17) * 4} fill="#fff" opacity={0.55} />)}
      </svg>
    </AbsoluteFill>
  );
};

export const BrandCompositions: React.FC = () => (
  <>
    <Composition id="LL-Avatar" component={LLAvatar} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="LL-Banner" component={LLBanner} durationInFrames={1} fps={30} width={2560} height={1440} />
  </>
);
