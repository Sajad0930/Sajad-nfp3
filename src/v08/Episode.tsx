// Lantern Log · Ep.3 «72 Hours of Absolute Silence» — no narration: captions, an HOUR counter and a SOUND meter.
// ChatGPT backgrounds (public/v08/bgNN.png) + the mascot and the faceless creature, both animated in code.
// Shot times are in seconds; the sound mix (videos/08/mix.py) uses the same times.
import React from "react";
import { AbsoluteFill, Composition, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { MascotDefs, Stick, S_REST, type SPose } from "../v06/mascot";

const FPS = 30;
export const DUR08 = 480; // 8:00
const FRAMES = DUR08 * FPS;

const BIG = "SSBig", HAND = "SSHand", HUD = "SSHud";
const useFonts = () => {
  const [h] = React.useState(() => delayRender("v08 fonts"));
  React.useEffect(() => {
    Promise.all([
      new FontFace(BIG, `url('${staticFile("fonts/BebasNeue-Regular.ttf")}')`).load(),
      new FontFace(HAND, `url('${staticFile("fonts/Caveat.ttf")}')`).load(),
      new FontFace(HUD, `url('${staticFile("fonts/ChakraPetch-SemiBold.ttf")}')`).load(),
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
const rad = (d: number) => (d * Math.PI) / 180;
const pose = (p: Partial<SPose>): SPose => ({ ...S_REST, lantern: null, glow: 0, ...p });
/** hip y for a figure whose feet touch `feet` at scale s */
const hip = (feet: number, s: number) => feet - 170 * s;
/** image pixel (1672×941) → frame pixel (1920×1080) */
const IX = 1920 / 1672, IY = 1080 / 941;
const OUT = "0 0 3px #03050a, 5px 6px 0 #03050a, -2px -2px 0 #03050a, 2px -2px 0 #03050a, -2px 2px 0 #03050a";

/** hand / mouth positions of a Stick pose, in frame pixels */
const handAt = (p: SPose, w: "F" | "B"): [number, number] => {
  const [s, e] = w === "F" ? p.aF : p.aB;
  const sh = [Math.sin(rad(p.torso)) * 120, -Math.cos(rad(p.torso)) * 120];
  const a1 = s + p.torso * 0.6;
  const el = [sh[0] + Math.sin(rad(a1)) * 66, sh[1] + Math.cos(rad(a1)) * 66];
  const h = [el[0] + Math.sin(rad(a1 + e)) * 62, el[1] + Math.cos(rad(a1 + e)) * 62];
  return [p.x + p.dir * p.s * h[0], p.y + p.s * h[1]];
};
const mouthAt = (p: SPose): [number, number] => {
  const nk = [Math.sin(rad(p.torso)) * 130, -Math.cos(rad(p.torso)) * 130];
  const hc = [nk[0] + Math.sin(rad(p.torso + p.head)) * 57, nk[1] - Math.cos(rad(p.torso + p.head)) * 57];
  return [p.x + p.dir * p.s * (hc[0] + 14 + p.look * 14), p.y + p.s * (hc[1] + 36)];
};

// ───────────────────────────── timeline facts shared with the HUD
const HOURS: [number, number, number][] = [[105, 0, 1], [165, 1, 2], [210, 2, 6], [260, 6, 24], [300, 24, 48], [335, 48, 60], [425, 60, 72]];
export const hourAt = (t: number) => {
  let h = 0;
  for (const [a, f, to] of HOURS) if (t >= a) h = Math.round(lerp(f, to, ramp(t, a, a + 1.8)));
  return h;
};
export type Snd = "ON" | "DEAD" | "ONE" | "BACK";
export const sndAt = (t: number): Snd => (t < 9 ? "ON" : t >= 169 && t < 175.5 ? "ONE" : t >= 346.2 && t < 353 ? "ONE" : t >= 429 ? "BACK" : "DEAD");
const hudOn = (t: number) => !(t >= 175.5 && t < 176.4) && !(t >= 190 && t < 210) && t < 461;
/** heartbeat times during the breath-hold (the mix uses the same loop) */
export const BEATS: number[] = (() => {
  const out: number[] = [];
  let t = 377;
  while (t < 421) { out.push(t); t += t < 410 ? 0.72 - ((t - 377) / 33) * 0.27 : 0.45 + ((t - 410) / 11) * 0.55; }
  return out;
})();
const beatPulse = (t: number) => { let k = 0; for (const b of BEATS) if (t >= b && t < b + 0.6) k = Math.max(k, Math.exp(-(t - b) * 7)); return k; };

// ───────────────────────────── building blocks
/** a background with a camera move; children are SVG drawn in the same (moving) world */
const BG: React.FC<{ id: string; t: number; a: number; b: number; z?: [number, number]; fx?: number; fy?: number; shake?: number; filter?: string; op?: number; children?: React.ReactNode }> = ({ id, t, a, b, z = [1.0, 1.06], fx = 0.5, fy = 0.5, shake = 0, filter, op = 1, children }) => {
  const k = ramp(t, a, b);
  const sx = shake ? Math.sin(t * 61) * shake : 0, sy = shake ? Math.cos(t * 53) * shake * 0.7 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: op }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px,${sy}px) scale(${lerp(z[0], z[1], k)})`, transformOrigin: `${fx * 100}% ${fy * 100}%`, filter }}>
        <Img src={staticFile(`v08/${id}.png`)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", maxWidth: "none" }} />
        {children && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <MascotDefs />
            {children}
          </svg>
        )}
      </div>
    </AbsoluteFill>
  );
};
const Snow: React.FC<{ t: number; n?: number; sp?: number; op?: number; wind?: number }> = ({ t, n = 150, sp = 1, op = 0.85, wind = 0.25 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: n }, (_, i) => {
      const r = 1.2 + rnd(i * 3) * rnd(i * 5) * 5;
      const v = (35 + r * 24) * sp;
      const x = ((((rnd(i) * 2100 + t * v * wind + Math.sin(t * 0.9 + i) * 18) % 2100) + 2100) % 2100) - 90;
      const y = ((rnd(i * 7) * 1180 + t * v) % 1180) - 50;
      return <circle key={i} cx={x} cy={y} r={r} fill="#EEF3FF" opacity={op * (0.35 + rnd(i * 11) * 0.65)} />;
    })}
  </svg>
);
const Vignette: React.FC<{ k?: number; col?: string }> = ({ k = 0.65, col = "0,0,0" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(${col},0) 45%, rgba(${col},${k}) 100%)` }} />
);
const Black: React.FC<{ k: number }> = ({ k }) => (k > 0 ? <AbsoluteFill style={{ background: "#000", opacity: clamp(k) }} /> : null);
/** false inside the vertical Short, which draws its own text */
const TextOn = React.createContext(true);
const TextGate: React.FC<{ children: React.ReactNode }> = ({ children }) => (React.useContext(TextOn) ? <>{children}</> : null);
/** bottom caption */
const Say: React.FC<{ t: number; a: number; b: number; size?: number; color?: string; children: React.ReactNode }> = ({ t, a, b, size = 92, color = "#F4F7FF", children }) => {
  if (!React.useContext(TextOn)) return null;
  if (t < a || t > b) return null;
  const k = ramp(t, a, a + 0.35) * (1 - ramp(t, b - 0.4, b));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 64, textAlign: "center", fontFamily: BIG, fontSize: size, letterSpacing: 2, lineHeight: 1, color, textShadow: OUT, opacity: k, transform: `translateY(${(1 - ramp(t, a, a + 0.35)) * 14}px)` }}>
      {children}
    </div>
  );
};
/** big centred title */
const Mid: React.FC<{ t: number; a: number; b: number; size?: number; color?: string; top?: number; children: React.ReactNode }> = ({ t, a, b, size = 210, color = "#F4F7FF", top = 380, children }) => {
  if (!React.useContext(TextOn)) return null;
  if (t < a || t > b) return null;
  const k = ramp(t, a, a + 0.25) * (1 - ramp(t, b - 0.35, b));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: BIG, fontSize: size, letterSpacing: 4, lineHeight: 1, color, textShadow: OUT, opacity: k, transform: `scale(${1.08 - 0.08 * ramp(t, a, a + 0.4)})` }}>
      {children}
    </div>
  );
};
/** the time-skip title: «HOUR 24» over a dimmed shot */
const HourCard: React.FC<{ t: number; a: number; h: number }> = ({ t, a, h }) => {
  if (!React.useContext(TextOn)) return null;
  if (t < a || t > a + 3.6) return null;
  const k = ramp(t, a, a + 0.2) * (1 - ramp(t, a + 3.1, a + 3.6));
  return (
    <>
      <AbsoluteFill style={{ background: "rgba(2,4,10,0.6)", opacity: k }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: k }}>
        <div style={{ fontFamily: HUD, fontSize: 54, color: "#9FB4E0", letterSpacing: 18 }}>SURVIVAL LOG</div>
        <div style={{ fontFamily: BIG, fontSize: 260, color: "#F4F7FF", letterSpacing: 8, lineHeight: 1, textShadow: OUT }}>HOUR {String(hourAt(t)).padStart(2, "0")}</div>
        <div style={{ margin: "10px auto 0", width: 900, height: 14, background: "#1a2030", borderRadius: 7, overflow: "hidden" }}>
          <div style={{ width: `${(hourAt(t) / 72) * 100}%`, height: "100%", background: "#FF5A4A" }} />
        </div>
        <div style={{ fontFamily: HUD, fontSize: 40, color: "#FF5A4A", marginTop: 14, letterSpacing: 6 }}>{h >= 72 ? "THE LAST HOUR" : `${72 - h} HOURS TO GO`}</div>
      </div>
    </>
  );
};

/** top-left HUD: hour counter + sound meter */
const Hud: React.FC<{ t: number }> = ({ t }) => {
  if (!hudOn(t) || !React.useContext(TextOn)) return null;
  const s = sndAt(t), h = hourAt(t);
  const col = s === "ON" ? "#8FD8FF" : s === "DEAD" ? "#FF5A4A" : s === "ONE" ? "#FFC531" : "#6FB6FF";
  const label = s === "ON" ? "SOUND: ON" : s === "DEAD" ? "SOUND: -100 dB" : s === "ONE" ? "ONE SOUND" : "SOUND: BACK";
  const lvl = (i: number) => {
    const j = rnd(Math.floor(t * 12) * 31 + i);
    if (s === "ON") return 0.25 + 0.6 * j * (1 - i / 22);
    if (s === "DEAD") return 0.02;
    if (s === "BACK") return (0.15 + 0.5 * j * (1 - i / 24)) * ramp(t, 429, 432);
    const a = t < 200 ? 169 : 346.2;
    const env = t < 200 ? (t < 174 ? 0.85 : Math.exp(-(t - 174) * 2.5)) : Math.exp(-(t - a) * 1.4);
    return clamp(env * (0.55 + 0.45 * j) * (1 - i / 30));
  };
  const blink = s === "DEAD" && Math.floor(t * 2) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 40, top: 34, width: 430, padding: "14px 22px 18px", background: "rgba(5,7,13,0.72)", border: `3px solid ${col}`, borderRadius: 18, fontFamily: HUD, color: col }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <span style={{ fontSize: 30, letterSpacing: 4, color: "#C9D4EE" }}>HOUR</span>
        <span style={{ fontFamily: BIG, fontSize: 76, lineHeight: 0.9, color: "#F4F7FF", letterSpacing: 3 }}>{String(h).padStart(2, "0")}<span style={{ fontSize: 40, color: "#7D8AA8" }}> / 72</span></span>
      </div>
      <div style={{ height: 6, background: "#1a2030", borderRadius: 3, overflow: "hidden", margin: "4px 0 12px" }}>
        <div style={{ width: `${(h / 72) * 100}%`, height: "100%", background: "#C9D4EE" }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 36, letterSpacing: 2 }}>
        <span style={{ width: 16, height: 16, borderRadius: 8, background: col, opacity: s === "DEAD" ? (blink ? 1 : 0.2) : 1 }} />
        {label}
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 56, marginTop: 10 }}>
        {Array.from({ length: 22 }, (_, i) => <div key={i} style={{ flex: 1, height: `${Math.max(4, lvl(i) * 100)}%`, background: col, borderRadius: 3, opacity: 0.9 }} />)}
      </div>
    </div>
  );
};

/** the creature: tall, thin, faceless. Local units: feet at 0, head top at −1010. */
const Creature: React.FC<{ x: number; y: number; h: number; t: number; tilt?: number; op?: number; walk?: number; snow?: number; rim?: number; jitter?: number; face?: number }> = ({ x, y, h, t, tilt = 0, op = 1, walk = 0, snow = 0, rim = 0.3, jitter = 0, face = 0 }) => {
  if (op <= 0) return null;
  const k = h / 1000;
  const jx = jitter ? (rnd(Math.floor(t * 30)) - 0.5) * jitter : 0;
  const sway = Math.sin(t * 0.6) * 3;
  const ph = walk * Math.PI * 2;
  const lift = (s: number) => Math.max(0, Math.sin(ph + s)) * 40 * (walk ? 1 : 0);
  const fl = -34, fr = 34;
  const ink = "#04050A";
  const rimS = { stroke: "#B9CBF0", strokeOpacity: rim, strokeWidth: 3 / k };
  const legL = `M-30,-470 L-8,-470 L${fl + 8},${-lift(0)} L${fl - 10},${-lift(0)} Z`;
  const legR = `M8,-470 L30,-470 L${fr + 10},${-lift(Math.PI)} L${fr - 8},${-lift(Math.PI)} Z`;
  const torso = "M-24,-470 Q-34,-640 -66,-790 Q0,-812 66,-790 Q34,-640 24,-470 Z";
  const arm = (sg: number) => `M${sg * 56},-786 Q${sg * 96},-600 ${sg * (88 + Math.sin(ph) * 6)},-330 L${sg * 78},-330 Q${sg * 80},-600 ${sg * 44},-760 Z`;
  const fingers = (sg: number) => [0, 1, 2].map((i) => `M${sg * (80 + i * 5)},-332 L${sg * (78 + i * 9)},${-262 + i * 6}`).join(" ");
  const headRx = 40 + face * 6;
  return (
    <g opacity={op} transform={`translate(${x + jx + sway * k},${y}) scale(${k})`}>
      <ellipse cx={0} cy={4} rx={110} ry={16} fill="#000" opacity={0.35} />
      {[legL, legR, torso, arm(-1), arm(1)].map((d, i) => <path key={i} d={d} fill={ink} {...rimS} />)}
      <path d={`${fingers(-1)} ${fingers(1)}`} stroke={ink} strokeWidth={7} strokeLinecap="round" />
      <rect x={-9} y={-862} width={18} height={80} fill={ink} />
      <g transform={`rotate(${tilt},0,-860)`}>
        <ellipse cx={0} cy={-935} rx={headRx} ry={78} fill={ink} {...rimS} />
        {snow > 0 && <ellipse cx={0} cy={-1008} rx={30} ry={8} fill="#EEF3FF" opacity={snow} />}
      </g>
      {snow > 0 && (
        <g fill="#EEF3FF" opacity={snow}>
          <ellipse cx={-48} cy={-800} rx={26} ry={7} />
          <ellipse cx={48} cy={-800} rx={26} ry={7} />
        </g>
      )}
    </g>
  );
};

/** both hands pressed over the mouth (the thumbnail pose) */
const Mitts: React.FC<{ p: SPose; k?: number }> = ({ p, k = 1 }) => {
  if (k <= 0.05) return null;
  const [mx, my] = mouthAt(p);
  const s = p.s;
  return (
    <g opacity={clamp(k * 1.5)} stroke="#15131A" strokeWidth={6 * s} fill="#FBFBF8">
      <ellipse cx={mx + 2 * s * p.dir} cy={my - 4 * s} rx={27 * s} ry={17 * s} transform={`rotate(${-12 * p.dir},${mx},${my})`} />
      <ellipse cx={mx - 4 * s * p.dir} cy={my + 14 * s} rx={27 * s} ry={17 * s} transform={`rotate(${8 * p.dir},${mx},${my})`} />
    </g>
  );
};

// ───────────────────────────── scenes
const sc: { a: number; render: (t: number) => React.ReactNode }[] = [];
const scene = (a: number, render: (t: number) => React.ReactNode) => sc.push({ a, render });

// lit windows of bg01 (image px): they go dark when the sound dies
const WIN: [number, number, number, number][] = [[618, 301, 635, 322], [932, 370, 948, 390], [352, 421, 368, 440], [1357, 471, 1381, 492], [1044, 495, 1053, 511], [912, 570, 930, 593]];

// 1 · 3:17 A.M., the city, every sound dies  (0 – 30)
scene(0, (t) => {
  const D = 9;
  // snow freezes for a beat when the sound dies, then drifts on slower
  const st = t < D ? t : t < D + 1.4 ? D : D + (t - D - 1.4) * 0.6;
  const drain = ramp(t, D, D + 1.2);
  const car = clamp(t / 9);
  const cx = lerp(1272, 1150, Math.min(car, 1)) * IX, cy = lerp(540, 650, Math.min(car, 1)) * IY;
  return (
    <>
      <BG id="bg01" t={t} a={0} b={30} z={[1.0, 1.16]} fx={0.68} fy={0.55} shake={t > D && t < D + 0.35 ? 5 : 0} filter={`saturate(${1 - 0.35 * drain}) brightness(${1 - 0.12 * drain})`}>
        {WIN.map(([x1, y1, x2, y2], i) => (
          <rect key={i} x={x1 * IX} y={y1 * IY} width={(x2 - x1) * IX} height={(y2 - y1) * IY} fill="#1A1F33" opacity={ramp(t, D + i * 0.18, D + i * 0.18 + 0.05)} />
        ))}
        {/* one car still driving down the avenue: it stops dead, its lights die */}
        <g opacity={1 - ramp(t, D + 0.6, D + 0.7)}>
          <circle cx={cx} cy={cy} r={34} fill="#FFE7A8" opacity={0.25} />
          <circle cx={cx - 5} cy={cy} r={4} fill="#FFF6D8" />
          <circle cx={cx + 5} cy={cy} r={4} fill="#FFF6D8" />
        </g>
      </BG>
      <Snow t={st} n={150} sp={0.8} />
      <Vignette k={0.55} />
      <Mid t={t} a={0.8} b={7.6} size={230} top={300}>3:17 A.M.</Mid>
      <Say t={t} a={4.2} b={8.8}>Every sound in the city…</Say>
      <Say t={t} a={D} b={14} size={110} color="#FF5A4A">…just died.</Say>
      <Say t={t} a={16} b={20.5} size={100}>Not quieter.</Say>
      <Say t={t} a={21} b={26.5} size={140} color="#FF5A4A">Gone.</Say>
      {t > D && t < D + 0.12 && <AbsoluteFill style={{ background: "rgba(220,230,255,0.35)" }} />}
      <Black k={1 - ramp(t, 0, 1.2) + ramp(t, 29.3, 30)} />
    </>
  );
});

// 2 · the kitchen: the clock, the clap  (30 – 55)
const K_FEET = 1060, K_S = 1.28;
scene(30, (t) => {
  const claps = (a: number, n: number, hard: number) => {
    if (t < a || t > a + n * 0.55) return 1;
    return Math.abs(Math.cos(((t - a) / 0.55) * Math.PI)) ** 0.6 * hard;
  };
  const o = Math.min(claps(38, 6, 1), claps(48, 6, 1.25));
  const p = pose({ x: 780, y: hip(K_FEET, K_S), s: K_S, dir: 1, aF: [92 - 30 * o, -6], aB: [92 + 26 * o, -10], look: 0.5, brow: -0.6, mouth: t > 47 ? -0.6 : 0, eyes: 1 });
  const hf = handAt(p, "F");
  const hit = (a: number) => { for (let i = 0; i < 6; i++) { const c = a + (i + 0.5) * 0.55; if (t >= c && t < c + 0.6) return t - c; } return -1; };
  const h1 = Math.max(hit(38), hit(48));
  return (
    <>
      <BG id="bg02b" t={t} a={30} b={40} z={[1.35, 1.0]} fx={0.86} fy={0.24}>
        <Stick p={p} t={t} />
        {h1 >= 0 && [0, 1, 2].map((i) => (
          <circle key={i} cx={hf[0]} cy={hf[1]} r={20 + h1 * 160 + i * 18} fill="none" stroke="#C9D4EE" strokeWidth={3} strokeDasharray="6 14" opacity={(1 - h1 / 0.6) * 0.5} />
        ))}
      </BG>
      <Snow t={t} n={30} sp={0.5} op={0.3} />
      <Vignette k={0.6} />
      <Say t={t} a={31} b={36.5}>The clock stopped at 3:17.</Say>
      <Say t={t} a={37} b={41.6}>You clap.</Say>
      <Say t={t} a={42} b={46.5} size={120} color="#FF5A4A">Nothing.</Say>
      <Say t={t} a={47} b={51.5}>Harder.</Say>
      <Say t={t} a={51.8} b={55} size={120} color="#FF5A4A">Nothing.</Say>
      <Black k={1 - ramp(t, 30, 30.6)} />
    </>
  );
});

// 3 · the scream  (55 – 80)
scene(55, (t) => {
  const sc1 = ramp(t, 57.6, 58.2) * (1 - ramp(t, 63.2, 63.8));
  const shake = sc1 * 4;
  const p = pose({ x: 780 + (rnd(Math.floor(t * 30)) - 0.5) * shake, y: hip(K_FEET, K_S), s: K_S, dir: 1, torso: 10 * sc1, head: -12 * sc1, aF: [lerp(20, -30, sc1), lerp(20, 60, sc1)], aB: [lerp(-10, -40, sc1), lerp(20, 50, sc1)], look: lerp(0.3, 0.9, sc1), brow: lerp(-0.6, 1, sc1), mouth: sc1 > 0.3 ? 2 : -0.4, eyes: lerp(1, 0.5, sc1) });
  const m = mouthAt(p);
  return (
    <>
      <BG id="bg02b" t={t} a={55} b={80} z={[1.05, 1.18]} fx={0.42} fy={0.62}>
        {sc1 > 0.2 && [0, 1, 2, 3].map((i) => {
          const ph = ((t * 1.3 + i * 0.25) % 1);
          const r = 40 + ph * 300;
          return <path key={i} d={`M${m[0] + r * Math.cos(rad(-40))},${m[1] + r * Math.sin(rad(-40))} A${r},${r} 0 0 1 ${m[0] + r * Math.cos(rad(40))},${m[1] + r * Math.sin(rad(40))}`} fill="none" stroke="#C9D4EE" strokeWidth={4} strokeDasharray="4 18" opacity={(1 - ph) * 0.55 * sc1} />;
        })}
        <Stick p={p} t={t} />
      </BG>
      <Snow t={t} n={30} sp={0.5} op={0.3} />
      <Vignette k={0.6 + 0.15 * sc1} />
      <Say t={t} a={56} b={62.6}>You scream.</Say>
      <Say t={t} a={64} b={68.6} size={120} color="#FF5A4A">Nothing.</Say>
      <Say t={t} a={69.4} b={79.5}>Not even inside your own head.</Say>
    </>
  );
});

// 4 · the glass falls in perfect silence  (80 – 105)
scene(80, (t) => {
  const walk = ramp(t, 81, 85.5);
  const swipe = ramp(t, 85.6, 86.1);
  const ph = (t - 81) * 1.1;
  const moving = t > 81 && t < 85.5;
  const p = pose({
    x: lerp(780, 1190, walk), y: hip(K_FEET, K_S), s: K_S, dir: 1, look: 0.6, brow: -0.4, mouth: -0.3,
    ...(moving ? { lF: [Math.sin(ph * 6.28) * 20, Math.max(0, -Math.cos(ph * 6.28)) * 30 + 4], lB: [-Math.sin(ph * 6.28) * 20, Math.max(0, Math.cos(ph * 6.28)) * 30 + 4] } : {}),
    aF: t < 85.4 ? [12, 12] : [lerp(40, 112, swipe), lerp(30, -6, swipe)], aB: [-8, 10],
  });
  // the glass (frame px): rests at the table edge, tips, falls slow-motion, shatters on the floor
  const G0: [number, number] = [1362, 701];
  const FALL = 86.2, LAND = 90.6, FLOOR = 1030;
  const f = clamp((t - FALL) / (LAND - FALL));
  const gx = G0[0] + 70 * f, gy = G0[1] + (FLOOR - G0[1]) * f * f;
  const rot = 140 * f;
  const broken = t >= LAND;
  const dt = t - LAND;
  return (
    <>
      <BG id="bg02b" t={t} a={80} b={105} z={[1.0, 1.1]} fx={0.72} fy={0.95}>
        <Stick p={p} t={t} />
        {!broken && (
          <g transform={`translate(${gx},${gy}) rotate(${rot}) translate(0,-57)`}>
            <path d="M-33,-57 L33,-57 L27,57 L-27,57 Z" fill="#CFE6FF" fillOpacity={0.22} stroke="#DDEBFF" strokeWidth={3} />
            <path d={`M-30,${-57 + 60} L30,${-57 + 60} L27,57 L-27,57 Z`} fill="#7FB2E8" opacity={0.45 * (1 - f)} />
            <line x1={-22} y1={-48} x2={-18} y2={44} stroke="#FFFFFF" strokeWidth={3} opacity={0.6} />
          </g>
        )}
        {t > FALL + 0.5 && !broken && Array.from({ length: 10 }, (_, i) => (
          <circle key={i} cx={gx + (rnd(i) - 0.5) * 90 * f} cy={gy - 60 - rnd(i * 3) * 120 * f} r={3 + rnd(i * 5) * 4} fill="#9CC8F2" opacity={0.6} />
        ))}
        {broken && Array.from({ length: 16 }, (_, i) => {
          const ang = rad(-170 + rnd(i) * 160), v = 60 + rnd(i * 3) * 220;
          const k = 1 - Math.exp(-dt * 1.6);
          const x = gx + Math.cos(ang) * v * k, y = Math.min(FLOOR + 22, FLOOR + Math.sin(ang) * v * 0.5 * k + 90 * k * k);
          return <path key={i} d={`M0,-${6 + rnd(i * 7) * 10} L${5 + rnd(i * 9) * 8},4 L-${4 + rnd(i * 2) * 6},6 Z`} transform={`translate(${x},${y}) rotate(${rnd(i * 13) * 360 + dt * 90 * (1 - k)})`} fill="#DDEBFF" fillOpacity={0.55} stroke="#F4F9FF" strokeWidth={1.5} />;
        })}
        {broken && <ellipse cx={gx} cy={FLOOR + 16} rx={20 + 110 * (1 - Math.exp(-dt * 1.2))} ry={6 + 18 * (1 - Math.exp(-dt * 1.2))} fill="#7FB2E8" opacity={0.35} />}
      </BG>
      <Snow t={t} n={30} sp={0.5} op={0.3} />
      <Vignette k={0.6} />
      <Say t={t} a={81} b={86}>You knock a glass off the table.</Say>
      {t > FALL && t < LAND + 0.2 && <AbsoluteFill style={{ background: "rgba(10,16,30,0.18)" }} />}
      <Say t={t} a={93} b={97.6}>It shatters…</Say>
      <Say t={t} a={98} b={104.4} color="#FF5A4A">…in perfect silence.</Say>
      <Black k={ramp(t, 104.4, 105)} />
    </>
  );
});

// 5 · the street: the creature at the end of it  (105 – 165)
scene(105, (t) => {
  const VP: [number, number] = [1057, 700];
  const closer = ramp(t, 151.9, 151.95);
  const h = lerp(150, 215, closer);
  const tilt = lerp(0, -22, ramp(t, 143.2, 145.6));
  const cover = ramp(t, 147, 149);
  const p = pose({ x: 420, y: hip(1070, 1.1), s: 1.1, dir: 1, look: 0.9, head: -8, brow: -1, eyes: lerp(1, 1.25, cover), mouth: cover > 0.5 ? 0 : -0.5, aF: [lerp(10, 50, cover), lerp(10, 130, cover)], aB: [lerp(-8, 45, cover), lerp(10, 135, cover)], lantern: cover > 0.1 ? null : "B", glow: 0.5 });
  return (
    <>
      <BG id="bg03" t={t} a={105} b={165} z={[1.0, 1.32]} fx={VP[0] / 1920} fy={VP[1] / 1080}>
        <Creature x={VP[0] + 6} y={VP[1] + 18 + closer * 18} h={h} t={t} tilt={tilt} op={ramp(t, 106.5, 109)} rim={0.18} jitter={t > 151.9 && t < 152.3 ? 6 : 0} />
        <defs><radialGradient id="fog3"><stop offset="0" stopColor="#B7C8EA" stopOpacity={0.3} /><stop offset="1" stopColor="#B7C8EA" stopOpacity={0} /></radialGradient></defs>
        <ellipse cx={VP[0]} cy={VP[1] - 30} rx={300} ry={170} fill="url(#fog3)" />
      </BG>
      <Snow t={t} n={160} sp={0.8} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <MascotDefs />
        <Stick p={p} t={t} />
        <Mitts p={p} k={ramp(t, 148, 149)} />
      </svg>
      <Vignette k={0.55 + 0.2 * ramp(t, 140, 160)} />
      <Say t={t} a={107} b={113.5} size={110}>Then you see it.</Say>
      <Say t={t} a={116} b={122.5}>At the very end of the street.</Say>
      <Say t={t} a={124} b={131}>Tall. Thin. No face.</Say>
      <Say t={t} a={133} b={139.5}>It isn't looking at you.</Say>
      <Say t={t} a={142} b={149} size={120} color="#FF5A4A">It's listening.</Say>
      <Say t={t} a={153} b={159}>Did it just… move closer?</Say>
      {t > 151.9 && t < 152 && <AbsoluteFill style={{ background: "#000" }} />}
      <Black k={1 - ramp(t, 105, 105.6) + ramp(t, 164.4, 165)} />
    </>
  );
});

// 6 · someone starts a car · 1 · 2 · 3  (165 – 190)
scene(165, (t) => {
  const on = t >= 169 && t < 175.5;
  const flick = on ? (t < 169.4 ? (Math.floor(t * 20) % 2 ? 1 : 0.3) : 1) : 0;
  const HL: [number, number][] = [[200 * IX, 632 * IY], [505 * IX, 632 * IY]];
  const there = t >= 174 && t < 175.5;
  const black = t >= 175.5 && t < 176.4;
  return (
    <>
      <BG id="bg04" t={t} a={165} b={190} z={[1.02, 1.12]} fx={0.35} fy={0.7} shake={t >= 169 && t < 174 ? 1.6 : 0}>
        <defs>
          <radialGradient id="hl"><stop offset="0" stopColor="#FFF4CC" stopOpacity={0.95} /><stop offset="0.3" stopColor="#FFE6A0" stopOpacity={0.45} /><stop offset="1" stopColor="#FFE6A0" stopOpacity={0} /></radialGradient>
          <linearGradient id="beam" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#FFF0C0" stopOpacity={0.5} /><stop offset="1" stopColor="#FFF0C0" stopOpacity={0} /></linearGradient>
        </defs>
        {flick > 0 && (
          <g opacity={flick}>
            <path d={`M${HL[0][0]},${HL[0][1] - 10} L-200,${HL[0][1] + 120} L-200,${HL[0][1] + 420} Z`} fill="url(#beam)" />
            <path d={`M${HL[1][0]},${HL[1][1] - 10} L120,${HL[1][1] + 260} L-100,${HL[1][1] + 420} Z`} fill="url(#beam)" opacity={0.7} />
            {HL.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={90} fill="url(#hl)" />)}
          </g>
        )}
        {there && <Creature x={1215} y={905} h={800} t={t} tilt={-14} rim={0.35} jitter={t < 174.25 ? 10 : 2} />}
      </BG>
      <Snow t={t} n={150} sp={0.9} />
      <Vignette k={0.55} />
      <Say t={t} a={166} b={170.2}>Someone starts a car.</Say>
      {[["1", 170.6], ["2", 171.6], ["3", 172.6]].map(([n, a]) => (
        <Mid key={n as string} t={t} a={a as number} b={(a as number) + 0.95} size={330} color="#FFC531" top={300}>{n}</Mid>
      ))}
      {t >= 174 && t < 174.08 && <AbsoluteFill style={{ background: "rgba(255,255,255,0.7)" }} />}
      {black && <AbsoluteFill style={{ background: "#000" }} />}
      <Say t={t} a={176.8} b={181}>Three seconds.</Say>
      <Say t={t} a={181.5} b={189.4} size={110}>The car is empty.</Say>
      <Black k={ramp(t, 189.4, 190)} />
    </>
  );
});

// 7 · THE ONLY RULE  (190 – 210)
scene(190, (t) => {
  const shh = ramp(t, 194, 194.6);
  const p = pose({ x: 1520, y: hip(940, 1.15), s: 1.15, dir: -1, look: 0.4, brow: -0.6, eyes: 1, mouth: 0, aF: [lerp(10, 50, shh), lerp(10, 130, shh)], aB: [-8, 10], lantern: "B", glow: 0.35 });
  return (
    <AbsoluteFill style={{ background: "#ECE8E0" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <MascotDefs />
        <Stick p={p} t={t} />
      </svg>
      <div style={{ position: "absolute", left: 150, top: 250, opacity: ramp(t, 190.6, 191) }}>
        <div style={{ fontFamily: HUD, fontSize: 64, color: "#C7302B", letterSpacing: 16 }}>THE ONLY RULE</div>
        <div style={{ height: 8, width: 560, background: "#C7302B", margin: "8px 0 30px" }} />
      </div>
      <div style={{ position: "absolute", left: 150, top: 380, fontFamily: BIG, fontSize: 210, lineHeight: 0.9, color: "#15131A", opacity: ramp(t, 193.4, 193.8), transform: `scale(${1.06 - 0.06 * ramp(t, 193.4, 193.9)})`, transformOrigin: "left center" }}>
        DON'T MAKE<br />A <span style={{ color: "#C7302B" }}>SOUND.</span>
      </div>
      <div style={{ position: "absolute", left: 156, top: 800, fontFamily: HUD, fontSize: 44, color: "#5A5560", opacity: ramp(t, 199, 199.5) }}>It doesn't see you. It hears you.</div>
      <Black k={1 - ramp(t, 190, 190.4) + ramp(t, 209.4, 210)} />
    </AbsoluteFill>
  );
});

// 8 · the parking ramp, on tiptoe  (210 – 240)
scene(210, (t) => {
  const k = ramp(t, 212, 236);
  const ph = (t - 212) * 0.55;
  const a = Math.sin(ph * Math.PI * 2), c = Math.cos(ph * Math.PI * 2);
  const s = lerp(1.08, 0.58, k);
  const p = pose({ x: lerp(1470, 980, k), y: hip(lerp(1065, 880, k), s), s, dir: -1, torso: 8, lF: [a * 16, Math.max(0, -c) * 46 + 6], lB: [-a * 16, Math.max(0, c) * 46 + 6], aF: [62 + a * 5, -24], aB: [40 - a * 5, 34], look: 0.3, brow: -0.8, mouth: -0.3, lantern: "F", glow: 0.45 });
  return (
    <>
      <BG id="bg05" t={t} a={210} b={240} z={[1.0, 1.12]} fx={0.55} fy={0.62}>
        <Stick p={p} t={t} opacity={1 - ramp(t, 235, 238.5)} />
      </BG>
      <Snow t={t} n={140} sp={0.8} />
      <Vignette k={0.55} />
      <Say t={t} a={211} b={216.5}>You need somewhere thick.</Say>
      <Say t={t} a={217.2} b={222.5}>Somewhere deep.</Say>
      <Say t={t} a={224} b={231}>Every step on snow. Never on glass.</Say>
      <Black k={1 - ramp(t, 210, 210.6) + ramp(t, 239.4, 240)} />
    </>
  );
});

// 9 · the bunker: one door, closed very slowly  (240 – 260)
scene(240, (t) => {
  const turn = t > 255;
  const push = ramp(t, 246, 252);
  const p = pose({ x: turn ? 1380 : lerp(1300, 1450, ramp(t, 241, 245)), y: hip(1045, 1.15), s: 1.15, dir: turn ? -1 : 1, torso: turn ? 0 : 8 * push, aF: turn ? [10, 10] : [lerp(40, 92, push), -10], aB: turn ? [-8, 10] : [lerp(30, 84, push), 0], look: turn ? 0.2 : 0.6, brow: turn ? -0.2 : -0.7, mouth: turn ? 0.3 : -0.3, eyes: turn && t > 257 ? 0.25 : 1 });
  return (
    <>
      <BG id="bg06" t={t} a={240} b={260} z={[1.0, 1.06]} fx={0.8} fy={0.6}>
        <Stick p={p} t={t} />
      </BG>
      <Vignette k={0.5} />
      <Say t={t} a={241} b={245.2}>A bunker.</Say>
      <Say t={t} a={245.6} b={250.4}>Concrete. One door.</Say>
      <Say t={t} a={251} b={256.4}>Close it… very… slowly.</Say>
      <Black k={1 - ramp(t, 240, 240.6)} />
    </>
  );
});

// 10 · HOUR 24: the rules, in chalk  (260 – 300)
const CHALK: [string, number][] = [["1. breathe through cloth", 266], ["2. move like a ghost", 277], ["3. write. never speak.", 288]];
scene(260, (t) => {
  const writing = CHALK.some(([, a]) => t > a && t < a + 3.4);
  const wob = writing ? Math.sin(t * 22) * 6 : 0;
  const p = pose({ x: 640, y: hip(1048, 1.12), s: 1.12, dir: -1, aF: writing ? [150 + wob, 6] : [14, 12], aB: [-8, 10], look: 0.4, head: writing ? -6 : 0, brow: -0.3, mouth: 0 });
  return (
    <>
      <BG id="bg06" t={t} a={260} b={300} z={[1.04, 1.12]} fx={0.2} fy={0.5}>
        <defs>
          {CHALK.map(([, a], i) => <clipPath key={i} id={`ck${i}`}><rect x={40} y={330 + i * 100} width={760 * ramp(t, a, a + 3.2)} height={110} /></clipPath>)}
        </defs>
        {CHALK.map(([s, a], i) => (
          <text key={i} x={70} y={410 + i * 100} fontFamily={HAND} fontSize={62} fill="#E9EEF6" opacity={0.82} clipPath={`url(#ck${i})`} transform={`skewY(${7 - i * 2})`} style={{ transformOrigin: "70px 410px" }}>{s}</text>
        ))}
        {/* tally of hours: 24 marks */}
        {Array.from({ length: 24 }, (_, i) => {
          const g = Math.floor(i / 5), j = i % 5, x = 80 + g * 86 + j * 14;
          return j === 4
            ? <line key={i} x1={x - 62} y1={792} x2={x + 6} y2={742} stroke="#E9EEF6" strokeWidth={5} opacity={0.75 * ramp(t, 262 + i * 0.08, 262.1 + i * 0.08)} />
            : <line key={i} x1={x} y1={740} x2={x - 4} y2={800} stroke="#E9EEF6" strokeWidth={5} opacity={0.75 * ramp(t, 262 + i * 0.08, 262.1 + i * 0.08)} />;
        })}
        <Stick p={p} t={t} />
      </BG>
      <Vignette k={0.5} />
      <HourCard t={t} a={260} h={24} />
      <Say t={t} a={266} b={275.5}>Rule one: breathe through cloth.</Say>
      <Say t={t} a={277} b={286.5}>Rule two: move like a ghost.</Say>
      <Say t={t} a={288} b={299.4}>Rule three: write. Never speak.</Say>
      <Black k={ramp(t, 299.4, 300)} />
    </>
  );
});

// the porthole of the steel door (frame px)
const PH = { x: 826 * IX, y: 470 * IY, r: 398 * IX };
const Porthole: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => (
  <>
    <defs>
      <clipPath id="ph"><circle cx={PH.x} cy={PH.y} r={PH.r} /></clipPath>
      <radialGradient id="frost" cx={PH.x} cy={PH.y} r={PH.r} gradientUnits="userSpaceOnUse">
        <stop offset="0.6" stopColor="#DCE8FF" stopOpacity={0} />
        <stop offset="1" stopColor="#DCE8FF" stopOpacity={0.5} />
      </radialGradient>
    </defs>
    <g clipPath="url(#ph)">
      {children}
      <circle cx={PH.x} cy={PH.y} r={PH.r} fill="url(#frost)" opacity={0.8 + 0.1 * Math.sin(t)} />
    </g>
  </>
);

// 11 · HOUR 48: it's closer  (300 – 335)
scene(300, (t) => (
  <>
    <BG id="bg07" t={t} a={300} b={335} z={[1.0, 1.22]} fx={0.47} fy={0.56}>
      <Porthole t={t}>
        <Creature x={800} y={712} h={250} t={t} snow={ramp(t, 305, 330) * 0.9} rim={0.12} tilt={-4} />
      </Porthole>
    </BG>
    <Vignette k={0.6} />
    <HourCard t={t} a={300} h={48} />
    <Say t={t} a={304} b={309.4} size={110}>It's closer.</Say>
    <Say t={t} a={310} b={315.5}>Right across the street.</Say>
    <Say t={t} a={316.5} b={322.5}>Snow piles up on its shoulders.</Say>
    <Say t={t} a={324} b={334.4}>It hasn't moved in a whole day.</Say>
    <Black k={ramp(t, 334.4, 335)} />
  </>
));

// 12 · HOUR 60: the flashlight slips  (335 – 355)
scene(335, (t) => {
  const shake = ramp(t, 339, 341) * (t < 345.5 ? 1 : 0);
  const tr = (rnd(Math.floor(t * 30)) - 0.5) * 10 * shake;
  const HAND0: [number, number] = [760 + tr, 430 + tr * 0.6];
  const SLIP = 345.6, HIT = 346.2;
  const f = clamp((t - SLIP) / (HIT - SLIP));
  const rest: [number, number] = [985, 742];
  let fx = HAND0[0], fy = HAND0[1], fr = -25;
  if (t >= SLIP) {
    fx = lerp(HAND0[0], 940, f); fy = lerp(HAND0[1], rest[1], f * f); fr = -25 + 540 * f;
    if (t >= HIT) { const d = t - HIT; const b = Math.abs(Math.sin(d * 9)) * 40 * Math.exp(-d * 5); fx = lerp(940, rest[0], ramp(t, HIT, HIT + 1.4)); fy = rest[1] - b; fr = lerp(515, 560, ramp(t, HIT, HIT + 1.4)); }
  }
  const armOut = ramp(t, SLIP + 0.3, SLIP + 1.4);
  const crack = ramp(t, HIT, HIT + 1.2);
  const CR = [[[0, 0], [80, -30], [150, -24], [230, -60]], [[0, 0], [-90, 20], [-170, 10], [-260, 44]], [[0, 0], [30, 60], [10, 120], [60, 190]], [[0, 0], [-40, -40], [-60, -90]]];
  return (
    <>
      <BG id="bg08" t={t} a={335} b={355} z={[1.0, 1.1]} fx={0.55} fy={0.7} shake={t > HIT && t < HIT + 0.4 ? 8 : 0}>
        <defs>
          <linearGradient id="fbeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFF1C4" stopOpacity={0.55} /><stop offset="1" stopColor="#FFF1C4" stopOpacity={0} /></linearGradient>
        </defs>
        {CR.map((pts, i) => {
          const n = Math.max(1, Math.ceil((pts.length - 1) * crack));
          return <polyline key={i} points={pts.slice(0, n + 1).map(([x, y]) => `${rest[0] + x},${rest[1] + 30 + y * 0.6}`).join(" ")} fill="none" stroke="#D6E6FF" strokeWidth={2.5} opacity={crack > 0 ? 0.8 : 0} />;
        })}
        <g transform={`translate(${fx},${fy}) rotate(${fr})`}>
          <path d="M40,-14 L760,-200 L760,200 L40,14 Z" fill="url(#fbeam)" />
          <rect x={-56} y={-15} width={86} height={30} rx={7} fill="#2B2B31" stroke="#0c0c10" strokeWidth={4} />
          <rect x={28} y={-21} width={16} height={42} rx={4} fill="#FFF1B8" stroke="#0c0c10" strokeWidth={4} />
        </g>
      </BG>
      {/* the shaking arm, a close-up insert */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${-armOut * 700},${-armOut * 200})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M-40,600 L380,${470 + tr * 0.5} L${HAND0[0] - 30},${HAND0[1]}`} stroke="#DCE6FF" strokeOpacity={0.6} strokeWidth={56} />
          <path d={`M-40,600 L380,${470 + tr * 0.5} L${HAND0[0] - 30},${HAND0[1]}`} stroke="#15131A" strokeWidth={30} />
          <ellipse cx={HAND0[0] - 30} cy={HAND0[1]} rx={30} ry={26} fill="#FBFBF8" stroke="#15131A" strokeWidth={8} />
        </g>
      </svg>
      <Vignette k={0.55} />
      <HourCard t={t} a={335} h={60} />
      <Say t={t} a={339.4} b={344.8}>Your hands are shaking.</Say>
      <Say t={t} a={345} b={349}>The flashlight slips.</Say>
      <Say t={t} a={349.4} b={354.4} color="#FFC531">The only sound in sixty hours.</Say>
      {t >= HIT && t < HIT + 0.07 && <AbsoluteFill style={{ background: "rgba(255,240,200,0.4)" }} />}
      <Black k={ramp(t, 354.6, 355)} />
    </>
  );
});

// 13 · it turns, and it comes  (355 – 375)
scene(355, (t) => {
  const tilt = t < 357.5 ? -4 : lerp(-4, 18, ramp(t, 357.5, 357.8));
  const face = ramp(t, 359, 361);
  const go = ramp(t, 362, 372.5);
  const walk = t > 362 ? (t - 362) * 0.55 : 0;
  return (
    <>
      <BG id="bg07" t={t} a={355} b={375} z={[1.22, 1.32]} fx={0.47} fy={0.56}>
        <Porthole t={t}>
          <Creature x={lerp(800, PH.x, go)} y={lerp(712, 1500, go * go)} h={lerp(250, 1700, go * go)} t={t} snow={0.9 * (1 - go)} rim={0.12} tilt={tilt * (1 - go)} face={face} walk={walk} jitter={t > 357.5 && t < 357.8 ? 6 : 0} />
        </Porthole>
      </BG>
      <Vignette k={0.6 + 0.3 * go} />
      <Say t={t} a={355.6} b={361} size={110} color="#FF5A4A">Don't breathe.</Say>
      <Say t={t} a={363} b={369}>It's coming.</Say>
      <Black k={ramp(t, 372.6, 373.2)} />
    </>
  );
});

// 14 · the shadow under the door: hold your breath  (375 – 425)
scene(375, (t) => {
  const IN = 378, OUTT = 415;
  const legs = ramp(t, IN, IN + 2.5) * (1 - ramp(t, OUTT, OUTT + 3));
  const slide = (1 - ramp(t, IN, IN + 2.5)) * 160 + ramp(t, OUTT, OUTT + 3) * -260;
  const hold = t < 416.5;
  const low = ramp(t, 416.5, 418.5);
  const trem = hold ? (rnd(Math.floor(t * 24)) - 0.5) * 3 : 0;
  const p = pose({ x: 930 + trem, y: hip(1045, 1.15), s: 1.15, dir: 1, torso: -4, aF: [lerp(50, 12, low), lerp(130, 12, low)], aB: [lerp(45, -8, low), lerp(135, 10, low)], look: 0.7, brow: -1, eyes: hold ? 1.3 : 0.9, mouth: hold ? 0 : 0.2 });
  const secs = Math.min(47, Math.max(1, Math.floor(1 + (t - 379) * (46 / 34))));
  const counting = t >= 379 && t < 418;
  const shudder = (a: number) => (t > a && t < a + 0.5 ? 3 : 0);
  const m = mouthAt(p);
  const puff = t > 419 && t < 423 ? t - 419 : -1;
  // the real light strip under the door in bg10 runs from A to B (frame px)
  const A: [number, number] = [1621, 856], B: [number, number] = [1861, 910];
  const pt = (u: number, dx = 0, dy = 0) => `${A[0] + (B[0] - A[0]) * u + dx},${A[1] + (B[1] - A[1]) * u + dy}`;
  const su = slide / 240;
  const pulse = beatPulse(t);
  return (
    <>
      <BG id="bg10" t={t} a={375} b={425} z={[1.0, 1.1]} fx={0.75} fy={0.85} shake={shudder(398) + shudder(405)}>
        {/* the light strip under the door, broken by two feet */}
        <defs><clipPath id="doorc"><rect x={1590} y={700} width={330} height={400} /></clipPath></defs>
        <polygon points={`${pt(0, 0, -4)} ${pt(1, 0, -4)} ${pt(1, 0, 5)} ${pt(0, 0, 5)}`} fill="#DCE8FF" opacity={0.75} />
        <polygon points={`${pt(0, 0, 6)} ${pt(1, 0, 6)} ${pt(1, -90, 220)} ${pt(0, -240, 220)}`} fill="#9FB8F0" opacity={0.1} />
        <g clipPath="url(#doorc)" opacity={legs}>
          {[0, 1].map((i) => {
            const u = 0.22 + i * 0.36 + su;
            return (
              <g key={i}>
                <polygon points={`${pt(u, 0, -7)} ${pt(u + 0.17, 0, -7)} ${pt(u + 0.17, 0, 8)} ${pt(u, 0, 8)}`} fill="#020308" />
                <polygon points={`${pt(u, 0, 8)} ${pt(u + 0.17, 0, 8)} ${pt(u + 0.17, -70, 230)} ${pt(u, -150, 230)}`} fill="#020308" opacity={0.6} />
              </g>
            );
          })}
        </g>
        {/* dust falling when the door is pushed */}
        {[398, 405].map((a) => t > a && t < a + 2.5 && Array.from({ length: 14 }, (_, i) => (
          <circle key={`${a}${i}`} cx={1640 + rnd(i + a) * 220} cy={120 + (t - a) * (160 + rnd(i * 3) * 160)} r={2 + rnd(i * 5) * 2} fill="#9FB0D0" opacity={0.6 * (1 - (t - a) / 2.5)} />
        )))}
        <Stick p={p} t={t} />
        <Mitts p={p} k={1 - low} />
        <defs><radialGradient id="puff"><stop offset="0" stopColor="#E4ECF8" stopOpacity={0.6} /><stop offset="1" stopColor="#E4ECF8" stopOpacity={0} /></radialGradient></defs>
        {puff >= 0 && <circle cx={m[0] + 30 + puff * 50} cy={m[1] - puff * 22} r={30 + puff * 40} fill="url(#puff)" opacity={1 - puff / 4} />}
      </BG>
      <Vignette k={0.7 + 0.25 * pulse} col="10,0,0" />
      {counting && <TextGate>{(
        <div style={{ position: "absolute", right: 70, top: 40, textAlign: "right", fontFamily: HUD, opacity: ramp(t, 379, 379.4) * (1 - ramp(t, 416, 418)) }}>
          <div style={{ fontSize: 34, color: "#FF8A7A", letterSpacing: 8 }}>HOLDING BREATH</div>
          <div style={{ fontFamily: BIG, fontSize: 150, lineHeight: 1, color: t < 413 ? "#FF5A4A" : "#F4F7FF", textShadow: OUT }}>0:{String(secs).padStart(2, "0")}</div>
        </div>
      )}</TextGate>}
      <Say t={t} a={376} b={381.6} size={120} color="#FF5A4A">Don't. Breathe.</Say>
      <Say t={t} a={384} b={389.4}>A shadow under the door.</Say>
      <Say t={t} a={390.5} b={397}>It's right outside.</Say>
      <Say t={t} a={400} b={404.6}>It's listening for you.</Say>
      <Say t={t} a={407.5} b={413}>Your lungs are on fire.</Say>
      <Say t={t} a={416} b={421.5} size={110}>It leaves.</Say>
      <Black k={1 - ramp(t, 375, 375.8) + ramp(t, 424.4, 425)} />
    </>
  );
});

// 15 · HOUR 72: the sound comes back  (425 – 445)
scene(425, (t) => {
  const p = pose({ x: 640, y: hip(1030, 1.0), s: 1.0, dir: 1, look: 0.8, head: -6, brow: 0.2, mouth: ramp(t, 433, 434) * 0.8, eyes: 1, aF: [24, 60], aB: [-8, 10], lantern: "F", glow: 0.6 });
  const birds = Array.from({ length: 6 }, (_, i) => {
    const x = ((rnd(i) * 900 + (t - 425) * (60 + rnd(i * 3) * 40)) % 1400) + 700, y = 180 + rnd(i * 5) * 200 + Math.sin(t * 2 + i) * 10;
    const w = Math.sin(t * 9 + i * 2) * 10;
    return <path key={i} d={`M${x - 16},${y - w} Q${x - 8},${y - 6} ${x},${y} Q${x + 8},${y - 6} ${x + 16},${y - w}`} stroke="#1a1d2a" strokeWidth={3} fill="none" />;
  });
  return (
    <>
      <BG id="bg09" t={t} a={425} b={445} z={[1.0, 1.08]} fx={0.68} fy={0.45}>
        {t > 429 && birds}
        {t > 429 && Array.from({ length: 8 }, (_, i) => {
          const c = ((t * 0.7 + rnd(i)) % 1);
          return <ellipse key={i} cx={[30, 80, 140, 190, 1560, 1640, 1720, 1800][i] * IX} cy={(i < 4 ? 450 : 430) * IY + c * 160} rx={3} ry={5} fill="#DDEBFF" opacity={0.7 * (1 - c)} />;
        })}
        <Stick p={p} t={t} />
      </BG>
      <Snow t={t} n={40} sp={0.4} op={0.4} />
      <Vignette k={0.35} />
      <HourCard t={t} a={425} h={72} />
      <Say t={t} a={429.4} b={434.6} size={110} color="#9FD0FF">The sound comes back.</Say>
      <Say t={t} a={435.4} b={440}>Wind. Water. Birds.</Say>
      <Say t={t} a={440.4} b={444.6}>You made it.</Say>
      <Black k={ramp(t, 444.4, 445)} />
    </>
  );
});

// 16 · one more night below… breathing. Not yours.  (445 – 461)
scene(445, (t) => {
  const OFF = 454.6;
  const fl = t > OFF - 1.4 && t < OFF ? (rnd(Math.floor(t * 18)) > 0.45 ? 1 : 0.15) : 1;
  const dark = t >= OFF;
  const p = pose({ x: 860, y: hip(1040, 1.12), s: 1.12, dir: 1, look: dark ? -0.9 : 0.3, head: dark ? 6 : 0, brow: dark ? -1 : 0, eyes: dark ? 1.3 : 0.6, mouth: dark ? 0 : 0.3, aF: dark ? [50, 130] : [12, 12], aB: dark ? [45, 135] : [-8, 10] });
  return (
    <>
      <BG id="bg06" t={t} a={445} b={461} z={[1.0, 1.1]} fx={0.5} fy={0.6} op={dark ? 0 : 1} filter={`brightness(${fl})`}>
        <Stick p={p} t={t} />
      </BG>
      {dark && (
        <BG id="bg10" t={t} a={445} b={461} z={[1.0, 1.1]} fx={0.5} fy={0.6}>
          <Creature x={330} y={1030} h={980} t={t} op={0.65 * ramp(t, OFF + 1.2, OFF + 3.5)} rim={0.5} tilt={14} />
          <Stick p={p} t={t} opacity={0.85} />
          <Mitts p={p} k={0.85 * ramp(t, OFF + 0.8, OFF + 1.4)} />
        </BG>
      )}
      <Vignette k={dark ? 0.75 : 0.45} />
      <Say t={t} a={445.6} b={450}>One more night below. Just to be safe.</Say>
      <Say t={t} a={450.6} b={454.4}>The first thing you hear…</Say>
      <Say t={t} a={455.6} b={458}>…is breathing.</Say>
      <Say t={t} a={458.3} b={461} size={130} color="#FF5A4A">Not yours.</Say>
      {t > 460.6 && <AbsoluteFill style={{ background: "#000" }} />}
    </>
  );
});

// 17 · end card  (461 – 480)
scene(461, (t) => (
  <AbsoluteFill style={{ background: "#05070c" }}>
    <Snow t={t} n={70} sp={0.5} op={0.45} />
    <Mid t={t} a={462.2} b={480} size={190} top={250}>LANTERN LOG</Mid>
    <Mid t={t} a={464} b={480} size={92} top={470} color="#FF5A4A">WOULD YOU LAST 72 HOURS?</Mid>
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: HUD, fontSize: 52, letterSpacing: 6, color: "#C9D4EE", opacity: ramp(t, 466, 466.6) }}>Night 4 · It Learned to Listen</div>
    <Black k={ramp(t, 478.6, 480)} />
  </AbsoluteFill>
));

/** the picture of the episode at time t, without captions / HUD (for the vertical Short) */
export const EpisodePicture: React.FC<{ t: number }> = ({ t }) => {
  let cur = sc[0];
  for (const s of sc) if (t >= s.a) cur = s;
  return <TextOn.Provider value={false}>{cur.render(t)}</TextOn.Provider>;
};
export { useFonts as useFonts08 };

export const Episode08: React.FC<{ times?: number[] }> = ({ times }) => {
  useFonts();
  const frame = useCurrentFrame();
  const t = times ? times[Math.min(frame, times.length - 1)] : frame / FPS;
  let cur = sc[0];
  for (const s of sc) if (t >= s.a) cur = s;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {cur.render(t)}
      <Hud t={t} />
    </AbsoluteFill>
  );
};

export const LOOK08 = [2, 10, 22, 33, 39.3, 44, 59, 66, 83, 86, 88.5, 92, 100, 108, 120, 135, 146, 150, 157, 167, 170, 174.1, 178, 183, 196, 215, 228, 243, 250, 261, 270, 283, 295, 302, 312, 328, 337, 342, 346.3, 351, 357, 365, 370, 380, 392, 410, 420, 427, 432, 441, 448, 456, 459, 468];
export const V08Compositions: React.FC = () => (
  <>
    <Composition id="LL-Ep03" component={Episode08} durationInFrames={FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{}} />
    <Composition id="LL-Ep03-Look" component={Episode08} durationInFrames={LOOK08.length} fps={FPS} width={1920} height={1080} defaultProps={{ times: LOOK08 }} />
  </>
);
