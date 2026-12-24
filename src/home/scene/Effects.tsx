import { Bloom, DepthOfField, EffectComposer, N8AO, Noise, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, ToneMappingMode, type DepthOfFieldEffect, type EffectComposer as Composer } from "postprocessing";
import { memo, useEffect, useRef } from "react";
import { mix, ramp } from "../timeline";
import { live } from "./live";

/** Kept apart from the rest of the scene: every new render of this part rebuilds the effects. */
export default memo(function Effects({ phone, rich }: { phone: boolean; rich: boolean }) {
  const dof = useRef<DepthOfFieldEffect>(null);
  const composer = useRef<Composer>(null);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);
  // the composer follows the size of the canvas by itself, but not its resolution
  useEffect(() => composer.current?.setSize(size.width, size.height), [dpr, size, rich]);

  useFrame(({ camera }) => {
    if (!dof.current) return;
    const { story, model } = live;
    dof.current.cocMaterial.focusDistance = camera.position.distanceTo(live.look);
    // gentle everywhere, a little stronger when the hero settles on the sofa and at the door
    const close = ramp(story, 0.8, 1) * (1 - ramp(story, 1.1, 1.6)) + ramp(story, 11.9, 12.3);
    dof.current.cocMaterial.focusRange = mix(6, 3.6, close) + model * 14;
    dof.current.bokehScale = mix(1.1, 2.4, close) * (1 - model);
  });

  const look = [
    <Bloom key="b" mipmapBlur intensity={0.5} luminanceThreshold={1.35} luminanceSmoothing={0.5} radius={0.72} resolutionScale={phone || !rich ? 0.5 : 1} />,
    <ToneMapping key="t" mode={ToneMappingMode.ACES_FILMIC} />,
    <Vignette key="v" offset={0.28} darkness={0.38} />,
    <Noise key="n" blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.055} />,
  ];

  return rich ? (
    <EffectComposer ref={composer} multisampling={0}>
      <N8AO halfRes quality="performance" aoRadius={0.4} distanceFalloff={0.5} intensity={1.7} color="#2a1a10" />
      <DepthOfField ref={dof} bokehScale={1.2} resolutionScale={0.6} />
      <>{look}</>
      <SMAA />
    </EffectComposer>
  ) : (
    <EffectComposer ref={composer} multisampling={0}>
      <>{look}</>
      <SMAA />
    </EffectComposer>
  );
});
