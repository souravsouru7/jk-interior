import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { live } from "./live";

/** The world outside: sky with soft trees, following the time of day. */
export default function Backdrop({ at, flip = false, trees = 1 }: { at: [number, number, number]; flip?: boolean; trees?: number }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTop: { value: new THREE.Color() },
          uLow: { value: new THREE.Color() },
          uSun: { value: new THREE.Color() },
          uDay: { value: 1 },
          uTrees: { value: trees },
          uSunX: { value: 0 },
          uSunY: { value: 0.5 },
        },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          uniform vec3 uTop, uLow, uSun;
          uniform float uDay, uTrees, uSunX, uSunY;
          float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float n(vec2 p) {
            vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
            return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y);
          }
          float fbm(vec2 p) { return n(p) * 0.5 + n(p * 2.1 + 3.0) * 0.3 + n(p * 4.3 + 7.0) * 0.2; }
          void main() {
            vec2 p = vUv * vec2(30.0, 14.0);
            vec3 c = mix(uLow, uTop, smoothstep(0.28, 0.95, vUv.y));
            float cloud = smoothstep(0.48, 0.8, fbm(p * vec2(0.22, 0.55)));
            c = mix(c, uLow * 1.12 + 0.02, cloud * 0.45);
            c += uSun * 0.5 * exp(-length((p - vec2(uSunX, uSunY)) * vec2(0.16, 0.22)));
            // three soft rows of trees, hazier the further away they are
            for (int i = 0; i < 3; i++) {
              float k = float(i);
              float line = (5.7 - k * 0.8) * uTrees + fbm(vec2(p.x * (0.42 + k * 0.2) + k * 9.0, k)) * (2.2 + k * 0.5) - 0.8;
              float m = smoothstep(0.55 - k * 0.1, -0.35, p.y - line - (fbm(p * 1.7 + k * 5.0) - 0.5) * 1.1);
              float leaf = fbm(p * (1.5 + k) + k * 11.0);
              vec3 g = mix(vec3(0.13, 0.17, 0.085), vec3(0.36, 0.42, 0.2), leaf) * (0.05 + uDay) * mix(vec3(1.0), uLow * 1.3, 0.45);
              c = mix(c, mix(g, uLow, 0.42 - k * 0.19), m);
            }
            gl_FragColor = vec4(c * (0.3 + uDay * 0.75), 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    [trees],
  );
  useFrame(() => {
    const { light, sunDir } = live;
    const u = mat.uniforms;
    u.uTop.value.setRGB(...(light.skyTop as [number, number, number]));
    u.uLow.value.setRGB(...(light.skyLow as [number, number, number]));
    u.uSun.value.setRGB(...(light.sun as [number, number, number])).multiplyScalar(Math.min(1, light.sunI / 5));
    u.uDay.value = Math.max(flip ? 0.42 : 0, Math.min(1, light.fillI / 1.1));
    u.uSunX.value = 15 + sunDir.x * 14;
    u.uSunY.value = 5 + sunDir.y * 9;
  });
  return (
    <mesh position={at} rotation-y={flip ? Math.PI : 0} material={mat}>
      <planeGeometry args={[34, 15]} />
    </mesh>
  );
}
