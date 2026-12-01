// V02 · «روز اول» — the visual rules, in one place (every scene reads only these).
// Palette: near-black rooms, one cream figure, ONE accent (red) that belongs to the shadow and its words only.
// Forbidden: gradients for decoration, flashes, particles bursts, glow on white text, two things fighting for focus.
import { Easing } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DUR = 51;
export const FRAMES = DUR * FPS;

export const COL = {
  bg: "#121214",
  bg2: "#18181c",
  floor: "#3a3a42",
  line: "#4a4a54",
  dim: "#26262c",
  fig: "#ECE6D6",
  figBack: "#D2CBBA",
  figEdge: "#A39C8C",
  face: "#2A2A30",
  shadow: "#09090B",
  red: "#E0362C",
  white: "#EFEDE8",
  phone: "#7FB4FF",
  warm: "#FFC46B",
  blanket: "#3A4566",
};

export const FA_TEXT = FONT_TEXT; // Vazirmatn SemiBold: lines of the story
export const FA_BIG = FONT_NUM; // Lalezar: «روز ۱.», counts, the title

export const FLOOR = 1290; // the floor line in every room (y)

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0→1 between a and b, fast in, soft landing */
export const ramp = (t: number, a: number, b: number, e: (x: number) => number = Easing.out(Easing.cubic)) => e(clamp((t - a) / (b - a)));
export const io = (t: number, a: number, b: number) => ramp(t, a, b, Easing.inOut(Easing.cubic));
/** a short bump 0→1→0 that starts at a */
export const hit = (t: number, a: number, d = 0.25) => (t < a ? 0 : Math.max(0, 1 - (t - a) / d));
/** keys [[t, v], …] → value at t (each change eases in over d seconds) */
export const keys = (t: number, k: [number, number][], d = 0.4) => {
  let v = k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t < k[i][0]) break;
    v = lerp(v, k[i][1], ramp(t, k[i][0], k[i][0] + d));
  }
  return v;
};
const FAD = "۰۱۲۳۴۵۶۷۸۹";
export const fa = (s: string | number) => String(s).replace(/\d/g, (d) => FAD[+d]);
/** deterministic noise */
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
