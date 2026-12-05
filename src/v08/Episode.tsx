// Lantern Log · Ep.3 «Sound Died at 3:17 AM» — silent film. No narration: text cards, a SOUND meter, the mascot
// (animated in code), and ChatGPT backgrounds (public/v08/bgNN.png). Set HAVE[bgNN] = true when a file is in public/v08/.
import React from "react";
import { AbsoluteFill, Composition, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { MascotDefs, Stick, S_REST, type SPose } from "../v06/mascot";

const FPS = 30;
const DUR = 480; // 8:00
const FRAMES = DUR * FPS;

/** set true once public/v08/<id>.png exists */
const HAVE: Record<string, boolean> = {};
type Sound = "ON" | "OFF" | "ONE";
type Shot = {
  a: number; b: number; bg: string; sound: Sound;
  cards?: string[]; // shown one after another across the shot
  zoom?: [number, number];
  mascot?: { x: number; y: number; s: number; dir: 1 | -1; aF: [number, number]; aB: [number, number]; lantern: "F" | null; glow: number; mouth: number; brow: number; look: number };
  second?: boolean; // the second mascot across the street
  flash?: boolean; // silent flash (the car explosion)
  quake?: number; // ground shake amplitude
};

const pose = (p: Partial<SPose>): SPose => ({ ...S_REST, lantern: null, ...p });
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (t: number, a: number, b: number) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

const SHOTS: Shot[] = [
  { a: 0, b: 14, bg: "bg01", sound: "ON", cards: ["3:17 A.M.", "Every sound in the city just stopped."], zoom: [1.0, 1.08] },
  { a: 14, b: 30, bg: "bg01", sound: "OFF", cards: ["Not faded.", "Gone."], zoom: [1.08, 1.12] },
  { a: 30, b: 70, bg: "bg02", sound: "OFF", cards: ["I clapped my hands.", "Nothing.", "I screamed.", "Nothing."], mascot: { x: 960, y: 880, s: 0.95, dir: 1, aF: [70, 40], aB: [-20, 20], lantern: "F", glow: 0.9, mouth: 2, brow: -1, look: 0.4 } },
  { a: 70, b: 100, bg: "bg02", sound: "OFF", cards: ["I smashed a glass.", "It shattered in perfect silence."], mascot: { x: 960, y: 880, s: 0.95, dir: 1, aF: [110, 20], aB: [-20, 20], lantern: null, glow: 0, mouth: 0, brow: -1, look: 0.4 } },
  { a: 100, b: 140, bg: "bg03", sound: "ONE", cards: ["Rule 1", "Any loud sound is a signal."], zoom: [1.0, 1.1] },
  { a: 140, b: 180, bg: "bg04", sound: "OFF", cards: ["The car starts.", "1 · 2 · 3"], flash: true },
  { a: 180, b: 260, bg: "bg05", sound: "OFF", cards: ["I found a bunker under a parking garage."], mascot: { x: 620, y: 880, s: 0.9, dir: 1, aF: [60, 30], aB: [-10, 20], lantern: "F", glow: 0.7, mouth: 0, brow: -0.5, look: 0.3 }, zoom: [1.0, 1.08] },
  { a: 260, b: 330, bg: "bg06", sound: "OFF", cards: ["Breathe through cloth.", "Walk like a ghost.", "No panic."], mascot: { x: 720, y: 880, s: 0.9, dir: 1, aF: [60, 30], aB: [-10, 20], lantern: "F", glow: 0.9, mouth: 0, brow: -0.5, look: 0.3 } },
  { a: 330, b: 390, bg: "bg07", sound: "ONE", cards: ["The third night, something laughed.", "Closer.", "It came from inside my head."], zoom: [1.0, 1.1], quake: 0 },
  { a: 390, b: 430, bg: "bg08", sound: "ONE", cards: ["I dropped the flashlight.", "Now every breath is a signal."], quake: 6, mascot: { x: 960, y: 880, s: 0.95, dir: 1, aF: [40, 30], aB: [-10, 20], lantern: null, glow: 0, mouth: 0, brow: -1, look: 0 } },
  { a: 430, b: 470, bg: "bg10", sound: "OFF", cards: ["Somewhere across the street, another light turns on."], second: true },
  { a: 470, b: 480, bg: "bg10", sound: "OFF", cards: ["Night 2 · The Other Lantern"], second: true },
];

const SOUND_LABEL: Record<Sound, string> = { ON: "SOUND: ON", OFF: "SOUND: OFF", ONE: "ONE SOUND LEFT" };
const SOUND_COL: Record<Sound, string> = { ON: "#7FD8FF", OFF: "#FF5A4A", ONE: "#FFC531" };

const useFont = () => {
  const [h] = React.useState(() => delayRender("v08 font"));
  React.useEffect(() => {
    new FontFace("SSBig", `url('${staticFile("fonts/BebasNeue-Regular.ttf")}')`)
      .load()
      .then((f) => document.fonts.add(f))
      .finally(() => continueRender(h));
  }, [h]);
};

const BG: React.FC<{ id: string; t: number; a: number; b: number; zoom?: [number, number]; quake?: number }> = ({ id, t, a, b, zoom = [1, 1.05], quake = 0 }) => {
  const k = ramp(t, a, b);
  const sx = quake ? Math.sin(t * 47) * quake : 0, sy = quake ? Math.cos(t * 39) * quake * 0.6 : 0;
  const st = { position: "absolute" as const, inset: 0, transform: `translate(${sx}px,${sy}px) scale(${zoom[0] + (zoom[1] - zoom[0]) * k})` };
  if (HAVE[id]) return <Img src={staticFile(`v08/${id}.png`)} style={{ ...st, width: "100%", height: "100%", objectFit: "cover", maxWidth: "none" }} />;
  return (
    <AbsoluteFill style={{ ...st, background: "radial-gradient(ellipse at 50% 40%, #2a3a52, #0b1019 78%)" }}>
      <div style={{ position: "absolute", left: 40, bottom: 30, color: "#ffffff44", fontFamily: "monospace", fontSize: 30 }}>{id} · waiting for image</div>
    </AbsoluteFill>
  );
};

/** the top-left sound meter, always on */
const Meter: React.FC<{ sound: Sound; t: number }> = ({ sound, t }) => {
  const level = sound === "ON" ? 0.5 + 0.5 * Math.abs(Math.sin(t * 9)) : sound === "ONE" ? 0.08 : 0;
  const col = SOUND_COL[sound];
  return (
    <div style={{ position: "absolute", left: 48, top: 40, width: 420, padding: "14px 20px", background: "rgba(8,10,16,0.72)", border: `3px solid ${col}`, borderRadius: 18, fontFamily: "SSBig", color: col, fontSize: 46, letterSpacing: 2 }}>
      {SOUND_LABEL[sound]}
      <div style={{ marginTop: 8, height: 14, background: "#1a1f2a", borderRadius: 7, overflow: "hidden" }}>
        <div style={{ width: `${level * 100}%`, height: "100%", background: col }} />
      </div>
    </div>
  );
};

const Cards: React.FC<{ lines: string[]; t: number; a: number; b: number }> = ({ lines, t, a, b }) => {
  const per = (b - a) / lines.length;
  const i = Math.min(lines.length - 1, Math.max(0, Math.floor((t - a) / per)));
  const local = (t - a - i * per) / per;
  const k = ramp(local, 0, 0.2) * (1 - ramp(local, 0.82, 1));
  const big = i === 0 && lines.length > 1 ? 150 : 96;
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 360, textAlign: "center", fontFamily: "SSBig", fontSize: big, lineHeight: 1.05, color: "#F4F7FF", opacity: k, textShadow: "0 0 3px #05070c, 6px 7px 0 #05070c", transform: `translateY(${(1 - k) * 12}px)` }}>
      {lines[i]}
    </div>
  );
};

const Mascot: React.FC<{ m: NonNullable<Shot["mascot"]>; t: number }> = ({ m, t }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    <MascotDefs />
    <Stick p={pose({ x: m.x, y: m.y, s: m.s, dir: m.dir, aF: m.aF, aB: m.aB, lantern: m.lantern, glow: m.glow, mouth: m.mouth, brow: m.brow, look: m.look })} t={t} gear={{ mask: true, goggles: true, torch: false }} />
  </svg>
);

const Second: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const on = ramp(t, a + 2, a + 3.5);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <MascotDefs />
      <Stick p={pose({ x: 1460, y: 860, s: 0.95, dir: -1, aF: [70, 40], aB: [-20, 20], lantern: "F", glow: on, look: -0.3, mouth: 0, brow: 0 })} t={t} />
    </svg>
  );
};

export const Episode08: React.FC = () => {
  useFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const shot = SHOTS.find((s) => t >= s.a && t < s.b) ?? SHOTS[SHOTS.length - 1];
  return (
    <AbsoluteFill style={{ background: "#05070c", overflow: "hidden" }}>
      <BG id={shot.bg} t={t} a={shot.a} b={shot.b} zoom={shot.zoom} quake={shot.quake ? shot.quake * ramp(t, shot.a, shot.a + 1) : 0} />
      {shot.flash && t > shot.a + 2.6 && t < shot.a + 2.9 && <AbsoluteFill style={{ background: "rgba(255,240,220,0.8)" }} />}
      {shot.mascot && <Mascot m={shot.mascot} t={t} />}
      {shot.second && <Second t={t} a={shot.a} />}
      {shot.cards && <Cards lines={shot.cards} t={t} a={shot.a} b={shot.b} />}
      <Meter sound={shot.sound} t={t} />
    </AbsoluteFill>
  );
};

export const V08Compositions: React.FC = () => (
  <Composition id="LL-Ep03" component={Episode08} durationInFrames={FRAMES} fps={FPS} width={1920} height={1080} />
);
