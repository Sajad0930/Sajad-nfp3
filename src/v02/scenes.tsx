// V02 · «روز اول» — twelve scenes, each a pure function of the global time t (cuts land on the song's bars:
// the music was trimmed so bars fall on every even second; 32 = the hit, 34–36 = the dip, 36 = the drop).
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  Bed, BigArm, BigClock, BigNum, Blanket, Chair, City, DayTag, Desk, LyingHead, Nightstand, OpenBook, Phone, Room,
  Spotlight, STAIR, Stairs, Sunrise, Txt, WallClock, Window,
} from "./props";
import { bob, Defs, Figure, handPos, poseAt, REST, stride, type Pose } from "./rig";
import { COL, FA_BIG, FLOOR, clamp, io, lerp, ramp } from "./theme";

const STAND_Y = FLOOR - 122 - 14; // hip height when standing on the floor
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <Defs />
    {children}
  </svg>
);
/** slow camera push: z from 1 → z1 around (cx, cy) over the scene */
const Z0 = 1.3, CY0 = 857; // base framing for 9:16: everything 1.3× bigger, the floor at y ≈ 1420
const Cam: React.FC<{ t: number; a: number; b: number; cx: number; cy: number; z1?: number; z0?: number; children: React.ReactNode }> = ({ t, a, b, cx, cy, z1 = 1.05, z0 = Z0, children }) => {
  const push = lerp(1, z1, io(t, a, b));
  // base: scale z0 around (cx, CY0) · push: scale around the action point (cx, cy), measured after the base
  const py = CY0 + (cy - CY0) * z0;
  return (
    <g transform={`translate(${cx},${py}) scale(${push}) translate(${-cx},${-py})`}>
      <g transform={`translate(${cx},${CY0}) scale(${z0}) translate(${-cx},${-CY0})`}>{children}</g>
    </g>
  );
};

/** 2-bone IK for an arm: shoulder angle / elbow so that the hand reaches (dx, dy) from the shoulder (local, facing +x) */
const armIK = (dx: number, dy: number, torso: number): [number, number] => {
  const a = 58, b = 54;
  const d = clamp(Math.hypot(dx, dy), 20, a + b - 0.5);
  const th = (Math.atan2(dx, dy) * 180) / Math.PI;
  const al = (Math.acos((a * a + d * d - b * b) / (2 * a * d)) * 180) / Math.PI;
  const be = (Math.acos((a * a + b * b - d * d) / (2 * a * b)) * 180) / Math.PI;
  const upper = th - al;
  return [upper - torso * 0.6, 180 - be];
};

const SHADOW_STAND: Pose = { ...REST, dir: -1, torso: 8, aF: [38, 42], aB: [-4, 14], look: 0.3 };

// ───────────────────────────── A · 0–4 · night, the phone
const SceneA: React.FC<{ t: number }> = ({ t }) => {
  const sh = { ...SHADOW_STAND, x: 730, y: STAND_Y - 40 + Math.sin(t * 2.2) * 4, s: 1.15, torso: 12 + Math.sin(t * 1.3) * 2 };
  return (
    <AbsoluteFill>
      <Svg>
        <Cam t={t} a={0} b={4} cx={400} cy={1080} z1={1.07}>
          <Room />
          <Window x={470} y={470} />
          <Figure p={sh} v="shadow" />
          <Bed x={240} />
          <Nightstand x={100} time={t < 2 ? "02:14" : "03:07"} t={t} />
          <LyingHead x={370} y={1108} rot={-78} eyes={1} brow={-0.2} lit={0.9 + 0.1 * Math.sin(t * 9)} />
          <Blanket x={240} breathe={Math.sin(t * 2) * 3} />
          <path d="M445,1122 L476,1072 L492,1040" stroke={COL.figEdge} strokeWidth={29} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M445,1122 L476,1072 L492,1040" stroke={COL.fig} strokeWidth={24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Phone x={498} y={1012} rot={-24} on={0.85 + 0.15 * Math.sin(t * 13)} s={1.05} />
        </Cam>
      </Svg>
      <Txt t={t} a={0.2} b={1.9} y={700} x={680} w={640} size={58} color={COL.red}>فقط یه ویدیوی دیگه…</Txt>
      <Txt t={t} a={2.1} b={3.85} y={700} x={680} w={640} size={58} color={COL.red}>فردا شروع می‌کنی.</Txt>
    </AbsoluteFill>
  );
};

// ───────────────────────────── B · 4–8 · the alarm, «five more minutes»
const SceneB: React.FC<{ t: number }> = ({ t }) => {
  if (t < 5.9) {
    const reach = ramp(t, 4.95, 5.25);
    const back = ramp(t, 5.55, 5.9);
    const hand: [number, number] = [lerp(1300, 600, reach) + 260 * back, lerp(420, 860, reach) - 140 * back];
    return (
      <AbsoluteFill>
        <Svg>
          <Cam t={t} a={4} b={5.9} cx={540} cy={1000} z1={1.04} z0={1}>
            <rect width={1080} height={1920} fill={COL.bg} />
            <rect x={0} y={1130} width={1080} height={800} fill="#0d0d0f" />
            <line x1={0} y1={1130} x2={1080} y2={1130} stroke={COL.floor} strokeWidth={3} />
            <BigClock time={t < 5.25 ? "07:00" : "07:01"} t={t} ring={t < 5.25 ? 1 : 0} />
            {t > 4.9 && <BigArm from={[1400, 260]} hand={hand} />}
          </Cam>
        </Svg>
        <DayTag t={t} a={4.05} b={7.85} day={12} />
      </AbsoluteFill>
    );
  }
  const sh = { ...SHADOW_STAND, x: 730, y: STAND_Y - 40 + Math.sin(t * 2.2) * 4, s: 1.15, torso: 6, aF: [10, 30] as [number, number] };
  return (
    <AbsoluteFill>
      <Svg>
        <Cam t={t} a={5.9} b={8} cx={400} cy={1080} z1={1.05}>
          <Room light={0.6} />
          <Window x={470} y={470} dawn={0.55} />
          <Figure p={sh} v="shadow" />
          <Bed x={240} />
          <Nightstand x={100} time={t < 7.2 ? "07:01" : "08:26"} t={t} />
          <LyingHead x={375} y={1110} rot={150} eyes={0} brow={-0.2} />
          <Blanket x={240} breathe={Math.sin(t * 1.6) * 4} />
        </Cam>
      </Svg>
      <DayTag t={t} a={4.05} b={7.85} day={12} />
      <Txt t={t} a={6.1} b={7.85} y={700} x={680} w={640} size={58} color={COL.red}>پنج دقیقه‌ی دیگه…</Txt>
    </AbsoluteFill>
  );
};

// ───────────────────────────── C · 8–12 · the desk, the phone instead of the books
const SITTING: Partial<Pose> = { x: 345, y: 1196, dir: 1, torso: 24, head: 16, lF: [88, 90], lB: [84, 88], aF: [64, 58], aB: [52, 64], look: 0.5 };
const SceneC: React.FC<{ t: number }> = ({ t }) => {
  const p = poseAt([[0, SITTING]], t);
  p.y += Math.sin(t * 1.4) * 2;
  const hp = handPos(p, "F");
  const sh = { ...SHADOW_STAND, x: 175, y: STAND_Y, dir: 1 as const, s: 1.0, torso: 10 + Math.sin(t * 1.3) * 2, aF: [30, 40] as [number, number] };
  return (
    <AbsoluteFill>
      <Svg>
        <Cam t={t} a={8} b={12} cx={520} cy={1050} z1={1.05}>
          <Room />
          <WallClock x={770} y={640} t={t} speed={1440} />
          <Figure p={sh} v="shadow" />
          <Desk lamp={0.35} t={t} />
          <Chair x={340} />
          <Figure p={p} />
          <Phone x={hp[0] + 8} y={hp[1] - 18} rot={58} on={0.9 + 0.1 * Math.sin(t * 11)} />
        </Cam>
      </Svg>
      <DayTag t={t} a={8.05} b={11.85} day={40} />
      <Txt t={t} a={8.4} b={9.95} y={560} x={360} w={600} size={58} color={COL.red}>بعداً می‌خونی.</Txt>
      <Txt t={t} a={10.15} b={11.85} y={560} x={360} w={600} size={58} color={COL.red}>الان حوصله‌ش رو نداری.</Txt>
    </AbsoluteFill>
  );
};

// ───────────────────────────── D · 12–16 · the spotlight, the realisation
const CURLED: Partial<Pose> = { x: 540, y: FLOOR - 34, dir: 1, torso: 30, head: 22, lF: [138, 150], lB: [130, 146], aF: [98, 84], aB: [90, 80], eyes: 0.75, brow: -0.8, mouth: -0.6, look: 0.1 };
const SceneD: React.FC<{ t: number }> = ({ t }) => {
  const p = poseAt([[0, CURLED], [14.2, { head: 8, eyes: 1, brow: -0.3 }]], t, REST, 0.8);
  p.torso += Math.sin(t * 1.5) * 1.5;
  return (
    <AbsoluteFill>
      <Svg>
        <Cam t={t} a={12} b={16} cx={540} cy={1150} z1={1.08} z0={1.45}>
          <Room />
          <Spotlight x={540} />
          <Figure p={p} />
        </Cam>
      </Svg>
      <Txt t={t} a={12.35} b={15.85} y={520} size={60}>گوشی وقتت رو ندزدید.</Txt>
      <Txt t={t} a={14.0} b={15.85} y={610} size={74} font={FA_BIG}>خودت بهش دادی.</Txt>
    </AbsoluteFill>
  );
};

// ───────────────────────────── E · 16–20 · the phone face down → «روز ۱.»
const SceneE: React.FC<{ t: number }> = ({ t }) => {
  if (t < 18) {
    const buzz = t < 16.95 ? Math.sin(t * 90) * 6 : 0;
    const reach = ramp(t, 16.5, 16.9);
    const away = ramp(t, 17.35, 17.85);
    const flipped = t > 17.05;
    const hand: [number, number] = [lerp(1350, 600, reach) + 700 * away, lerp(700, 1090, reach) - 420 * away];
    return (
      <AbsoluteFill>
        <Svg>
          <Cam t={t} a={16} b={18} cx={540} cy={1150} z1={1.05} z0={1}>
            <rect width={1080} height={1920} fill={COL.bg} />
            <rect x={0} y={1235} width={1080} height={700} fill="#24242b" />
            <line x1={0} y1={1235} x2={1080} y2={1235} stroke={COL.line} strokeWidth={4} />
            <Phone x={520 + buzz} y={1178} rot={-82 + (flipped ? 4 : 0)} s={3.0} on={flipped ? 0 : 1} back={flipped} />
            {t > 16.45 && <BigArm from={[1450, 520]} hand={hand} />}
          </Cam>
        </Svg>
      </AbsoluteFill>
    );
  }
  const p = poseAt([[0, { x: 470, y: STAND_Y, dir: 1, aF: [10, 34], aB: [-10, 34], brow: 1, eyes: 1, look: 0.2 }]], t);
  p.y += Math.sin(t * 2) * 1.5;
  return (
    <AbsoluteFill>
      <Svg>
        <Cam t={t} a={18} b={20} cx={520} cy={1100} z1={1.05}>
          <Room light={1} />
          <Window x={730} y={470} dawn={1} beam={1.6} />
          <Bed x={560} />
          <Figure p={p} />
        </Cam>
      </Svg>
      <Txt t={t} a={18.0} b={19.85} y={380} size={190} font={FA_BIG} slam>روز ۱.</Txt>
    </AbsoluteFill>
  );
};

// ───────────────────────────── F · 20–24 · reading, the shadow loses its voice
const READING: Partial<Pose> = { x: 345, y: 1196, dir: 1, torso: 12, head: 20, lF: [88, 90], lB: [84, 88], aF: [74, 34], aB: [66, 40], brow: 0.45, look: 0.6 };
const SceneF: React.FC<{ t: number }> = ({ t }) => {
  const p = poseAt([[0, READING], [22.55, { aF: [82, 10] }], [23.05, { aF: [74, 34] }]], t, REST, 0.3);
  const k = ramp(t, 20.7, 21.1) * (1 - 0.6 * ramp(t, 22.9, 23.5));
  const sh = { ...SHADOW_STAND, x: 175, y: STAND_Y + 122 * (1 - lerp(1, 0.78, ramp(t, 22.9, 23.5))), dir: 1 as const, s: lerp(1, 0.78, ramp(t, 22.9, 23.5)), torso: 10, aF: [30, 40] as [number, number] };
  return (
    <AbsoluteFill>
      <Svg>
        <Cam t={t} a={20} b={24} cx={520} cy={1050} z1={1.05}>
          <Room />
          <WallClock x={770} y={640} t={t} speed={6} />
          {k > 0 && <Figure p={sh} v="shadow" opacity={k} />}
          <Desk lamp={1} t={t} />
          <OpenBook x={610} y={1080} flip={ramp(t, 22.6, 23.1)} />
          <Chair x={340} />
          <Figure p={p} />
        </Cam>
      </Svg>
      <DayTag t={t} a={20.05} b={23.85} day={3} />
      <Txt t={t} a={20.9} b={22.85} y={560} x={360} w={600} size={58} color={COL.red}>حوصله‌ات سر می‌ره…</Txt>
    </AbsoluteFill>
  );
};

// ───────────────────────────── G · 24–28 · running at dawn
const SceneG: React.FC<{ t: number }> = ({ t }) => {
  const ph = (t - 24) * 1.7;
  const p = { ...REST, x: 470, y: STAND_Y + bob(ph, 1), dir: 1 as const, brow: 0.8, look: 0.5, ...stride(ph, 1) };
  return (
    <AbsoluteFill>
      <Svg>
        <Cam t={t} a={24} b={28} cx={470} cy={1150} z1={1.03}>
          <City off={(t - 24) * 560} />
          <Figure p={p} />
        </Cam>
      </Svg>
      <DayTag t={t} a={24.05} b={27.85} day={9} />
    </AbsoluteFill>
  );
};

// ───────────────────────────── H/I · 28–36 · push-ups, the fall, the shadow at its loudest
const pushPose = (t: number): Pose => {
  const dn = 0.5 - 0.5 * Math.cos((t - 28) * Math.PI * 2); // down at 28.5, 29.5 …
  const torso = 76 + 6 * dn;
  const y = FLOOR - 112 + 52 * dn;
  const x = 380;
  const shX = Math.sin((torso * Math.PI) / 180) * 90, shY = -Math.cos((torso * Math.PI) / 180) * 90;
  const [s, e] = armIK(shX * 0 + 14, FLOOR - 14 - (y + shY), torso);
  const legA = -(Math.acos(clamp((FLOOR - 16 - y) / 122, 0, 1)) * 180) / Math.PI;
  return { ...REST, x, y, dir: 1, torso, head: -6, aF: [s, e], aB: [s - 4, e], lF: [legA, 0], lB: [legA - 2, 0], brow: 1, mouth: dn > 0.6 ? 2 : 0, eyes: 1, look: 0.6 };
};
const SceneH: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Svg>
      <Cam t={t} a={28} b={32} cx={470} cy={1200} z1={1.06} z0={1.45}>
        <Room />
        <Spotlight x={500} k={0.8} />
        <Figure p={pushPose(t)} />
      </Cam>
    </Svg>
    <DayTag t={t} a={28.05} b={35.85} day={21} />
    {[17, 18, 19, 20].map((n, i) => (
      <BigNum key={n} t={t} a={28 + i} b={28.95 + i} n={n} />
    ))}
  </AbsoluteFill>
);

const PRONE: Pose = { ...REST, x: 380, y: FLOOR - 40, dir: 1, torso: 90, head: 26, aF: [44, 6], aB: [40, 6], lF: [-90, 0], lB: [-92, 0], eyes: 0.05, brow: -0.6, mouth: -0.6, look: 0.4 };
const SceneI: React.FC<{ t: number }> = ({ t }) => {
  const fall = ramp(t, 32, 32.35);
  let p: Pose = { ...pushPose(32) };
  p = { ...p, x: lerp(p.x, PRONE.x, fall), y: lerp(p.y, PRONE.y, fall), torso: lerp(p.torso, 90, fall), head: lerp(p.head, PRONE.head, fall), aF: [lerp(p.aF[0], 44, fall), lerp(p.aF[1], 6, fall)], aB: [lerp(p.aB[0], 40, fall), lerp(p.aB[1], 6, fall)], lF: [-90, 0], lB: [-92, 0], eyes: lerp(1, 0.05, fall), mouth: lerp(0, -0.6, fall), brow: lerp(1, -0.6, fall) };
  const wake = ramp(t, 35.2, 35.55);
  p.eyes = lerp(p.eyes, 1, wake);
  p.brow = lerp(p.brow, 1, wake);
  p.mouth = lerp(p.mouth, 0, wake);
  const grow = io(t, 32.5, 34.8);
  const ss = lerp(1.3, 1.85, grow);
  const sh = { ...SHADOW_STAND, x: 760, y: FLOOR - 14 - 122 * ss, s: ss, torso: 14 + 6 * grow, aF: [50, 30] as [number, number], aB: [-20, 30] as [number, number] };
  return (
    <AbsoluteFill>
      <Svg>
        <Cam t={t} a={32} b={36} cx={540} cy={1220} z1={1.08}>
          <Room />
          <Spotlight x={500} k={0.8 - 0.5 * grow} />
          <Figure p={sh} v="shadow" opacity={ramp(t, 32.4, 33.1)} glow={1 + grow} />
          <Figure p={p} />
        </Cam>
      </Svg>
      <DayTag t={t} a={28.05} b={35.85} day={21} />
      <Txt t={t} a={33.1} b={35.75} y={320} size={64} color={COL.red}>دیدی؟</Txt>
      <Txt t={t} a={33.9} b={35.75} y={400} size={110} font={FA_BIG} color={COL.red} slam>نمی‌تونی.</Txt>
    </AbsoluteFill>
  );
};

// ───────────────────────────── J · 36–42 · the stairs, walking through the shadow
const stairPos = (p: number) => ({ x: STAIR.x0 + p * STAIR.dx + 46, y: STAIR.y0 - (p + 1) * STAIR.dy - 122 - 12 });
const SceneJ: React.FC<{ t: number }> = ({ t }) => {
  const prog = Math.max(0, (t - 36.05) / 0.5); // two steps a second, on the beat
  const base = stairPos(prog);
  const ph = prog / 2;
  const me = { ...REST, x: base.x, y: base.y + bob(ph, 0.35) * 0.6, dir: 1 as const, brow: 1, look: 0.6, ...stride(ph, 0.35), torso: 14 };
  me.lF = [me.lF[0] + 18, me.lF[1] + 22];
  me.lB = [me.lB[0] + 18, me.lB[1] + 22];
  const sp = stairPos(9.6);
  const gone = ramp(t, 40.15, 40.85);
  const sh = { ...SHADOW_STAND, x: sp.x, y: sp.y - 122 * 0.25 * gone, s: 1.0 + 0.3 * gone, torso: -4, aF: [120, 20] as [number, number], aB: [-120, -20] as [number, number] };
  const camX = 430 - base.x, camY = 1240 - base.y;
  return (
    <AbsoluteFill>
      <Svg>
        <rect width={1080} height={1920} fill={COL.bg} />
        <g transform={`translate(430,1240) scale(1.3) translate(-430,-1240) translate(${camX},${camY})`}>
          <Stairs n={40} />
          {t > 38.7 && gone < 1 && <Figure p={sh} v="shadow" opacity={ramp(t, 38.7, 39.1) * (1 - gone)} glow={1 + gone} />}
          <Figure p={me} />
        </g>
      </Svg>
      <DayTag t={t} a={36.05} b={41.85} day={Math.round(30 + Math.max(0, t - 36) * 15)} />
      <Txt t={t} a={36.35} b={38.6} y={470} size={60}>هر روز…</Txt>
      <Txt t={t} a={37.3} b={38.6} y={560} size={84} font={FA_BIG}>فقط یه پله.</Txt>
      <Txt t={t} a={39.05} b={40.15} y={500} size={110} font={FA_BIG} color={COL.red} slam>برگرد.</Txt>
    </AbsoluteFill>
  );
};

// ───────────────────────────── K · 42–48 · the hilltop at sunrise
const hillY = (x: number) => 1250 + 0.0016 * (x - 480) ** 2;
const SceneK: React.FC<{ t: number }> = ({ t }) => {
  const walk = io(t, 42, 44.1);
  const x = lerp(150, 470, walk);
  const ph = (t - 42) * 1.3;
  const moving = t < 44.1;
  let me: Pose = { ...REST, x, y: hillY(x) - 122 - 12 + (moving ? bob(ph, 0.2) * 0.5 : 0), dir: 1, brow: 0.6, look: 0.4, ...(moving ? stride(ph, 0.2) : {}) };
  if (!moving) me = poseAt([[0, { ...me, torso: 0, lF: [3, 2], lB: [-3, 2] }], [44.6, { aF: [168, 26], mouth: 1, brow: 0.8 }]], t, me, 0.35);
  return (
    <AbsoluteFill>
      <Svg>
        <Cam t={t} a={42} b={48} cx={480} cy={1150} z1={1.06} z0={1.2}>
          <Sunrise k={ramp(t, 42, 48)} />
          <Figure p={me} />
        </Cam>
      </Svg>
      <Txt t={t} a={42.5} b={45.6} y={470} size={60}>هیچ‌کس قرار نیست</Txt>
      <Txt t={t} a={43.3} b={45.6} y={555} size={60}>جای تو شروع کنه.</Txt>
      <Txt t={t} a={45.9} b={47.85} y={490} size={104} font={FA_BIG} slam>خودت شروع کن.</Txt>
    </AbsoluteFill>
  );
};

// ───────────────────────────── L · 48–51 · the title
const SceneL: React.FC<{ t: number }> = ({ t }) => {
  const u = ramp(t, 48.35, 48.95);
  const out = 1 - ramp(t, 50.55, 51);
  return (
    <AbsoluteFill style={{ background: COL.bg, opacity: out }}>
      <Svg>
        <rect width={1080} height={1920} fill={COL.bg} />
        <path d="M300,1010 Q420,996 540,1006 T780,1000" stroke={COL.red} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={520} strokeDashoffset={520 * (1 - u)} />
      </Svg>
      <Txt t={t} a={48.0} y={740} size={210} font={FA_BIG} slam>انضباط</Txt>
      <Txt t={t} a={49.0} y={1060} size={58}>
        امروز، <span style={{ color: COL.red }}>روز اول</span> توئه.
      </Txt>
    </AbsoluteFill>
  );
};

export const SCENES: [number, React.FC<{ t: number }>][] = [
  [0, SceneA], [4, SceneB], [8, SceneC], [12, SceneD], [16, SceneE], [20, SceneF], [24, SceneG], [28, SceneH], [32, SceneI],
  [36, SceneJ], [42, SceneK], [48, SceneL],
];
export const sceneAt = (t: number) => {
  let s = SCENES[0][1];
  for (const [a, S] of SCENES) if (t >= a) s = S;
  return s;
};
