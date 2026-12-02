// V05 · «یعقوب لیث» — illustrated history explainer in the reference's style: one picture per beat with a slow camera
// move, a crumpled-paper title card, and short subtitle chunks at the top with the key word in yellow.
// Pictures: the user's GPT images (public/v05/fNN.png, prompts in videos/05/prompts.md); placeholders until then.
import React from "react";
import { AbsoluteFill, Composition, Img, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import VO from "./vo.json";

const FPS = 30;
const DUR = VO.total;
const FRAMES = Math.round(DUR * FPS);
const BLACK = "V05Black";

/** which file each shot has: "png" / "jpg" / "webp" / null (placeholder) */
export const SHOT_SRC: Record<string, "png" | "jpg" | "webp" | null> = {
  f01: "png", f02: "png", f03: "png", f04: "png", f05: "png", f06: "png", f07: "png", f08: "png",
};

type W = { w: string; s: number; e: number; line: number };
const WORDS = VO.words as W[];
const S = (n: number) => VO.segs.find((s) => s.n === n)!.start;
const at = (line: number, txt: string) => WORDS.find((w) => w.line === line && w.w.includes(txt))!.s;

// [id, start, zoom from→to, pan x px (over the shot), focus x/y (0..1)]
const CARD_A = VO.segs.find((s) => s.n === 1)!.end + 0.08;
const SHOTS: [string, number, [number, number], number, [number, number]][] = [
  ["f01", 0, [1.0, 1.12], -30, [0.33, 0.45]],
  ["card", CARD_A, [1, 1], 0, [0.5, 0.5]],
  ["f02", S(2) - 0.08, [1.12, 1.0], 20, [0.5, 0.5]],
  ["f03", S(3) - 0.08, [1.0, 1.1], 40, [0.25, 0.4]],
  ["f04", at(3, "بخش") - 0.15, [1.0, 1.16], 0, [0.75, 0.68]],
  ["f05", S(4) - 0.08, [1.0, 1.08], -30, [0.5, 0.5]],
  ["f06", S(5) - 0.1, [1.04, 1.16], 0, [0.55, 0.42]],
  ["f07", S(6) - 0.08, [1.0, 1.1], 20, [0.5, 0.12]],
  ["f08", S(7) - 0.08, [1.15, 1.0], 0, [0.4, 0.5]],
];
const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));

const Picture: React.FC<{ id: string; k: number; z: [number, number]; pan: number; focus: [number, number] }> = ({ id, k, z, pan, focus }) => {
  const zz = z[0] + (z[1] - z[0]) * ease(k);
  const src = SHOT_SRC[id];
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#2a241c" }}>
      <AbsoluteFill style={{ transform: `translateX(${pan * ease(k)}px) scale(${zz})`, transformOrigin: `${focus[0] * 100}% ${focus[1] * 100}%` }}>
        {src ? (
          <Img src={staticFile(`v05/${id}.${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #8a7656, #2a241c 75%)", alignItems: "center", justifyContent: "center" }}>
            <div style={{ color: "#ffffff66", fontSize: 120, fontFamily: "monospace" }}>{id}</div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** crumpled paper: a jittered grid of flat-shaded facets (each lit from the top-left by its own tilt) + fine grain */
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PAPER = (() => {
  const cols = 13, rows = 8, w = 1920 / cols, h = 1080 / rows;
  const P = (i: number, j: number): [number, number] => {
    const edge = i === 0 || j === 0 || i === cols || j === rows;
    return [i * w + (edge ? 0 : (rnd(i * 31 + j * 7) - 0.5) * w * 0.8), j * h + (edge ? 0 : (rnd(i * 17 + j * 13 + 5) - 0.5) * h * 0.8)];
  };
  const tris: { d: string; g: number }[] = [];
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
      const flip = rnd(i * 5 + j * 11) > 0.5;
      const t1 = flip ? [a, b, c] : [a, b, d], t2 = flip ? [a, c, d] : [b, c, d];
      for (const [k, t] of [t1, t2].entries()) {
        const g = 0.84 + rnd(i * 97 + j * 53 + k * 7) * 0.14;
        tris.push({ d: `M${t.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" L")} Z`, g });
      }
    }
  return tris;
})();
const Paper: React.FC = () => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    <filter id="grain5">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} />
      <feColorMatrix values="0 0 0 0 0.4  0 0 0 0 0.4  0 0 0 0 0.4  0 0 0 0.35 0" />
    </filter>
    {PAPER.map((t, i) => {
      const v = Math.round(255 * t.g);
      return <path key={i} d={t.d} fill={`rgb(${v},${v - 2},${v - 6})`} stroke={`rgb(${v},${v - 2},${v - 6})`} strokeWidth={1} />;
    })}
    {PAPER.filter((_, i) => i % 3 === 0).map((t, i) => (
      <path key={`c${i}`} d={t.d} fill="none" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={1.2} />
    ))}
    <rect width={1920} height={1080} filter="url(#grain5)" opacity={0.5} />
  </svg>
);
const Big: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ direction: "rtl", fontFamily: BLACK, fontSize: 118, color: "#FFFFFF", WebkitTextStroke: "0px", textShadow: "0 0 2px #1b1b1b, 5px 6px 0 #1b1b1b, -2px -2px 0 #1b1b1b, 2px -2px 0 #1b1b1b, -2px 2px 0 #1b1b1b, 2px 2px 0 #1b1b1b" }}>{children}</div>
);
const Card: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.min(1, (t - CARD_A) / 0.18);
  return (
    <AbsoluteFill>
      <Paper />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${1.25 - 0.25 * k})`, opacity: k }}>
        <Big>
          مسگری که <span style={{ color: "#F5C518" }}>پادشاه</span> شد
        </Big>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// subtitles: ≤ 4 words at a time, at the top, the key word in yellow
const KEY = ["مسگر", "سیستان", "فارسی", "یعقوب", "لیث", "عیار", "فرمانده", "ایران", "عربی", "نمی‌فهمم", "صدا"];
const CHUNKS = (() => {
  const out: { ws: W[]; a: number; b: number }[] = [];
  const byLine = new Map<number, W[]>();
  WORDS.forEach((w) => byLine.set(w.line, [...(byLine.get(w.line) ?? []), w]));
  for (const line of byLine.values()) {
    // phrases first (break after «،» «.» «؟» «:»), then ≤ 4 words each
    const phrases: W[][] = [[]];
    line.forEach((w) => { phrases[phrases.length - 1].push(w); if (/[،.؟:]$/.test(w.w)) phrases.push([]); });
    for (const ws of phrases.filter((p) => p.length)) {
      const n = Math.ceil(ws.length / 4), per = Math.ceil(ws.length / n);
      for (let i = 0; i < ws.length; i += per) {
        const c = ws.slice(i, i + per);
        out.push({ ws: c, a: c[0].s - 0.04, b: c[c.length - 1].e + 0.12 });
      }
    }
  }
  out.sort((x, y) => x.a - y.a);
  for (let i = 0; i < out.length - 1; i++) out[i].b = Math.min(out[i].b + 0.2, out[i + 1].a - 0.02);
  return out;
})();
const Subs: React.FC<{ t: number }> = ({ t }) => {
  if (t >= CARD_A && t < S(2) - 0.08) return null;
  const c = CHUNKS.find((x) => t >= x.a && t < x.b);
  if (!c) return null;
  const k = Math.min(1, (t - c.a) / 0.1);
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top: 34, display: "flex", justifyContent: "center", opacity: k, transform: `scale(${0.92 + 0.08 * k})` }}>
      <div style={{ direction: "rtl", fontFamily: BLACK, fontSize: 60, color: "#fff", textShadow: "0 0 2px #111, 3px 4px 0 #111, -2px -2px 0 #111, 2px -2px 0 #111, -2px 2px 0 #111, 2px 2px 0 #111", whiteSpace: "nowrap" }}>
        {c.ws.map((w, i) => (
          <span key={i} style={{ color: KEY.some((k) => w.w.includes(k)) ? "#F5C518" : "#fff" }}>
            {w.w.replace(/[،.؟:]$/, "")}
            {i < c.ws.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

const useFont = () => {
  const [h] = React.useState(() => delayRender("V05 font"));
  React.useEffect(() => {
    new FontFace(BLACK, `url('${staticFile("fonts/Vazirmatn-Black.ttf")}') format('truetype')`)
      .load()
      .then((f) => document.fonts.add(f))
      .finally(() => continueRender(h));
  }, [h]);
};

export const Video05: React.FC = () => {
  useFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map(([id, a, z, pan, focus], i) => {
        const b = i + 1 < SHOTS.length ? SHOTS[i + 1][1] : DUR;
        const from = Math.round(a * FPS), len = Math.max(1, Math.round(b * FPS) - from);
        return (
          <Sequence key={id} from={from} durationInFrames={len} layout="none">
            {id === "card" ? <Card t={t} /> : <Picture id={id} k={(t - a) / (b - a)} z={z} pan={pan} focus={focus} />}
          </Sequence>
        );
      })}
      <Subs t={t} />
      {t > DUR - 0.5 && <AbsoluteFill style={{ background: "#000", opacity: (t - (DUR - 0.5)) / 0.5 }} />}
    </AbsoluteFill>
  );
};

// ───────────────────────────── vertical Short (9:16): each 16:9 picture shown full height, the camera slides
// across it from cx0 to cx1 (centre of view, as a fraction of the picture's width)
const IMG_W = (1920 * 1672) / 941; // picture width when its height fills 1920
const VSHOTS: Record<string, [number, number, number]> = {
  // id: [cx0, cx1, zoom]
  f01: [0.3, 0.35, 1.05], f02: [0.4, 0.52, 1.0], f03: [0.2, 0.46, 1.0], f04: [0.55, 0.8, 1.0],
  f05: [0.27, 0.76, 1.0], f06: [0.42, 0.56, 1.06], f07: [0.38, 0.44, 1.04], f08: [0.22, 0.56, 1.0],
};
const VPicture: React.FC<{ id: string; k: number }> = ({ id, k }) => {
  const [c0, c1, z] = VSHOTS[id];
  const c = c0 + (c1 - c0) * ease(k);
  const left = 540 - c * IMG_W;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#2a241c" }}>
      <Img src={staticFile(`v05/${id}.png`)} style={{ position: "absolute", maxWidth: "none", maxHeight: "none", height: 1920, width: IMG_W, left: Math.min(0, Math.max(1080 - IMG_W, left)), top: 0, transform: `scale(${1 + (z - 1) * ease(k)})`, transformOrigin: "50% 45%" }} />
    </AbsoluteFill>
  );
};
const VCard: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.min(1, (t - CARD_A) / 0.18);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="420 0 1080 1080" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
        {PAPER.map((tr, i) => {
          const v = Math.round(255 * tr.g);
          return <path key={i} d={tr.d} fill={`rgb(${v},${v - 2},${v - 6})`} stroke={`rgb(${v},${v - 2},${v - 6})`} strokeWidth={1} />;
        })}
      </svg>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${1.25 - 0.25 * k})`, opacity: k }}>
        <div style={{ direction: "rtl", textAlign: "center", fontFamily: BLACK, fontSize: 128, lineHeight: 1.25, color: "#FFFFFF", textShadow: "0 0 2px #1b1b1b, 5px 6px 0 #1b1b1b, -2px -2px 0 #1b1b1b, 2px -2px 0 #1b1b1b, -2px 2px 0 #1b1b1b, 2px 2px 0 #1b1b1b" }}>
          مسگری که
          <br />
          <span style={{ color: "#F5C518" }}>پادشاه</span> شد
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const VSubs: React.FC<{ t: number }> = ({ t }) => {
  if (t >= CARD_A && t < S(2) - 0.08) return null;
  const c = CHUNKS.find((x) => t >= x.a && t < x.b);
  if (!c) return null;
  const k = Math.min(1, (t - c.a) / 0.1);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1240, display: "flex", justifyContent: "center", opacity: k, transform: `scale(${0.92 + 0.08 * k})` }}>
      <div style={{ direction: "rtl", textAlign: "center", fontFamily: BLACK, fontSize: 76, lineHeight: 1.3, color: "#fff", textShadow: "0 0 2px #111, 4px 5px 0 #111, -2px -2px 0 #111, 2px -2px 0 #111, -2px 2px 0 #111, 2px 2px 0 #111" }}>
        {c.ws.map((w, i) => (
          <span key={i} style={{ color: KEY.some((kk) => w.w.includes(kk)) ? "#F5C518" : "#fff" }}>
            {w.w.replace(/[،.؟:]$/, "")}
            {i < c.ws.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};
export const Short05: React.FC = () => {
  useFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map(([id, a], i) => {
        const b = i + 1 < SHOTS.length ? SHOTS[i + 1][1] : DUR;
        const from = Math.round(a * FPS), len = Math.max(1, Math.round(b * FPS) - from);
        return (
          <Sequence key={id} from={from} durationInFrames={len} layout="none">
            {id === "card" ? <VCard t={t} /> : <VPicture id={id} k={(t - a) / (b - a)} />}
          </Sequence>
        );
      })}
      <VSubs t={t} />
      {t > DUR - 0.5 && <AbsoluteFill style={{ background: "#000", opacity: (t - (DUR - 0.5)) / 0.5 }} />}
    </AbsoluteFill>
  );
};

export const V05Compositions: React.FC = () => (
  <>
    <Composition id="V05-Silent" component={Video05} durationInFrames={FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="V05-Short" component={Short05} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} />
  </>
);
