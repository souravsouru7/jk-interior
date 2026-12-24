import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { floorGrid, ramp } from "../timeline";
import type { Assets } from "./assets";
import Backdrop from "./Backdrop";
import { metreUV } from "./builder";
import { blob } from "./Furniture";
import { live } from "./live";

export const ARCHES = [-2.4, 0, 2.4];
const [AW, SILL, SPRING] = [0.75, 0.32, 1.85]; // half width, sill height, where the arch begins

function arch(path: THREE.Path, cx: number, grow = 0) {
  const w = AW + grow;
  path.moveTo(cx - w, SILL - grow);
  path.lineTo(cx + w, SILL - grow);
  path.lineTo(cx + w, SPRING);
  path.absarc(cx, SPRING, w, 0, Math.PI, false);
  path.lineTo(cx - w, SILL - grow);
}

const slab = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, grain: "x" | "y" | "z" = "x") => {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).toNonIndexed();
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return metreUV(g, grain);
};

const plane = (z0: number, z1: number, y: number, down: boolean, grain: "x" | "z") => {
  const g = new THREE.PlaneGeometry(9, z1 - z0).rotateX(down ? Math.PI / 2 : -Math.PI / 2).toNonIndexed();
  g.translate(0, y, (z0 + z1) / 2);
  return metreUV(g, grain);
};

function useRoom(assets: Assets) {
  return useMemo(() => {
    const { lib } = assets;
    const near = { value: 1 };
    const mats = {
      floor: lib.surface("floor"),
      wall: lib.surface("wall"),
      ceiling: lib.surface("ceiling"),
      floorNear: lib.surface("floor", near),
      wallNear: lib.surface("wall", near),
      ceilingNear: lib.surface("ceiling", near),
    };
    mats.ceiling.shadowSide = THREE.DoubleSide;
    mats.wall.shadowSide = THREE.DoubleSide;

    const back = new THREE.Shape([new THREE.Vector2(-4.8, 0), new THREE.Vector2(4.8, 0), new THREE.Vector2(4.8, 3.1), new THREE.Vector2(-4.8, 3.1)]);
    for (const cx of ARCHES) {
      const hole = new THREE.Path();
      arch(hole, cx);
      back.holes.push(hole);
    }
    const backGeo = new THREE.ExtrudeGeometry(back, { depth: 0.3, bevelEnabled: false, curveSegments: 40 });
    backGeo.translate(0, 0, -3.8);

    const frame = new THREE.Shape();
    arch(frame, 0, -0.005);
    const inner = new THREE.Path();
    arch(inner, 0, -0.055);
    frame.holes.push(inner);
    const frameGeo = new THREE.ExtrudeGeometry(frame, { depth: 0.05, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 40 });

    const g = {
      back: backGeo,
      frame: frameGeo,
      left: slab(-4.8, -4.5, 0, 3.1, -3.5, 3.5),
      rightA: slab(4.5, 4.8, 0, 3.1, -3.5, 0.3),
      rightSkin: slab(4.8, 4.812, 0, 3.1, 0.3, 3.3),
      rightCap: slab(4.49, 4.812, 3.1, 3.106, 0.3, 3.3),
      rightB: slab(4.5, 4.8, 0, 3.1, 3.3, 3.5),
      floor: plane(-3.5, 3.5, 0, false, "z"),
      ceiling: plane(-3.8, 3.5, 3.1, true, "x"),
      // the room carries on towards the camera so tall screens never see an edge
      floorNear: plane(3.5, 11, 0, false, "z"),
      ceilingNear: plane(3.5, 11, 3.1, true, "x"),
      leftNear: slab(-4.8, -4.5, 0, 3.1, 3.5, 11),
      rightNear: slab(4.5, 4.8, 0, 3.1, 3.5, 11),
      base: slab(-4.8, 4.8, -0.16, -0.004, -3.8, 3.7),
      lowA: slab(-4.8, 1.1, 0, 0.93, 3.5, 3.7),
      lowB: slab(2.15, 4.8, 0, 0.93, 3.5, 3.7),
    };
    return { mats, g, near };
  }, [assets]);
}

function EdgeShade() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: `varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          varying vec2 vP;
          void main() {
            float d = min(4.5 - abs(vP.x), 3.5 - vP.y);
            float a = exp(-d * 5.0) * 0.42 + exp(-d * 1.4) * 0.12;
            gl_FragColor = vec4(0.1, 0.06, 0.04, a);
          }`,
      }),
    [],
  );
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.003} material={mat}>
      <planeGeometry args={[9, 7]} />
    </mesh>
  );
}

function Grid() {
  const ref = useRef<THREE.LineSegments>(null);
  const geo = useMemo(() => {
    const v: number[] = [];
    for (let x = -4.5; x <= 4.501; x += 0.5) v.push(x, 0, -3.5, x, 0, 3.5);
    for (let z = -3.5; z <= 3.501; z += 0.5) v.push(-4.5, 0, z, 4.5, 0, z);
    return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  }, []);
  useFrame(() => {
    const o = floorGrid(live.story);
    ref.current!.visible = o > 0.004;
    (ref.current!.material as THREE.LineBasicMaterial).opacity = o * 0.4;
  });
  return (
    <lineSegments ref={ref} geometry={geo} position-y={0.008}>
      <lineBasicMaterial color="#8C6446" transparent />
    </lineSegments>
  );
}

export default function Room({ assets }: { assets: Assets }) {
  const { mats, g, near } = useRoom(assets);
  const nearRef = useRef<THREE.Group>(null);
  const low = useRef<THREE.Group>(null);
  const outside = useRef<THREE.Group>(null);
  const ground = useMemo(() => {
    const b = blob(9.6, 7.5, 0.34, 1.3);
    b.mesh.position.set(0.15, -0.165, 0.2);
    return b;
  }, []);
  const fade = useMemo(() => ({ value: 1 }), []);
  const extra = useMemo(
    () => ({ frame: assets.lib.get("black", fade), sill: assets.lib.get("stone", fade), base: assets.lib.get("bag", fade) }),
    [assets, fade],
  );

  useFrame(({ camera }) => {
    const { story, model } = live;
    // near part of the room: gone in the model view and once the camera turns to the door
    near.value = 1 - ramp(model, 0, 0.35);
    const indoors = story > 11 && camera.position.z < 3.3;
    nearRef.current!.visible = near.value > 0.01 && !indoors;
    low.current!.visible = model > 0.01;
    low.current!.scale.y = Math.max(0.001, model);
    ground.uAlpha.value = model;
    ground.mesh.visible = model > 0.01;
    outside.current!.visible = model < 0.75;
  });

  return (
    <group>
      <mesh geometry={g.back} material={mats.wall} castShadow receiveShadow />
      <mesh geometry={g.left} material={mats.wall} castShadow receiveShadow />
      <mesh geometry={g.rightA} material={mats.wall} castShadow receiveShadow />
      <mesh geometry={g.rightB} material={mats.wall} castShadow receiveShadow />
      <mesh geometry={g.rightSkin} material={mats.wall} />
      <mesh geometry={g.rightCap} material={mats.wall} />
      <mesh geometry={g.floor} material={mats.floor} receiveShadow />
      <mesh geometry={g.ceiling} material={mats.ceiling} castShadow receiveShadow />
      <mesh geometry={g.base} material={extra.base} />
      <group ref={nearRef}>
        <mesh geometry={g.floorNear} material={mats.floorNear} receiveShadow />
        <mesh geometry={g.ceilingNear} material={mats.ceilingNear} />
        <mesh geometry={g.leftNear} material={mats.wallNear} />
        <mesh geometry={g.rightNear} material={mats.wallNear} />
      </group>
      <group ref={low}>
        <mesh geometry={g.lowA} material={mats.wall} receiveShadow />
        <mesh geometry={g.lowB} material={mats.wall} receiveShadow />
      </group>
      <primitive object={ground.mesh} dispose={null} />
      {ARCHES.map((cx) => (
        <group key={cx} position={[cx, 0, -3.72]}>
          <mesh geometry={g.frame} material={extra.frame} castShadow />
          <mesh material={extra.frame} position={[0, (SILL + SPRING + AW) / 2, 0.02]} castShadow>
            <boxGeometry args={[0.028, SPRING + AW - SILL - 0.04, 0.03]} />
          </mesh>
          <mesh material={extra.frame} position={[0, SPRING, 0.02]} castShadow>
            <boxGeometry args={[AW * 2 - 0.06, 0.028, 0.03]} />
          </mesh>
          <mesh material={extra.sill} position={[0, SILL - 0.012, 0.16]} castShadow receiveShadow>
            <boxGeometry args={[AW * 2 + 0.14, 0.045, 0.36]} />
          </mesh>
        </group>
      ))}
      <EdgeShade />
      <Grid />
      <group ref={outside}>
        <Backdrop at={[0, 3.2, -13]} />
      </group>
    </group>
  );
}
