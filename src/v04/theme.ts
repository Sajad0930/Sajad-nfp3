// V04 · «آرش» — flat-graphic hand-drawn fable (from the user's reference: bold flat colour fields, paper grain,
// 12 fps "on twos", wordless, a story frieze and illuminated text cards). Our own story: Arash the Archer (Persian legend).
// Rules: flat fills only (no decorative gradients except skies made of flat bands), one light direction per scene,
// silhouettes for the hero, everything moves on 12 fps steps, cuts on the score's bars (100 BPM, a bar = 2.4 s).
export const FPS = 24;
export const W = 1920;
export const H = 1080;
export const DUR = 60;
export const FRAMES = DUR * FPS;

/** the score's bars (s) — measured with tools/beat-map.mjs */
export const BAR = [0, 2.4, 4.8, 7.2, 9.61, 12.04, 14.45, 16.85, 19.26, 21.63, 24.0, 26.4, 28.8, 31.2, 33.6, 36.01, 38.4, 40.81, 43.2, 45.6, 48.01, 50.42, 52.81, 55.2, 57.65];
export const RELEASE = 28.25; // the score's big swell: the arrow leaves the bow

export const C = {
  cyan: "#4FE3D6",
  sky: "#5FB8F0",
  blue: "#3A49E0",
  deep: "#2A23B8",
  violet: "#1E1460",
  night: "#120B2E",
  ink: "#1A0F24",
  cream: "#F1E6C8",
  paper: "#EADBB5",
  brown: "#5A3A22",
  red: "#B8262B",
  ochre: "#D9A23A",
  gold: "#E8C25A",
  green: "#6CC04A",
  grass: "#3E8F3A",
  snow: "#EAF4FF",
  sun: "#FFE9A8",
  orange: "#F08A3C",
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const sm = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
export const ramp = (t: number, a: number, b: number) => sm((t - a) / (b - a));
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** hand-drawn time: 12 steps a second */
export const q12 = (t: number) => Math.floor(t * 12 + 1e-6) / 12;
export const NASTALIQ = "V04Nastaliq";
