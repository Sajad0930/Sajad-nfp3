// V01 · the 3D world (three.js) + Persian subtitles (DOM). Rendered silent; the mix is added by tools/finalize.mjs.
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { useDialogueFonts } from "../styles/lowpoly-dialogue-3d/lib/fonts";
import { Subs, subLines } from "../styles/lowpoly-dialogue-3d/lib/subs";
import { buildWorld } from "../styles/lowpoly-dialogue-3d/lib/world";
import { buildDirector, screenShotAt } from "./director";
import { FPS, FRAMES, LINES, LOOK, WORDS } from "./script";

const SUBS = subLines(LINES, WORDS);

const Stage: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera, size } = useThree();
  // rebuild only when the canvas size changes (an object dep here rebuilds every frame and leaks lights/textures)
  const D = useMemo(() => {
    scene.clear();
    const w = buildWorld(gl, scene, camera as THREE.PerspectiveCamera, size.width, size.height);
    return buildDirector(w, camera as THREE.PerspectiveCamera);
  }, [gl, scene, camera, size.width, size.height]);
  useLayoutEffect(() => {
    D.update(t);
  }, [t, D]);
  useFrame(() => D.render(), 1);
  return null;
};

type Props = { times?: number[] };
export const Video01: React.FC<Props> = ({ times }) => {
  const ready = useDialogueFonts();
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = times ? times[Math.min(frame, times.length - 1)] : frame / FPS;
  return (
    <AbsoluteFill style={{ background: "#04050d" }}>
      {ready && (
        <ThreeCanvas width={width} height={height} gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}>
          <Stage t={t} />
        </ThreeCanvas>
      )}
      {ready && <Subs t={t} lines={SUBS} plate={screenShotAt(t)} scale={width / 1080} />}
    </AbsoluteFill>
  );
};

export const V01Compositions: React.FC = () => (
  <>
    <Composition id="V01-Silent" component={Video01} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{} as Props} />
    <Composition
      id="V01-Look"
      component={Video01}
      durationInFrames={LOOK.length}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{ times: LOOK } as Props}
      calculateMetadata={({ props }: { props: Props }) => ({ durationInFrames: Math.max(1, props.times?.length ?? 1) })}
    />
  </>
);
