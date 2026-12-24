import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ramp } from "../timeline";
import { world } from "../world";
import { assemble, type Assets } from "./assets";
import Backdrop from "./Backdrop";
import { Builder, metreUV } from "./builder";
import { live } from "./live";

const [X0, X1, TOP] = [1.14, 2.12, 2.32]; // opening in the front wall
const HINGE = [X1 - 0.055, 0.005, 3.6];
const PLATE_AT = [-0.355, 1.56, -0.056]; // on the leaf, measured from the hinge
/** Middle of the name plate while the door is closed. */
export const PLATE = HINGE.map((v, i) => v + PLATE_AT[i]);
const [PW, PH] = [0.5, 0.17];

/** Draws the name plate: white is polished brass, dark is cut into it. */
function makePlate() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = Math.round((1024 * PH) / PW);
  const c = canvas.getContext("2d")!;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "Georgia";
  const font = (px: number) => `400 ${px}px ${family}, Georgia, serif`;
  const { width: w, height: h } = canvas;

  const engrave = (text: string, y: number, size: number, alpha: number) => {
    c.font = font(size);
    const wide = c.measureText(text).width;
    if (wide > w * 0.84) c.font = font((size * w * 0.84) / wide);
    // a lit lower edge makes the letters look cut in
    c.fillStyle = `rgba(255, 244, 214, ${alpha * 0.8})`;
    c.fillText(text, w / 2, y + 3);
    c.fillStyle = `rgba(44, 28, 14, ${alpha})`;
    c.fillText(text, w / 2, y);
  };
  const draw = (name: string) => {
    c.fillStyle = "#dcb980";
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      c.fillStyle = `rgba(90, 58, 24, ${0.03 + 0.05 * Math.abs(Math.sin(y * 12.9898) * 43758.5453 % 1)})`;
      c.fillRect(0, y, w, 1);
    }
    c.strokeStyle = "rgba(60, 38, 18, 0.55)";
    c.lineWidth = 4;
    c.strokeRect(24, 24, w - 48, h - 48);
    c.textAlign = "center";
    c.textBaseline = "middle";
    engrave("The home of", h * 0.28, 44, 0.85);
    engrave(name || "Your name", h * 0.62, 136, name ? 1 : 0.28);
    map.needsUpdate = true;
  };
  return { map, draw, ready: document.fonts.load(font(100)) };
}

const amber = new THREE.Color(0xff7a00);
const green = new THREE.Color(0x10d95a);

export default function Door({ assets }: { assets: Assets }) {
  const root = useRef<THREE.Group>(null);
  const leaf = useRef<THREE.Group>(null);

  const s = useMemo(() => {
    const { lib } = assets;
    const one = { value: 1 };
    const wall = new THREE.Shape([[-4.5, 0], [X0, 0], [X0, TOP], [X1, TOP], [X1, 0], [4.5, 0], [4.5, 3.1], [-4.5, 3.1]].map(([x, y]) => new THREE.Vector2(x, y)));
    const wallGeo = new THREE.ExtrudeGeometry(wall, { depth: 0.2, bevelEnabled: false }).translate(0, 0, 3.5);

    const f = new Builder();
    f.box("walnut", [0.07, TOP + 0.03, 0.24], [X0 + 0.02, TOP / 2, 3.59], { r: 0.008, grain: "y" });
    f.box("walnut", [0.07, TOP + 0.03, 0.24], [X1 - 0.02, TOP / 2, 3.59], { r: 0.008, grain: "y" });
    f.box("walnut", [X1 - X0 + 0.03, 0.07, 0.24], [(X0 + X1) / 2, TOP - 0.02, 3.59], { r: 0.008 });
    f.box("stone", [X1 - X0 + 0.02, 0.02, 0.3], [(X0 + X1) / 2, 0.008, 3.62], { r: 0.006 });
    f.box("plaster", [X0 + 4.5, 0.12, 0.02], [(X0 - 4.5) / 2, 0.06, 3.49], { r: 0.006 });
    f.box("plaster", [4.5 - X1, 0.12, 0.02], [(X1 + 4.5) / 2, 0.06, 3.49], { r: 0.006 });
    f.box("claycloth", [0.86, 0.016, 0.5], [(X0 + X1) / 2, 0.012, 3.1], { r: 0.007 });
    // a rail with a coat hook and the spare keys, beside the door
    f.box("walnut", [0.5, 0.07, 0.022], [0.62, 1.62, 3.486], { r: 0.008 });
    for (const x of [0.45, 0.62, 0.79]) f.cyl("brass", 0.012, 0.05, [x, 1.61, 3.475], { rot: [-Math.PI / 2, 0, 0], seg: 14 });
    f.geo("brass", new THREE.TorusGeometry(0.022, 0.003, 8, 24), [0.62, 1.575, 3.44]);
    f.box("brass", [0.012, 0.055, 0.004], [0.612, 1.53, 3.44], { r: 0.002, rot: [0, 0, 0.12] });
    f.box("steel", [0.012, 0.055, 0.004], [0.63, 1.532, 3.446], { r: 0.002, rot: [0, 0, -0.16] });
    const frame = assemble(f.build(), lib, one);

    // leaf: hinge at x = 0, runs towards -x
    const w = X1 - X0 - 0.1;
    const d = new Builder();
    d.box("walnut", [w, TOP - 0.07, 0.05], [-w / 2, (TOP - 0.05) / 2 + 0.01, 0], { r: 0.006, grain: "y" });
    d.flutes("walnut", w * 0.56, TOP - 0.3, [-w * 0.4, 0.13, -0.025], { pitch: 0.05, depth: 0.014, rot: [0, Math.PI, 0] });
    d.box("black", [0.075, 0.3, 0.024], [-w + 0.085, 1.09, -0.036], { r: 0.012, c: 3 });
    d.box("brass", [0.15, 0.022, 0.022], [-w + 0.14, 1.0, -0.07], { r: 0.01, c: 3 });
    d.cyl("brass", 0.013, 0.04, [-w + 0.078, 1.0, -0.04], { rot: [-Math.PI / 2, 0, 0], seg: 14 });
    d.box("brass", [PW + 0.012, PH + 0.012, 0.016], [PLATE_AT[0], PLATE_AT[1], PLATE_AT[2] + 0.009], { r: 0.004 });
    const leafBody = assemble(d.build(), lib, one);
    const led = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: amber.clone(), emissiveIntensity: 1.7 });
    lib.all.push(led);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 10, 36), led);
    ring.position.set(-w + 0.085, 1.175, -0.05);
    leafBody.add(ring);

    // name plate, engraved while the visitor types
    const plate = makePlate();
    const face = new THREE.MeshStandardMaterial({ map: plate.map, metalness: 0.55, roughness: 0.42 });
    lib.all.push(face);
    const engraved = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), face);
    engraved.position.set(PLATE_AT[0], PLATE_AT[1], PLATE_AT[2]);
    engraved.rotation.y = Math.PI;
    engraved.receiveShadow = true;
    leafBody.add(engraved);

    // garden path outside
    const o = new Builder();
    for (let i = 0; i < 5; i++) o.box("stone", [0.95 + (i % 2) * 0.12, 0.05, 0.52], [1.6 + (i % 2 ? 0.07 : -0.05), -0.05, 4.25 + i * 0.72], { r: 0.022, rot: [0, (i % 2 ? 1 : -1) * 0.05, 0] });
    for (let i = 0; i < 4; i++)
      for (const x of [0.88, 2.3]) {
        o.cyl("black", 0.02, 0.3, [x, -0.07, 4.7 + i * 1.05], { seg: 12 });
        o.ball("bulb", 0.035, [x, 0.26, 4.7 + i * 1.05], { seg: 14 });
      }
    const path = assemble(o.build(), lib, one);
    const grass = lib.get("bag", one);
    grass.color.set(0x76854e);
    grass.normalScale.setScalar(3);
    const ground = metreUV(new THREE.PlaneGeometry(24, 9).rotateX(-Math.PI / 2).toNonIndexed()).translate(0, -0.07, 8.2);
    const plants = assets.pieces.find((p) => p.def.id === "plants")!;
    const shrubs = [
      { at: [4.15, -0.1, 9.6], ry: 0, s: 1 },
      { at: [-1.6, -0.1, 9.4], ry: 0, s: 1.1 },
    ].map(({ at, ry, s: k }) => {
      const g = assemble(plants.parts, lib, one);
      g.position.set(at[0], at[1], at[2]);
      g.rotation.y = ry;
      g.scale.setScalar(k);
      return g;
    });
    return { wallGeo, wall: lib.surface("wall"), frame, leafBody, led, path, grass, ground, shrubs, plate };
  }, [assets]);

  const shown = useRef<string | null>(null);
  useEffect(() => {
    let alive = true;
    s.plate.ready.catch(() => {}).then(() => alive && (shown.current = null));
    return () => {
      alive = false;
      s.plate.map.dispose();
    };
  }, [s]);

  useFrame(({ camera }) => {
    if (shown.current !== world.plate) s.plate.draw((shown.current = world.plate));
    const { story, door } = live;
    // the camera is already past this wall when it appears, so nobody sees it arrive
    root.current!.visible = story > 11 && camera.position.z < 3.3;
    leaf.current!.rotation.y = ramp(door, 0.32, 1) * 1.62;
    const unlocked = ramp(door, 0.08, 0.22);
    s.led.emissive.lerpColors(amber, green, unlocked);
  });

  return (
    <group ref={root} visible={false}>
      <mesh geometry={s.wallGeo} material={s.wall} receiveShadow />
      <primitive object={s.frame} dispose={null} />
      <group ref={leaf} position={HINGE as [number, number, number]}>
        <primitive object={s.leafBody} dispose={null} />
      </group>
      <primitive object={s.path} dispose={null} />
      <mesh geometry={s.ground} material={s.grass} />
      {s.shrubs.map((g, i) => (
        <primitive key={i} object={g} dispose={null} />
      ))}
      <Backdrop at={[1.6, 4, 12.6]} flip trees={1.15} />
    </group>
  );
}
