// V01 · «فقط یه ساعت دیگه» — a 15 s night reel in the lowpoly-dialogue-3d style.
// The boy keeps saying «one more hour»; the robot reminds him he said that three hours ago, and he falls asleep on its
// shoulder. H = the person, R = the robot. Word times are real (ElevenLabs takes → doc-build-vo → vo.json).
import { normalizeWords, makeTimeline } from "../styles/lowpoly-dialogue-3d/lib/words";
import type { Who } from "../styles/lowpoly-dialogue-3d/lib/perform";
import VO from "./vo.json";

export const FPS = 30;

export const LINES = [
  "فقط یه ساعت دیگه کار کنم، تمومه.",
  "اینو سه ساعت پیش هم گفتی.",
  "جدی؟ سه ساعت؟",
  "لپ‌تاپ رو ببند. فردا با هم تمومش می‌کنیم.",
];
/** who says each line */
export const SPEAKER: Who[] = ["H", "R", "H", "R"];

// vo.json words carry a 1-based `line`; the style's timeline uses a 0-based `si`
export const WORDS = normalizeWords(VO.words.map((x) => ({ si: x.line - 1, w: x.w, s: x.s, e: x.e })));
export const TL = makeTimeline(WORDS);
const { at, S, E } = TL;
export const DUR = 15;
export const FRAMES = Math.round(DUR * FPS);

/** Look frames (props { times }) */
export const LOOK = [
  0, 1.0, at(0, "کار") + 0.3, S(1) + 0.2, at(1, "سه") + 0.35, E(1) + 0.1, S(2) + 0.35, at(2, "ساعت") + 0.2,
  at(3, "ببند") + 0.25, at(3, "فردا") + 0.3, E(3) + 0.3, 13.4, DUR - 0.05,
].map((x) => +x.toFixed(3));
