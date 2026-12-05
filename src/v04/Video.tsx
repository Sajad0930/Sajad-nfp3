// V04 · «آرش» — wordless 60 s fable, 1920×1080, 24 fps rendered, animated on 12 fps steps.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Composition, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { sceneAt } from "./scenes";
import { FPS, FRAMES, NASTALIQ, q12 } from "./theme";

const useNastaliq = () => {
  const [h] = useState(() => delayRender("V04 nastaliq"));
  useEffect(() => {
    new FontFace(NASTALIQ, `url('${staticFile("fonts/NotoNastaliqUrdu.ttf")}') format('truetype')`)
      .load()
      .then((f) => document.fonts.add(f))
      .finally(() => continueRender(h));
  }, [h]);
};

/** paper grain over everything (static, like the printed texture of the reference) */
const Grain: React.FC = () => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.22 }}>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={4} />
      <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0.9 0" />
    </filter>
    <rect width={1920} height={1080} filter="url(#grain)" />
  </svg>
);

type Props = { times?: number[] };
export const Video04: React.FC<Props> = ({ times }) => {
  useNastaliq();
  const frame = useCurrentFrame();
  const t = q12(times ? times[Math.min(frame, times.length - 1)] : frame / FPS);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {sceneAt(t)}
      <Grain />
    </AbsoluteFill>
  );
};

export const LOOK04 = [0.5, 3.5, 5.5, 9.0, 11.5, 14.0, 16.4, 18.5, 21.0, 22.5, 25.0, 27.4, 28.5, 29.5, 30.6, 32.4, 35.5, 39.4, 42.5, 46.0, 47.6, 48.2, 49.5, 52.3, 54.0, 57.5];

export const V04Compositions: React.FC = () => (
  <>
    <Composition id="V04-Silent" component={Video04} durationInFrames={FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{} as Props} />
    <Composition
      id="V04-Look"
      component={Video04}
      durationInFrames={LOOK04.length}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{ times: LOOK04 } as Props}
      calculateMetadata={({ props }: { props: Props }) => ({ durationInFrames: Math.max(1, props.times?.length ?? 1) })}
    />
  </>
);
