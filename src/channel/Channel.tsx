// «کاروانسرا» channel art: avatar 800×800, banner 2560×1440 (text inside the 1546×423 safe area), and the V05 thumbnail.
import React from "react";
import { AbsoluteFill, Composition, Img, continueRender, delayRender, staticFile } from "remotion";

const BLACK = "ChBlack";
const NUM = "ChLalezar";
const useFonts = () => {
  const [h] = React.useState(() => delayRender("channel fonts"));
  React.useEffect(() => {
    Promise.all([
      new FontFace(BLACK, `url('${staticFile("fonts/Vazirmatn-Black.ttf")}') format('truetype')`).load(),
      new FontFace(NUM, `url('${staticFile("fonts/Lalezar-Regular.ttf")}') format('truetype')`).load(),
    ])
      .then((fs) => fs.forEach((f) => document.fonts.add(f)))
      .finally(() => continueRender(h));
  }, [h]);
};
const OUT = "0 0 2px #1b120c, 6px 7px 0 #1b120c, -3px -3px 0 #1b120c, 3px -3px 0 #1b120c, -3px 3px 0 #1b120c, 3px 3px 0 #1b120c";
const C = { red: "#9E2A22", deep: "#4A1F16", sand: "#E9C98B", gold: "#F2B640", cream: "#FBF1DC", ink: "#1B120C", yellow: "#F5C518" };

/** the caravanserai arch (iwan) with a hanging lamp and a small camel — the channel mark */
const Mark: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-150,170 L-150,-20 Q-150,-170 0,-200 Q150,-170 150,-20 L150,170 Z" fill={C.sand} stroke={C.ink} strokeWidth={10} />
    <path d="M-95,170 L-95,0 Q-95,-110 0,-132 Q95,-110 95,0 L95,170 Z" fill={C.deep} stroke={C.ink} strokeWidth={8} />
    {[-120, -60, 0, 60, 120].map((x) => <rect key={x} x={x - 9} y={-182 + Math.abs(x) * 0.42} width={18} height={18} transform={`rotate(45 ${x} ${-173 + Math.abs(x) * 0.42})`} fill={C.red} />)}
    <line x1={0} y1={-132} x2={0} y2={-70} stroke={C.gold} strokeWidth={5} />
    <path d="M-18,-70 L18,-70 L12,-36 L-12,-36 Z" fill={C.gold} stroke={C.ink} strokeWidth={5} />
    <circle cx={0} cy={-50} r={34} fill={C.gold} opacity={0.25} />
    {/* camel silhouette */}
    <g transform="translate(-6,110) scale(0.9)" fill={C.sand}>
      <path d="M-58,34 L-56,2 Q-60,-14 -40,-16 Q-20,-62 8,-18 Q24,-14 32,-28 L38,-58 Q42,-70 56,-66 L72,-60 Q78,-52 68,-50 L54,-50 L46,2 L46,34 L38,34 L36,8 L-30,8 L-34,34 L-42,34 L-45,8 L-50,8 L-50,34 Z" /><path d="M-56,-2 q-12,10 -8,24" fill="none" stroke={C.sand} strokeWidth={4} />
    </g>
  </g>
);

export const Avatar: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.red }}>
      <svg width={800} height={800} viewBox="-400 -400 800 800" style={{ position: "absolute" }}>
        <circle r={390} fill={C.red} />
        <circle r={340} fill="none" stroke={C.gold} strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" />
        <g transform="translate(0,-40)">
          <Mark s={1.18} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", direction: "rtl", fontFamily: NUM, fontSize: 112, color: C.cream, textShadow: `0 5px 0 ${C.ink}` }}>کاروانسرا</div>
    </AbsoluteFill>
  );
};

/** a strip of Persian tile diamonds */
const Tiles: React.FC<{ w: number; y: number }> = ({ w, y }) => (
  <g>
    <rect x={0} y={y} width={w} height={34} fill={C.deep} />
    {Array.from({ length: Math.ceil(w / 40) }, (_, i) => (
      <g key={i}>
        <rect x={i * 40 + 11} y={y + 6} width={18} height={18} transform={`rotate(45 ${i * 40 + 20} ${y + 15})`} fill={i % 2 ? "#2A8F9A" : C.gold} />
        <circle cx={i * 40 + 40} cy={y + 17} r={3.5} fill={C.cream} />
      </g>
    ))}
    <line x1={0} y1={y} x2={w} y2={y} stroke={C.gold} strokeWidth={3} />
    <line x1={0} y1={y + 34} x2={w} y2={y + 34} stroke={C.gold} strokeWidth={3} />
  </g>
);
export const Banner: React.FC = () => {
  useFonts();
  const PW = 1320, PH = 360; // panel well inside the 1546×423 all-devices safe area
  return (
    <AbsoluteFill style={{ background: C.deep }}>
      <Img src={staticFile("v05/f08.png")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(1.15) brightness(1.0)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(30,12,6,0.0) 30%, rgba(30,12,6,0.45) 100%)" }} />
      <div style={{ position: "absolute", left: (2560 - PW) / 2, top: (1440 - PH) / 2, width: PW, height: PH }}>
        <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
          <rect x={0} y={0} width={PW} height={PH} rx={28} fill="rgba(36,14,8,0.78)" stroke={C.gold} strokeWidth={5} />
          <g clipPath="inset(0 round 28px)">
            <Tiles w={PW} y={10} />
            <Tiles w={PW} y={PH - 44} />
          </g>
        </svg>
        <div style={{ position: "absolute", inset: "44px 60px", display: "flex", alignItems: "center", justifyContent: "center", gap: 46, direction: "rtl" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: NUM, fontSize: 176, lineHeight: 1.0, color: C.cream, textShadow: `0 7px 0 ${C.ink}` }}>کاروانسرا</div>
            <div style={{ fontFamily: BLACK, fontSize: 54, color: C.yellow, marginTop: 14, textShadow: `0 4px 0 ${C.ink}` }}>قصه‌های ایران، کارتونی و کوتاه</div>
          </div>
          <svg width={230} height={230} viewBox="-220 -230 440 440"><Mark /></svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Thumb05: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Img src={staticFile("v05/f06.png")} style={{ position: "absolute", width: 1600, height: 900, left: -60, top: -70, objectFit: "cover", filter: "saturate(1.15) contrast(1.08)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(270deg, rgba(20,8,4,0.0) 30%, rgba(20,8,4,0.0) 45%, rgba(20,8,4,0.75) 100%)" }} />
      <div style={{ position: "absolute", left: 40, top: 70, width: 560, direction: "rtl", textAlign: "center", fontFamily: BLACK, fontSize: 132, lineHeight: 1.15, color: "#fff", textShadow: OUT }}>
        چرا باید
        <br />
        <span style={{ color: C.yellow, fontSize: 168 }}>گفت؟</span>
      </div>
      <div style={{ position: "absolute", left: 60, top: 560, padding: "6px 22px", background: C.red, borderRadius: 14, direction: "rtl", fontFamily: BLACK, fontSize: 46, color: C.cream, boxShadow: `0 5px 0 ${C.ink}` }}>یعقوب لیث</div>
    </AbsoluteFill>
  );
};

/** the user's GPT thumbnail art + our Persian title (GPT can't letter Persian reliably) */
const ThumbGPT: React.FC<{ img: string; layout: "a" | "b" }> = ({ img, layout }) => {
  useFonts();
  const a = layout === "a";
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Img src={staticFile(img)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(1.12) contrast(1.06)" }} />
      <AbsoluteFill style={{ background: a ? "linear-gradient(90deg, rgba(10,8,30,0.72) 0%, rgba(10,8,30,0.35) 38%, rgba(10,8,30,0) 55%)" : "linear-gradient(180deg, rgba(10,8,30,0.7) 0%, rgba(10,8,30,0.2) 34%, rgba(10,8,30,0) 50%)" }} />
      {a ? (
        <div style={{ position: "absolute", left: 28, top: 36, width: 520, direction: "rtl", textAlign: "center", fontFamily: BLACK, lineHeight: 1.08, color: "#fff", textShadow: OUT }}>
          <div style={{ fontSize: 128 }}>چرا باید</div>
          <div style={{ fontSize: 176, color: C.yellow }}>گفت؟</div>
        </div>
      ) : (
        <div style={{ position: "absolute", left: 24, top: 18, width: 760, direction: "rtl", textAlign: "center", fontFamily: BLACK, fontSize: 112, color: "#fff", textShadow: OUT, whiteSpace: "nowrap" }}>
          چرا باید <span style={{ color: C.yellow }}>گفت؟</span>
        </div>
      )}
      <div style={{ position: "absolute", left: a ? 64 : 40, top: a ? 596 : 600, padding: "6px 24px", background: C.red, borderRadius: 14, direction: "rtl", fontFamily: BLACK, fontSize: 46, color: C.cream, boxShadow: `0 5px 0 ${C.ink}` }}>یعقوب لیث</div>
    </AbsoluteFill>
  );
};

export const ChannelCompositions: React.FC = () => (
  <>
    <Composition id="Channel-Avatar" component={Avatar} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="Channel-Banner" component={Banner} durationInFrames={1} fps={30} width={2560} height={1440} />
    <Composition id="V05-Thumb" component={Thumb05} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="V05-ThumbA" component={ThumbGPT} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{ img: "v05/thumb-a.png", layout: "a" as const }} />
    <Composition id="V05-ThumbB" component={ThumbGPT} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{ img: "v05/thumb-b.png", layout: "b" as const }} />
  </>
);
