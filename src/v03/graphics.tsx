// V03 «پشتِ دیوار» · code graphics in the film's own look: ink on warm paper (the stills are hand-drawn sepia ink).
// Every graphic is a pure function of film time t; strokes "draw" themselves on the narration's words.
import React from "react";
import { F } from "../styles/painted-story/lib/fonts";
import { clamp, ease, mix, noise1, ramp } from "../styles/painted-story/lib/time";

export const P = {
  paper: "#EFE6D6", paper2: "#E2D5BE", ink: "#2E241C", inkSoft: "rgba(46,36,28,0.55)", stone: "#8A8378", stoneDark: "#5E5850",
  ochre: "#C98A2E", rust: "#9A3B27", blue: "#4A6378", lamp: "#F2B24C",
};

/** warm paper with fibres and a soft vignette */
export const Paper: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: `radial-gradient(130% 110% at 50% 45%, ${P.paper} 55%, ${P.paper2} 100%)` }}>
    <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: 0.5, mixBlendMode: "multiply" }}>
      <filter id="fib"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.06" numOctaves="2" seed={3} /><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.2  0 0 0 0.18 0" /></filter>
      <rect width="1920" height="1080" filter="url(#fib)" />
    </svg>
    <div style={{ position: "absolute", inset: 0, transform: `translate(${noise1(t * 0.3, 5) * 4}px, ${noise1(t * 0.27, 9) * 3}px)` }} />
  </div>
);

/** ink wobble so lines look hand-drawn */
const InkDefs: React.FC = () => (
  <defs>
    <filter id="ink" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={7} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" />
    </filter>
    <marker id="arrowR" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill={P.rust} />
    </marker>
  </defs>
);

/** a path that draws itself between t0 and t1 */
const Draw: React.FC<{ d: string; t: number; t0: number; dur?: number; stroke?: string; w?: number; dash?: string; marker?: boolean; len?: number }> = ({ d, t, t0, dur = 0.9, stroke = P.ink, w = 4, dash, marker, len = 2400 }) => {
  const u = ease.out(ramp(t, t0, t0 + dur));
  if (u <= 0) return null;
  return (
    <g>
      <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${len}`} strokeDashoffset={(1 - u) * len} markerEnd={marker && u > 0.97 ? "url(#arrowR)" : undefined} />
      {dash ? <path d={d} fill="none" stroke={P.paper} strokeWidth={w + 1} strokeDasharray={dash} opacity={u} /> : null}
    </g>
  );
};

/** Persian label that blurs in */
export const Label: React.FC<{ t: number; t0: number; x: number; y: number; s: string; size?: number; color?: string; family?: string; anchor?: "c" | "r" | "l" }> = ({ t, t0, x, y, s, size = 40, color = P.ink, family = F.faB, anchor = "c" }) => {
  const u = ease.out(ramp(t, t0, t0 + 0.5));
  if (u <= 0) return null;
  const tx = anchor === "c" ? "-50%" : anchor === "r" ? "-100%" : "0";
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(${tx}, -50%) translateY(${(1 - u) * 10}px)`, opacity: u, filter: `blur(${(1 - u) * 6}px)`, fontFamily: family, fontSize: size, color, direction: "rtl", whiteSpace: "nowrap" }}>
      {s}
    </div>
  );
};

/** the wall in cross-section: three stepped tiers rising from the ground to the clouds. side = which way the steps face */
const WallSection: React.FC<{ x: number; ground: number; top: number; side: 1 | -1; u: number }> = ({ x, ground, top, side, u }) => {
  const h = (ground - top) * u;
  const tiers = [
    { w: 92, a: 0, b: 0.3 },
    { w: 70, a: 0.3, b: 0.6 },
    { w: 50, a: 0.6, b: 1 },
  ];
  return (
    <g filter="url(#ink)">
      {tiers.map((tr, i) => {
        const y1 = ground - (ground - top) * tr.a, y0 = ground - (ground - top) * tr.b;
        const yv0 = Math.max(y0, ground - h);
        if (yv0 >= y1) return null;
        const xl = side === 1 ? x : x - tr.w;
        return <rect key={i} x={xl} y={yv0} width={tr.w} height={y1 - yv0} fill={P.stone} stroke={P.ink} strokeWidth={4} />;
      })}
      {/* block courses */}
      {Array.from({ length: 22 }, (_, k) => {
        const y = ground - (k + 1) * ((ground - top) / 23);
        if (y < ground - h) return null;
        const frac = (ground - y) / (ground - top);
        const w = frac < 0.3 ? 92 : frac < 0.6 ? 70 : 50;
        const xl = side === 1 ? x : x - w;
        return <line key={k} x1={xl + 4} x2={xl + w - 4} y1={y} y2={y} stroke={P.stoneDark} strokeWidth={2} opacity={0.6} />;
      })}
    </g>
  );
};

/** puffy ink cloud */
const Cloud: React.FC<{ x: number; y: number; s: number; t: number; seed: number }> = ({ x, y, s, t, seed }) => {
  const dx = noise1(t * 0.15, seed) * 18;
  return (
    <g transform={`translate(${x + dx},${y}) scale(${s})`} filter="url(#ink)">
      <path d="M-120,20 C-130,-10 -90,-30 -60,-18 C-50,-50 0,-55 15,-25 C40,-45 90,-35 90,-5 C125,-5 130,25 100,30 Z" fill="#F7F1E6" stroke={P.ink} strokeWidth={3.5} />
    </g>
  );
};

/** tiny town of houses between the walls */
const Town: React.FC<{ x0: number; x1: number; ground: number; u: number; lit?: number }> = ({ x0, x1, ground, u, lit = 0 }) => {
  const n = 16;
  return (
    <g filter="url(#ink)" opacity={u}>
      {Array.from({ length: n }, (_, i) => {
        const w = 44 + ((i * 37) % 22), hh = 34 + ((i * 53) % 30);
        const x = x0 + ((x1 - x0 - 60) * i) / (n - 1);
        const yy = ground - hh * ease.out(clamp(u * 1.6 - i * 0.04));
        return (
          <g key={i}>
            <rect x={x} y={yy} width={w} height={ground - yy} fill={i % 3 ? "#CDBB9B" : "#BFA984"} stroke={P.ink} strokeWidth={3} />
            <path d={`M${x - 5},${yy} L${x + w / 2},${yy - 22} L${x + w + 5},${yy} Z`} fill="#4A4640" stroke={P.ink} strokeWidth={3} />
            <rect x={x + w * 0.35} y={yy + 10} width={9} height={10} fill={lit > 0 ? P.lamp : "#6b5b48"} opacity={lit > 0 ? 0.4 + 0.6 * lit : 1} />
          </g>
        );
      })}
    </g>
  );
};

const GROUND = 905, TOP = 150, WL = 470, WR = 1450;

/** G01 · lines 13–15: the town has no roof — anything in the outside air would blow over the wall; and nobody got sick */
export const G01: React.FC<{ t: number; t0: number; tRoof: number; tWind: number; tSick: number }> = ({ t, t0, tRoof, tWind, tSick }) => {
  const uIn = ease.out(ramp(t, t0, t0 + 0.9));
  const push = mix(1.0, 1.06, ease.inOut(ramp(t, t0, t0 + 14)));
  const windU = ramp(t, tWind, tWind + 1.6);
  const dots = Array.from({ length: 18 }, (_, i) => i);
  // a gust path from outside-left, over the rim, down into the streets
  const gust = (k: number) => `M ${-40} ${380 + k * 70} C ${150} ${240 + k * 40}, ${WL - 40} ${TOP - 40 + k * 30}, ${WL + 140} ${TOP + 40 + k * 40} S ${760 + k * 120} ${620 + k * 30}, ${900 + k * 150} ${GROUND - 90}`;
  const sickU = ease.out(ramp(t, tSick, tSick + 0.5));
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 60%" }}>
      <Paper t={t} />
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <InkDefs />
        <line x1={60} x2={1860} y1={GROUND} y2={GROUND} stroke={P.ink} strokeWidth={5} filter="url(#ink)" opacity={uIn} />
        <WallSection x={WL} ground={GROUND} top={TOP} side={-1} u={uIn} />
        <WallSection x={WR} ground={GROUND} top={TOP} side={1} u={uIn} />
        <Cloud x={WL - 30} y={TOP + 10} s={1.1} t={t} seed={2} />
        <Cloud x={WR + 30} y={TOP + 5} s={1.15} t={t} seed={4} />
        <Town x0={WL + 40} x1={WR - 30} ground={GROUND} u={ease.out(ramp(t, t0 + 0.3, t0 + 1.4))} />
        {/* open sky: a dashed "roof that isn't there" */}
        <Draw d={`M ${WL + 20} ${TOP + 80} L ${WR - 20} ${TOP + 80}`} t={t} t0={tRoof} dur={0.8} stroke={P.inkSoft} w={4} len={1500} />
        {t > tRoof + 0.6 ? <path d={`M ${WL + 20} ${TOP + 80} L ${WR - 20} ${TOP + 80}`} stroke={P.paper} strokeWidth={6} strokeDasharray="18 26" opacity={ramp(t, tRoof + 0.6, tRoof + 1)} /> : null}
        {/* the wind, carrying "poison" */}
        {[0, 1, 2].map((k) => (
          <Draw key={k} d={gust(k)} t={t} t0={tWind + k * 0.35} dur={1.6} stroke={P.rust} w={5} marker len={2200} />
        ))}
        {windU > 0
          ? dots.map((i) => {
              const k = i % 3;
              const ph = ((t - tWind) * 0.22 + i / dots.length) % 1;
              // approximate positions along the gust with a quadratic sweep
              const x = mix(-40, 900 + k * 150, ph), y = 330 + k * 70 + (TOP - 260) * Math.sin(Math.PI * Math.min(ph * 1.4, 1)) + (GROUND - 420 - k * 70) * Math.max(0, ph * 1.4 - 0.6) / 0.8;
              return <circle key={i} cx={x} cy={Math.min(y, GROUND - 40)} r={6} fill={P.rust} opacity={0.55 * windU} />;
            })
          : null}
      </svg>
      <Label t={t} t0={tRoof + 0.3} x={960} y={TOP + 40} s="بدونِ سقف" size={42} color={P.ink} />
      <Label t={t} t0={tWind + 0.2} x={200} y={560} s="هوای بیرون" size={38} color={P.rust} />
      {sickU > 0 ? (
        <div style={{ position: "absolute", left: 960, top: 690, transform: `translate(-50%,-50%) scale(${mix(1.3, 1, sickU)})`, opacity: sickU, display: "flex", alignItems: "center", gap: 22, direction: "rtl", padding: "14px 34px", background: "rgba(239,230,214,0.92)", border: `4px solid ${P.ink}`, borderRadius: 14 }}>
          <span style={{ fontFamily: F.faB, fontSize: 44, color: P.ink }}>مریض توی صد سال:</span>
          <span style={{ fontFamily: F.num, fontSize: 64, color: P.rust }}>0</span>
        </div>
      ) : null}
    </div>
  );
};

/** the title card over the last hook still */
export const TitleCard: React.FC<{ t: number; t0: number; hold: number; sub?: string }> = ({ t, t0, hold, sub }) => {
  if (t < t0 || t > t0 + hold + 0.6) return null;
  const u = ease.out(ramp(t, t0, t0 + 0.9)), o = 1 - ease.in(ramp(t, t0 + hold - 0.2, t0 + hold + 0.5));
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: u * o, background: `rgba(10,8,6,${0.35 * u * o})` }}>
      <div style={{ fontFamily: F.head, fontSize: 190, color: "#F3E7D2", direction: "rtl", letterSpacing: 2, transform: `scale(${mix(1.08, 1, u)})`, filter: `blur(${(1 - u) * 8}px)`, textShadow: "0 6px 40px rgba(0,0,0,0.8)" }}>پشتِ دیوار</div>
      {sub ? <div style={{ fontFamily: F.faB, fontSize: 44, color: P.lamp, direction: "rtl", marginTop: 6, opacity: ramp(t, t0 + 0.6, t0 + 1.2), textShadow: "0 3px 18px rgba(0,0,0,0.8)" }}>{sub}</div> : null}
    </div>
  );
};

/** G02 · lines 19–21: the wall in cross-section, a height counter climbing to ~1000 m, two set-backs = three tiers, top lost in cloud */
export const G02: React.FC<{ t: number; t0: number; tH: number; tStep: number; tThree: number; tCloud: number }> = ({ t, t0, tH, tStep, tThree, tCloud }) => {
  const G = 965, T = 120, X = 1060; // ground, top, outer (right) face of the wall
  const H = G - T;
  const tiers = [
    { w: 300, a: 0, b: 0.3 },
    { w: 215, a: 0.3, b: 0.6 },
    { w: 140, a: 0.6, b: 1 },
  ];
  const uIn = ease.out(ramp(t, t0, t0 + 0.8));
  const grow = ease.inOut(ramp(t, t0 + 0.2, tH + 0.6)); // the counter climbs while the narrator says the height
  const meters = Math.round(1000 * grow);
  const yMark = G - H * grow;
  const push = mix(1.0, 1.05, ease.inOut(ramp(t, t0, t0 + 16)));
  const cloudU = ease.inOut(ramp(t, tCloud, tCloud + 2.2));
  const houseH = H / 30;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 70%" }}>
      <Paper t={t} />
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <InkDefs />
        <line x1={80} x2={1840} y1={G} y2={G} stroke={P.ink} strokeWidth={5} filter="url(#ink)" opacity={uIn} />
        {/* the three tiers, stepping back on the town side (left) */}
        <g filter="url(#ink)" opacity={uIn}>
          {tiers.map((tr, i) => {
            const y1 = G - H * tr.a, y0 = G - H * tr.b;
            return <rect key={i} x={X - tr.w} y={y0} width={tr.w} height={y1 - y0} fill={P.stone} stroke={P.ink} strokeWidth={4.5} />;
          })}
          {Array.from({ length: 30 }, (_, k) => {
            const y = G - (k + 1) * (H / 31);
            const f = (G - y) / H;
            const w = f < 0.3 ? 300 : f < 0.6 ? 215 : 140;
            return <line key={k} x1={X - w + 5} x2={X - 5} y1={y} y2={y} stroke={P.stoneDark} strokeWidth={2} opacity={0.55} />;
          })}
          {/* the square holes */}
          {Array.from({ length: 14 }, (_, k) => {
            const y = G - 40 - k * (H / 14.5);
            return <rect key={k} x={X - 22} y={y} width={12} height={12} fill={P.ink} opacity={0.7} />;
          })}
        </g>
        {/* a house at the foot, for scale: the wall is ~30 houses tall */}
        <g filter="url(#ink)" opacity={ramp(t, t0 + 0.6, t0 + 1.2)}>
          <rect x={X - 300 - 70} y={G - houseH} width={46} height={houseH} fill="#CDBB9B" stroke={P.ink} strokeWidth={3} />
          <path d={`M${X - 375},${G - houseH} L${X - 347},${G - houseH - 16} L${X - 319},${G - houseH} Z`} fill="#4A4640" stroke={P.ink} strokeWidth={3} />
        </g>
        {/* height ruler on the outside face */}
        <g opacity={uIn}>
          <line x1={X + 90} x2={X + 90} y1={G} y2={T} stroke={P.inkSoft} strokeWidth={3} />
          {Array.from({ length: 11 }, (_, k) => (
            <line key={k} x1={X + 78} x2={X + 102} y1={G - (H * k) / 10} y2={G - (H * k) / 10} stroke={P.inkSoft} strokeWidth={3} opacity={G - (H * k) / 10 >= yMark - 1 ? 1 : 0.25} />
          ))}
          <line x1={X + 90} x2={X + 90} y1={G} y2={yMark} stroke={P.rust} strokeWidth={6} />
          <path d={`M ${X + 70} ${yMark} L ${X + 110} ${yMark}`} stroke={P.rust} strokeWidth={6} />
        </g>
        {/* the two set-backs */}
        {[0.3, 0.6].map((f, i) => {
          const y = G - H * f, xl = X - tiers[i].w, xr = X - tiers[i + 1].w;
          const u = ease.out(ramp(t, tStep + i * 0.45, tStep + i * 0.45 + 0.6));
          return u > 0 ? (
            <g key={i} opacity={u}>
              <circle cx={(xl + xr) / 2} cy={y - 4} r={10 + 30 * (1 - u)} fill="none" stroke={P.ochre} strokeWidth={5} />
              <line x1={xl - 30} x2={xr} y1={y} y2={y} stroke={P.ochre} strokeWidth={6} strokeLinecap="round" />
            </g>
          ) : null;
        })}
        {/* cloud ceiling swallowing the top tier */}
        {cloudU > 0
          ? [0, 1, 2, 3, 4].map((k) => (
              <g key={k} opacity={cloudU}>
                <Cloud x={X - 420 + k * 210 + (1 - cloudU) * (k % 2 ? 180 : -180)} y={T + 30 + (k % 2) * 60} s={1.35} t={t} seed={k + 3} />
              </g>
            ))
          : null}
      </svg>
      {/* the counter rides the marker */}
      <div style={{ position: "absolute", left: X + 130, top: Math.max(yMark, T + 40), transform: "translateY(-50%)", opacity: uIn * (1 - 0.75 * cloudU), display: "flex", alignItems: "baseline", gap: 14, direction: "rtl" }}>
        <span style={{ fontFamily: F.num, fontSize: 92, color: P.rust }}>{meters}</span>
        <span style={{ fontFamily: F.faB, fontSize: 42, color: P.ink }}>متر</span>
      </div>
      <Label t={t} t0={t0 + 1.0} x={X - 395} y={G - 18} s="یه خونه" size={32} color={P.inkSoft} anchor="r" />
      {[0, 1].map((i) => (
        <Label key={i} t={t} t0={tStep + i * 0.45 + 0.2} x={X - tiers[i].w - 50} y={G - H * [0.3, 0.6][i]} s="عقب‌نشینی" size={34} color={P.ochre} anchor="r" />
      ))}
      {[0, 1, 2].map((i) => (
        <Label key={i} t={t} t0={tThree + i * 0.3} x={X - tiers[i].w - 30} y={G - H * (tiers[i].a + tiers[i].b) / 2 + (i === 2 ? 60 : 0)} s={`طبقه‌ی ${["اول", "دوم", "سوم"][i]}`} size={40} color={P.ink} anchor="r" />
      ))}
    </div>
  );
};

/** G03 · line 36: the 36 lamps along the main street light one by one; the boy's count */
export const G03: React.FC<{ t: number; t0: number; tA: number; tB: number }> = ({ t, t0, tA, tB }) => {
  const N = 36, G = 760;
  const uIn = ease.out(ramp(t, t0, t0 + 0.8));
  const lit = clamp((t - tA) / (tB - tA)) * N;
  const n = Math.min(N, Math.floor(lit));
  const dusk = 0.25 + 0.35 * ramp(t, t0, tB);
  const push = mix(1.0, 1.05, ease.inOut(ramp(t, t0, t0 + 12)));
  // the street recedes: lamps get smaller toward the right (vanishing point)
  const pos = (i: number) => {
    const f = i / (N - 1);
    const s = mix(1, 0.32, Math.pow(f, 0.8));
    return { x: mix(140, 1640, 1 - Math.pow(1 - f, 1.25)), s };
  };
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "40% 60%" }}>
      <Paper t={t} />
      <div style={{ position: "absolute", inset: 0, background: `rgba(26,32,52,${dusk})` }} />
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <InkDefs />
        <defs>
          <radialGradient id="glow"><stop offset="0" stopColor={P.lamp} stopOpacity="0.85" /><stop offset="1" stopColor={P.lamp} stopOpacity="0" /></radialGradient>
        </defs>
        <path d={`M 60 ${G + 40} L 1860 ${G - 120}`} stroke={P.ink} strokeWidth={5} filter="url(#ink)" opacity={uIn} />
        {Array.from({ length: N }, (_, i) => {
          const { x, s } = pos(i);
          const base = G + 40 - (x - 60) * (160 / 1800);
          const hgt = 300 * s, top = base - hgt;
          const on = i < n ? 1 : i === n ? clamp(lit - n) : 0;
          const pop = i < n ? 1 : ease.outBack(clamp((lit - n) * 1.4));
          return (
            <g key={i} opacity={uIn}>
              {on > 0 ? <circle cx={x} cy={top - 8 * s} r={110 * s * (0.6 + 0.4 * pop)} fill="url(#glow)" opacity={on} /> : null}
              <g filter="url(#ink)">
                <line x1={x} x2={x} y1={base} y2={top} stroke={P.ink} strokeWidth={Math.max(2, 7 * s)} />
                <rect x={x - 14 * s} y={top - 30 * s} width={28 * s} height={30 * s} fill={on > 0 ? P.lamp : "#3a3530"} stroke={P.ink} strokeWidth={Math.max(1.5, 3.5 * s)} />
                <path d={`M${x - 18 * s},${top - 30 * s} L${x},${top - 46 * s} L${x + 18 * s},${top - 30 * s} Z`} fill={P.ink} />
              </g>
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: 960, top: 190, transform: "translate(-50%,-50%)", opacity: uIn, display: "flex", alignItems: "baseline", gap: 18, direction: "ltr", padding: "10px 40px", background: "rgba(239,230,214,0.9)", border: `4px solid ${P.ink}`, borderRadius: 16 }}>
        <span style={{ fontFamily: F.num, fontSize: 110, color: P.rust, minWidth: 130, textAlign: "right" }}>{n}</span>
        <span style={{ fontFamily: F.num, fontSize: 56, color: P.inkSoft }}>/ 36</span>
      </div>
    </div>
  );
};
