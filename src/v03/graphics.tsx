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

// ───────────────────────── shared bits for G04–G14 ─────────────────────────

/** paper board with a slow push-in; children are drawn into one 1920×1080 svg, `html` sits above it */
const Board: React.FC<{ t: number; t0: number; origin?: string; children?: React.ReactNode; html?: React.ReactNode }> = ({ t, t0, origin = "50% 55%", children, html }) => (
  <div style={{ position: "absolute", inset: 0, transform: `scale(${mix(1.0, 1.05, ease.inOut(ramp(t, t0, t0 + 14)))})`, transformOrigin: origin }}>
    <Paper t={t} />
    <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
      <InkDefs />
      {children}
    </svg>
    {html}
  </div>
);

/** a little ink stick figure (round head) */
const Stick: React.FC<{ x: number; y: number; s?: number; color?: string; arms?: "up" | "down" | "climb"; helmet?: boolean }> = ({ x, y, s = 1, color = P.ink, arms = "down", helmet }) => {
  const a = arms === "up" ? "M-14,-38 L-26,-70 M14,-38 L26,-70" : arms === "climb" ? "M-12,-38 L-22,-66 M12,-38 L24,-20" : "M-14,-38 L-24,-10 M14,-38 L24,-10";
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} filter="url(#ink)" stroke={color} strokeWidth={5} strokeLinecap="round" fill="none">
      <circle cx={0} cy={-62} r={16} fill={P.paper} />
      {helmet ? <path d="M-17,-64 A17,17 0 0 1 17,-64 Z" fill={P.blue} /> : null}
      <path d="M0,-46 L0,-6 M0,-6 L-12,28 M0,-6 L12,28" />
      <path d={a} />
    </g>
  );
};

/** ✓ / ✕ mark that pops in */
const Mark: React.FC<{ t: number; t0: number; x: number; y: number; ok: boolean; s?: number }> = ({ t, t0, x, y, ok, s = 1 }) => {
  if (t < t0) return null;
  const u = ease.outBack(clamp((t - t0) / 0.45));
  return (
    <g transform={`translate(${x},${y}) scale(${s * u})`} filter="url(#ink)">
      <circle r={34} fill={ok ? "#6E8B5A" : P.rust} stroke={P.ink} strokeWidth={4} />
      <path d={ok ? "M-15,2 L-4,13 L16,-12" : "M-12,-12 L12,12 M12,-12 L-12,12"} stroke={P.paper} strokeWidth={7} strokeLinecap="round" fill="none" />
    </g>
  );
};

/** an ink card with text (rtl), pops in */
const Card: React.FC<{ t: number; t0: number; x: number; y: number; children: React.ReactNode; w?: number }> = ({ t, t0, x, y, children, w }) => {
  const u = ease.out(ramp(t, t0, t0 + 0.5));
  if (u <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translate(-50%,-50%) scale(${mix(1.12, 1, u)})`, opacity: u, filter: `blur(${(1 - u) * 5}px)`, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, direction: "rtl", padding: "14px 34px", background: "rgba(239,230,214,0.94)", border: `4px solid ${P.ink}`, borderRadius: 14, fontFamily: F.faB, fontSize: 46, color: P.ink, whiteSpace: "nowrap" }}>
      {children}
    </div>
  );
};
const Num: React.FC<{ v: string | number; c?: string; s?: number }> = ({ v, c = P.rust, s = 62 }) => <span style={{ fontFamily: F.num, fontSize: s, color: c, direction: "ltr", display: "inline-block" }}>{v}</span>;

/** sound rings travelling from (x,y) in a direction (1 = right, -1 = left), drawn between t0 and t0+dur */
const Rings: React.FC<{ t: number; t0: number; x: number; y: number; dir: 1 | -1; dur?: number; n?: number; color?: string; dist?: number }> = ({ t, t0, x, y, dir, dur = 1.6, n = 3, color = P.ochre, dist = 600 }) => (
  <g>
    {Array.from({ length: n }, (_, k) => {
      const u = (t - t0 - k * 0.22) / dur;
      if (u < 0 || u > 1) return null;
      const r = 40 + u * dist;
      return <path key={k} d={`M ${x + dir * r * 0.55} ${y - r * 0.55} A ${r * 0.78} ${r * 0.78} 0 0 ${dir === 1 ? 1 : 0} ${x + dir * r * 0.55} ${y + r * 0.55}`} stroke={color} strokeWidth={7 - 4 * u} fill="none" opacity={1 - u} strokeLinecap="round" />;
    })}
  </g>
);

/** a bell icon */
const Bell: React.FC<{ x: number; y: number; s?: number; swing?: number; color?: string }> = ({ x, y, s = 1, swing = 0, color = P.ochre }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${swing})`} filter="url(#ink)">
    <path d="M-46,30 C-44,-10 -30,-46 0,-48 C30,-46 44,-10 46,30 Z" fill={color} stroke={P.ink} strokeWidth={5} />
    <rect x={-54} y={28} width={108} height={12} rx={5} fill={color} stroke={P.ink} strokeWidth={5} />
    <circle cx={0} cy={50} r={9} fill={P.ink} />
  </g>
);

// ───────────────────────── G04–G14 ─────────────────────────

/** G04 · line 47: a white line at 30 m; guards may climb to it, nobody above it */
export const G04: React.FC<{ t: number; t0: number; tOk: number; tNo: number }> = ({ t, t0, tOk, tNo }) => {
  const G = 960, X = 1180, H = 820; // the wall's lower 60 m, 1 m ≈ 13.7 px
  const yLine = G - 30 * (H / 60);
  const u = ease.out(ramp(t, t0, t0 + 0.8));
  const lineU = ramp(t, t0 + 0.4, t0 + 1.4);
  const climb = ease.inOut(ramp(t, tOk, tOk + 2.2));
  return (
    <Board t={t} t0={t0} html={<>
      <Label t={t} t0={t0 + 1.0} x={X - 470} y={yLine - 2} s="خطِ سفید" size={46} color={P.ink} anchor="r" />
      <div style={{ position: "absolute", left: X + 210, top: yLine, transform: "translateY(-50%)", opacity: lineU, display: "flex", alignItems: "baseline", gap: 10, direction: "rtl" }}>
        <Num v="30" s={84} /><span style={{ fontFamily: F.faB, fontSize: 40, color: P.ink }}>متر</span>
      </div>
      <Label t={t} t0={tNo + 0.3} x={X - 470} y={yLine - 250} s="هیچ‌کس، حتی نگهبان‌ها" size={40} color={P.rust} anchor="r" />
    </>}>
      <line x1={80} x2={1840} y1={G} y2={G} stroke={P.ink} strokeWidth={5} filter="url(#ink)" opacity={u} />
      <g filter="url(#ink)" opacity={u}>
        <rect x={X - 420} y={40} width={420} height={G - 40} fill={P.stone} stroke={P.ink} strokeWidth={5} />
        {Array.from({ length: 13 }, (_, k) => <line key={k} x1={X - 415} x2={X - 5} y1={G - (k + 1) * 68} y2={G - (k + 1) * 68} stroke={P.stoneDark} strokeWidth={2} opacity={0.6} />)}
        {Array.from({ length: 13 }, (_, k) => <rect key={"h" + k} x={X - 60} y={G - 50 - k * 68} width={20} height={20} fill={P.ink} opacity={0.75} />)}
      </g>
      {/* forbidden zone above the line */}
      {t > tNo ? <rect x={X - 420} y={40} width={420} height={yLine - 40} fill={P.rust} opacity={0.22 * ramp(t, tNo, tNo + 0.6)} /> : null}
      <rect x={X - 425} y={yLine - 9} width={430 * lineU} height={18} fill="#F7F2E8" stroke={P.ink} strokeWidth={3} />
      {/* height ruler */}
      <g opacity={u}>
        <line x1={X + 70} x2={X + 70} y1={G} y2={yLine} stroke={P.rust} strokeWidth={6} />
        <path d={`M ${X + 50} ${yLine} L ${X + 90} ${yLine} M ${X + 50} ${G} L ${X + 90} ${G}`} stroke={P.rust} strokeWidth={6} />
      </g>
      {/* a guard climbs up to the line, no further */}
      {t > tOk ? <Stick x={X - 50} y={G - 40 - climb * (G - yLine - 70)} s={1.3} arms="climb" helmet /> : null}
      <Mark t={t} t0={tOk + 1.6} x={X - 230} y={(G + yLine) / 2} ok />
      <Mark t={t} t0={tNo} x={X - 230} y={yLine - 170} ok={false} />
    </Board>
  );
};

/** G05 · line 63: bell → wall → echo, about 5 seconds */
export const G05: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const span = 2.4; // the 5 s are shown compressed into the line's length
  const sec = clamp((t - t0 - 0.3) / span) * 5;
  const back = t0 + 0.3 + span * 0.55;
  return (
    <Board t={t} t0={t0} html={<>
      <div style={{ position: "absolute", left: 960, top: 230, transform: "translate(-50%,-50%)", display: "flex", alignItems: "baseline", gap: 16, direction: "rtl", opacity: ramp(t, t0, t0 + 0.4) }}>
        <Num v={sec.toFixed(1)} s={140} /><span style={{ fontFamily: F.faB, fontSize: 56, color: P.ink }}>ثانیه</span>
      </div>
      <Label t={t} t0={t0 + 0.2} x={420} y={900} s="ناقوس" size={42} />
      <Label t={t} t0={t0 + 0.2} x={1560} y={900} s="دیوار" size={42} />
    </>}>
      <line x1={80} x2={1840} y1={820} y2={820} stroke={P.ink} strokeWidth={5} filter="url(#ink)" />
      <Bell x={420} y={620} s={1.6} swing={Math.sin((t - t0) * 6) * 8 * Math.max(0, 1 - (t - t0) / 3)} />
      <g filter="url(#ink)"><rect x={1500} y={300} width={140} height={520} fill={P.stone} stroke={P.ink} strokeWidth={5} /></g>
      <Rings t={t} t0={t0 + 0.3} x={480} y={620} dir={1} dur={span * 0.55} dist={1000} />
      <Rings t={t} t0={back} x={1490} y={620} dir={-1} dur={span * 0.55} dist={1000} color={P.blue} />
    </Board>
  );
};

/** G06 · lines 70–75: seven deeper strikes, then «3 → 3 · 7 ?» */
export const G06: React.FC<{ t: number; t0: number; tSeven: number; tSchool: number; tThree: number; tTonight: number; per?: number }> = ({ t, t0, tSeven, tSchool, tThree, tTonight, per = 0.42 }) => {
  const n = clamp((t - tSeven) / per, 0, 7);
  const diag = ramp(t, tSchool, tSchool + 0.6);
  const dotsY = mix(470, 250, ease.inOut(diag)), dotsS = mix(1, 0.7, ease.inOut(diag));
  return (
    <Board t={t} t0={t0} html={<>
      <Label t={t} t0={t0 + 0.3} x={960} y={dotsY - 150 * dotsS} s="صدای بم · از دوردست" size={44} color={P.inkSoft} />
      {diag > 0 ? <>
        <Card t={t} t0={tThree} x={960} y={620}>
          <span>می‌فرستی</span><Num v="3" /><span style={{ fontFamily: F.num, fontSize: 56, color: P.ink }}>←</span><Num v="3" c={P.blue} /><span>برمی‌گرده</span>
        </Card>
        <Card t={t} t0={tTonight} x={960} y={820}>
          <span>امشب جواب اومد</span><Num v="7" /><Num v="?" c={P.ink} />
        </Card>
      </> : null}
    </>}>
      <g transform={`translate(960,${dotsY}) scale(${dotsS})`}>
        {Array.from({ length: 7 }, (_, k) => {
          const on = clamp(n - k);
          const x = (k - 3) * 170;
          const pulse = on > 0 && on < 1 ? 1 + 0.6 * (1 - on) : 1;
          return (
            <g key={k} filter="url(#ink)">
              <circle cx={x} cy={0} r={52 * pulse} fill={on > 0 ? P.rust : "none"} stroke={P.ink} strokeWidth={5} opacity={on > 0 ? 1 : 0.35} />
              {on > 0 ? <text x={x} y={20} textAnchor="middle" fontFamily={F.num} fontSize={56} fill={P.paper}>{k + 1}</text> : null}
            </g>
          );
        })}
      </g>
    </Board>
  );
};

/** G07 · lines 84–88: the evening's timeline (3 strikes · echo · ~1 min · 7 strikes) and the compass → north */
export const G07: React.FC<{ t: number; t0: number; tEcho: number; tMin: number; tSeven: number; tNorth: number }> = ({ t, t0, tEcho, tMin, tSeven, tNorth }) => {
  const Y = 470, X0 = 260, X1 = 1660;
  const sx = (s: number) => X0 + ((X1 - X0) * s) / 66; // seconds → px
  const lineU = ramp(t, t0, tMin + 0.8);
  const comp = ease.out(ramp(t, tNorth, tNorth + 0.6));
  const needle = mix(-130, 0, ease.outBack(clamp((t - tNorth - 0.2) / 1.1)));
  const strike = (s: number, c: string, k: number, at: number) => (t > at + k * 0.18 ? <rect key={`${s}-${k}`} x={sx(s) + k * 22 - 8} y={Y - 60} width={14} height={60} rx={4} fill={c} stroke={P.ink} strokeWidth={3} /> : null);
  return (
    <Board t={t} t0={t0} html={<>
      <Label t={t} t0={t0 + 0.2} x={sx(0) + 20} y={Y + 70} s="ناقوسِ شهر" size={36} />
      <Label t={t} t0={tEcho} x={sx(5) + 30} y={Y - 110} s="پژواک · 5 ثانیه" size={34} color={P.blue} />
      <Label t={t} t0={tMin} x={(sx(6) + sx(60)) / 2} y={Y + 70} s="حدودِ یک دقیقه" size={40} color={P.inkSoft} />
      <Label t={t} t0={tSeven} x={sx(61) + 60} y={Y - 110} s="7 ضربه" size={40} color={P.rust} />
      {comp > 0 ? <div style={{ position: "absolute", left: 960, top: 790, transform: "translate(-50%,-50%)", opacity: comp, fontFamily: F.faB, fontSize: 40, color: P.ink }}><span style={{ position: "relative", top: -150 }}>شمال</span></div> : null}
    </>}>
      <g filter="url(#ink)">
        <line x1={X0} x2={X0 + (X1 - X0) * lineU} y1={Y} y2={Y} stroke={P.ink} strokeWidth={5} />
        {[0, 1, 2].map((k) => strike(0, P.ochre, k, t0))}
        {[0, 1, 2].map((k) => strike(5, P.blue, k, tEcho))}
        {[0, 1, 2, 3, 4, 5, 6].map((k) => strike(60, P.rust, k, tSeven))}
        {t > tMin ? <path d={`M ${sx(8)} ${Y + 20} Q ${(sx(8) + sx(58)) / 2} ${Y + 50} ${sx(58)} ${Y + 20}`} stroke={P.inkSoft} strokeWidth={3} strokeDasharray="10 12" fill="none" opacity={ramp(t, tMin, tMin + 0.6)} /> : null}
      </g>
      {comp > 0 ? (
        <g transform={`translate(960,820) scale(${comp})`} filter="url(#ink)">
          <circle r={110} fill={P.paper} stroke={P.ink} strokeWidth={6} />
          {[0, 90, 180, 270].map((a) => <line key={a} x1={0} y1={-92} x2={0} y2={-74} stroke={P.ink} strokeWidth={5} transform={`rotate(${a})`} />)}
          <g transform={`rotate(${needle})`}>
            <path d="M0,-88 L16,0 L0,10 L-16,0 Z" fill={P.rust} stroke={P.ink} strokeWidth={4} />
            <path d="M0,88 L16,0 L-16,0 Z" fill={P.stone} stroke={P.ink} strokeWidth={4} />
          </g>
        </g>
      ) : null}
    </Board>
  );
};

/** G08 · lines 90–91: cold air below, warm above — the far bell's sound bends down over the wall */
export const G08: React.FC<{ t: number; t0: number; tBend: number }> = ({ t, t0, tBend }) => {
  const G = 900, WX = 760;
  const layer = ease.out(ramp(t, t0 + 0.6, t0 + 1.6));
  return (
    <Board t={t} t0={t0} html={<>
      <Label t={t} t0={t0 + 0.9} x={1700} y={250} s="هوای گرم‌تر" size={40} color={P.ochre} anchor="r" />
      <Label t={t} t0={t0 + 1.3} x={1250} y={790} s="هوای سرد" size={40} color={P.blue} />
      <Label t={t} t0={tBend + 1.8} x={330} y={960} s="تو" size={40} />
      <Label t={t} t0={t0 + 0.3} x={1560} y={960} s="ناقوسِ دور" size={40} />
    </>}>
      <rect x={0} y={0} width={1920} height={430} fill={P.ochre} opacity={0.16 * layer} />
      <rect x={0} y={430} width={1920} height={G - 430} fill={P.blue} opacity={0.18 * layer} />
      <line x1={60} x2={1860} y1={G} y2={G} stroke={P.ink} strokeWidth={5} filter="url(#ink)" />
      <g filter="url(#ink)"><rect x={WX - 60} y={320} width={120} height={G - 320} fill={P.stone} stroke={P.ink} strokeWidth={5} /></g>
      <Bell x={1560} y={G - 70} s={0.9} />
      <Stick x={330} y={G - 28} s={1.2} />
      {/* straight line (would hit the wall) vs the bent path */}
      <Draw d={`M 1500 ${G - 90} L ${WX + 70} ${G - 230}`} t={t} t0={tBend} dur={0.7} stroke={P.inkSoft} w={4} len={900} />
      <Mark t={t} t0={tBend + 0.7} x={WX + 120} y={G - 300} ok={false} s={0.8} />
      <Draw d={`M 1500 ${G - 100} C 1300 200, 900 120, ${WX} 230 S 420 520, 360 ${G - 120}`} t={t} t0={tBend + 1.0} dur={1.6} stroke={P.rust} w={7} marker len={2200} />
    </Board>
  );
};

/** G09 · lines 92–95: 1 km ≈ 3 s; there and back in a minute → 10 km */
export const G09: React.FC<{ t: number; t0: number; tBack: number; tMin: number; tSomeone: number }> = ({ t, t0, tBack, tMin, tSomeone }) => {
  const Y = 560, A = 240, B = 1680;
  const km = clamp((t - t0 - 0.4) / 1.4);
  const there = ease.inOut(ramp(t, tBack, tBack + 1.3)), back = ease.inOut(ramp(t, tBack + 1.3, tBack + 2.6));
  return (
    <Board t={t} t0={t0} html={<>
      <Card t={t} t0={t0 + 0.2} x={960} y={190}><Num v="1" /><span>کیلومتر</span><span style={{ fontFamily: F.num, fontSize: 56 }}>≈</span><Num v="3" /><span>ثانیه</span></Card>
      <Card t={t} t0={tMin} x={960} y={830}><Num v="60" /><span>ثانیه رفت‌وبرگشت</span><span style={{ fontFamily: F.num, fontSize: 56 }}>←</span><Num v="10" /><span>کیلومتر</span></Card>
      <Label t={t} t0={t0 + 0.6} x={A} y={Y + 90} s="شهرِ تو" size={38} />
      <Label t={t} t0={tSomeone} x={B} y={Y + 90} s="یه نفر، منتظر" size={38} color={P.rust} />
    </>}>
      <line x1={A} x2={A + (B - A) * km} y1={Y} y2={Y} stroke={P.ink} strokeWidth={5} filter="url(#ink)" />
      {Array.from({ length: 11 }, (_, k) => (A + ((B - A) * k) / 10 <= A + (B - A) * km + 1 ? <line key={k} x1={A + ((B - A) * k) / 10} x2={A + ((B - A) * k) / 10} y1={Y - 18} y2={Y + 18} stroke={P.ink} strokeWidth={4} /> : null))}
      <Bell x={A} y={Y - 90} s={0.8} />
      {t > tSomeone - 0.2 ? <Bell x={B} y={Y - 90} s={0.8} color={P.rust} /> : null}
      {there > 0 && there < 1 ? <circle cx={mix(A, B, there)} cy={Y - 40} r={16} fill={P.ochre} stroke={P.ink} strokeWidth={3} /> : null}
      {back > 0 && back < 1 ? <circle cx={mix(B, A, back)} cy={Y + 40} r={16} fill={P.rust} stroke={P.ink} strokeWidth={3} /> : null}
      {t > tBack ? <Draw d={`M ${A + 30} ${Y - 40} L ${B - 40} ${Y - 40}`} t={t} t0={tBack} dur={1.3} stroke={P.ochre} w={4} marker len={1500} /> : null}
      {t > tBack + 1.3 ? <Draw d={`M ${B - 30} ${Y + 40} L ${A + 40} ${Y + 40}`} t={t} t0={tBack + 1.3} dur={1.3} stroke={P.rust} w={4} marker len={1500} /> : null}
    </Board>
  );
};

/** G10 · lines 104–107: half every 30 years → ~1/10 after 100; dust that wind spreads and rain washes */
export const G10: React.FC<{ t: number; t0: number; tTenth: number; tRain: number }> = ({ t, t0, tTenth, tRain }) => {
  const X0 = 360, X1 = 1620, Y0 = 860, Y1 = 220;
  const px = (yr: number) => X0 + ((X1 - X0) * yr) / 100, py = (pc: number) => Y0 - ((Y0 - Y1) * pc) / 100;
  const draw = clamp((t - t0 - 0.5) / Math.max(1.5, tTenth - t0 - 0.2));
  const pts = Array.from({ length: 101 }, (_, i) => i).filter((i) => i <= draw * 100);
  const d = pts.map((y, i) => `${i ? "L" : "M"} ${px(y)} ${py(100 * Math.pow(0.5, y / 30))}`).join(" ");
  const rain = ramp(t, tRain, tRain + 0.8);
  return (
    <Board t={t} t0={t0} html={<>
      <Label t={t} t0={t0 + 0.2} x={X0 - 40} y={Y1 - 40} s="سمِ باقی‌مونده" size={36} color={P.inkSoft} anchor="l" />
      <Label t={t} t0={t0 + 0.2} x={X1} y={Y0 + 60} s="سال" size={36} color={P.inkSoft} />
      {[30, 60, 90].map((y, k) => <Label key={y} t={t} t0={t0 + 0.5 + (y / 100) * 1.8} x={px(y)} y={Y0 + 60} s={String(y)} size={34} color={P.ink} family={F.num} />)}
      {[50, 25, 12.5].map((v, k) => <Label key={v} t={t} t0={t0 + 0.6 + ((k + 1) * 30 / 100) * 1.8} x={px((k + 1) * 30) + 70} y={py(v) - 40} s={`${v}%`} size={40} color={P.rust} family={F.num} />)}
      <Card t={t} t0={tTenth} x={1420} y={300}><span>بعد از صد سال، حدودِ</span><Num v="1/10" /></Card>
      <Label t={t} t0={tRain + 0.3} x={960} y={140} s="گرد و غبار · باد پخشش می‌کنه · بارون می‌شوردش" size={38} color={P.blue} />
    </>}>
      <g filter="url(#ink)">
        <path d={`M ${X0} ${Y1 - 20} L ${X0} ${Y0} L ${X1 + 30} ${Y0}`} stroke={P.ink} strokeWidth={5} fill="none" />
        {[30, 60, 90].map((y) => <line key={y} x1={px(y)} x2={px(y)} y1={Y0} y2={py(100 * Math.pow(0.5, y / 30))} stroke={P.inkSoft} strokeWidth={3} strokeDasharray="8 10" opacity={draw * 100 >= y ? 1 : 0} />)}
        {pts.length > 1 ? <path d={d} stroke={P.rust} strokeWidth={8} fill="none" strokeLinecap="round" /> : null}
        {draw >= 1 ? <circle cx={px(100)} cy={py(100 * Math.pow(0.5, 100 / 30))} r={14} fill={P.rust} stroke={P.ink} strokeWidth={4} /> : null}
      </g>
      {rain > 0 ? Array.from({ length: 40 }, (_, i) => {
        const x = (i * 97) % 1920, ph = ((t - tRain) * 1.6 + i * 0.13) % 1;
        return <line key={i} x1={x - ph * 60} y1={-40 + ph * 1160} x2={x - ph * 60 - 14} y2={-40 + ph * 1160 + 46} stroke={P.blue} strokeWidth={3} opacity={0.55 * rain} />;
      }) : null}
    </Board>
  );
};

/** G11 · lines 112–113: top-down town; the south wall's shadow creeps north; after that, ice */
export const G11: React.FC<{ t: number; t0: number; tIce: number }> = ({ t, t0, tIce }) => {
  const CX = 960, CY = 540, R = 380;
  const grow = ease.inOut(ramp(t, t0 + 0.6, tIce + 0.4));
  const shadowTop = CY + R - grow * 2 * R * 0.93;
  const days = Math.max(0, Math.round(10 * (1 - grow)));
  const ice = ramp(t, tIce, tIce + 0.8);
  return (
    <Board t={t} t0={t0} html={<>
      <Label t={t} t0={t0 + 0.3} x={CX} y={CY - R - 70} s="دیوارِ شمالی" size={40} />
      <Label t={t} t0={t0 + 0.3} x={CX} y={CY + R + 70} s="دیوارِ جنوبی" size={40} />
      <div style={{ position: "absolute", left: 1600, top: 540, transform: "translate(-50%,-50%)", opacity: ramp(t, t0 + 0.6, t0 + 1), display: "flex", flexDirection: "column", alignItems: "center", direction: "rtl" }}>
        <Num v={days} s={150} />
        <span style={{ fontFamily: F.faB, fontSize: 44, color: P.ink }}>روز مونده</span>
      </div>
      <Label t={t} t0={tIce + 0.3} x={1600} y={760} s="بعدش: یخ تا بهار" size={44} color={P.blue} />
    </>}>
      <defs><clipPath id="town"><circle cx={CX} cy={CY} r={R} /></clipPath></defs>
      <g filter="url(#ink)">
        <circle cx={CX} cy={CY} r={R + 34} fill={P.stone} stroke={P.ink} strokeWidth={5} />
        <circle cx={CX} cy={CY} r={R} fill="#D8C7A6" stroke={P.ink} strokeWidth={5} />
      </g>
      <g clipPath="url(#town)">
        {Array.from({ length: 70 }, (_, i) => {
          const a = i * 2.4, rr = 30 + ((i * 53) % (R - 50));
          return <rect key={i} x={CX + Math.cos(a) * rr - 14} y={CY + Math.sin(a) * rr - 10} width={28} height={20} fill="#9C8A70" stroke={P.ink} strokeWidth={2} />;
        })}
        <line x1={CX - R} x2={CX + R} y1={CY + 40} y2={CY + 40} stroke={P.ink} strokeWidth={5} opacity={0.5} />
        <rect x={CX - R} y={shadowTop} width={2 * R} height={2 * R} fill="rgba(31,38,51,0.55)" />
        <line x1={CX - R} x2={CX + R} y1={shadowTop} y2={shadowTop} stroke={P.blue} strokeWidth={5} />
      </g>
      {/* the low winter sun in the south */}
      <g transform={`translate(${CX},${CY + R + 170})`} filter="url(#ink)" opacity={ramp(t, t0, t0 + 0.6)}>
        <circle r={34} fill={P.lamp} stroke={P.ink} strokeWidth={4} />
      </g>
      {ice > 0 ? Array.from({ length: 14 }, (_, k) => {
        const a = Math.PI + (k / 13) * Math.PI;
        return <text key={k} x={CX + Math.cos(a) * (R + 17)} y={CY + Math.sin(a) * (R + 17) + 12} textAnchor="middle" fontSize={34} fill="#EAF2F8" stroke={P.blue} strokeWidth={1.5} opacity={ice}>✱</text>;
      }) : null}
    </Board>
  );
};

/** G12 · lines 125–126: the arithmetic */
export const G12: React.FC<{ t: number; t0: number; tWater: number }> = ({ t, t0, tWater }) => (
  <Board t={t} t0={t0} html={<>
    <Card t={t} t0={t0 + 0.2} x={960} y={330}><Num v="1000" /><span>متر</span><span style={{ fontFamily: F.num, fontSize: 56 }}>÷</span><Num v="100" /><span>متر در ساعت</span><span style={{ fontFamily: F.num, fontSize: 56 }}>=</span><Num v="10" /><span>ساعت</span></Card>
    <Label t={t} t0={t0 + 1.4} x={960} y={450} s="بیشتر از یه شب" size={40} color={P.inkSoft} />
    <Card t={t} t0={tWater} x={960} y={660}><Num v="1" /><span>لیتر</span><span style={{ fontFamily: F.num, fontSize: 56 }}>=</span><Num v="1" /><span>کیلو</span></Card>
    <Card t={t} t0={tWater + 1.4} x={960} y={830}><span>روزی</span><Num v="4" /><span>لیتر</span><span style={{ fontFamily: F.num, fontSize: 56 }}>=</span><Num v="4" /><span>کیلو</span></Card>
  </>} />
);

/** G13 · lines 127–131: the plan on the cross-section — night in the fog → ledge 1 before dawn → hide all day */
export const G13: React.FC<{ t: number; t0: number; tFog: number; tLedge: number; tHide: number }> = ({ t, t0, tFog, tLedge, tHide }) => {
  const G = 965, T = 120, X = 1100, H = G - T;
  const tiers = [{ w: 300, a: 0, b: 0.3 }, { w: 215, a: 0.3, b: 0.6 }, { w: 140, a: 0.6, b: 1 }];
  const yL = G - H * 0.3;
  const fog = ramp(t, tFog, tFog + 0.8);
  const day = ramp(t, tHide, tHide + 1.0);
  return (
    <Board t={t} t0={t0} origin="60% 70%" html={<>
      <Label t={t} t0={t0 + 0.3} x={560} y={170} s="نقشه" size={64} family={F.head} />
      <Label t={t} t0={tFog + 0.3} x={X - 360} y={G - 50} s="شب · توی مه" size={40} color={P.blue} anchor="r" />
      <Label t={t} t0={tLedge + 0.6} x={X - 340} y={yL - 30} s="سکوی اول · 300 متر · قبل از طلوع" size={38} color={P.rust} anchor="r" />
      <Label t={t} t0={tHide + 0.3} x={X - 340} y={yL - 100} s="کلِ روز قایم" size={40} color={P.ochre} anchor="r" />
    </>}>
      <rect x={0} y={0} width={1920} height={1080} fill="#1F2633" opacity={0.28 * (1 - day)} />
      <line x1={80} x2={1840} y1={G} y2={G} stroke={P.ink} strokeWidth={5} filter="url(#ink)" />
      <g filter="url(#ink)">
        {tiers.map((tr, i) => <rect key={i} x={X - tr.w} y={G - H * tr.b} width={tr.w} height={H * (tr.b - tr.a)} fill={P.stone} stroke={P.ink} strokeWidth={4.5} />)}
      </g>
      {fog > 0 ? <ellipse cx={X - 380} cy={G - 40} rx={520} ry={90} fill="#F4EFE6" opacity={0.75 * fog} filter="url(#ink)" /> : null}
      <Draw d={`M ${X - 330} ${G - 10} L ${X - 318} ${yL + 20}`} t={t} t0={tFog + 0.4} dur={Math.max(0.8, tLedge - tFog)} stroke={P.rust} w={6} dash="14 14" marker len={800} />
      {t > tLedge ? <Stick x={X - 270} y={yL - 4} s={0.9} /> : null}
      {day > 0 ? <g transform={`translate(1640,220)`} opacity={day} filter="url(#ink)"><circle r={60} fill={P.lamp} stroke={P.ink} strokeWidth={5} /></g> : null}
    </Board>
  );
};

/** G14 · lines 152–153: straight arms hang on the bones; bent arms burn the muscles; legs push */
export const G14: React.FC<{ t: number; t0: number; tLegs: number }> = ({ t, t0, tLegs }) => {
  const arm = (cx: number, bent: boolean, t1: number) => (
    <g filter="url(#ink)" opacity={ramp(t, t1, t1 + 0.5)}>
      <rect x={cx - 170} y={150} width={340} height={40} fill={P.stone} stroke={P.ink} strokeWidth={5} />
      <circle cx={cx} cy={bent ? 470 : 560} r={60} fill={P.paper} stroke={P.ink} strokeWidth={6} />
      {bent
        ? <path d={`M ${cx - 40} 190 L ${cx - 120} 320 L ${cx - 40} 430 M ${cx + 40} 190 L ${cx + 120} 320 L ${cx + 40} 430`} stroke={P.ink} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        : <path d={`M ${cx - 40} 190 L ${cx - 30} 505 M ${cx + 40} 190 L ${cx + 30} 505`} stroke={P.ink} strokeWidth={10} fill="none" strokeLinecap="round" />}
      {bent ? [-1, 1].map((s) => <circle key={s} cx={cx + s * 105} cy={320} r={26} fill={P.rust} opacity={0.6 + 0.3 * Math.sin(t * 9)} />) : null}
      <path d={`M ${cx} ${bent ? 530 : 620} L ${cx} ${bent ? 740 : 820}`} stroke={P.ink} strokeWidth={8} />
    </g>
  );
  return (
    <Board t={t} t0={t0} html={<>
      <Label t={t} t0={t0 + 0.5} x={600} y={930} s="دستِ صاف · استخون" size={44} color={P.ink} />
      <Label t={t} t0={t0 + 1.2} x={1320} y={930} s="دستِ خم · عضله" size={44} color={P.rust} />
      <Label t={t} t0={tLegs + 0.4} x={960} y={1010} s="زورِ اصلی از پاها" size={44} color={P.ochre} />
    </>}>
      {arm(600, false, t0)}
      {arm(1320, true, t0 + 0.7)}
      <Mark t={t} t0={t0 + 0.9} x={820} y={300} ok />
      <Mark t={t} t0={t0 + 1.6} x={1540} y={300} ok={false} />
      {t > tLegs ? <Draw d="M 600 900 L 600 720" t={t} t0={tLegs} dur={0.6} stroke={P.ochre} w={9} marker len={400} /> : null}
    </Board>
  );
};

// ───────────────────────── G15–G25 (episode 2) ─────────────────────────

const Canteen: React.FC<{ x: number; y: number; s?: number; fill?: number }> = ({ x, y, s = 1, fill = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} filter="url(#ink)">
    <defs><clipPath id={`cw${x}`}><ellipse cx={0} cy={40} rx={86} ry={104} /></clipPath></defs>
    <ellipse cx={0} cy={40} rx={86} ry={104} fill="#B9B2A4" stroke={P.ink} strokeWidth={5} />
    <rect x={-90} y={144 - 208 * fill} width={180} height={208 * fill} fill={P.blue} opacity={0.55} clipPath={`url(#cw${x})`} />
    <rect x={-22} y={-90} width={44} height={36} rx={6} fill={P.stoneDark} stroke={P.ink} strokeWidth={5} />
  </g>
);

/** G15 · lines 193–195: three canteens × 4 L = 12 L = 12 kg → three days */
export const G15: React.FC<{ t: number; t0: number; tKg: number; tDays: number }> = ({ t, t0, tKg, tDays }) => {
  const xs = [620, 960, 1300];
  return (
    <Board t={t} t0={t0} html={<>
      {xs.map((x, i) => <Label key={x} t={t} t0={t0 + 0.3 + i * 0.35} x={x} y={640} s="4 لیتر" size={44} family={F.num} />)}
      <Card t={t} t0={tKg - 0.2} x={960} y={790}><Num v="12" /><span>لیتر</span><span style={{ fontFamily: F.num, fontSize: 56 }}>=</span><Num v="12" /><span>کیلو</span></Card>
      <Card t={t} t0={tDays} x={960} y={950}><span>حساب‌شده:</span><Num v="3" /><span>روز</span></Card>
    </>}>
      {xs.map((x, i) => (t > t0 + 0.2 + i * 0.35 ? <Canteen key={x} x={x} y={360} s={ease.outBack(clamp((t - t0 - 0.2 - i * 0.35) / 0.5))} fill={ease.out(ramp(t, t0 + 0.4 + i * 0.35, t0 + 1.2 + i * 0.35))} /> : null))}
    </Board>
  );
};

/** G16 · lines 197–199: −0.65° every 100 m → the top is 6–7° colder than the square */
export const G16: React.FC<{ t: number; t0: number; tTop: number }> = ({ t, t0, tTop }) => {
  const G = 960, T = 130, X = 820;
  const y = (m: number) => G - ((G - T) * m) / 1000;
  const up = ease.inOut(ramp(t, t0 + 0.4, t0 + 0.4 + Math.max(1.5, tTop - t0 - 0.6)));
  const tiers = [{ w: 260, a: 0, b: 0.3 }, { w: 190, a: 0.3, b: 0.6 }, { w: 125, a: 0.6, b: 1 }];
  const temp = -0.65 * 10 * up;
  return (
    <Board t={t} t0={t0} html={<>
      <Card t={t} t0={t0 + 0.6} x={1500} y={480}><span>هر</span><Num v="100" /><span>متر</span><span style={{ fontFamily: F.num, fontSize: 56 }}>≈</span><Num v="−0.65°" c={P.blue} /></Card>
      <div style={{ position: "absolute", left: 1210, top: y(1000 * up), transform: "translate(0,-50%)", opacity: ramp(t, t0 + 0.5, t0 + 0.9) }}>
        <Num v={`${temp.toFixed(1)}°`} c={P.blue} s={76} />
      </div>
      <Label t={t} t0={t0 + 0.3} x={X + 80} y={G + 50} s="میدون" size={40} />
      <Label t={t} t0={tTop} x={1500} y={640} s="بالای دیوار: 6 تا 7 درجه سردتر" size={46} color={P.blue} />
      {[0, 300, 600, 1000].map((m, k) => <Label key={m} t={t} t0={t0 + 0.3 + k * 0.2} x={X - 300} y={y(m)} s={`${m} متر`} size={34} color={P.inkSoft} family={F.num} />)}
    </>}>
      <line x1={80} x2={1840} y1={G} y2={G} stroke={P.ink} strokeWidth={5} filter="url(#ink)" />
      <g filter="url(#ink)">{tiers.map((tr, i) => <rect key={i} x={X} y={G - (G - T) * tr.b} width={tr.w} height={(G - T) * (tr.b - tr.a)} fill={P.stone} stroke={P.ink} strokeWidth={4.5} />)}</g>
      {/* thermometer bar beside the wall: warm at the bottom, cold at the top */}
      <defs><linearGradient id="thermo" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={P.ochre} /><stop offset="1" stopColor={P.blue} /></linearGradient></defs>
      <rect x={X + 300} y={T} width={34} height={G - T} rx={17} fill="none" stroke={P.ink} strokeWidth={4} filter="url(#ink)" />
      <rect x={X + 304} y={y(1000 * up)} width={26} height={G - y(1000 * up)} rx={13} fill="url(#thermo)" />
      <circle cx={X + 317} cy={G + 4} r={30} fill={P.ochre} stroke={P.ink} strokeWidth={4} filter="url(#ink)" />
    </Board>
  );
};

/** G17 · line 200: the south wall's shadow is still creeping north · 10 days left */
export const G17: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const CX = 960, CY = 540, R = 380;
  const grow = 0.25 + 0.2 * ease.inOut(ramp(t, t0 + 0.4, t0 + 6));
  const shadowTop = CY + R - grow * 2 * R;
  return (
    <Board t={t} t0={t0} html={<>
      <Label t={t} t0={t0 + 0.3} x={CX} y={CY - R - 70} s="دیوارِ شمالی" size={40} />
      <Label t={t} t0={t0 + 0.3} x={CX} y={CY + R + 70} s="دیوارِ جنوبی" size={40} />
      <div style={{ position: "absolute", left: 1600, top: 540, transform: "translate(-50%,-50%)", opacity: ramp(t, t0 + 0.8, t0 + 1.2), display: "flex", flexDirection: "column", alignItems: "center", direction: "rtl" }}>
        <Num v={10} s={150} />
        <span style={{ fontFamily: F.faB, fontSize: 44, color: P.ink }}>روز وقت</span>
      </div>
    </>}>
      <defs><clipPath id="town2"><circle cx={CX} cy={CY} r={R} /></clipPath></defs>
      <g filter="url(#ink)">
        <circle cx={CX} cy={CY} r={R + 34} fill={P.stone} stroke={P.ink} strokeWidth={5} />
        <circle cx={CX} cy={CY} r={R} fill="#D8C7A6" stroke={P.ink} strokeWidth={5} />
      </g>
      <g clipPath="url(#town2)">
        {Array.from({ length: 70 }, (_, i) => {
          const a = i * 2.4, rr = 30 + ((i * 53) % (R - 50));
          return <rect key={i} x={CX + Math.cos(a) * rr - 14} y={CY + Math.sin(a) * rr - 10} width={28} height={20} fill="#9C8A70" stroke={P.ink} strokeWidth={2} />;
        })}
        <rect x={CX - R} y={shadowTop} width={2 * R} height={2 * R} fill="rgba(31,38,51,0.55)" />
        <line x1={CX - R} x2={CX + R} y1={shadowTop} y2={shadowTop} stroke={P.blue} strokeWidth={5} />
      </g>
      <Draw d={`M ${CX + R + 90} ${CY + R - 40} L ${CX + R + 90} ${CY - R + 60}`} t={t} t0={t0 + 1} dur={1.2} stroke={P.blue} w={6} dash="14 14" marker len={800} />
      <g transform={`translate(${CX},${CY + R + 170})`} filter="url(#ink)" opacity={ramp(t, t0, t0 + 0.6)}><circle r={34} fill={P.lamp} stroke={P.ink} strokeWidth={4} /></g>
    </Board>
  );
};

/** G18 · lines 226–227: fat ≈ 9 kcal per gram, bread or meat ≈ 4 — more than double */
export const G18: React.FC<{ t: number; t0: number; tGram: number }> = ({ t, t0, tGram }) => {
  const B = 800, unit = 58;
  const bar = (x: number, v: number, c: string, t1: number) => {
    const u = ease.out(ramp(t, t1, t1 + 0.9));
    return <rect x={x - 110} y={B - v * unit * u} width={220} height={v * unit * u} fill={c} stroke={P.ink} strokeWidth={5} filter="url(#ink)" />;
  };
  return (
    <Board t={t} t0={t0} html={<>
      <Label t={t} t0={t0 + 0.2} x={960} y={110} s="انرژی در هر گرم (کیلوکالری)" size={42} color={P.inkSoft} />
      <Label t={t} t0={t0 + 0.3} x={700} y={B + 60} s="نون یا گوشت" size={44} />
      <Label t={t} t0={t0 + 0.9} x={1220} y={B + 60} s="چربی (روغنِ چراغ)" size={44} color={P.ochre} />
      <Label t={t} t0={t0 + 1.0} x={700} y={B - 4 * unit - 50} s="4" size={64} family={F.num} />
      <Label t={t} t0={t0 + 1.7} x={1220} y={B - 9 * unit - 50} s="9" size={64} family={F.num} color={P.rust} />
      <Label t={t} t0={t0 + 2.1} x={1560} y={B - 6.5 * unit} s="بیش از ×2" size={50} color={P.rust} />
      <Card t={t} t0={tGram} x={960} y={1000}><span>روی دیوار، هر گرم حساب داره</span></Card>
    </>}>
      <line x1={420} x2={1500} y1={B} y2={B} stroke={P.ink} strokeWidth={5} filter="url(#ink)" />
      {bar(700, 4, "#C9B48E", t0 + 0.3)}
      {bar(1220, 9, P.ochre, t0 + 0.9)}
    </Board>
  );
};

/** G19 · line 233: 33 rows of holes up to the white line, counted one by one */
export const G19: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const G = 1010, X = 960, step = 26;
  const yLine = G - 34 * step;
  const n = Math.floor(clamp((t - t0 - 0.5) / Math.max(1.5, t1 - t0 - 0.8)) * 33);
  return (
    <Board t={t} t0={t0} origin="50% 80%" html={<>
      <div style={{ position: "absolute", left: 1460, top: 520, transform: "translate(-50%,-50%)", display: "flex", flexDirection: "column", alignItems: "center", direction: "rtl", opacity: ramp(t, t0 + 0.3, t0 + 0.7) }}>
        <Num v={n} s={170} />
        <span style={{ fontFamily: F.faB, fontSize: 44, color: P.ink }}>از ۳۳ ردیف</span>
      </div>
      <Label t={t} t0={t0 + 0.2} x={X - 250} y={yLine} s="خطِ سفید" size={42} anchor="r" />
    </>}>
      <rect x={0} y={0} width={1920} height={1080} fill="#1F2633" opacity={0.22} />
      <g filter="url(#ink)">
        <rect x={X - 210} y={40} width={420} height={G - 40} fill={P.stone} stroke={P.ink} strokeWidth={5} />
        {Array.from({ length: 33 }, (_, k) => <rect key={k} x={X - 12} y={G - (k + 1) * step - 6} width={24} height={14} fill={k < n ? P.lamp : P.ink} opacity={k < n ? 1 : 0.7} />)}
      </g>
      <rect x={X - 215} y={yLine - 9} width={430} height={18} fill="#F7F2E8" stroke={P.ink} strokeWidth={3} />
      {n > 0 ? <Stick x={X + 60} y={G - n * step + 30} s={0.6} arms="climb" /> : null}
    </Board>
  );
};

/** G20 · lines 239–241: a curved wall carries a sound along itself (a whispering gallery) — straight to the guards */
export const G20: React.FC<{ t: number; t0: number; tFog: number; tGuards: number }> = ({ t, t0, tFog, tGuards }) => {
  const CX = 960, CY = 540, R = 400;
  const a0 = Math.PI * 0.62, span = Math.PI * 0.9; // from the girl's window, round the wall to the guards
  const pt = (a: number, r = R - 22) => [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
  const travel = ease.inOut(ramp(t, t0 + 0.8, t0 + 3.6));
  const arc = (u: number) => {
    const [x0, y0] = pt(a0), [x1, y1] = pt(a0 + span * u);
    return `M ${x0} ${y0} A ${R - 22} ${R - 22} 0 0 1 ${x1} ${y1}`;
  };
  const [gx, gy] = pt(a0 + span, R - 90);
  const [wx, wy] = pt(a0, R - 70);
  return (
    <Board t={t} t0={t0} html={<>
      <Label t={t} t0={t0 + 0.3} x={wx - 40} y={wy + 70} s="جیغ" size={42} color={P.rust} />
      <Label t={t} t0={t0 + 1.2} x={960} y={50} s="دیوارِ منحنی صدا رو در طولِ خودش می‌بره" size={40} color={P.ink} />
      <Label t={t} t0={tFog} x={1660} y={540} s="صداهای توی مه" size={36} color={P.inkSoft} />
      <Label t={t} t0={tGuards + 0.2} x={gx} y={gy + 110} s="نگهبان‌ها" size={42} color={P.blue} />
    </>}>
      <g filter="url(#ink)">
        <circle cx={CX} cy={CY} r={R + 34} fill={P.stone} stroke={P.ink} strokeWidth={5} />
        <circle cx={CX} cy={CY} r={R} fill="#D8C7A6" stroke={P.ink} strokeWidth={5} />
      </g>
      {Array.from({ length: 40 }, (_, i) => {
        const a = i * 2.4, rr = 30 + ((i * 53) % (R - 120));
        return <rect key={i} x={CX + Math.cos(a) * rr - 14} y={CY + Math.sin(a) * rr - 10} width={28} height={20} fill="#9C8A70" stroke={P.ink} strokeWidth={2} opacity={0.6} />;
      })}
      {travel > 0 ? <path d={arc(travel)} stroke={P.rust} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.85} /> : null}
      {travel > 0 && travel < 1 ? (() => { const [x, y] = pt(a0 + span * travel); return <circle cx={x} cy={y} r={20} fill={P.rust} stroke={P.ink} strokeWidth={4} />; })() : null}
      <circle cx={wx} cy={wy} r={16} fill={P.lamp} stroke={P.ink} strokeWidth={4} />
      {t > tGuards ? <><Stick x={gx - 30} y={gy + 30} s={0.8} helmet /><Stick x={gx + 30} y={gy + 30} s={0.8} helmet /></> : null}
      <Rings t={t} t0={tGuards - 0.3} x={gx} y={gy - 30} dir={-1} dur={1.1} n={3} color={P.rust} dist={160} />
    </Board>
  );
};

/** G21 · lines 259–261: the tiny sparks of the main street, counted 1…36; nights up here ≈ 4° colder */
export const G21: React.FC<{ t: number; t0: number; t1: number; tCold: number }> = ({ t, t0, t1, tCold }) => {
  const n = Math.floor(clamp((t - t0 - 0.3) / Math.max(1.5, t1 - t0 - 0.5)) * 36);
  const cold = ramp(t, tCold, tCold + 0.8);
  return (
    <Board t={t} t0={t0} html={<>
      <div style={{ position: "absolute", left: 1560, top: 520, transform: "translate(-50%,-50%)", display: "flex", flexDirection: "column", alignItems: "center", direction: "rtl", opacity: ramp(t, t0 + 0.2, t0 + 0.6) }}>
        <Num v={n} s={180} c={P.ochre} />
        <span style={{ fontFamily: F.faB, fontSize: 44, color: "#EFE6D6" }}>چراغ</span>
      </div>
      <Label t={t} t0={tCold} x={960} y={980} s="این بالا، شب‌ها حدودِ 4 درجه سردتر" size={44} color="#BFD3E3" />
    </>}>
      <rect x={0} y={0} width={1920} height={1080} fill="#1F2633" opacity={0.86} />
      {/* the main street from 600 m up: a thin line of 36 sparks */}
      <line x1={240} x2={1280} y1={300} y2={760} stroke="#4A4640" strokeWidth={10} strokeLinecap="round" />
      {Array.from({ length: 36 }, (_, k) => {
        const u = k / 35, x = mix(260, 1260, u), y = mix(309, 751, u) + (k % 2 ? 9 : -9);
        const on = k < n;
        return <g key={k}>{on ? <circle cx={x} cy={y} r={16} fill={P.lamp} opacity={0.25} /> : null}<circle cx={x} cy={y} r={on ? 6 : 3} fill={on ? P.lamp : "#6b5b48"} /></g>;
      })}
      {cold > 0 ? <rect x={0} y={0} width={1920} height={1080} fill="#9FB7CC" opacity={0.12 * cold} /> : null}
    </Board>
  );
};

/** G22 · lines 277–279: a hook pulled from below twists in the crack and locks — more weight, tighter · but slow */
export const G22: React.FC<{ t: number; t0: number; tMore: number; tSlow: number }> = ({ t, t0, tMore, tSlow }) => {
  const CX = 960, CY = 470;
  const twist = ease.inOut(ramp(t, t0 + 1.6, t0 + 3.2)) * 14;
  const more = ramp(t, tMore, tMore + 0.8);
  return (
    <Board t={t} t0={t0} html={<>
      <Label t={t} t0={t0 + 0.2} x={CX - 340} y={170} s="شکافِ سنگ" size={40} color={P.inkSoft} />
      <Label t={t} t0={t0 + 2.6} x={CX + 420} y={CY - 20} s="می‌پیچه و قفل می‌شه" size={42} color={P.rust} />
      <Label t={t} t0={tMore + 0.2} x={CX + 420} y={880} s="وزنِ بیشتر = گیرِ محکم‌تر" size={46} color={P.ink} />
      <Label t={t} t0={tSlow} x={CX - 420} y={900} s="ولی خیلی کُند" size={46} color={P.blue} />
    </>}>
      <g filter="url(#ink)">
        <rect x={CX - 520} y={120} width={500} height={720} fill={P.stone} stroke={P.ink} strokeWidth={5} />
        <rect x={CX + 20} y={120} width={500} height={720} fill={P.stone} stroke={P.ink} strokeWidth={5} />
      </g>
      <rect x={CX - 20} y={120} width={40} height={720} fill="#2a2722" />
      {/* the hook: a spike in the crack, an eye outside; it rotates about the crack's lip */}
      <g transform={`rotate(${twist} ${CX} ${CY})`} filter="url(#ink)">
        <rect x={CX - 9} y={CY - 150} width={18} height={170} fill="#2E2A26" stroke={P.ink} strokeWidth={4} />
        <path d={`M ${CX} ${CY + 20} C ${CX + 80} ${CY + 40} ${CX + 90} ${CY + 130} ${CX + 20} ${CY + 140}`} stroke="#2E2A26" strokeWidth={18} fill="none" strokeLinecap="round" />
      </g>
      {t > t0 + 3.0 ? [-1, 1].map((s) => <circle key={s} cx={CX + s * 20} cy={CY - (s > 0 ? 120 : 30)} r={14 + 6 * more} fill={P.rust} opacity={0.75} />) : null}
      <Draw d={`M ${CX + 40} ${CY + 150} L ${CX + 40} ${CY + 330}`} t={t} t0={t0 + 0.9} dur={0.6} stroke={P.ochre} w={9 + 9 * more} marker len={300} />
      {/* the rope */}
      <path d={`M ${CX + 24} ${CY + 140} L ${CX + 30} 1080`} stroke="#A68B62" strokeWidth={12} strokeDasharray="16 6" opacity={ramp(t, t0 + 0.6, t0 + 1)} />
    </Board>
  );
};

/** G23 · lines 280–282: 30 m an hour · 300 m left → 10 hours · and only 6 L of water */
export const G23: React.FC<{ t: number; t0: number; tLeft: number; tWater: number }> = ({ t, t0, tLeft, tWater }) => (
  <Board t={t} t0={t0} html={<>
    <Card t={t} t0={t0 + 0.2} x={960} y={300}><span>ساعتی</span><Num v="30" /><span>متر</span></Card>
    <Card t={t} t0={tLeft} x={960} y={500}><Num v="300" /><span>متر مونده</span><span style={{ fontFamily: F.num, fontSize: 56 }}>→</span><Num v="10" /><span>ساعت</span></Card>
    <Card t={t} t0={tWater} x={960} y={720}><span>فقط</span><Num v="6" c={P.blue} /><span>لیتر آب</span></Card>
  </>}>
    {t > tWater ? [760, 960, 1160].map((x, i) => <Canteen key={x} x={x} y={890} s={0.42} fill={i < 2 ? 0.75 : 0} />) : null}
  </Board>
);

/** G24 · line 336: from 1000 m up, the horizon is ~110 km away */
export const G24: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const CX = 960, CY = 2700, R = 2050; // a slice of the planet
  const top = CY - R;
  const wallH = 120;
  const a = Math.acos(R / (R + wallH)); // tangent point angle
  const hx = CX + Math.sin(a) * R, hy = CY - Math.cos(a) * R;
  return (
    <Board t={t} t0={t0} html={<>
      <Label t={t} t0={t0 + 0.4} x={CX - 80} y={top - wallH / 2} s="1000 متر" size={40} family={F.num} anchor="r" />
      <Card t={t} t0={t0 + 1.6} x={1350} y={300}><span>افق</span><span style={{ fontFamily: F.num, fontSize: 56 }}>≈</span><Num v="110" /><span>کیلومتر</span></Card>
    </>}>
      <circle cx={CX} cy={CY} r={R} fill="#9DAA7E" stroke={P.ink} strokeWidth={6} filter="url(#ink)" opacity={ramp(t, t0, t0 + 0.5)} />
      <rect x={CX - 22} y={top - wallH} width={44} height={wallH} fill={P.stone} stroke={P.ink} strokeWidth={4} filter="url(#ink)" />
      <Stick x={CX} y={top - wallH} s={0.45} />
      <Draw d={`M ${CX} ${top - wallH} L ${hx} ${hy}`} t={t} t0={t0 + 0.8} dur={1.1} stroke={P.rust} w={5} dash="12 12" len={1500} />
      {t > t0 + 1.9 ? <circle cx={hx} cy={hy} r={12} fill={P.rust} stroke={P.ink} strokeWidth={3} /> : null}
    </Board>
  );
};

/** G25 · lines 337–338: the map from the top — counting the other walls, 1…29 */
export const G25: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const CX = 960, CY = 560, RH = 440;
  const pts = Array.from({ length: 29 }, (_, i) => {
    const a = i * 2.39996 + 0.7, r = RH * Math.sqrt((i + 0.6) / 29.6) * 0.96;
    return [CX + Math.cos(a) * r, CY + Math.sin(a) * r * 0.92];
  }).sort((p, q) => Math.atan2(p[1] - CY, p[0] - CX) - Math.atan2(q[1] - CY, q[0] - CX));
  const n = Math.floor(clamp((t - t0 - 0.5) / Math.max(1.5, t1 - t0 - 0.6)) * 29);
  return (
    <Board t={t} t0={t0} html={<>
      <div style={{ position: "absolute", left: 1660, top: 520, transform: "translate(-50%,-50%)", display: "flex", flexDirection: "column", alignItems: "center", direction: "rtl", opacity: ramp(t, t0 + 0.3, t0 + 0.7) }}>
        <Num v={n} s={170} />
        <span style={{ fontFamily: F.faB, fontSize: 44, color: P.ink }}>دیوار</span>
      </div>
      <Label t={t} t0={t0 + 0.3} x={CX} y={CY + RH + 50} s="افق · 110 کیلومتر" size={34} color={P.inkSoft} />
    </>}>
      <ellipse cx={CX} cy={CY} rx={RH} ry={RH * 0.92} fill="#B7B98F" opacity={0.45} stroke={P.ink} strokeWidth={4} strokeDasharray="14 12" filter="url(#ink)" />
      <path d={`M ${CX - 380} ${CY + 260} C ${CX - 200} ${CY + 120} ${CX + 60} ${CY + 330} ${CX + 380} ${CY + 160}`} stroke={P.blue} strokeWidth={6} fill="none" opacity={0.5} />
      {pts.map(([x, y], i) => i < n ? <g key={i} filter="url(#ink)"><circle cx={x} cy={y} r={20} fill={P.stone} stroke={P.ink} strokeWidth={4} /><circle cx={x} cy={y} r={11} fill="#4A4640" /></g> : null)}
      <g filter="url(#ink)"><circle cx={CX} cy={CY} r={26} fill={P.stone} stroke={P.ink} strokeWidth={5} /><circle cx={CX} cy={CY} r={14} fill={P.lamp} /></g>
    </Board>
  );
};
