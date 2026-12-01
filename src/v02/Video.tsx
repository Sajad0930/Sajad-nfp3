// V02 · «روز اول» — motivational stickman reel, 9:16, 51 s, music + effects, no narration.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Composition, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { CLOCK_FONT } from "./props";
import { sceneAt } from "./scenes";
import { COL, FPS, FRAMES } from "./theme";

const useClockFont = () => {
  const [handle] = useState(() => delayRender("V02 clock font"));
  useEffect(() => {
    const f = new FontFace(CLOCK_FONT, `url('${staticFile("fonts/ChakraPetch-SemiBold.ttf")}') format('truetype')`);
    f.load()
      .then((ff) => document.fonts.add(ff))
      .finally(() => continueRender(handle));
  }, [handle]);
};

type Props = { times?: number[] };
export const Video02: React.FC<Props> = ({ times }) => {
  useClockFont();
  const frame = useCurrentFrame();
  const t = times ? times[Math.min(frame, times.length - 1)] : frame / FPS;
  const Scene = sceneAt(t);
  return (
    <AbsoluteFill style={{ background: COL.bg, overflow: "hidden" }}>
      <Scene t={t} />
    </AbsoluteFill>
  );
};

export const LOOK = [0.5, 2.6, 4.7, 5.3, 6.6, 9.0, 10.6, 13.0, 14.8, 16.7, 17.3, 18.6, 21.4, 22.8, 25.5, 28.5, 31.0, 33.0, 34.5, 35.6, 36.8, 37.9, 39.5, 40.5, 43.5, 45.2, 46.6, 49.5];

export const V02Compositions: React.FC = () => (
  <>
    <Composition id="V02-Silent" component={Video02} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{} as Props} />
    <Composition
      id="V02-Look"
      component={Video02}
      durationInFrames={LOOK.length}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{ times: LOOK } as Props}
      calculateMetadata={({ props }: { props: Props }) => ({ durationInFrames: Math.max(1, props.times?.length ?? 1) })}
    />
  </>
);
