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
import { NIGHT_DOC, useTheme, type Theme } from "../styles/painted-story/lib/theme";
import { F, useStoryFonts } from "../styles/painted-story/lib/fonts";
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


// plates still to come from the user: draw a stand-in until they land in public/v05/img
const MISSING = new Set(["s22b", "s31b"]);
const HAVE = (id: string) => !MISSING.has(id);
const S = (id: string) => P(id);

/** a double heartbeat (lub-dub) every 1.1 s, 0..1 */
const beat = (dt: number) => {
  if (dt < 0) return 0;
  const p = dt % 1.1;
  return Math.max(Math.exp(-p * 9), 0.7 * Math.exp(-Math.max(0, p - 0.22) * 9) * (p > 0.22 ? 1 : 0));
};

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const fa = (n: number) => String(n).replace(/\d/g, (d) => FA_DIGITS[+d]);

/** «شبِ ۱۷» — the forty nights counting up (screen px) */
const Counter: React.FC<{ t: number; t0: number; n: number; out?: number }> = ({ t, t0, n, out = 0 }) => {
  const th = useTheme();
  const a = ramp(t, t0 + 0.15, t0 + 0.5) * (1 - out);
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", direction: "rtl", opacity: a }}>
      <span style={{ fontFamily: F.head, fontSize: 150, color: "#f4ead8", textShadow: th.sd }}>
        شبِ <span style={{ color: n >= 40 ? V05_THEME.accent : "#f4ead8" }}>{fa(n)}</span>
      </span>
    </div>
  );
};

/** the closing title over the courtyard */
const EndTitle: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const th = useTheme();
  const u = ramp(t, t0, t0 + 1.2);
  if (u <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", direction: "rtl", opacity: u, filter: `blur(${(1 - u) * 6}px)` }}>
      <div style={{ fontFamily: F.head, fontSize: 190, color: "#f6e7cf", textShadow: `${th.sd}, 0 0 40px rgba(255,120,60,0.45)` }}>آبِ جوش</div>
    </div>
  );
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
  // 16 · then… everything went quiet (dip; the empty courtyard, last wisps over the wet patch)
  {
    at: L(16),
    cut: "dip",
    draw: (t, t0) => (
      <>
        <World src={S("s16")} t={t} keys={[[t0, 1.0, 0.5, 0.5], [L(17), 1.12, 0.49, 0.58]]} hand={0.5}>
          <Glow x={262} y={550} r={120} a={fireA(t, 12, 0.3, 0.5)} color={LAMP} />
          <Glow x={375} y={540} r={90} a={fireA(t, 13, 0.2, 0.35)} color={LAMP} />
          <Glow x={831} y={88} r={110} a={0.3 + 0.06 * Math.sin(t * 1.3)} color="#cfe6ff" />
        </World>
        <Steam t={t} a={0.22 * (1 - ramp(t, t0, L(17)))} seed={12} y0={0.45} y1={0.7} />
      </>
    ),
  },
  // 17 · «must have been a cat» (stand-in: up the courtyard wall to the night sky)
  {
    at: L(17),
    draw: (t, t0) =>
      HAVE("s17") ? (
        <World src={S("s17")} t={t} keys={[[t0, 1.04, 0.4, 0.45], [Wd(17, "گربه") - 0.2, 1.1, 0.62, 0.32], [L(18), 1.2, 0.78, 0.22]]}>
          <Glow x={1000} y={246} r={26} a={ramp(t, Wd(17, "گربه") - 0.3, Wd(17, "گربه") + 0.1) * (0.6 + 0.3 * Math.abs(noise1(t * 3, 17)))} color={FIRE} />
          <Glow x={1037} y={246} r={26} a={ramp(t, Wd(17, "گربه") - 0.3, Wd(17, "گربه") + 0.1) * (0.6 + 0.3 * Math.abs(noise1(t * 3, 18)))} color={FIRE} />
          <Glow x={80} y={850} r={120} a={fireA(t, 19, 0.3, 0.5)} color={LAMP} />
        </World>
      ) : (
        <World src={S("s16")} t={t} keys={[[t0, 1.2, 0.62, 0.3], [L(18), 1.3, 0.78, 0.2]]}>
          <Glow x={831} y={88} r={110} a={0.3 + 0.06 * Math.sin(t * 1.3)} color="#cfe6ff" />
        </World>
      ),
  },
  // 18 · midnight, a baby's cry fills the house: from the two sleepers into Shirin's open eyes
  {
    at: L(18),
    cut: "dip",
    draw: (t, t0) => (
      <World src={S("s18")} t={t} keys={[[t0, 1.0, 0.5, 0.45], [Wd(18, "گریه‌ی"), 1.06, 0.45, 0.5], [L(19), 1.24, 0.38, 0.53]]} kicks={[Wd(18, "گریه‌ی")]} kick={3}>
        <Glow x={494} y={250} r={110} a={fireA(t, 14, 0.18, 0.32)} color={LAMP} />
      </World>
    ),
  },
  // 19 · but there was no baby in that house: the empty hammock-cradle, the room leaning a hair
  {
    at: L(19),
    draw: (t, t0) => (
      <World src={S("s19")} t={t} keys={[[t0, 1.06, 0.6, 0.5], [L(20), 1.16, 0.6, 0.55]]} tilt={0.5 * Math.sin((t - t0) * 1.5)}>
        <Glow x={119} y={550} r={130} a={fireA(t, 15, 0.3, 0.5)} color={LAMP} />
      </World>
    ),
  },
  // 20 · the sound came from under the earth: the kilim bulges, thumps, dust in the moon beam
  {
    at: L(20),
    cut: "soft",
    draw: (t, t0) => (
      <World src={S("s20")} t={t} keys={[[t0, 1.0, 0.5, 0.55], [Wd(20, "زمین"), 1.08, 0.54, 0.5], [L(21), 1.16, 0.56, 0.48]]} kicks={[Wd(20, "زیرِ"), Wd(20, "زمین"), Wd(20, "میومد")]} kick={5}>
        <Glow x={137} y={300} r={110} a={fireA(t, 16, 0.25, 0.45)} color={LAMP} />
        <Glow x={690} y={930} r={260} sx={1.5} a={0.08 + 0.08 * Math.abs(noise1(t * 3, 5))} color={GHOST} />
        <Motes t={t} a={0.45} seed={20} color="#cfe0ff" />
      </World>
    ),
  },
  // 21 · Bibi, pale, sits bolt upright (jolt on «پرید»)
  {
    at: L(21),
    draw: (t, t0) => (
      <World src={S("s21")} t={t} keys={[[t0, 1.0, 0.55, 0.42], [Wd(21, "پرید"), 1.08, 0.62, 0.3], [L(22), 1.12, 0.65, 0.27]]} kicks={[Wd(21, "پرید")]} kick={10}>
        <Glow x={225} y={410} r={130} a={fireA(t, 17, 0.3, 0.55)} color={LAMP} />
      </World>
    ),
  },
  // 22 · Bibi: «what have you done, girl?!» (her mouth moves: s22 open ↔ s22b shut)
  {
    at: L(22),
    draw: (t, t0) => {
      if (!HAVE("s22")) {
        return <World src={S("s21")} t={t} keys={[[t0, 1.3, 0.68, 0.23], [L(23), 1.42, 0.68, 0.23]]} kicks={[Wd(22, "دختر")]} kick={14} />;
      }
      const o = HAVE("s22b") ? talk(t, "B") : 1;
      return (
        <World src={S(HAVE("s22b") ? "s22b" : "s22")} t={t} keys={[[t0, 1.02, 0.5, 0.4], [L(23), 1.16, 0.53, 0.36]]} kicks={[Wd(22, "دختر")]} kick={14}>
          <Img src={S("s22")} style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 1920, opacity: o }} />
        </World>
      );
    },
  },
  // 23 · morning: tiny footprints in the damp earth, up to the room's door (stand-in: the steaming prints, wide)
  {
    at: L(23),
    cut: "dip",
    draw: (t, t0) =>
      HAVE("s23") ? (
        <World src={S("s23")} t={t} keys={[[t0, 1.0, 0.45, 0.62], [Wd(23, "پاهای"), 1.04, 0.5, 0.55], [L(24), 1.14, 0.7, 0.4]]}>
          <Glow x={1000} y={450} r={110} a={fireA(t, 23, 0.25, 0.45)} color={LAMP} />
        </World>
      ) : (
        <>
          <World src={S("s24")} t={t} keys={[[t0, 1.02, 0.72, 0.25], [L(24), 1.1, 0.52, 0.42]]} />
          <Steam t={t} a={0.25} seed={23} y0={0.1} y1={0.5} />
        </>
      ),
  },
  // 24 · … still steaming: down the trail, the steam thickens
  {
    at: L(24),
    draw: (t, t0) => (
      <>
        <World src={S("s24")} t={t} keys={[[t0, 1.18, 0.5, 0.45], [L(25), 1.32, 0.32, 0.58]]} />
        <Steam t={t} a={0.35 + 0.25 * ramp(t, Wd(24, "بخار"), Wd(24, "بخار") + 0.8)} seed={24} y0={0.2} y1={0.7} />
      </>
    ),
  },
  // 25 · on Shirin's wrist a burn… shaped like a tiny hand (push in, the mark throbs with the heartbeat)
  {
    at: L(25),
    cut: "soft",
    draw: (t, t0) => {
      const burn = Wd(25, "سوختگی");
      return (
        <World src={S("s25")} t={t} keys={[[t0, 1.0, 0.5, 0.5], [burn, 1.1, 0.57, 0.42], [Wd(25, "دستِ"), 1.26, 0.57, 0.4], [L(26), 1.36, 0.57, 0.39]]} kicks={[burn]} kick={5}>
          <Glow x={731} y={750} r={170} a={ramp(t, burn - 0.2, burn + 0.3) * (0.12 + 0.3 * beat(t - burn))} color={EMBER} />
        </World>
      );
    },
  },
  // 26 · the third night Shirin opened her eyes… (her eyes, close)
  {
    at: L(26),
    cut: "dip",
    draw: (t, t0) => (
      <World src={S("s18")} t={t} keys={[[t0, 1.45, 0.38, 0.52], [Wd(26, "و"), 1.6, 0.37, 0.52]]} hand={0.5}>
        <Glow x={494} y={250} r={110} a={fireA(t, 14, 0.18, 0.32)} color={LAMP} />
      </World>
    ),
  },
  // 26b · … and she was not in her bed (the empty mattress, the lamp flame bends)
  {
    at: Wd(26, "و") - 0.05,
    draw: (t, t0) => (
      <World src={S("s26")} t={t} keys={[[t0, 1.04, 0.5, 0.55], [L(27), 1.16, 0.45, 0.6]]} dim={0.25 * ramp(t, E(26), L(27))}>
        <Glow x={225} y={190} r={120} a={fireA(t, 26, 0.15, 0.55)} color={LAMP} />
      </World>
    ),
  },
  // 27 · under the earth, in a ring of blue fire (hard cut, pull out on the boom)
  {
    at: L(27),
    draw: (t, t0) => {
      const boom = Wd(27, "زمین");
      return (
        <World src={S("s27")} t={t} keys={[[t0, 1.3, 0.53, 0.5], [boom + 0.15, 1.0, 0.5, 0.55], [L(28), 1.06, 0.52, 0.52]]} kicks={[boom]} kick={14}>
          <Glow x={640} y={1080} r={560} sx={1.3} a={0.16 + 0.1 * Math.abs(noise1(t * 4, 27))} color={GHOST} />
          <Motes t={t} a={0.7} seed={27} />
        </World>
      );
    },
  },
  // 28 · a crowd sat around her… their feet turned backwards (tilt down to the feet)
  {
    at: L(28),
    draw: (t, t0) => (
      <World src={S("s28")} t={t} keys={[[t0, 1.02, 0.5, 0.3], [Wd(28, "پاهاشون"), 1.06, 0.5, 0.58], [L(29), 1.18, 0.5, 0.64]]} kicks={[Wd(28, "برعکس")]} kick={6}>
        <Glow x={625} y={880} r={200} a={0.25 + 0.15 * Math.abs(noise1(t * 5, 28))} color={GHOST} />
        <Motes t={t} a={0.55} seed={28} />
      </World>
    ),
  },
  // 29 · among them a woman in a wet white dress: tilt up from the pool to her face, water dripping
  {
    at: L(29),
    draw: (t, t0) => (
      <World src={S("s29")} t={t} keys={[[t0, 1.0, 0.5, 0.75], [L(30), 1.1, 0.5, 0.25]]}>
        <Glow x={640} y={1290} r={540} sx={1.2} a={0.14 + 0.08 * Math.abs(noise1(t * 4, 29))} color={GHOST} />
        <Drip t={t} t0={t0 + 0.3} x={560} y={900} len={300} dur={1.7} />
        <Drip t={t} t0={t0 + 1.3} x={760} y={1000} len={260} dur={1.5} />
        <Drip t={t} t0={t0 + 2.2} x={600} y={700} len={300} dur={1.7} />
        <Motes t={t} a={0.5} seed={29} />
      </World>
    ),
  },
  // 30 · in her arms a swaddle that moaned: the scorch marks glow on «ناله»
  {
    at: L(30),
    draw: (t, t0) => {
      const moan = Wd(30, "ناله");
      const g = 0.18 + 0.35 * ramp(t, moan - 0.2, moan + 0.3) + 0.1 * noise1(t * 6, 30);
      return (
        <>
          <World src={S("s30")} t={t} keys={[[t0, 1.0, 0.5, 0.45], [L(31), 1.16, 0.5, 0.42]]} kicks={[moan]} kick={4}>
            <Glow x={540} y={750} r={110} a={g} color={EMBER} />
            <Glow x={700} y={650} r={110} a={g * 0.9} color={EMBER} />
            <Glow x={870} y={525} r={100} a={g * 0.8} color={EMBER} />
            <Drip t={t} t0={t0 + 0.6} x={1060} y={980} len={300} dur={1.6} />
          </World>
          <Steam t={t} a={0.3} seed={30} y0={0.0} y1={0.35} />
        </>
      );
    },
  },
  // 31 · the jinn mother speaks: first her voice over a shut-mouthed stare (s31c), then the open mouth
  {
    at: L(31),
    cut: "soft",
    draw: (t, t0) => (
      <World src={S("s31c")} t={t} keys={[[t0, 1.0, 0.5, 0.35], [Wd(31, "حیاطِ"), 1.1, 0.5, 0.28]]} hand={0.6}>
        <Glow x={1180} y={1150} r={260} a={0.2 + 0.15 * Math.abs(noise1(t * 4, 31))} color={GHOST} />
        <Drip t={t} t0={t0 + 0.3} x={560} y={1050} len={260} dur={1.6} />
        <Motes t={t} a={0.5} seed={31} />
      </World>
    ),
  },
  {
    at: Wd(31, "حیاطِ") - 0.05,
    draw: (t, t0) => {
      const o = HAVE("s31b") ? talk(t, "J") : 1;
      return (
        <World src={S(HAVE("s31b") ? "s31b" : "s31")} t={t} keys={[[t0, 1.0, 0.5, 0.42], [L(32), 1.1, 0.5, 0.42]]} hand={0.6}>
          <Img src={S("s31")} style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 1920, opacity: o }} />
          <Drip t={t} t0={t0 + 0.5} x={540} y={1060} len={280} dur={1.8} />
          <Drip t={t} t0={t0 + 1.8} x={810} y={1080} len={240} dur={1.6} />
          <Glow x={640} y={1500} r={500} sx={1.3} a={0.18 + 0.08 * Math.sin(t * 2.3)} color={GHOST} />
        </World>
      );
    },
  },
  // 32 · «you burned my child» (fury, jolt on «سوزوندی»)
  {
    at: L(32),
    draw: (t, t0) => (
      <World src={S("s32")} t={t} keys={[[t0, 1.06, 0.5, 0.45], [L(33), 1.2, 0.5, 0.45]]} kicks={[Wd(32, "سوزوندی")]} kick={11}>
        <Glow x={450} y={690} r={70} a={0.25 + 0.2 * Math.abs(noise1(t * 7, 32))} color={GHOST} />
        <Glow x={790} y={690} r={70} a={0.25 + 0.2 * Math.abs(noise1(t * 7, 33))} color={GHOST} />
      </World>
    ),
  },
  // 33 · «now I'll take yours» (only her eyes; they flare on «می‌برم»)
  {
    at: L(33),
    cut: "whip",
    draw: (t, t0) => {
      const take = Wd(33, "می‌برم");
      const g = 0.2 + 0.5 * ramp(t, take - 0.15, take + 0.2) * (1 - 0.5 * ramp(t, take + 0.6, L(34)));
      return (
        <World src={S("s33")} t={t} keys={[[t0, 1.0, 0.5, 0.42], [take, 1.12, 0.5, 0.4], [L(34), 1.2, 0.5, 0.4]]} kicks={[take]} kick={12}>
          <Glow x={450} y={705} r={110} a={g} color={GHOST} />
          <Glow x={1062} y={705} r={110} a={g} color={GHOST} />
        </World>
      );
    },
  },
  // 34 · Shirin: «but I have no child» (tears, blue fire flickers on her face)
  {
    at: L(34),
    draw: (t, t0) => (
      <World src={S("s34")} t={t} keys={[[t0, 1.0, 0.5, 0.4], [L(35), 1.12, 0.48, 0.38]]}>
        <Glow x={1180} y={700} r={330} a={0.15 + 0.15 * Math.abs(noise1(t * 5, 34))} color={GHOST} />
      </World>
    ),
  },
  // 35 · the woman laughed and laid her cold finger on Shirin's belly (cold light blooms at the touch)
  {
    at: L(35),
    draw: (t, t0) => {
      const touch = Wd(35, "شکمِ");
      return (
        <World src={S("s35")} t={t} keys={[[t0, 1.0, 0.62, 0.45], [Wd(35, "گذاشت"), 1.08, 0.5, 0.58], [L(36), 1.24, 0.44, 0.58]]} kicks={[touch]} kick={4}>
          <Glow x={537} y={1112} r={200} a={0.4 * ramp(t, touch - 0.3, touch + 0.4) * (0.7 + 0.3 * beat(t - touch))} color={GHOST} />
          <Drip t={t} t0={t0 + 0.4} x={1000} y={1080} len={300} dur={1.7} />
          <Drip t={t} t0={t0 + 1.7} x={1180} y={1100} len={320} dur={1.8} />
        </World>
      );
    },
  },
  // 36 · Shirin woke screaming (whip, a huge jolt, the lantern swings)
  {
    at: L(36),
    cut: "whip",
    draw: (t, t0) => {
      const scream = Wd(36, "جیغ");
      return (
        <World src={S("s36")} t={t} keys={[[t0, 1.15, 0.5, 0.38], [scream, 1.0, 0.5, 0.45], [L(37), 1.05, 0.5, 0.42]]} kicks={[scream]} kick={18}>
          <Glow x={362 + 30 * Math.sin((t - t0) * 3.4)} y={375} r={170} a={fireA(t, 36, 0.35, 0.65)} color={LAMP} />
        </World>
      );
    },
  },
  // 37 · morning: she tells Bibi; Bibi takes a bowl of milk out to the courtyard
  {
    at: L(37),
    cut: "dip",
    draw: (t, t0) => <World src={S("s37")} t={t} keys={[[t0, 1.02, 0.5, 0.45], [Wd(37, "برداشت"), 1.1, 0.6, 0.4]]} />,
  },
  {
    at: Wd(37, "برداشت") - 0.05,
    cut: "soft",
    draw: (t, t0) => <World src={S("s38")} t={t} keys={[[t0, 1.02, 0.5, 0.55], [L(38), 1.1, 0.53, 0.5], [Wd(38, "شیر") , 1.18, 0.52, 0.45]]} />,
  },
  // 38 · three Bismillahs… and the milk poured slowly on the earth
  {
    at: Wd(38, "شیر") - 0.1,
    draw: (t, t0) => <World src={S("s39")} t={t} keys={[[t0, 1.0, 0.5, 0.42], [L(39), 1.14, 0.64, 0.72]]} hand={0.6} />,
  },
  // 39 · then a strange prayer under her breath
  {
    at: L(39),
    cut: "soft",
    draw: (t, t0) => <World src={S("s40")} t={t} keys={[[t0, 1.02, 0.5, 0.45], [L(40), 1.14, 0.48, 0.42]]} hand={0.5} />,
  },
  // 40 · for forty nights a bowl of milk in the courtyard: night ↔ day, the count races to ۴۰
  {
    at: L(40),
    cut: "dip",
    draw: (t, t0) => {
      const u = ramp(t, t0 + 0.2, E(40));
      const c = 1 + 39 * Math.pow(u, 1.7);
      const day = (0.5 - 0.5 * Math.cos(2 * Math.PI * (c - 1))) * (1 - ramp(u, 0.3, 0.55));
      return (
        <>
          <World src={S("s41")} t={t} keys={[[t0, 1.0, 0.55, 0.55], [L(41), 1.1, 0.65, 0.68]]}>
            <Img src={S("s42")} style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 1920, opacity: day }} />
            <Glow x={775} y={94} r={130} a={(1 - day) * (0.35 + 0.05 * Math.sin(t * 2))} color="#cfe6ff" />
          </World>
          <Counter t={t} t0={t0} n={Math.floor(c)} />
        </>
      );
    },
  },
  // 41 · and every morning… the bowl was empty (little paw prints by it)
  {
    at: L(41),
    draw: (t, t0) => (
      <>
        <World src={S("s42")} t={t} keys={[[t0, 1.1, 0.65, 0.68], [Wd(41, "کاسه"), 1.14, 0.68, 0.72], [L(42), 1.26, 0.7, 0.75]]} />
        <Counter t={t} t0={L(40)} n={40} out={ramp(t, t0 + 0.6, t0 + 1.4)} />
      </>
    ),
  },
  // 42 · a month later Shirin knew she was pregnant (warm, a slow push to her hand on her belly)
  {
    at: L(42),
    cut: "dip",
    draw: (t, t0) => <World src={S("s43")} t={t} keys={[[t0, 1.0, 0.5, 0.4], [L(43), 1.12, 0.47, 0.55]]} hand={0.6} />,
  },
  // 43 · in autumn a healthy boy was born (stand-in until s44: the baby in the cradle)
  {
    at: L(43),
    cut: "soft",
    draw: (t, t0) =>
      HAVE("s44") ? (
        <World src={S("s44")} t={t} keys={[[t0, 1.0, 0.5, 0.42], [L(44), 1.12, 0.47, 0.46]]} />
      ) : (
        <World src={S("s47")} t={t} keys={[[t0, 1.0, 0.5, 0.5], [L(44), 1.1, 0.5, 0.42]]} tilt={0.4 * Math.sin((t - t0) * 1.3)} />
      ),
  },
  // 44 · but the midwife, washing him, froze (stand-in until s45: the copper basin, wide)
  {
    at: L(44),
    draw: (t, t0) =>
      HAVE("s45") ? (
        <World src={S("s45")} t={t} keys={[[t0, 1.0, 0.5, 0.5], [Wd(44, "خشکش"), 1.08, 0.53, 0.32], [L(45), 1.14, 0.54, 0.29]]} kicks={[Wd(44, "خشکش")]} kick={10} />
      ) : (
        <World src={S("s46")} t={t} keys={[[t0, 1.0, 0.5, 0.7], [Wd(44, "خشکش"), 1.02, 0.5, 0.62], [L(45), 1.05, 0.5, 0.6]]} kicks={[Wd(44, "خشکش")]} kick={10} />
      ),
  },
  // 45 · on the baby's leg: the mark of a tiny hand (push in to the mark, it throbs)
  {
    at: L(45),
    draw: (t, t0) => {
      const hand = Wd(45, "دستِ");
      return (
        <World src={S("s46")} t={t} keys={[[t0, 1.08, 0.5, 0.55], [hand, 1.3, 0.5, 0.38], [L(46), 1.4, 0.5, 0.37]]} kicks={[hand]} kick={4}>
          <Glow x={630} y={700} r={150} a={ramp(t, hand - 0.3, hand + 0.3) * (0.12 + 0.25 * beat(t - hand))} color={EMBER} />
        </World>
      );
    },
  },
  // 46 · that child never cried (close on his calm face, the cradle sways)
  {
    at: L(46),
    cut: "soft",
    draw: (t, t0) => (
      <World src={S("s47")} t={t} keys={[[t0, 1.3, 0.55, 0.2], [L(47), 1.36, 0.52, 0.24]]} tilt={0.6 * Math.sin((t - t0) * 1.4)} hand={0.6} />
    ),
  },
  // 47 · only, at night, he stared at the door and laughed (the gap breathes cold light)
  {
    at: L(47),
    cut: "dip",
    draw: (t, t0) => (
      <World src={S("s48")} t={t} keys={[[t0, 1.0, 0.5, 0.5], [Wd(47, "زل"), 1.04, 0.5, 0.47], [L(48), 1.08, 0.5, 0.45]]} tilt={0.4 * Math.sin((t - t0) * 1.4)}>
        <Glow x={225} y={640} r={240} sx={0.7} a={0.25 + 0.15 * Math.sin(t * 2.6)} color={GHOST} />
        <Glow x={890} y={300} r={120} a={fireA(t, 47, 0.25, 0.45)} color={LAMP} />
      </World>
    ),
  },
  // 48 · as if someone had come to play with him (the small wet hand at the door)
  {
    at: L(48),
    draw: (t, t0) => (
      <World src={S("s49")} t={t} keys={[[t0, 1.0, 0.5, 0.5], [Wd(48, "بازی"), 1.12, 0.44, 0.55], [L(49), 1.22, 0.43, 0.56]]} hand={0.5}>
        <Glow x={560} y={900} r={260} sx={0.6} a={0.22 + 0.12 * Math.sin(t * 2.2)} color={GHOST} />
        <Drip t={t} t0={t0 + 0.5} x={540} y={1110} len={260} dur={1.6} />
        <Drip t={t} t0={t0 + 2.0} x={525} y={1110} len={260} dur={1.6} />
      </World>
    ),
  },
  // 49 · so when you pour hot water at night… (the courtyard, the pot steaming; then the title)
  {
    at: L(49),
    cut: "dip",
    draw: (t, t0) => (
      <>
        <World src={S("s50")} t={t} keys={[[t0, 1.0, 0.5, 0.58], [E(49), 1.12, 0.5, 0.62], [C.total, 1.16, 0.5, 0.62]]} hand={0.6} dim={0.45 * ramp(t, E(49) + 0.2, E(49) + 1.4)}>
          <Glow x={625} y={1210} r={200} a={fireA(t, 49, 0.25, 0.45)} color={FIRE} />
          <Glow x={980} y={700} r={150} a={fireA(t, 50, 0.3, 0.5)} color={LAMP} />
        </World>
        <Steam t={t} a={0.45} seed={49} y0={0.3} y1={0.65} />
        <EndTitle t={t} t0={E(49) + 0.5} />
      </>
    ),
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


// ── cover (Shorts / Reels thumbnail, 1080×1920) ────────────────────────────────────────────────────────────────
export const V05Cover: React.FC<{ bg?: string }> = ({ bg = "s31c" }) => {
  useStoryFonts();
  const sd = "0 4px 24px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.9)";
  return (
    <div style={{ position: "absolute", inset: 0, background: "#06070d", overflow: "hidden" }}>
      <Img src={P(bg)} style={{ position: "absolute", left: -100, top: -40, width: 1280, height: 1920, maxWidth: "none" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 80% at 50% 30%, transparent 40%, rgba(4,6,12,0.75) 85%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 1000, background: "linear-gradient(to bottom, transparent, rgba(5,7,14,0.88) 45%, #05070e)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, textAlign: "center", direction: "rtl" }}>
        <div style={{ fontFamily: F.fa, fontSize: 58, color: "#f4ead8", textShadow: sd }}>
          شب، بدونِ <span style={{ color: "#ff5a3c" }}>بسم‌الله</span>
        </div>
        <div style={{ fontFamily: F.fa, fontSize: 58, color: "#f4ead8", textShadow: sd, marginTop: 6 }}>آبِ جوش ریخت تو حیاط...</div>
        <div style={{ fontFamily: F.head, fontSize: 230, lineHeight: 1.15, marginTop: 30, color: "#f6e7cf", textShadow: `${sd}, 0 0 60px rgba(255,110,50,0.55)` }}>آبِ جوش</div>
      </div>
    </div>
  );
};

export const V05Compositions: React.FC = () => (
  <>
    <Composition id="V05-Silent" component={V05Film} durationInFrames={Math.ceil(C.total * V05_FPS)} fps={V05_FPS} width={1080} height={1920} defaultProps={{ audio: false } as StoryProps} />
    <Composition id="V05-Sample" component={V05Film} durationInFrames={Math.ceil(SAMPLE_END * V05_FPS)} fps={V05_FPS} width={1080} height={1920} defaultProps={{ audio: false } as StoryProps} />
    <Composition id="V05-Cover" component={V05Cover} durationInFrames={1} fps={V05_FPS} width={1080} height={1920} defaultProps={{ bg: "s31c" }} />
    <Composition id="V05-Look" component={V05Film} durationInFrames={V05_LOOK.length} calculateMetadata={({ props }) => ({ durationInFrames: (props as StoryProps).times?.length ?? V05_LOOK.length })} fps={V05_FPS} width={1080} height={1920} defaultProps={{ audio: false, times: V05_LOOK } as StoryProps} />
  </>
);
