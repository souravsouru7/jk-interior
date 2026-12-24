import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { mix, ramp } from "../timeline";
import { assemble, type Assets } from "./assets";
import { Builder, metreUV } from "./builder";
import { live } from "./live";

const Z0 = 0.3; // left end of the panel as seen from the room
const W = 3;
const H = 3.1;
const FACE = 4.5; // finished wall surface
const ROWS = 60;

/** depth of the surface behind the finished face, thickness, share of the width it is peeled back to */
const LAYERS = [
  { depth: 0.055, thick: 0.05, to: 0.27, curl: 0.022, rough: 0.05, freq: 5 },
  { depth: 0.028, thick: 0.027, to: 0.51, curl: 0.034, rough: 0.035, freq: 3.4 },
  { depth: 0.0, thick: 0.028, to: 0.75, curl: 0.052, rough: 0.024, freq: 2.2 },
];
const BRICK = LAYERS[0].depth + LAYERS[0].thick;

/** Where each exposed layer sits, for the HTML labels (share of the width). */
const LABELS = [0.135, 0.39, 0.63, 0.875];

const wobble = (y: number, f: number, s: number) =>
  Math.sin(y * f + s) * 0.5 + Math.sin(y * f * 2.7 + s * 3.1) * 0.3 + Math.sin(y * f * 6.3 + s * 7.7) * 0.2;

function strip(cols: number) {
  const g = new THREE.BufferGeometry();
  const n = (cols + 1) * (ROWS + 1);
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  const idx: number[] = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = a + cols + 1;
      idx.push(a, a + 1, b + 1, a, b + 1, b);
    }
  g.setIndex(idx);
  return g;
}

/** Writes a strip whose cross-section at height y is given by `at(c, y)` → [along the wall, out of the wall, uv]. */
function shape(g: THREE.BufferGeometry, cols: number, at: (c: number, y: number) => readonly [number, number, number]) {
  const p = g.attributes.position as THREE.BufferAttribute;
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let r = 0; r <= ROWS; r++) {
    const y = (r / ROWS) * H;
    for (let c = 0; c <= cols; c++) {
      const [u, out, t] = at(c, y);
      const i = r * (cols + 1) + c;
      p.setXYZ(i, FACE - out, y, Z0 + u);
      uv.setXY(i, t, y);
    }
  }
  p.needsUpdate = uv.needsUpdate = true;
  g.computeVertexNormals();
}

const FLAT = 6;
const LIP = 2;
const CURL = 16;
const v = new THREE.Vector3();

export default function PeelWall({ assets }: { assets: Assets }) {
  const root = useRef<THREE.Group>(null);
  const last = useRef(-1);
  const { layers, services, brick, brickGeo } = useMemo(() => {
    const { lib } = assets;
    const one = { value: 1 };
    const grey = lib.get("bag", one);
    grey.color.set(0xb0a89c);
    grey.normalScale.setScalar(1.8);
    const putty = lib.get("plaster", one);
    putty.color.set(0xfffdf8);
    putty.normalScale.setScalar(0.35);
    const finish = lib.surface("wall");
    const mats = [grey, putty, finish];
    const curls = [0x9d958a, 0xf3eee4, 0xe9d8c0].map((c) => {
      const m = lib.get("plaster", one);
      m.color.set(c);
      m.side = THREE.DoubleSide;
      return m;
    });
    const layers = LAYERS.map((l, i) => ({
      ...l,
      flat: new THREE.Mesh(strip(FLAT), mats[i]),
      lip: new THREE.Mesh(strip(LIP), curls[i]),
      curlMesh: new THREE.Mesh(strip(CURL), curls[i]),
    }));
    layers.forEach((l) =>
      [l.flat, l.lip, l.curlMesh].forEach((m) => {
        m.frustumCulled = false;
        m.castShadow = m.receiveShadow = true;
      }),
    );

    const brick = new THREE.MeshStandardMaterial({ map: lib.tex.brick.map, normalMap: lib.tex.brick.normalMap, roughness: 0.95 });
    lib.all.push(brick);
    const brickGeo = metreUV(new THREE.BoxGeometry(4.8 - FACE - BRICK, H, W).toNonIndexed(), "z");

    // concealed conduit and a junction box, sitting inside the plaster depth
    const b = new Builder();
    const X = FACE + BRICK - 0.019;
    const pipe = (pts: [number, number][]) => b.tube("conduit", pts.map(([u, y]) => [X, y, Z0 + u] as [number, number, number]), 0.017, { seg: 60, radial: 12 });
    pipe([[0.33, 3.1], [0.33, 2.2], [0.33, 1.42]]);
    pipe([[0.52, 3.1], [0.52, 2.3], [0.5, 1.75], [0.43, 1.6], [0.43, 1.42]]);
    pipe([[0.48, 1.34], [0.8, 1.34], [1.3, 1.34], [2.6, 1.34]]);
    pipe([[0.38, 1.26], [0.38, 0.8], [0.38, 0.1]]);
    b.box("bucket", [0.03, 0.17, 0.2], [X, 1.34, Z0 + 0.38], { r: 0.006 });
    b.box("black", [0.004, 0.13, 0.16], [X - 0.015, 1.34, Z0 + 0.38], { r: 0.002 });
    (["wireRed", "wireBlue", "yellow"] as const).forEach((m, i) =>
      b.tube(m, [[X - 0.018, 1.4, Z0 + 0.33 + i * 0.03], [X - 0.026, 1.35, Z0 + 0.35 + i * 0.03], [X - 0.018, 1.29, Z0 + 0.36 + i * 0.03]], 0.004, { radial: 6 }),
    );
    for (const [u, y] of [[0.33, 2.6], [0.52, 2.6], [0.38, 0.6], [0.7, 1.34]]) b.box("steel", [0.012, 0.03, 0.06], [X - 0.014, y, Z0 + u], { r: 0.004 });
    const services = assemble(b.build(), lib, one);
    return { layers, services, brick, brickGeo };
  }, [assets]);

  useFrame(({ camera, size }) => {
    const { story } = live;
    const p = live.peel;
    if (Math.abs(p - last.current) > 0.0004) {
      last.current = p;
      layers.forEach((l, i) => {
        const top = -l.depth;
        const edge = (y: number) => Math.max(0, p * l.to * W + wobble(y, l.freq, i * 5 + p * 2) * l.rough * Math.min(1, p * 8));
        shape(l.flat.geometry, FLAT, (c, y) => {
          const u = mix(edge(y), W, c / FLAT);
          return [u, top, Z0 + u] as const;
        });
        // the broken edge, showing how thick the layer is
        shape(l.lip.geometry, LIP, (c, y) => [edge(y) - 0.004 + (c / LIP) * 0.004, top - l.thick * (1 - c / LIP), Z0 + (c / LIP) * l.thick] as const);
        // what has been peeled off rolls up along the edge
        const R = l.curl * Math.min(1, p * 5) * (0.8 + 0.5 * p);
        shape(l.curlMesh.geometry, CURL, (c, y) => {
          const t = 1 - c / CURL;
          const a = t * 4.9;
          const r = R * (1 - t * 0.42) * (1 + 0.16 * wobble(y, 4, i + 9));
          return [edge(y) - Math.sin(a) * r, top + R - Math.cos(a) * r + 0.0015, Z0 + a * r] as const;
        });
        l.curlMesh.visible = l.lip.visible = p > 0.004;
      });
    }

    // place the HTML labels under the layers
    const show = ramp(story, 5.85, 6.05) * (1 - ramp(story, 7.15, 7.5));
    for (let i = 0; i < LABELS.length; i++) {
      const el = document.getElementById(`layer-${i}`);
      if (!el) continue;
      const seen = i === 3 ? 1 : ramp(p, 0.22 + i * 0.05, 0.6);
      const alpha = show * seen;
      el.style.opacity = alpha.toFixed(3);
      if (alpha < 0.01) continue;
      const u = i === 0 ? LAYERS[0].to * p * 0.5 : i === 3 ? (LAYERS[2].to * p + 1) / 2 : ((LAYERS[i - 1].to + LAYERS[i].to) * p) / 2;
      v.set(FACE, size.width > size.height ? 0.74 : i % 2 ? 0.85 : 1.25, Z0 + u * W).project(camera);
      el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px) translateX(-50%)`;
    }
  });

  return (
    <group ref={root}>
      <mesh material={brick} geometry={brickGeo} position={[(FACE + BRICK + 4.8) / 2, H / 2, Z0 + W / 2]} receiveShadow castShadow />
      <primitive object={services} dispose={null} />
      {layers.map((l, i) => (
        <group key={i}>
          <primitive object={l.flat} dispose={null} />
          <primitive object={l.lip} dispose={null} />
          <primitive object={l.curlMesh} dispose={null} />
        </group>
      ))}
    </group>
  );
}
