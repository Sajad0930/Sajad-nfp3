// V03 «پشتِ دیوار» · Painted Story (doc look), episode 1. Shots come from videos/03/shots-ep1.json (one painted still per
// beat, anchored on a line or a word of the narration clock); code graphics (G..) are drawn here. vo.json is the real narration (Behdad, ElevenLabs)
// until the real voice exists (tools/doc-build-vo.mjs rewrites it; every cut then moves onto the real words).
import React from "react";
import { Composition, staticFile } from "remotion";
import { makeClock, type VoJson } from "../styles/painted-story/lib/clock";
import { StoryFilm, partFrames, type Shot, type StoryProps, type StorySpec } from "../styles/painted-story/lib/film";
import { NIGHT_DOC, type Theme } from "../styles/painted-story/lib/theme";
import { TopChip, Mixed, RulesList } from "../styles/painted-story/lib/doc-cards";
import VO from "./vo.json";
import KNOCKS from "./knocks.json";
import HAVE from "./imgs.json";
import SHOTS_EP1 from "../../videos/03/shots-ep1.json";
import { G01, G02, G03, G04, G05, G06, G07, G08, G09, G10, G11, G12, G13, G14, TitleCard } from "./graphics";

const C = makeClock(VO as VoJson);
const { L, E, Wd } = C;
const FPS = 30;

type Row = { id: string; a: number | [number, string]; cam?: string; opt?: boolean; fx?: number | null; fxs?: string[] | null; cut?: string | null; punch?: number | [number, string] | null; code?: string };
const at = (a: number | [number, string]) => (typeof a === "number" ? L(a) : Wd(a[0], a[1]));

// code graphics: id → draw(t, t0, t1)
const DRAW: Record<string, Shot["draw"]> = {
  G01: (t, t0) => <G01 t={t} t0={t0} tRoof={Wd(13, "سقف")} tWind={Wd(14, "باد")} tSick={L(15)} />,
  G02: (t, t0) => <G02 t={t} t0={t0} tH={Wd(19, "ارتفاع")} tStep={Wd(20, "عقب")} tThree={Wd(20, "سه")} tCloud={L(21)} />,
  G03: (t, t0) => <G03 t={t} t0={t0} tA={Wd(36, "یکی")} tB={E(36) - 0.4} />,
  G04: (t, t0) => <G04 t={t} t0={t0} tOk={t0 + 1.2} tNo={t0 + 3.0} />,
  G05: (t, t0) => <G05 t={t} t0={t0} />,
  G06: (t, t0) => <G06 t={t} t0={t0} tSeven={E(71) + 0.4} per={1.15} tSchool={L(72)} tThree={L(73)} tTonight={L(74)} />,
  G07: (t, t0) => <G07 t={t} t0={t0} tEcho={L(85)} tMin={L(86)} tSeven={L(87)} tNorth={L(88)} />,
  G08: (t, t0) => <G08 t={t} t0={t0} tBend={L(91)} />,
  G09: (t, t0) => <G09 t={t} t0={t0} tBack={L(93)} tMin={L(94)} tSomeone={L(95)} />,
  G10: (t, t0) => <G10 t={t} t0={t0} tTenth={L(105)} tRain={L(106)} />,
  G11: (t, t0) => <G11 t={t} t0={t0} tIce={L(113)} />,
  G12: (t, t0) => <G12 t={t} t0={t0} tWater={L(126)} />,
  G13: (t, t0) => <G13 t={t} t0={t0} tFog={L(128)} tLedge={L(129)} tHide={L(130)} />,
  G14: (t, t0) => <G14 t={t} t0={t0} tLegs={L(153)} />,
};

const SHOTS: Shot[] = (SHOTS_EP1 as Row[])
  .filter((r) => !r.code || DRAW[r.id])
  .map((r) =>
    r.code
      ? { at: at(r.a), draw: DRAW[r.id], cut: "soft" as const }
      : {
          at: at(r.a), img: r.id, cam: (r.cam ?? "in") as Shot["cam"], opt: r.opt,
          fx: r.fx ?? undefined, fxs: (r.fxs ?? undefined) as Shot["fxs"], cut: (r.cut ?? undefined) as Shot["cut"],
          punch: r.punch ? at(r.punch) : undefined,
        },
  );
SHOTS.sort((a, b) => a.at - b.at);
// line 15 (the healthy market, s008) is still being drawn: until it exists the diagram stays and shows «0»
const HAS_MARKET = (HAVE as string[]).includes("s008");
if (!HAS_MARKET) SHOTS.splice(SHOTS.findIndex((s) => s.img === "s008"), 1);

// the film's palette: warm lamp ochre as the one accent on the dark doc frame
export const WALL_THEME: Theme = { ...NIGHT_DOC, accent: "#E3A14A", warm: "#F3E2C6", night: "rgba(14,18,30,0.5)", panel: "rgba(18,14,10,0.62)" };

const EP1_END = E(183) + 2.0;
const INTRO_END = E(18) + 3.4;
// preview 2: the market … the lamplighter (lines 15–36)
const PV2_START = L(15) - 1.0, PV2_END = E(36) + 1.5;

const overlay = (t: number) => (
  <>
    {/* the three rules, left over the window — the teacher and the board stay clear */}
    <div style={{ position: "absolute", left: 0, top: 0, width: 900, height: 1080 }}>
      <RulesList t={t} top={120} until={E(7) + 0.6} rules={[
        { at: L(5), text: "از دیوار بالا نرو" }, { at: L(6), text: "درباره‌ی دیوار سؤال نپرس" }, { at: L(7), text: "به دیوار نگاه نکن" },
      ]} />
    </div>
    <TopChip t={t} t0={Wd(11, "هفته")} hold={2.6}><Mixed s="1 نفس · 7 روز" size={34} /></TopChip>
    <TopChip t={t} t0={Wd(17, "سه")} hold={3}><Mixed s="3 روز · 100 سال" size={34} /></TopChip>
    {HAS_MARKET && <TopChip t={t} t0={Wd(15, "یک")} hold={3}><Mixed s="100 سال · 0 مریض" size={34} /></TopChip>}
    <TitleCard t={t} t0={E(18) + 0.15} hold={3.0} sub="قسمتِ اول" />
  </>
);

export const SPEC: StorySpec = {
  dur: EP1_END,
  shots: SHOTS,
  img: (id) => staticFile(`v03/img/${id}.jpg`),
  have: HAVE as string[],
  midBeat: C.midBeat,
  overlay,
  nightLift: [],
  endCard: { at: E(183) + 0.4, next: "قسمت بعد: صعودِ دوم" },
  series: "پشتِ دیوار",
  grain: 0.035,
  knocks: KNOCKS as number[],
};

export const LOOK_INTRO = [1.5, L(2) + 1.5, L(3) + 1.5, L(5) + 0.8, E(7) + 0.2, L(8) + 1.5, L(9) + 2, L(10) + 2, L(12) + 1.5, Wd(13, "سقف") + 1.2, Wd(14, "باد") + 2.2, L(15) + 1.5, L(16) + 1.2, L(17) + 2, L(18) + 1.5, E(18) + 1.6];

const Film: React.FC<StoryProps> = (p) => <StoryFilm spec={SPEC} theme={WALL_THEME} {...p} />;
const look = { calculateMetadata: ({ props }: { props: StoryProps }) => ({ durationInFrames: Math.max(1, props.times?.length ?? 1) }) };

export const V03Compositions: React.FC = () => (
  <>
    <Composition id="V03-P1" component={Film} durationInFrames={Math.ceil(EP1_END * FPS)} fps={FPS} width={1920} height={1080} defaultProps={{ audio: false } as StoryProps} />
    <Composition id="V03-Intro" component={Film} durationInFrames={partFrames(FPS, INTRO_END)} fps={FPS} width={1920} height={1080} defaultProps={{ audio: false, end: INTRO_END } as StoryProps} />
    <Composition id="V03-Pv2" component={Film} durationInFrames={partFrames(FPS, PV2_END, PV2_START)} fps={FPS} width={1920} height={1080} defaultProps={{ audio: false, start: PV2_START, end: PV2_END } as StoryProps} />
    <Composition id="V03-Look" component={Film} durationInFrames={LOOK_INTRO.length} fps={FPS} width={1920} height={1080} defaultProps={{ times: LOOK_INTRO } as StoryProps} {...look} />
  </>
);
