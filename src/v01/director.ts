// V01 · direction (data only): shots, the two performances cued on words, the robot's moods and the laptop screen.
import * as THREE from "three";
import { steps } from "../styles/lowpoly-dialogue-3d/lib/keys";
import {
  applyCamera, applyHuman, applyRobot, HUMAN_REST, makeVoice, moodAt, ROBOT_REST, sample, shotIndex,
  type HumanPose, type Mood, type RobotPose, type Shot, type Tracks,
} from "../styles/lowpoly-dialogue-3d/lib/perform";
import { drawScreen, type ScreenState } from "../styles/lowpoly-dialogue-3d/lib/screen";
import { hit, ramp } from "../styles/lowpoly-dialogue-3d/lib/theme";
import type { World } from "../styles/lowpoly-dialogue-3d/lib/world";
import { DUR, SPEAKER, TL, WORDS } from "./script";

const { at, S, E } = TL;

const T_WORK = at(0, "کار"); // cut to his face, eyes still on the screen
const T_THREE = at(1, "سه"); // the robot's face becomes an alarm clock «03:12»
const T_CLOSE = at(3, "ببند"); // the robot points at the lid, the screen dims
const T_TOMORROW = at(3, "فردا"); // arm around him, he starts to lean on its shoulder
const T_END = E(3);
const T_PULL = T_END + 0.35; // the pull-back to the window and the city

// people sit at x −0.37 (H) and +0.37 (R) on the lid's top edge, heads ≈ 0.8
export const SHOTS: Shot[] = [
  // wide establishing, slow push — «فقط یه ساعت دیگه…»
  { a: 0, p0: [1.5, 0.74, 3.4], p1: [1.2, 0.72, 3.05], t0: [-0.12, 0.6, 0], t1: [-0.08, 0.62, 0], fov: [34, 34], focus: "H", bokeh: 7, range: 0.5 },
  // man close, still working — «…کار کنم، تمومه»
  { a: T_WORK - 0.1, p0: [0.8, 0.86, 2.25], p1: [0.66, 0.86, 2.05], t0: [-0.37, 0.8, 0], t1: [-0.37, 0.81, 0], fov: [30, 30], focus: "H", bokeh: 9, range: 0.35 },
  // robot close — «اینو سه ساعت پیش هم گفتی» (alarm-clock face)
  { a: S(1) - 0.18, p0: [-0.12, 0.9, 2.35], p1: [-0.02, 0.9, 2.15], t0: [0.37, 0.8, 0], t1: [0.37, 0.8, 0], fov: [30, 30], focus: "R", bokeh: 9, range: 0.35 },
  // man medium, caught out — «جدی؟ سه ساعت؟»
  { a: S(2) - 0.12, p0: [0.72, 0.86, 2.4], p1: [0.62, 0.86, 2.2], t0: [-0.37, 0.8, 0], t1: [-0.37, 0.81, 0], fov: [31, 31], focus: "H", bokeh: 8, range: 0.4 },
  // two-shot front — «لپ‌تاپ رو ببند. فردا با هم…»
  { a: S(3) - 0.12, p0: [0.0, 0.86, 4.3], p1: [0.06, 0.85, 3.85], t0: [0, 0.84, 0], t1: [0.01, 0.84, 0], fov: [32, 32], focus: [[0.37, 0.8, 0], [-0.37, 0.8, 0]], bokeh: 5, range: 0.8 },
  // asleep on the robot's shoulder — the long pull back to the window, the desk and the city
  { a: T_PULL, p0: [0.14, 0.8, 2.9], p1: [0.25, 1.5, 11.0], t0: [0.02, 0.68, 0], t1: [0, -0.9, 0], fov: [34, 42], focus: [0, 0.5, 0], bokeh: 5, range: 1.4 },
];
/** is the shot at t a laptop-screen shot? (the subtitles get a plate there) */
export const screenShotAt = (t: number) => !!SHOTS[shotIndex(SHOTS, t)].scr;

// ───────────────────────────── the man (yaw + = towards the robot, pitch + = down; arms: pitch, out, bend)
const H: Tracks<HumanPose> = {
  // eyes on the work, then turns to the robot on «گفتی», back to it after the shock
  hy: steps(0.12, [[at(1, "گفتی"), 0.4], [S(2), 0.3], [at(2, "ساعت"), 0.45], [T_TOMORROW, 0.5]]),
  hp: steps(0.42, [[at(1, "گفتی"), 0.06], [S(2), -0.06], [at(2, "ساعت"), 0.02], [T_CLOSE, 0.08], [T_TOMORROW + 0.3, 0.12]]),
  hr: steps(0, [[T_TOMORROW + 0.3, 0.25], [T_END + 0.3, 0.38]]),
  lean: steps(0.14, [[at(1, "گفتی"), 0.02], [S(2), -0.08], [at(2, "ساعت"), 0.0], [T_END + 0.4, 0.06]]),
  roll: steps(0, [[T_TOMORROW + 0.2, 0], [T_END + 0.4, 0.2]], 0.9),
  twist: steps(0.08, [[S(2), 0.18], [T_TOMORROW, 0.2]]),
  // right arm: a little «one more» gesture on «ساعت», both palms up on «سه ساعت؟»
  rp: steps(-0.28, [[at(0, "ساعت") - 0.1, 0.9], [at(0, "تمومه"), -0.28], [at(2, "ساعت") - 0.15, 0.95], [E(2) + 0.35, -0.28]]),
  ro: steps(0.34, [[at(0, "ساعت") - 0.1, 0.3], [at(0, "تمومه"), 0.34], [at(2, "ساعت") - 0.15, 0.25], [E(2) + 0.35, 0.34]]),
  rb: steps(0.12, [[at(0, "ساعت") - 0.1, 1.2], [at(0, "تمومه"), 0.12], [at(2, "ساعت") - 0.15, 1.4], [E(2) + 0.35, 0.12]]),
  lp: steps(-0.28, [[at(2, "ساعت") - 0.15, 0.95], [E(2) + 0.35, -0.28]]),
  lo: steps(0.34, [[at(2, "ساعت") - 0.15, 0.25], [E(2) + 0.35, 0.34]]),
  lb: steps(0.12, [[at(2, "ساعت") - 0.15, 1.4], [E(2) + 0.35, 0.12]]),
  brow: steps(0.1, [[S(2), 0.8], [E(2) + 0.3, 0.2], [T_TOMORROW, 0]]),
  worry: steps(0.3, [[S(1), 0.15], [S(2) + 0.3, 0.6], [T_CLOSE, 0.3], [T_TOMORROW, 0]]),
  sleep: steps(0, [[T_TOMORROW + 0.4, 0.5], [T_END + 0.6, 1]], 0.8),
};

// ───────────────────────────── the robot (yaw − = towards the man)
const R: Tracks<RobotPose> = {
  hy: steps(-0.5, [[S(1), -0.55], [S(2), -0.5], [S(3), -0.55], [T_END + 0.6, -0.1]]),
  hp: steps(0.08, [[S(1), 0.04], [T_THREE, -0.02], [S(2), 0.06], [T_CLOSE, 0.12], [T_TOMORROW, 0.2], [T_END + 0.6, 0.45]]),
  hr: steps(0, [[S(1), -0.12], [S(2), 0.1], [S(3), 0], [T_TOMORROW, -0.12]]),
  lean: steps(0.02, [[S(1), 0.06], [S(2), 0.0], [T_TOMORROW, 0.08], [T_END + 0.6, 0.14]]),
  twist: steps(-0.15, [[S(1), -0.22], [S(3), -0.22], [T_END + 0.6, -0.04]]),
  // right arm: points at the lid on «ببند»
  rp: steps(0.62, [[T_CLOSE - 0.15, 1.35], [T_TOMORROW, 0.62]]),
  ro: steps(0.06, [[T_CLOSE - 0.15, 0.5], [T_TOMORROW, 0.06]]),
  rb: steps(0.18, [[T_CLOSE - 0.15, 0.9], [T_TOMORROW, 0.18]]),
  // left arm (next to him): around his shoulders from «فردا»
  lp: steps(0.62, [[T_TOMORROW - 0.2, 0.12]]),
  lo: steps(0.06, [[T_TOMORROW - 0.2, 0.62]]),
  lb: steps(0.18, [[T_TOMORROW - 0.2, 0.25]]),
  shake: steps(0, [[at(1, "گفتی"), 0.6], [E(1) + 0.2, 0]], 0.2),
  lookX: steps(-0.5, [[S(1), -0.6], [T_THREE, 0], [E(1) + 0.15, -0.55], [T_TOMORROW, -0.6], [T_END + 0.5, 0]]),
  lookY: steps(0.1, [[S(1), 0], [T_CLOSE, 0.3], [T_TOMORROW, 0.35]]),
};
const MOODS: [number, Mood][] = [
  [0, "neutral"], [0.9, "think"], [S(1), "curious"], [T_THREE, "alarm"], [E(1) + 0.15, "happy"], [S(2) + 0.2, "curious"],
  [E(2) + 0.1, "happy"], [S(3), "soft"], [T_TOMORROW, "heart"], [T_END + 0.2, "soft"],
];

const screenAt = (t: number): ScreenState => ({
  slide: 0,
  practice: 0,
  ready: 0,
  level: 0,
  timer: 0,
  dim: 0.85 * ramp(t, T_CLOSE, T_END + 0.6),
  twinkle: 0.4,
});

export function buildDirector(w: World, camera: THREE.PerspectiveCamera) {
  const voice = makeVoice(WORDS, (si) => SPEAKER[si]);
  const update = (t: number) => {
    const vH = voice(t, "H"), vR = voice(t, "R");
    drawScreen(w.screen.ctx, t, screenAt(t));
    const off = ramp(t, T_CLOSE + 0.3, T_END + 1.2);
    if (off > 0) {
      w.screen.ctx.fillStyle = `rgba(1,2,6,${0.8 * off})`;
      w.screen.ctx.fillRect(0, 0, w.screen.ctx.canvas.width, w.screen.ctx.canvas.height);
    }
    w.screen.tex.needsUpdate = true;
    applyHuman(w, t, sample(HUMAN_REST, H, t), vH);
    const rp = sample(ROBOT_REST, R, t);
    rp.glow = 0.45 * hit(t, T_TOMORROW, 0.6) + 0.25 * hit(t, T_THREE, 0.4);
    applyRobot(w, t, rp, vR, moodAt(MOODS, t), "03:12");
    const dim = ramp(t, T_CLOSE, T_END + 0.6);
    w.scrLight.intensity = 2.0 * (1 - 0.8 * dim) + 0.6 * rp.glow;
    w.bloom.intensity = 0.85 + 0.9 * rp.glow;
    // whose line is it now (two-shots focus on the speaker)
    let li = 0;
    for (let i = 0; i < SPEAKER.length; i++) if (t >= S(i) - 0.1) li = i;
    applyCamera(w, camera, SHOTS, t, DUR, { talking: SPEAKER[li], jolt: 0.01 * hit(t, T_THREE, 0.18) });
  };
  return { update, render: w.render };
}
