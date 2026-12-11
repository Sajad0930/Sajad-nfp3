// V05 «آبِ جوش» · Painted Story, vertical tale look. Every shot is a painted 2:3 plate (public/v05/img, 1024×1536,
// drawn here in 1280×1920 plate px) moved by code: push/pan on the words, jolts on the hits, steam, fire, embers,
// ghost light and a speaking mouth (s07 ↔ s07b). All times come from the narration (vo.json).
import React from "react";
import { Composition, Img, staticFile } from "remotion";
import { Captions, makeChunks } from "../styles/painted-story/lib/captions";
import { World } from "../styles/painted-story/lib/camera";
import { Drip, Glow, Steam } from "../styles/painted-story/lib/atmos";
import { makeClock, type VoJson } from "../styles/painted-story/lib/clock";
import { StoryFilm, type Shot, type StoryProps, type StorySpec } from "../styles/painted-story/lib/film";
import { NIGHT_DOC, type Theme } from "../styles/painted-story/lib/theme";
import { clamp, hash, mix, noise1, ramp } from "../styles/painted-story/lib/time";
import VO from "./vo.json";

const C = makeClock(VO as VoJson);
const { L, E, Wd, speaking } = C;
export const V05_FPS = 30;
const P = (id: string) => staticFile(`v05/img/${id}.jpg`);

const EMBER = "#ff6a3a", FIRE = "#ffa23d", GHOST = "#7fe3da", LAMP = "#ffc46b";

export const V05_THEME: Theme = {
  ...NIGHT_DOC,
  ink: "#06070d",
  accent: "#ff5a3c", // the one red word of each line (like the reference's red keyword)
  warm: "#ffd27a", // Bibi's words: saffron
  night: "rgba(8,12,30,0.5)",
};

// ── small living layers (plate px) ─────────────────────────────────────────────────────────────────────────
/** fire light that breathes and crackles */
const fireA = (t: number, seed = 1, lo = 0.35, hi = 0.75) => mix(lo, hi, 0.5 + 0.5 * noise1(t * 6, seed)) * (0.9 + 0.1 * noise1(t * 23, seed + 4));

/** glowing drops of scalding water falling through the earth along a few cracks */
const Embers: React.FC<{ t: number; xs: number[]; y0: number; y1: number; a?: number; n?: number; seed?: number }> = ({ t, xs, y0, y1, a = 1, n = 26, seed = 3 }) => {
  if (a <= 0) return null;
  const ds: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const x = xs[i % xs.length] + (hash(i * 2.3 + seed) - 0.5) * 18;
    const sp = 0.45 + hash(i * 5.1 + seed) * 0.5; // fall speed (cycles per second)
    const u = (t * sp + hash(i * 7.7 + seed)) % 1;
    const y = y0 + (y1 - y0) * u * u;
    const r = 5 + hash(i * 1.9 + seed) * 6;
    const o = Math.sin(Math.PI * u);
    ds.push(<div key={i} style={{ position: "absolute", left: x - r, top: y - r * 2, width: r * 2, height: r * 3.2, borderRadius: "50%", background: `radial-gradient(closest-side, #ffe2b0, ${EMBER} 45%, transparent)`, opacity: o, mixBlendMode: "screen" }} />);
  }
  return <div style={{ position: "absolute", inset: 0, opacity: clamp(a), filter: "blur(0.8px)" }}>{ds}</div>;
};

/** cold blue-green motes rising slowly (the underworld breathing) */
const Motes: React.FC<{ t: number; a?: number; seed?: number; color?: string }> = ({ t, a = 1, seed = 9, color = GHOST }) => {
  const ds: React.ReactNode[] = [];
  for (let i = 0; i < 34; i++) {
    const x = hash(i * 3.7 + seed) * 1280 + noise1(t * 0.4 + i, seed) * 40;
    const u = (t * (0.03 + hash(i + seed) * 0.05) + hash(i * 9.1 + seed)) % 1;
    const y = 1920 - u * 2100;
    const r = 3 + hash(i * 4.3 + seed) * 5;
    ds.push(<div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: "50%", background: color, boxShadow: `0 0 ${r * 4}px ${color}`, opacity: Math.sin(Math.PI * u) * 0.8 }} />);
  }
  return <div style={{ position: "absolute", inset: 0, opacity: a, mixBlendMode: "screen" }}>{ds}</div>;
};

/** a mouth that talks: crossfade between the open (s07) and closed (s07b) plates while the speaker talks */
const talk = (t: number, sp: string) => {
  const s = speaking(t, sp);
  const flap = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 4.2 + 1.3 * noise1(t * 3, 2));
  return s * clamp((flap - 0.25) * 2.2); // 0 = closed, 1 = open
};

// ── the shots ─────────────────────────────────────────────────────────────────────────────────────────────────
export const SHOTS: Shot[] = [
  // 1 · that night Shirin pours the boiling water: push toward the splash, the steam keeps rising
  {
    at: 0,
    draw: (t, t0) => (
      <World src={P("s01")} t={t} keys={[[t0, 1.04, 0.5, 0.5], [L(2), 1.16, 0.56, 0.6]]} kicks={[Wd(1, "ریخت") + 0.05]} kick={7}>
        <Glow x={790} y={870} r={120} a={fireA(t, 1)} color={FIRE} />
        <Glow x={110} y={520} r={110} a={fireA(t, 5, 0.25, 0.45)} color={LAMP} />
      </World>
    ),
  },
  // 2 · and under the earth of that courtyard a newborn burned: tilt down from the steaming ground to the bundle
  {
    at: L(2),
    draw: (t, t0) => {
      const burn = Wd(2, "سوخت");
      return (
        <World src={P("s02")} t={t} keys={[[t0, 1.05, 0.5, 0.25], [burn - 0.2, 1.12, 0.5, 0.62], [L(3), 1.2, 0.5, 0.68]]} kicks={[burn]} kick={12}>
          <Embers t={t} xs={[560, 640, 700, 760, 820]} y0={640} y1={1260} a={ramp(t, t0, t0 + 0.4)} />
          <Glow x={650} y={1330} r={260} sx={1.4} a={0.25 + 0.35 * ramp(t, burn - 0.3, burn + 0.2) + 0.12 * noise1(t * 5, 3)} color={EMBER} />
        </World>
      );
    },
  },
  // 3 · now his mother had come for revenge (whip in, slow push on the one silver eye, water drips)
  {
    at: L(3),
    cut: "whip",
    draw: (t, t0) => (
      <World src={P("s03")} t={t} keys={[[t0, 1.0, 0.55, 0.3], [L(4), 1.14, 0.62, 0.27]]} kicks={[Wd(3, "تقاص")]} kick={9}>
        <Glow x={150} y={800} r={330} a={0.28 + 0.12 * Math.sin(t * 2.2)} color={GHOST} />
        <Glow x={1130} y={800} r={330} a={0.28 + 0.12 * Math.sin(t * 2.2 + 1)} color={GHOST} />
        <Drip t={t} t0={t0 + 0.4} x={655} y={690} len={260} dur={1.8} />
        <Drip t={t} t0={t0 + 1.6} x={540} y={760} len={220} dur={1.6} />
        <Motes t={t} a={0.6} />
      </World>
    ),
  },
  // 4 · a fishing village on the Sea of Oman (dip from black, a slow pan along the shore, the moon breathes)
  {
    at: L(4),
    cut: "dip",
    draw: (t, t0) => (
      <World src={P("s04")} t={t} keys={[[t0, 1.0, 0.3, 0.5], [L(5), 1.1, 0.62, 0.5]]}>
        <Glow x={1040} y={210} r={150} a={0.35 + 0.08 * Math.sin(t * 1.5)} color="#cfe6ff" />
        <Glow x={1150} y={1100} r={240} sx={0.6} a={0.18 + 0.1 * noise1(t * 2, 4)} color="#cfe6ff" />
      </World>
    ),
  },
  // 5 · Shirin, a new bride in the doorway (soft cut to day, push to her)
  {
    at: L(5),
    cut: "soft",
    draw: (t, t0) => <World src={P("s05")} t={t} keys={[[t0, 1.02, 0.5, 0.5], [L(6), 1.18, 0.38, 0.45]]} />,
  },
  // 6 · Bibi Golab, alone with her: drift from Shirin to Bibi as she starts to speak
  {
    at: L(6),
    draw: (t, t0) => <World src={P("s06")} t={t} keys={[[t0, 1.05, 0.4, 0.5], [Wd(6, "بهش") - 0.3, 1.12, 0.62, 0.45], [L(7), 1.16, 0.66, 0.42]]} />,
  },
  // 7 · Bibi: «say Bismillah» — her mouth moves with her words (s07 open ↔ s07b closed)
  {
    at: L(7),
    draw: (t, t0) => {
      const o = talk(t, "B");
      return (
        <World src={P("s07b")} t={t} keys={[[t0, 1.02, 0.5, 0.42], [L(8), 1.12, 0.5, 0.36]]} kicks={[Wd(7, "بسم‌الله")]} kick={5}>
          <Img src={P("s07")} style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 1920, opacity: o }} />
        </World>
      );
    },
  },
  // 8 · under the earth they have homes too… and children: tilt from the kilim down into the glowing hidden village
  {
    at: L(8),
    cut: "soft",
    draw: (t, t0) => (
      <World src={P("s08")} t={t} keys={[[t0, 1.0, 0.5, 0.2], [Wd(8, "خونه") , 1.06, 0.5, 0.55], [L(9), 1.16, 0.5, 0.66]]}>
        <Glow x={640} y={1290} r={360} sx={1.3} a={0.22 + 0.12 * Math.sin(t * 2.4)} color={GHOST} />
        {[[520, 1150], [790, 1130], [960, 1250], [700, 1380], [380, 1300]].map(([x, y], i) => (
          <Glow key={i} x={x} y={y} r={40} a={0.35 + 0.35 * Math.abs(noise1(t * 1.7, i + 3))} color={GHOST} />
        ))}
      </World>
    ),
  },
  // 9 · if you pour without warning: her henna hand grips Shirin's wrist (a squeeze on «بریزی»)
  {
    at: L(9),
    draw: (t, t0) => (
      <World src={P("s09")} t={t} keys={[[t0, 1.06, 0.48, 0.42], [Wd(9, "بچه‌هاشون") - 0.1, 1.14, 0.46, 0.4]]} kicks={[Wd(9, "بریزی")]} kick={6} />
    ),
  },
  // 9b · … their children burn: back on Bibi, mouth shut, a tight punch
  {
    at: Wd(9, "بچه‌هاشون") - 0.05,
    draw: (t, t0) => {
      const o = talk(t, "B");
      return (
        <World src={P("s07b")} t={t} keys={[[t0, 1.22, 0.5, 0.32], [L(10), 1.3, 0.5, 0.3]]} kicks={[Wd(9, "می‌سوزن")]} kick={7}>
          <Img src={P("s07")} style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 1920, opacity: o }} />
        </World>
      );
    },
  },
  // 10 · Shirin laughed
  {
    at: L(10),
    draw: (t, t0) => <World src={P("s10")} t={t} keys={[[t0, 1.08, 0.5, 0.4], [L(11), 1.02, 0.5, 0.45]]} kicks={[t0 + 0.15]} kick={3} />,
  },
  // 11 · a winter night, water on the fire for the washing (dip into night, the fire breathes, steam rises)
  {
    at: L(11),
    cut: "dip",
    draw: (t, t0) => (
      <>
        <World src={P("s11")} t={t} keys={[[t0, 1.02, 0.55, 0.55], [L(12), 1.14, 0.62, 0.5]]}>
          <Glow x={990} y={1210} r={210} a={fireA(t, 2, 0.45, 0.85)} color={FIRE} />
          <Glow x={500} y={470} r={150} a={fireA(t, 8, 0.3, 0.5)} color={LAMP} />
        </World>
        <Steam t={t} a={0.35} seed={4} y0={0.15} y1={0.45} />
      </>
    ),
  },
  // 12 · she lifts the pot off the fire
  {
    at: L(12),
    draw: (t, t0) => (
      <>
        <World src={P("s12")} t={t} keys={[[t0, 1.0, 0.5, 0.5], [L(13), 1.1, 0.5, 0.42]]} kicks={[Wd(12, "برداشت")]} kick={5}>
          <Glow x={700} y={1500} r={260} sx={1.5} a={fireA(t, 6, 0.4, 0.8)} color={FIRE} />
          <Glow x={115} y={420} r={110} a={fireA(t, 9, 0.3, 0.5)} color={LAMP} />
        </World>
        <Steam t={t} a={0.3} seed={7} y0={0.3} y1={0.6} />
      </>
    ),
  },
  // 13 · … and emptied it at once in the middle of the courtyard: the splash, a jolt, a wall of steam
  {
    at: L(13),
    draw: (t, t0) => {
      const hit = Wd(13, "خالیش");
      return (
        <>
          <World src={P("s13")} t={t} keys={[[t0, 1.0, 0.5, 0.45], [hit, 1.05, 0.55, 0.58], [L(14), 1.16, 0.58, 0.62]]} kicks={[hit]} kick={14}>
            <Glow x={530} y={460} r={120} a={fireA(t, 3, 0.3, 0.5)} color={LAMP} />
          </World>
          <Steam t={t} a={0.25 + 0.55 * ramp(t, hit - 0.2, hit + 0.8)} seed={2} y0={0.35} y1={0.75} />
        </>
      );
    },
  },
  // 14 · she didn't say Bismillah: her profile in the drifting steam, a very slow push, then the silence
  {
    at: L(14),
    cut: "soft",
    draw: (t, t0) => (
      <>
        <World src={P("s14")} t={t} keys={[[t0, 1.04, 0.55, 0.4], [L(15), 1.13, 0.6, 0.36]]} hand={0.6} />
        <Steam t={t} a={0.45} seed={5} y0={0.45} y1={0.85} />
      </>
    ),
  },
  // 15 · a thin scream from under the earth: the burnt bundle, a hard jolt on «جیغ», embers raining down
  {
    at: L(15),
    cut: "whip",
    draw: (t, t0) => {
      const scream = Wd(15, "جیغِ");
      return (
        <World src={P("s15")} t={t} keys={[[t0, 1.0, 0.5, 0.5], [scream, 1.06, 0.5, 0.55], [L(16), 1.22, 0.5, 0.58]]} kicks={[scream, Wd(15, "نوزاد")]} kick={16}>
          <Embers t={t} xs={[560, 640, 720]} y0={60} y1={900} n={16} a={0.8} seed={11} />
          <Glow x={640} y={1100} r={330} sx={1.4} a={0.2 + 0.3 * ramp(t, scream - 0.1, scream + 0.3) * (1 - ramp(t, E(15), E(15) + 0.8)) + 0.1 * noise1(t * 6, 2)} color={EMBER} />
        </World>
      );
    },
  },
  // (sample ends here — s16 and later come with the next batch of plates)
  {
    at: L(16),
    cut: "dip",
    draw: (t, t0) => <World src={P("s02")} t={t} keys={[[t0, 1.1, 0.5, 0.2], [t0 + 6, 1.14, 0.5, 0.22]]} dim={0.55} />,
  },
];

// red key words (one per line, like the reference)
const KEYWORDS = ["سوخت", "تقاص", "بسم‌الله", "بچه", "می‌سوزن", "خندید", "خالیش", "نگفت", "جیغِ", "نوزاد", "ساکت", "گربه", "گریه‌ی", "نبود", "زیرِ", "پرید", "دختر", "بخار", "سوختگی", "آتیشِ", "برعکس", "خیس", "ناله", "سوزوندی", "می‌برم", "شکمِ", "شیر", "دعای", "چهل", "خالی", "بارداره", "سالم", "خشکش", "دستِ", "گریه", "می‌خندید", "بازی", "یادت"];
const CHUNKS = makeChunks({ total: C.total, segs: C.segs, words: C.words }, 28);

const overlay = (t: number) => <Captions t={t} chunks={CHUNKS} y={1440} size={56} quoteSp={["B"]} mimicSp={["J"]} keywords={KEYWORDS} />;

export const V05_SPEC: StorySpec = {
  dur: C.total,
  shots: SHOTS,
  overlay,
  vignette: 0.6,
  grain: 0.07,
  fadeIn: 0,
};

export const V05Film: React.FC<StoryProps> = (p) => <StoryFilm spec={V05_SPEC} theme={V05_THEME} {...p} />;
export const SAMPLE_END = L(16) - 0.1;
export const V05_LOOK = [0.6, Wd(1, "ریخت") + 0.6, Wd(2, "سوخت") + 0.3, L(3) + 1.2, L(4) + 1.5, L(5) + 1.0, L(6) + 1.5, L(7) + 0.8, L(8) + 2.0, L(9) + 0.8, L(10) + 0.5, L(11) + 1.5, L(12) + 1.2, Wd(13, "خالیش") + 0.4, L(14) + 1.0, Wd(15, "جیغِ") + 0.2];

export const V05Compositions: React.FC = () => (
  <>
    <Composition id="V05-Silent" component={V05Film} durationInFrames={Math.ceil(C.total * V05_FPS)} fps={V05_FPS} width={1080} height={1920} defaultProps={{ audio: false } as StoryProps} />
    <Composition id="V05-Sample" component={V05Film} durationInFrames={Math.ceil(SAMPLE_END * V05_FPS)} fps={V05_FPS} width={1080} height={1920} defaultProps={{ audio: false } as StoryProps} />
    <Composition id="V05-Look" component={V05Film} durationInFrames={V05_LOOK.length} fps={V05_FPS} width={1080} height={1920} defaultProps={{ audio: false, times: V05_LOOK } as StoryProps} />
  </>
);
