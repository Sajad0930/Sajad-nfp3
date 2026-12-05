// Lantern Log Ep.3 · vertical Short (1080×1920, ~61 s): the episode's picture re-cut and re-framed, with its own text.
// SEG maps Short time → episode time and where the 9:16 window looks. The audio is cut the same way (videos/08/short-mix.py).
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { EpisodePicture, hourAt, sndAt, useFonts08 } from "./Episode";

const FPS = 30;
export const SHORT_DUR = 61;
const BIG = "SSBig", HUD = "SSHud";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const OUT = "0 0 4px #03050a, 6px 7px 0 #03050a, -3px -3px 0 #03050a, 3px -3px 0 #03050a, -3px 3px 0 #03050a";

/** [s0, s1, e0, e1, fx0, fx1, z0, z1, fy] — Short time s0..s1 shows episode time e0..e1 */
type Seg = [number, number, number, number, number, number, number, number, number, boolean?];
export const SEG: Seg[] = [
  [0, 4.2, 5.4, 9.6, 0.6, 0.66, 1, 1.08, 0.5], // the city: every sound dies (ep 9.0 → 3.6)
  [4.2, 5.5, 38.2, 39.5, 0.41, 0.41, 1.12, 1.12, 0.6], // clap
  [5.5, 6.8, 58.2, 59.5, 0.42, 0.42, 1.12, 1.12, 0.58], // scream
  [6.8, 8.3, 89.8, 91.3, 0.7, 0.7, 1.0, 1.0, 0.5], // the glass (lands ep 90.6 → 7.6)
  [8.3, 14.2, 116, 122, 0.24, 0.55, 1.0, 1.28, 0.64], // the street: from him to it
  [14.2, 17.0, 216, 227, 0.75, 0.63, 1.0, 1.0, 0.5], // through the snow (4×)
  [17.0, 19.6, 244, 252, 0.755, 0.76, 1.0, 1.0, 0.5], // the door, slowly (3×)
  [19.6, 22.0, 286, 296, 0.23, 0.23, 1.0, 1.0, 0.5], // the chalk wall, HOUR 24 → 48
  [22.0, 32.0, 310, 330, 0.42, 0.42, 1.2, 1.3, 0.6], // across the street, snow on its shoulders (2×)
  [32.0, 37.2, 341, 346.2, 0.4, 0.46, 1.0, 1.0, 0.5], // shaking hands, the flashlight slips
  [37.2, 39.2, 346.2, 348.2, 0.5, 0.5, 1.0, 1.05, 0.6], // CLATTER
  [39.2, 42.0, 357.0, 361.5, 0.42, 0.44, 1.0, 1.0, 0.5], // it turns its head
  [42.0, 45.0, 380, 383, 0.9, 0.88, 1.6, 1.6, 0.75], // the shadow under the door
  [45.0, 50.0, 401, 406, 0.48, 0.48, 1.15, 1.2, 0.55], // hands over the mouth
  [50.0, 52.6, 415, 417.6, 0.88, 0.84, 1.6, 1.6, 0.75], // it leaves
  [52.6, 55.2, 429.2, 431.8, 0.33, 0.33, 1.0, 1.05, 0.5], // HOUR 72, the sound comes back
  [55.2, 57.6, 454.0, 457.4, 0.45, 0.45, 1.45, 1.5, 0.6], // the lantern dies, breathing
  [57.6, 58.8, 457.4, 459.0, 0.45, 0.2, 1.5, 1.0, 0.6], // …not his: the shape behind him
];
const segAt = (s: number) => SEG.find((g) => s >= g[0] && s < g[1]) ?? null;

/** the 1920×1080 episode picture placed in the 1080×1920 frame */
const Window: React.FC<{ s: number }> = ({ s }) => {
  const g = segAt(s);
  if (!g) return null;
  const [s0, s1, e0, e1, fx0, fx1, z0, z1, fy, free] = g;
  const k = (s - s0) / (s1 - s0);
  const t = lerp(e0, e1, k);
  const z = lerp(z0, z1, k);
  const sc = (1920 / 1080) * z; // fill the height
  const half = 540 / (1920 * sc);
  const fx = clamp(lerp(fx0, fx1, ease(k)), half, 1 - half);
  const halfY = 960 / (1080 * sc);
  const fyc = free ? fy : clamp(fy, halfY, 1 - halfY);
  return (
    <div style={{ position: "absolute", left: 540 - fx * 1920 * sc, top: 960 - fyc * 1080 * sc, width: 1920, height: 1080, transform: `scale(${sc})`, transformOrigin: "0 0" }}>
      <EpisodePicture t={t} />
      {free && <div style={{ position: "absolute", left: 0, right: 0, top: 1000, height: 80, background: "linear-gradient(180deg, rgba(0,0,0,0), #000)" }} />}
    </div>
  );
};

const Cap: React.FC<{ s: number; a: number; b: number; size?: number; color?: string; top?: number; children: React.ReactNode }> = ({ s, a, b, size = 112, color = "#F4F7FF", top = 1180, children }) => {
  if (s < a || s > b) return null;
  const k = ramp(s, a, a + 0.18) * (1 - ramp(s, b - 0.2, b));
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top, textAlign: "center", fontFamily: BIG, fontSize: size, lineHeight: 1.02, letterSpacing: 2, color, textShadow: OUT, opacity: k, transform: `scale(${1.1 - 0.1 * ramp(s, a, a + 0.2)})` }}>
      {children}
    </div>
  );
};

/** small HUD pill (hour + sound) under the Shorts top bar */
const Pill: React.FC<{ s: number }> = ({ s }) => {
  const g = segAt(s);
  if (!g) return null;
  const t = lerp(g[2], g[3], (s - g[0]) / (g[1] - g[0]));
  let h = hourAt(t);
  if (s >= 19.6 && s < 22) h = Math.round(lerp(24, 48, ramp(s, 20.2, 21.6)));
  const sd = sndAt(t);
  const col = sd === "ON" ? "#8FD8FF" : sd === "DEAD" ? "#FF5A4A" : sd === "ONE" ? "#FFC531" : "#6FB6FF";
  const label = sd === "ON" ? "SOUND ON" : sd === "DEAD" ? "-100 dB" : sd === "ONE" ? "ONE SOUND" : "SOUND BACK";
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 26, alignItems: "center", padding: "12px 30px", background: "rgba(5,7,13,0.72)", border: `3px solid ${col}`, borderRadius: 40, fontFamily: HUD, fontSize: 40, color: "#E6ECFA" }}>
        <span>HOUR <b style={{ fontFamily: BIG, fontSize: 58, letterSpacing: 2 }}>{String(h).padStart(2, "0")}</b>/72</span>
        <span style={{ width: 3, height: 40, background: "#3a4560" }} />
        <span style={{ color: col }}>● {label}</span>
      </div>
    </div>
  );
};

export const Short08: React.FC<{ times?: number[] }> = ({ times }) => {
  useFonts08();
  const frame = useCurrentFrame();
  const s = times ? times[Math.min(frame, times.length - 1)] : frame / FPS;
  const RED = "#FF5A4A";
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Window s={s} />
      {/* hook: black first, the text lands fast */}
      {s < 1.5 && <AbsoluteFill style={{ background: "#000", opacity: 1 - ramp(s, 1.0, 1.5) }} />}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      {s >= 1.5 && s < 58.8 && <Pill s={s} />}
      <Cap s={s} a={0.15} b={1.9} size={240} top={720}>3:17 AM</Cap>
      <Cap s={s} a={1.7} b={3.6}>EVERY SOUND IN THE CITY…</Cap>
      <Cap s={s} a={3.6} b={4.2} size={200} color={RED}>…DIES.</Cap>
      <Cap s={s} a={4.2} b={8.3} size={230} color={RED} top={300}>-100 dB</Cap>
      <Cap s={s} a={4.25} b={5.5}>YOU CLAP.</Cap>
      <Cap s={s} a={5.5} b={6.8}>YOU SCREAM.</Cap>
      <Cap s={s} a={6.8} b={8.3}>GLASS. SHATTERS.</Cap>
      <Cap s={s} a={8.5} b={10.2}>FAR DOWN THE STREET…</Cap>
      <Cap s={s} a={10.3} b={13.9} size={92} color="#C9D4EE">
        <span style={{ fontFamily: HUD, fontStyle: "italic", fontSize: 64 }}>“It doesn't make a sound either.”</span>
      </Cap>
      <Cap s={s} a={14.4} b={16.9}>RUN. SILENTLY.</Cap>
      <Cap s={s} a={17.2} b={19.5}>CLOSE THE DOOR… SLOWLY.</Cap>
      {s >= 19.6 && s < 22 && <AbsoluteFill style={{ background: "rgba(2,4,10,0.55)", opacity: ramp(s, 19.6, 19.9) }} />}
      <Cap s={s} a={19.7} b={22} size={250} top={760}>HOUR {String(Math.round(lerp(24, 48, ramp(s, 20.2, 21.6)))).padStart(2, "0")}</Cap>
      <Cap s={s} a={22.5} b={26.6}>RIGHT ACROSS THE STREET.</Cap>
      <Cap s={s} a={27} b={31.8} size={130} color={RED}>IT NEVER MOVES.</Cap>
      <Cap s={s} a={32.4} b={35.8}>HANDS SHAKING…</Cap>
      <Cap s={s} a={35.9} b={37.2}>THE FLASHLIGHT SLIPS…</Cap>
      <Cap s={s} a={37.2} b={39.1} size={120} color="#FFC531">THE ONLY SOUND IN 60 HOURS.</Cap>
      <Cap s={s} a={39.5} b={41.9} size={130} color={RED}>IT TURNS ITS HEAD.</Cap>
      <Cap s={s} a={42.3} b={44.9} top={760}>A SHADOW UNDER THE DOOR.</Cap>
      <Cap s={s} a={45.2} b={49.9} size={150} color={RED}>DON'T. BREATHE.</Cap>
      {s >= 45 && s < 50 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: BIG, fontSize: 150, color: RED, textShadow: OUT }}>0:{String(Math.min(47, 1 + Math.floor((s - 45) * 9.2))).padStart(2, "0")}</div>
      )}
      <Cap s={s} a={50.3} b={52.5} size={130} top={760}>IT LEAVES.</Cap>
      <Cap s={s} a={52.7} b={55.1} size={250} top={680}>HOUR 72</Cap>
      <Cap s={s} a={53.2} b={55.1} color="#9FD0FF">THE SOUND COMES BACK…</Cap>
      <Cap s={s} a={55.8} b={57.5}>THEN… BREATHING.</Cap>
      <Cap s={s} a={57.6} b={58.8} size={150} color={RED}>NOT HIS.</Cap>
      {s >= 58.8 && (
        <AbsoluteFill style={{ background: "#000" }}>
          <Cap s={s} a={59.1} b={61} size={140} top={760}>IT LEARNED<br />TO LISTEN.</Cap>
          <Cap s={s} a={59.8} b={61} size={56} top={1080} color="#9FB4E0"><span style={{ fontFamily: HUD, letterSpacing: 8 }}>LANTERN LOG · FULL STORY ON THE CHANNEL</span></Cap>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const LOOKS = [0.8, 3.0, 4.6, 6.0, 7.7, 9.5, 12, 15.5, 18.2, 21, 25, 30, 34, 37.3, 40.5, 43.5, 47, 51, 54, 56, 58.3, 60];
export const V08ShortCompositions: React.FC = () => (
  <>
    <Composition id="LL-Ep03-Short" component={Short08} durationInFrames={SHORT_DUR * FPS} fps={FPS} width={1080} height={1920} defaultProps={{}} />
    <Composition id="LL-Ep03-Short-Look" component={Short08} durationInFrames={LOOKS.length} fps={FPS} width={1080} height={1920} defaultProps={{ times: LOOKS }} />
  </>
);
