import { Environment, useEnvironment } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { clamp, mix, ramp } from "../timeline";
import type { Assets } from "./assets";
import { rng } from "./builder";
import { live } from "./live";
import { ARCHES } from "./Room";

const HDRI = "/hdri/apartment.exr";
useEnvironment.preload({ files: HDRI });

const warm = new THREE.Color(0xffc083);
const bounce = new THREE.Color(0xeed9c0);

export function Lights({ assets, phone }: { assets: Assets; phone: boolean }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const pend = useRef<THREE.PointLight>(null);
  const cove = useRef<THREE.PointLight>(null);
  const niche = useRef<THREE.PointLight>(null);
  const rover = useRef<THREE.SpotLight>(null);
  const shadowState = useRef(NaN);
  const skip = useRef(false);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    const s = sun.current!;
    s.shadow.mapSize.setScalar(phone ? 1024 : 1536);
    Object.assign(s.shadow.camera, { left: -7.5, right: 7.5, top: 6.5, bottom: -6.5, near: 1, far: 32 });
    s.shadow.camera.updateProjectionMatrix();
    s.shadow.bias = -0.0004;
    s.shadow.normalBias = 0.025;
    s.shadow.radius = 4;
    scene.add(s.target);
    const r = rover.current!;
    scene.add(r.target);
    return () => {
      scene.remove(s.target, r.target);
    };
  }, [phone, scene]);

  useFrame(({ gl }) => {
    const { light, lamps, model, sunDir, story } = live;
    const s = sun.current!;
    // redraw shadows only while the sun or something in the room is moving, and then every other frame
    const moving = Object.values(live.extras).reduce((a, b) => a + b, 0);
    const acting = story < 1.3 || (story > 3 && story < 5.7);
    const state = sunDir.x * 3 + sunDir.y * 5 + (acting ? story * 7 : 0) + live.door + live.peel + moving * 11;
    gl.shadowMap.autoUpdate = false;
    skip.current = !skip.current;
    if (!(Math.abs(state - shadowState.current) < 1e-4) && !skip.current) {
      shadowState.current = state;
      gl.shadowMap.needsUpdate = true;
    }
    s.position.copy(sunDir).multiplyScalar(16);
    s.color.setRGB(...(light.sun as [number, number, number]));
    s.intensity = light.sunI;
    const h = hemi.current!;
    h.color.setRGB(...(light.fill as [number, number, number]));
    // light bounced up from the floor keeps the ceiling bright
    h.groundColor.copy(h.color).multiply(bounce);
    // the open model gets studio light so it reads at any hour
    h.intensity = light.fillI + model * Math.max(0, 1.15 - light.fillI);
    scene.environmentIntensity = light.env * 0.85 + model * 0.05;
    gl.toneMappingExposure = light.exposure;

    lamp.current!.intensity = lamps * 9;
    // the pendant light follows the camera to the front door, where the pendants are out of view
    const hall = ramp(story, 11.45, 11.95);
    if (story > 11.45) pend.current!.position.set(0.7, 2.3, 1.7);
    else pend.current!.position.set(-2.35, 1.75, -0.8);
    pend.current!.intensity = story > 11.45 ? hall * mix(4, 9, lamps) : lamps * 12 * (1 - ramp(story, 11.2, 11.44));
    cove.current!.intensity = lamps * 9;
    niche.current!.intensity = lamps * 2.2;
    for (const g of assets.lib.glows) g.mat.emissiveIntensity = g.full * (0.04 + 0.96 * lamps);

    // one travelling spotlight: grazes the peeled wall, then spills in through the door
    const r = rover.current!;
    const peel = ramp(story, 5.5, 6) * (1 - ramp(story, 7.2, 7.8));
    if (story < 9) {
      r.position.set(1.7, 2.7, 0.1);
      r.target.position.set(4.6, 1.35, 2);
      r.color.set(0xfff4e8);
      r.intensity = peel * 34;
    } else {
      r.position.set(1.0, 3.4, 7.2);
      r.target.position.set(1.7, 0, 2.2);
      r.color.setRGB(...(light.sun as [number, number, number])).lerp(warm, lamps);
      r.intensity = live.door * (30 + light.sunI * 24);
    }
  });

  return (
    <>
      <directionalLight ref={sun} castShadow />
      <hemisphereLight ref={hemi} />
      <pointLight ref={lamp} position={[2.05, 1.5, -1.55]} color={warm} distance={7} decay={2} intensity={0} />
      <pointLight ref={pend} position={[-2.35, 1.75, -0.8]} color={warm} distance={7} decay={2} intensity={0} />
      <pointLight ref={cove} position={[0.4, 2, -0.8]} color={warm} distance={10} decay={1.6} intensity={0} />
      <pointLight ref={niche} position={[4.05, 1.55, -1.45]} color={warm} distance={3} decay={2} intensity={0} />
      <spotLight ref={rover} angle={0.72} penumbra={1} distance={14} decay={1.6} intensity={0} />
      <Environment files={HDRI} />
    </>
  );
}

/** Warm wash on the walls under the cornice. */
export function CoveWash() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uI: { value: 0 } },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `varying vec2 vUv; uniform float uI; void main() { gl_FragColor = vec4(vec3(1.0, 0.58, 0.24) * pow(vUv.y, 3.0) * uI, 1.0); }`,
      }),
    [],
  );
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    mat.uniforms.uI.value = live.lamps * 0.5;
    ref.current!.visible = live.lamps > 0.01;
  });
  const H = 1.5;
  return (
    <group ref={ref}>
      <mesh material={mat} position={[0, 2.95 - H / 2, -3.497]}><planeGeometry args={[9, H]} /></mesh>
      <mesh material={mat} position={[-4.497, 2.95 - H / 2, 0]} rotation-y={Math.PI / 2}><planeGeometry args={[7, H]} /></mesh>
      <mesh material={mat} position={[4.497, 2.95 - H / 2, 0]} rotation-y={-Math.PI / 2}><planeGeometry args={[7, H]} /></mesh>
    </group>
  );
}

/** Sunbeams: soft slices of each window pushed along the light. */
export function Beams({ slices }: { slices: number }) {
  const { mesh, mat } = useMemo(() => {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uDir: { value: new THREE.Vector3() }, uCol: { value: new THREE.Color() }, uN: { value: slices } },
      vertexShader: /* glsl */ `
        attribute vec2 slot; uniform vec3 uDir; varying vec2 vP; varying float vT;
        void main() {
          vP = position.xy; vT = slot.y;
          vec3 p = vec3(position.x + slot.x, position.y, -3.5) - uDir * slot.y * 5.2;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uCol; uniform float uN; varying vec2 vP; varying float vT;
        void main() {
          float d = vP.y > 1.85 ? length(vP - vec2(0.0, 1.85)) - 0.75 : max(abs(vP.x) - 0.75, 0.32 - vP.y);
          float soft = 0.05 + vT * 0.3;
          float a = 1.0 - smoothstep(-soft, soft * 0.6, d);
          float bar = 1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.05 + vT * 0.12, abs(vP.x)));
          gl_FragColor = vec4(uCol * a * bar * pow(1.0 - vT, 1.4) / uN, 1.0);
        }`,
    });
    const base = new THREE.PlaneGeometry(2.4, 3.1).translate(0, 1.4, 0);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = base.index;
    geo.setAttribute("position", base.attributes.position);
    const slot = new Float32Array(ARCHES.length * slices * 2);
    let k = 0;
    for (let i = 0; i < slices; i++)
      for (const cx of ARCHES) {
        slot[k++] = cx;
        slot[k++] = (i + 0.5) / slices;
      }
    geo.setAttribute("slot", new THREE.InstancedBufferAttribute(slot, 2));
    geo.instanceCount = ARCHES.length * slices;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 5;
    return { mesh, mat };
  }, [slices]);
  useFrame(() => {
    const { light, sunDir, story, model } = live;
    mat.uniforms.uDir.value.copy(sunDir);
    // thick with dust at first, then a clean, golden trace
    const dusty = mix(1.9, 0.85, ramp(story, 0.25, 0.9));
    const k = clamp(light.sunI / 5) * dusty * (1 - model) * (1 - ramp(story, 5.3, 5.8) + ramp(story, 8.4, 8.9));
    mat.uniforms.uCol.value.setRGB(...(light.sun as [number, number, number])).multiplyScalar(k);
    mesh.visible = k > 0.01;
  });
  return <primitive object={mesh} />;
}

export function Dust({ count }: { count: number }) {
  const { points, mat } = useMemo(() => {
    const r = rng(101);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos.set([(r() - 0.5) * 7.5, 0.1 + r() * 2.8, -3.2 + r() * 7], i * 3);
      seed[i] = r();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uCol: { value: new THREE.Color() }, uSize: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute float seed; uniform float uTime, uSize; varying float vA;
        void main() {
          vec3 p = position;
          float t = uTime * (0.12 + seed * 0.12) + seed * 40.0;
          p += vec3(sin(t * 1.1), sin(t * 0.7 + 2.0) * 0.8, cos(t * 0.9)) * 0.28;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * (0.6 + seed) / max(0.6, -mv.z);
          vA = (0.35 + 0.65 * sin(t * 2.0 + seed * 9.0) * 0.5 + 0.3) * smoothstep(0.4, 1.4, -mv.z);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uCol; varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          gl_FragColor = vec4(uCol * vA * smoothstep(1.0, 0.0, d), 1.0);
        }`,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.renderOrder = 6;
    return { points, mat };
  }, [count]);
  useFrame(({ gl, size }) => {
    const { light, story, model, time } = live;
    const k = clamp(light.sunI / 5, 0.08, 1) * mix(0.75, 0.3, ramp(story, 0.3, 0.9)) * (1 - model);
    mat.uniforms.uTime.value = time;
    mat.uniforms.uSize.value = size.height * gl.getPixelRatio() * 0.017;
    mat.uniforms.uCol.value.setRGB(...(light.sun as [number, number, number])).multiplyScalar(k);
    points.visible = k > 0.01;
  });
  return <primitive object={points} />;
}
