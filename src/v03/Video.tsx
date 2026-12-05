// V03 · «دلم هزار راه می‌ره» — illustrated animal-characters dialogue (images from videos/03/prompts.md).
// Each shot: the user's image (public/v03/fNN.png) with a slow camera move, or their image-to-video clip
// (public/v03/fNN.mp4) when SHOT_SRC says so. Subtitles: white, centred, a few words at a time, from vo.json.
import React from "react";
import { AbsoluteFill, Composition, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FONT_TEXT } from "../fonts";
import VO from "./vo.json";

const FPS = 30;
const DUR = Math.ceil(VO.total * FPS) / FPS;
const FRAMES = Math.round(DUR * FPS);

/** which file each shot has: "png" / "jpg" / "mp4" (image-to-video) / null (placeholder) */
export const SHOT_SRC: Record<string, "png" | "jpg" | "mp4" | null> = {
  f01: null, f02: null, f03: null, f04: null, f05: null, f06: null, f07: null, f08: null, f09: null, f10: null,
};

// [shot, start s, camera: push-in (+) / pull-back (−), pan x (px over the shot), warm (1) or night (0)]
const S = (n: number) => VO.segs.find((s) => s.n === n)!.start;
const SHOTS: [string, number, number, number, number][] = [
  ["f01", 0, 0.08, -20, 1],
  ["f02", S(2) - 0.15, 0.06, 0, 1],
  ["f03", S(3) - 0.1, 0.06, 10, 1],
  ["f04", S(4) - 0.1, 0.08, -15, 0],
  ["f05", S(5) - 0.1, 0.07, 0, 0],
  ["f06", S(6) - 0.1, -0.08, 0, 0],
  ["f07", S(7) - 0.12, 0.06, 0, 1],
  ["f08", S(8) - 0.1, 0.06, -10, 1],
  ["f09", S(9) - 0.1, 0.05, 0, 1],
  ["f10", S(10) - 0.1, -0.07, 0, 1],
];

const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));

const Shot: React.FC<{ id: string; a: number; b: number; push: number; pan: number; warm: number; t: number }> = ({ id, a, b, push, pan, warm, t }) => {
  const k = ease((t - a) / (b - a));
  const z = push >= 0 ? 1.04 + push * k : 1.04 - push * (1 - k);
  const src = SHOT_SRC[id];
  const flicker = 1 + 0.025 * Math.sin(t * 7.3) * Math.sin(t * 2.1);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#1a120c" }}>
      <AbsoluteFill style={{ transform: `translateX(${pan * k}px) scale(${z})`, filter: `brightness(${flicker})` }}>
        {src === "mp4" ? (
          <OffthreadVideo src={staticFile(`v03/${id}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : src ? (
          <Img src={staticFile(`v03/${id}.${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <AbsoluteFill style={{ background: warm ? "radial-gradient(circle at 50% 40%, #6b4626, #1d130c 70%)" : "radial-gradient(circle at 50% 40%, #2a3a5c, #0b0f1c 70%)", alignItems: "center", justifyContent: "center" }}>
            <div style={{ color: "#ffffff55", fontSize: 90, fontFamily: "monospace" }}>{id}</div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      {/* soft vignette + a breath of warm light, like a lamp */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(10,6,3,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

// subtitles: each line split into chunks of ≤ 5 words, shown from the chunk's first word to the next chunk
type W = { w: string; s: number; e: number; line: number };
const CHUNKS = (() => {
  const out: { text: string; a: number; b: number }[] = [];
  const byLine = new Map<number, W[]>();
  (VO.words as W[]).forEach((w) => byLine.set(w.line, [...(byLine.get(w.line) ?? []), w]));
  for (const ws of byLine.values()) {
    const n = Math.ceil(ws.length / 5);
    const per = Math.ceil(ws.length / n);
    for (let i = 0; i < ws.length; i += per) {
      const c = ws.slice(i, i + per);
      out.push({ text: c.map((x) => x.w).join(" "), a: c[0].s - 0.05, b: c[c.length - 1].e + 0.15 });
    }
  }
  out.sort((x, y) => x.a - y.a);
  for (let i = 0; i < out.length - 1; i++) out[i].b = Math.min(out[i].b + 0.25, out[i + 1].a - 0.02);
  return out;
})();

const Subs: React.FC<{ t: number }> = ({ t }) => {
  const c = CHUNKS.find((x) => t >= x.a && t < x.b);
  if (!c) return null;
  const k = Math.min(1, (t - c.a) / 0.12);
  return (
    <div style={{ position: "absolute", left: 80, right: 160, top: 1010, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          direction: "rtl", textAlign: "center", fontFamily: FONT_TEXT, fontSize: 56, lineHeight: 1.45, color: "#FFFFFF", opacity: k,
          transform: `translateY(${(1 - k) * 6}px)`,
          textShadow: "0 3px 10px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.6)", WebkitTextStroke: "0px",
        }}
      >
        {c.text}
      </div>
    </div>
  );
};

export const Video03: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{ background: "#1a120c" }}>
      {SHOTS.map(([id, a, push, pan, warm], i) => {
        const b = i + 1 < SHOTS.length ? SHOTS[i + 1][1] : DUR;
        const from = Math.round(a * FPS), len = Math.round(b * FPS) - from;
        return (
          <Sequence key={id} from={from} durationInFrames={len} layout="none">
            <Shot id={id} a={a} b={b} push={push} pan={pan} warm={warm} t={t} />
          </Sequence>
        );
      })}
      {/* 8-frame dip to black between the office and Mina's night, and back */}
      {[S(4) - 0.1, S(7) - 0.12].map((c) => {
        const d = Math.abs(t - c);
        return d < 0.27 ? <AbsoluteFill key={c} style={{ background: "#000", opacity: 1 - d / 0.27 }} /> : null;
      })}
      <Subs t={t} />
    </AbsoluteFill>
  );
};

export const V03Compositions: React.FC = () => (
  <Composition id="V03-Silent" component={Video03} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} />
);
