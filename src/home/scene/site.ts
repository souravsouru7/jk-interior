import * as THREE from "three";
import { Builder, rng, type Part } from "./builder";

/** One thing on the building site. Weight 0 (light, leaves first) to 1 (heavy, leaves last). */
export type MessDef = {
  at: [number, number, number];
  ry?: number;
  weight: number;
  /** Which side of the camera it passes. */
  side: -1 | 1;
  hangs?: boolean;
  /** Footprint for the soft contact shadow. */
  foot?: [number, number];
  build: () => Part[];
};

const carton = (w: number, h: number, d: number, open = false) => () => {
  const b = new Builder();
  b.box("cardboard", [w, h, d], [0, h / 2, 0], { r: 0.008 });
  b.box("tape", [0.055, 0.003, d + 0.004], [0, h + 0.001, 0], { r: 0.001 });
  b.box("tape", [0.055, h * 0.3, 0.003], [0, h * 0.85, d / 2 + 0.001], { r: 0.001 });
  if (open)
    for (const s of [-1, 1]) b.box("cardboard", [w * 0.48, 0.006, d], [s * w * 0.68, h + 0.07, 0], { r: 0.002, rot: [0, 0, s * 0.42] });
  return b.build();
};

const bags = (n: number, seed: number) => () => {
  const b = new Builder();
  const r = rng(seed);
  for (let i = 0; i < n; i++)
    b.box("bag", [0.62, 0.15, 0.4], [(r() - 0.5) * 0.08, 0.075 + i * 0.128, (r() - 0.5) * 0.06], { r: 0.06, c: 4, m: 6, puff: 0.022, rot: [0, (r() - 0.5) * 0.35, 0] });
  return b.build();
};

const tiles = (n: number, seed: number) => () => {
  const b = new Builder();
  const r = rng(seed);
  for (let i = 0; i < n; i++) b.box("tile", [0.6, 0.018, 0.6], [(r() - 0.5) * 0.02, 0.009 + i * 0.021, (r() - 0.5) * 0.02], { r: 0.002, c: 1, rot: [0, (r() - 0.5) * 0.05, 0] });
  return b.build();
};

const bucket = (mat: "bucket" | "yellow" | "black", paint?: "claycloth" | "plaster") => () => {
  const b = new Builder();
  b.lathe(mat, [[0, 0], [0.12, 0], [0.128, 0.01], [0.15, 0.27], [0.158, 0.275], [0.158, 0.295], [0.146, 0.295], [0.126, 0.03], [0, 0.028]], [0, 0, 0], { seg: 36 });
  if (paint) b.cyl(paint, 0.139, 0.01, [0, 0.21, 0], { seg: 30 });
  b.tube("steel", [[-0.155, 0.27, 0], [-0.13, 0.16, 0.13], [0, 0.09, 0.19], [0.13, 0.16, 0.13], [0.155, 0.27, 0]], 0.004, { radial: 5 });
  return b.build();
};

/** Plywood leaning on a wall: hinge at the floor, top against the wall behind it. */
const sheet = (w: number, h: number, lean: number) => () => {
  const b = new Builder();
  b.box("ply", [w, h, 0.018], [0, (h / 2) * Math.cos(lean), (-h / 2) * Math.sin(lean)], { r: 0.002, c: 1, grain: "y", rot: [-lean, 0, 0] });
  return b.build();
};

const ladder = () => {
  const b = new Builder();
  const H = 2.15;
  const leg = (s: number, tilt: number, z: number) =>
    b.box("yellow", [0.06, H, 0.024], [s * 0.24, (H / 2) * Math.cos(tilt), z], { r: 0.006, rot: [tilt, 0, s * 0.05] });
  for (const s of [-1, 1]) {
    leg(s, -0.22, 0.24);
    leg(s, 0.24, -0.26);
  }
  for (let i = 1; i < 8; i++) {
    const y = i * 0.27;
    b.box("steel", [0.52 - i * 0.012, 0.022, 0.085], [0, y, 0.475 - y * 0.224], { r: 0.005 });
    if (i % 2) b.box("yellow", [0.52, 0.03, 0.02], [0, y, -0.52 + y * 0.245], { r: 0.005 });
  }
  b.box("black", [0.5, 0.05, 0.2], [0, H - 0.03, -0.01], { r: 0.012 });
  return b.build();
};

const pipes = () => {
  const b = new Builder();
  const r = rng(12);
  for (let i = 0; i < 7; i++) {
    const row = i < 4 ? 0 : 1;
    const x = (row ? i - 5 : i - 1.5) * 0.043 + (r() - 0.5) * 0.02;
    b.cyl(i % 3 === 2 ? "bucket" : "conduit", 0.019, 2.2, [x, 0.02 + row * 0.036, -1.1 + r() * 0.12], { rot: [Math.PI / 2, 0, (r() - 0.5) * 0.05], seg: 14, bevel: 0.002 });
  }
  return b.build();
};

const coil = () => {
  const b = new Builder();
  const pts: [number, number, number][] = [];
  const r = rng(6);
  for (let i = 0; i < 90; i++) {
    const a = i * 0.52;
    const R = 0.2 + (r() - 0.5) * 0.04;
    pts.push([Math.cos(a) * R, 0.014 + (i / 90) * 0.085 + r() * 0.012, Math.sin(a) * R]);
  }
  pts.push([0.34, 0.03, 0.2], [0.52, 0.012, 0.12], [0.62, 0.012, 0.3]);
  b.tube("wireRed", pts, 0.0075, { seg: 420, radial: 6 });
  return b.build();
};

const wires = (seed: number) => () => {
  const b = new Builder();
  const r = rng(seed);
  b.cyl("conduit", 0.02, 0.12, [0, -0.12, 0], { seg: 14 });
  const n = 3 + Math.floor(r() * 2);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28;
    const len = 0.55 + r() * 0.85;
    const o = 0.05 + r() * 0.16;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const mat = (["wireRed", "wireBlue", "wireBlack", "yellow"] as const)[i % 4];
    b.tube(mat, [[0, -0.06, 0], [c * 0.02, -len * 0.35, s * 0.02], [c * o, -len * 0.72, s * o], [c * o * 0.7, -len, s * o * 1.1], [c * o * 1.3, -len * 0.96, s * o * 1.5]], 0.0055, { seg: 30, radial: 6 });
    b.ball("copper", 0.007, [c * o * 1.3, -len * 0.96, s * o * 1.5], { seg: 6 });
  }
  return b.build();
};

const bulb = () => {
  const b = new Builder();
  b.tube("wireBlack", [[0, 0, 0], [0.012, -0.35, 0], [-0.01, -0.72, 0.01], [0, -0.95, 0]], 0.005, { seg: 20, radial: 6 });
  b.cyl("black", 0.022, 0.06, [0, -1.0, 0], { seg: 16 });
  b.ball("ceramic", 0.042, [0, -1.04, 0], { seg: 18, scale: [1, 1.2, 1] });
  return b.build();
};

const offcuts = () => {
  const b = new Builder();
  const r = rng(31);
  for (let i = 0; i < 7; i++)
    b.box("ply", [0.5 + r() * 0.7, 0.02, 0.07 + r() * 0.05], [(r() - 0.5) * 0.3, 0.011 + i * 0.019, (r() - 0.5) * 0.3], { r: 0.002, c: 1, rot: [0, (r() - 0.5) * 1.3, 0] });
  return b.build();
};

const rubble = () => {
  const b = new Builder();
  const r = rng(58);
  for (let i = 0; i < 16; i++) {
    const s = 0.03 + r() * 0.07;
    b.box(i % 3 ? "bag" : "tile", [s * 1.4, s, s], [(r() - 0.5) * 0.7, s / 2, (r() - 0.5) * 0.5], { r: s * 0.18, c: 1, rot: [r() * 0.4, r() * 3, r() * 0.3] });
  }
  return b.build();
};

const trestle = () => {
  const b = new Builder();
  for (const x of [-0.62, 0.62]) {
    b.box("ply", [0.07, 0.05, 0.62], [x, 0.7, 0], { r: 0.004, grain: "z" });
    for (const s of [-1, 1]) b.box("ply", [0.05, 0.74, 0.03], [x, 0.35, s * 0.27], { r: 0.004, grain: "y", rot: [s * -0.2, 0, 0] });
  }
  b.box("ply", [1.75, 0.03, 0.62], [0, 0.74, 0], { r: 0.003 });
  b.box("yellow", [0.62, 0.05, 0.022], [-0.3, 0.78, 0.12], { r: 0.004, rot: [0, 0.3, 0] });
  b.cyl("bucket", 0.055, 0.12, [0.52, 0.755, -0.08], { seg: 24 });
  b.box("black", [0.2, 0.06, 0.06], [0.2, 0.785, 0.16], { r: 0.02, rot: [0, 0.7, 0] });
  return b.build();
};

export const MESS: MessDef[] = [
  { at: [2.2, 0, -1.7], ry: 0.25, weight: 0.15, side: 1, foot: [0.62, 0.5], build: carton(0.62, 0.46, 0.5) },
  { at: [2.28, 0.465, -1.68], ry: -0.18, weight: 0.02, side: 1, build: carton(0.5, 0.36, 0.4) },
  { at: [2.92, 0, -1.3], ry: -0.5, weight: 0.22, side: 1, foot: [0.55, 0.55], build: carton(0.55, 0.5, 0.46, true) },
  { at: [1.05, 0, 0.55], ry: 0.6, weight: 0.08, side: 1, foot: [0.46, 0.38], build: carton(0.46, 0.3, 0.36, true) },
  { at: [-2.9, 0, -2.5], ry: 0.12, weight: 0.3, side: -1, foot: [0.7, 0.55], build: carton(0.7, 0.55, 0.5) },
  { at: [-2.84, 0.555, -2.48], ry: 0.5, weight: 0.12, side: -1, build: carton(0.46, 0.34, 0.36) },
  { at: [1.35, 0, -2.9], ry: 0.04, weight: 0.55, side: 1, foot: [1.2, 0.5], build: sheet(1.22, 2.3, 0.2) },
  { at: [1.72, 0, -2.78], ry: -0.05, weight: 0.45, side: 1, build: sheet(1.0, 1.9, 0.23) },
  { at: [-1.2, 0, -2.95], ry: 0.03, weight: 0.4, side: -1, foot: [0.8, 0.4], build: sheet(0.8, 2.15, 0.17) },
  { at: [-0.35, 0, -1.35], ry: 0.55, weight: 0.5, side: -1, foot: [0.8, 1.1], build: ladder },
  { at: [0.55, 0, -0.5], weight: 0.05, side: 1, foot: [0.34, 0.34], build: bucket("bucket", "plaster") },
  { at: [0.92, 0, -0.8], ry: 1, weight: 0.12, side: 1, foot: [0.34, 0.34], build: bucket("bucket", "claycloth") },
  { at: [0.72, 0, -1.15], ry: 2, weight: 0.18, side: 1, foot: [0.34, 0.34], build: bucket("yellow") },
  { at: [-1.55, 0, 0.55], ry: 0.4, weight: 0.1, side: -1, foot: [0.34, 0.34], build: bucket("black", "plaster") },
  { at: [3.5, 0, 0.3], ry: 1.2, weight: 0.95, side: 1, foot: [0.6, 0.75], build: bags(5, 3) },
  { at: [2.75, 0, 0.75], ry: 0.5, weight: 0.8, side: 1, foot: [0.75, 0.6], build: bags(3, 19) },
  { at: [-2.75, 0, -0.55], ry: 0.15, weight: 1, side: -1, foot: [0.75, 0.75], build: tiles(17, 5) },
  { at: [-2.0, 0, -1.15], ry: -0.2, weight: 0.85, side: -1, foot: [0.75, 0.75], build: tiles(9, 8) },
  { at: [-0.7, 0, 1.15], ry: 1.05, weight: 0.35, side: -1, foot: [0.3, 2.3], build: pipes },
  { at: [1.85, 0, 0.1], weight: 0.0, side: 1, foot: [0.5, 0.5], build: coil },
  { at: [0.25, 0, -2.35], ry: 0.3, weight: 0.28, side: 1, foot: [0.9, 0.5], build: offcuts },
  { at: [-1.15, 0, -0.55], weight: 0.03, side: -1, foot: [0.8, 0.6], build: rubble },
  { at: [-3.55, 0, 0.75], ry: 1.35, weight: 0.65, side: -1, foot: [1.7, 0.6], build: trestle },
  { at: [-1.6, 3.1, -0.9], weight: 0.1, side: -1, hangs: true, build: wires(3) },
  { at: [0.6, 3.1, -1.7], weight: 0.2, side: 1, hangs: true, build: wires(14) },
  { at: [1.9, 3.1, -0.2], weight: 0.05, side: 1, hangs: true, build: wires(27) },
  { at: [3.1, 3.1, -1.9], weight: 0.25, side: 1, hangs: true, build: wires(39) },
  { at: [-2.9, 3.1, 0.4], weight: 0.15, side: -1, hangs: true, build: wires(52) },
  { at: [0.15, 3.1, 0.2], weight: 0.3, side: -1, hangs: true, build: bulb },
];

const P1 = new THREE.Vector3();
const P2 = new THREE.Vector3();

/** Curve from rest, up and past the camera, out of the frame. */
export function flyPath(d: MessDef, i: number, t: number, cam: THREE.Vector3, out: THREE.Vector3) {
  const [x, y, z] = d.at;
  P1.set(x * 0.8 + d.side * 0.25, y + (d.hangs ? -0.5 : 1.15 + (i % 4) * 0.16), z + 1.5);
  P2.set(cam.x + d.side * (1.7 + (i % 3) * 0.35), cam.y + 0.15 + ((i * 7) % 5) * 0.16, cam.z + 1.4);
  const u = 1 - t;
  return out.set(
    u * u * x + 2 * u * t * P1.x + t * t * P2.x,
    u * u * y + 2 * u * t * P1.y + t * t * P2.y,
    u * u * z + 2 * u * t * P1.z + t * t * P2.z,
  );
}
