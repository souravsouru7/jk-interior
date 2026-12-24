import * as THREE from "three";
import { bendAround, Builder, rng, type Part } from "./builder";
import type { Answers } from "../world";

export type Box = { at: [number, number, number]; size: [number, number, number] };
export type PieceDef = {
  id: string;
  /** Hero scroll position where it starts to come down, and for how long. */
  start: number;
  dur: number;
  /** Position in the installation order, 0 to 1 (process section). */
  order: number;
  /** Outline(s) for the "Design" step; also used for the contact shadows. */
  boxes: Box[];
  noShadowBlob?: boolean;
  /** Hung from the ceiling: sways once after landing. */
  hung?: [number, number, number];
  /** Shown only when the quiz answers ask for it. */
  when?: (a: Answers) => boolean;
  build: () => Part[];
};

const HALF = Math.PI / 2;

function leaf(len: number, width: number, curl: number) {
  const g = new THREE.PlaneGeometry(1, 1, 2, 5);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + 0.5;
    const w = Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.06)), 0.8) * width;
    const x = p.getX(i) * w;
    p.setXYZ(i, x, t * len * (1 - curl * t * 0.3), -curl * t * t * len * 0.6 + Math.abs(x) * 0.35);
  }
  g.computeVertexNormals();
  return g;
}

/** Potted plant: arching stems with leaves along them. */
function plant(b: Builder, x: number, z: number, h: number, seed: number, stems = 9) {
  const r = rng(seed);
  const pot = 0.2 + h * 0.03;
  b.lathe("terracotta", [[0, 0], [pot * 0.72, 0], [pot * 0.76, 0.02], [pot, pot * 1.55], [pot, pot * 1.62], [pot * 0.9, pot * 1.62], [pot * 0.86, pot * 1.45]], [x, 0, z]);
  b.cyl("soil", pot * 0.88, 0.02, [x, pot * 1.42, z]);
  const base = pot * 1.45;
  for (let s = 0; s < stems; s++) {
    const a = (s / stems) * Math.PI * 2 + r() * 0.7;
    const top = base + (h - base) * (0.55 + r() * 0.45);
    const out = 0.14 + r() * 0.28;
    const pts = [0, 0.35, 0.7, 1].map(
      (t) => new THREE.Vector3(x + Math.cos(a) * out * t * t, base + (top - base) * (t - 0.12 * t * t), z + Math.sin(a) * out * t * t),
    );
    const curve = new THREE.CatmullRomCurve3(pts);
    b.geo("twig", new THREE.TubeGeometry(curve, 6, 0.006, 5), [0, 0, 0]);
    const n = Math.round(5 + h * 3);
    for (let i = 0; i < n; i++) {
      const t = 0.3 + (0.7 * (i + r() * 0.6)) / n;
      const p = curve.getPoint(Math.min(1, t));
      const len = 0.15 + r() * 0.12;
      b.geo("leaf", leaf(len, len * 0.46, 0.5 + r() * 0.8), [p.x, p.y, p.z], {
        rot: [0.55 + r() * 0.75, a + (i % 2 ? 1 : -1) * (0.7 + r() * 0.9) + HALF, (r() - 0.5) * 0.5],
      });
    }
  }
}

function books(b: Builder, x: number, y: number, z: number, ry: number) {
  const f = (w: number, h: number, d: number, py: number, mat: "bookA" | "bookB" | "cream", turn: number) => {
    b.box(mat, [w, h, d], [x, y + py + h / 2, z], { r: 0.003, rot: [0, ry + turn, 0] });
    b.box("paper", [w - 0.008, h - 0.01, d + 0.001], [x + 0.005, y + py + h / 2, z], { r: 0.002, rot: [0, ry + turn, 0] });
  };
  f(0.3, 0.035, 0.22, 0, "bookB", 0);
  f(0.27, 0.028, 0.2, 0.036, "cream", 0.12);
  f(0.22, 0.03, 0.16, 0.065, "bookA", -0.1);
}

function chair(b: Builder, x: number, z: number, ry: number) {
  b.frame(x, 0, z, ry);
  for (const sx of [-1, 1]) {
    b.box("walnut", [0.034, 0.44, 0.034], [sx * 0.2, 0.22, 0.19], { r: 0.012, grain: "y" });
    b.box("walnut", [0.034, 0.8, 0.034], [sx * 0.2, 0.4, -0.2], { r: 0.012, grain: "y", rot: [-0.07, 0, 0] });
  }
  b.box("boucle", [0.46, 0.075, 0.44], [0, 0.46, 0.01], { r: 0.036, c: 3, puff: 0.012 });
  b.box("boucle", [0.44, 0.26, 0.06], [0, 0.75, -0.215], { r: 0.03, c: 3, m: 8, rot: [-0.07, 0, 0] });
  b.frame();
}

function pendantRow(b: Builder, x: number, zs: number[], y: number) {
  for (const z of zs) {
    b.tube("black", [[x, 3.1, z], [x, 2.6, z], [x, y + 0.17, z]], 0.004, { seg: 2, radial: 5 });
    b.cyl("brass", 0.05, 0.02, [x, 3.08, z], { seg: 20 });
    b.cyl("brass", 0.034, 0.05, [x, y + 0.125, z], { seg: 20 });
    b.ball("opal", 0.14, [x, y, z], { seg: 28 });
  }
}

const SOFA: [number, number, number] = [1.2, 0, -1.95];
const ISLAND_X = -2.6;

export const PIECES: PieceDef[] = [
  {
    id: "trim",
    start: 0.4, dur: 0.14, order: 0,
    boxes: [],
    noShadowBlob: true,
    build() {
      const b = new Builder();
      const H = 0.12;
      b.box("plaster", [9, H, 0.02], [0, H / 2, -3.49], { r: 0.006 });
      b.box("plaster", [0.02, H, 7], [-4.49, H / 2, 0], { r: 0.006 });
      b.box("plaster", [0.02, H, 7], [4.49, H / 2, 0], { r: 0.006 });
      // cornice that hides the cove light
      b.box("plaster", [8.7, 0.1, 0.03], [0, 2.99, -3.33], { r: 0.008 });
      b.box("plaster", [0.03, 0.1, 6.8], [-4.33, 2.99, 0.1], { r: 0.008 });
      b.box("plaster", [0.03, 0.1, 6.8], [4.33, 2.99, 0.1], { r: 0.008 });
      b.box("led", [8.7, 0.012, 0.03], [0, 2.955, -3.375], { r: 0.003 });
      b.box("led", [0.03, 0.012, 6.8], [-4.375, 2.955, 0.1], { r: 0.003 });
      b.box("led", [0.03, 0.012, 6.8], [4.375, 2.955, 0.1], { r: 0.003 });
      return b.build();
    },
  },
  {
    id: "kitchen",
    start: 0.4, dur: 0.15, order: 0.08,
    boxes: [
      { at: [-4.18, 1.3, -2.55], size: [0.64, 2.6, 1.3] },
      { at: [-4.18, 0.46, -0.3], size: [0.64, 0.92, 3.2] },
      { at: [-4.34, 1.72, -0.3], size: [0.32, 0.4, 3.2] },
    ],
    build() {
      // local x runs along the wall, +z faces the room
      const b = new Builder().frame(-4.5, 0, -0.3, HALF);
      const cx = 0; // centre of the base run; it is 3.2 long
      b.box("black", [3.2, 0.1, 0.5], [cx, 0.05, 0.27], { r: 0.004 });
      b.box("walnut", [3.2, 0.78, 0.56], [cx, 0.49, 0.29], { r: 0.004 });
      for (let i = 0; i < 5; i++) {
        const x = cx - 1.28 + i * 0.64;
        if (i === 1 || i === 3) {
          for (const [y, h] of [[0.225, 0.24], [0.475, 0.24], [0.725, 0.24]]) {
            b.box("walnut", [0.63, h, 0.022], [x, y + 0.01, 0.585], { r: 0.004 });
            b.box("brass", [0.22, 0.012, 0.02], [x, y + 0.075, 0.606], { r: 0.005 });
          }
        } else {
          b.box("walnut", [0.63, 0.745, 0.022], [x, 0.485, 0.585], { r: 0.004, grain: "y" });
          b.box("brass", [0.012, 0.22, 0.02], [x + 0.26, 0.66, 0.606], { r: 0.005 });
        }
      }
      b.box("travertine", [3.24, 0.04, 0.64], [cx, 0.9, 0.32], { r: 0.008 });
      b.box("travertine", [3.2, 0.58, 0.02], [cx, 1.21, 0.012], { r: 0.003 });
      b.box("walnut", [3.2, 0.045, 0.28], [cx, 1.52, 0.14], { r: 0.006 });
      b.box("led", [3.1, 0.008, 0.02], [cx, 1.494, 0.04], { r: 0.002 });
      b.box("walnut", [3.2, 0.045, 0.28], [cx, 1.92, 0.14], { r: 0.006 });
      // hob, sink and tap
      b.box("black", [0.62, 0.008, 0.46], [cx + 0.64, 0.924, 0.32], { r: 0.003 });
      b.box("steel", [0.56, 0.006, 0.4], [cx - 0.66, 0.922, 0.33], { r: 0.003 });
      b.box("black", [0.5, 0.004, 0.34], [cx - 0.66, 0.926, 0.33], { r: 0.002 });
      b.tube("brass", [[cx - 0.66, 0.92, 0.1], [cx - 0.66, 1.2, 0.1], [cx - 0.66, 1.3, 0.19], [cx - 0.66, 1.2, 0.29]], 0.011);
      // things on the shelves
      const r = rng(41);
      for (let i = 0; i < 9; i++) {
        const x = cx - 1.45 + i * 0.34 + r() * 0.05;
        const h = 0.09 + r() * 0.13;
        const w = 0.045 + r() * 0.035;
        if (i % 4 === 3) b.lathe("ceramic", [[0, 0], [0.05, 0], [0.1, 0.05], [0.115, 0.075], [0.108, 0.075], [0.05, 0.012]], [x, 1.543, 0.14], { seg: 24 });
        else b.lathe(i % 2 ? "ceramic" : "terracotta", [[0, 0], [w * 0.8, 0], [w, 0.02], [w, h * 0.7], [w * 0.55, h * 0.86], [w * 0.6, h], [w * 0.45, h]], [x, 1.543, 0.14], { seg: 20 });
      }
      for (let i = 0; i < 4; i++) b.cyl("ceramic", 0.1 - i * 0.003, 0.014, [cx + 1.25, 1.943 + i * 0.016, 0.14], { seg: 24 });
      b.box("oakwood", [0.26, 0.4, 0.02], [cx + 0.16, 1.12, 0.05], { r: 0.01, rot: [-0.12, 0, 0], grain: "y" });
      b.lathe("ceramic", [[0, 0], [0.09, 0], [0.16, 0.07], [0.17, 0.09], [0.16, 0.09], [0.08, 0.015]], [cx + 1.25, 0.92, 0.32], { seg: 28 });
      for (let i = 0; i < 5; i++) b.ball("food", 0.036, [cx + 1.25 + Math.cos(i * 1.26) * 0.06, 0.98, 0.32 + Math.sin(i * 1.26) * 0.06], { seg: 12 });
      // tall units
      for (let i = 0; i < 2; i++) {
        const x = 1.6 + 0.02 + 0.325 + i * 0.64;
        b.box("walnut", [0.64, 2.52, 0.58], [x, 1.34, 0.29], { r: 0.004, grain: "y" });
        b.box("walnut", [0.63, 1.5, 0.022], [x, 0.85, 0.595], { r: 0.004, grain: "y" });
        b.box("walnut", [0.63, 0.98, 0.022], [x, 2.1, 0.595], { r: 0.004, grain: "y" });
        b.box("brass", [0.014, 0.5, 0.022], [x + (i ? -0.27 : 0.27), 1.2, 0.617], { r: 0.006 });
      }
      b.box("black", [0.56, 0.42, 0.02], [1.6 + 0.345, 1.28, 0.6], { r: 0.008 });
      return b.build();
    },
  },
  {
    id: "storage",
    start: 0.44, dur: 0.15, order: 0.2,
    boxes: [{ at: [4.24, 1.4, -1.75], size: [0.52, 2.8, 3.3] }],
    build() {
      const b = new Builder().frame(4.5, 0, -1.75, -HALF);
      const D = 0.46;
      const W = 0.66;
      b.box("black", [3.3, 0.08, D - 0.05], [0, 0.04, D / 2 - 0.02], { r: 0.003 });
      for (let i = 0; i < 5; i++) {
        const x = -1.32 + i * W;
        const open = i === 2 || i === 3;
        if (!open) {
          b.box("walnut", [W, 2.72, D], [x, 1.44, D / 2], { r: 0.003, grain: "y" });
          b.flutes("walnut", W - 0.012, 2.7, [x, 0.09, D]);
        } else {
          // cupboards above and below a lit niche
          b.box("walnut", [W, 0.86, D], [x, 0.51, D / 2], { r: 0.003, grain: "y" });
          b.flutes("walnut", W - 0.012, 0.84, [x, 0.09, D]);
          b.box("walnut", [W, 0.92, D], [x, 2.34, D / 2], { r: 0.003, grain: "y" });
          b.flutes("walnut", W - 0.012, 0.9, [x, 1.89, D]);
          b.box("travertine", [W, 0.95, 0.03], [x, 1.41, 0.02], { r: 0.002 });
        }
      }
      b.box("travertine", [W * 2, 0.03, D + 0.012], [0.33, 0.955, D / 2 + 0.006], { r: 0.005 });
      b.box("walnut", [W * 2, 0.026, 0.3], [0.33, 1.42, 0.17], { r: 0.004 });
      b.box("led", [W * 2 - 0.06, 0.01, 0.02], [0.33, 1.873, 0.06], { r: 0.002 });
      b.box("led", [W * 2 - 0.06, 0.008, 0.02], [0.33, 1.402, 0.06], { r: 0.002 });
      b.lathe("ceramic", [[0, 0], [0.06, 0], [0.11, 0.1], [0.09, 0.22], [0.035, 0.29], [0.045, 0.33], [0.03, 0.33]], [0.75, 0.97, 0.24]);
      b.lathe("terracotta", [[0, 0], [0.05, 0], [0.085, 0.07], [0.06, 0.15], [0.07, 0.17], [0.055, 0.17]], [0.5, 0.97, 0.25]);
      books(b, 0.02, 0.97, 0.24, 0.2);
      const r = rng(77);
      let x = -0.26;
      for (let i = 0; i < 11; i++) {
        const w = 0.022 + r() * 0.022;
        const h = 0.2 + r() * 0.09;
        b.box((["bookA", "cream", "bookB", "paper"] as const)[Math.floor(r() * 4)], [w, h, 0.17], [x + w / 2, 1.433 + h / 2, 0.18], { r: 0.003 });
        x += w + 0.002;
      }
      b.lathe("ceramic", [[0, 0], [0.05, 0], [0.12, 0.05], [0.13, 0.08], [0.12, 0.08], [0.04, 0.01]], [0.55, 1.433, 0.18]);
      b.ball("brass", 0.045, [0.82, 1.478, 0.18]);
      return b.build();
    },
  },
  {
    id: "island",
    start: 0.48, dur: 0.15, order: 0.32,
    boxes: [{ at: [ISLAND_X, 0.46, -0.9], size: [0.92, 0.92, 2] }],
    build() {
      const b = new Builder().frame(ISLAND_X, 0, -0.9, HALF);
      b.box("black", [1.84, 0.08, 0.74], [0, 0.04, 0], { r: 0.003 });
      b.box("walnut", [1.88, 0.8, 0.76], [0, 0.48, 0], { r: 0.004, grain: "y" });
      b.flutes("walnut", 1.88, 0.8, [0, 0.08, 0.38], { pitch: 0.05 });
      b.box("travertine", [2, 0.05, 0.92], [0, 0.9, 0], { r: 0.01 });
      b.box("travertine", [0.05, 0.88, 0.92], [-0.975, 0.44, 0], { r: 0.01, grain: "y" });
      b.box("travertine", [0.05, 0.88, 0.92], [0.975, 0.44, 0], { r: 0.01, grain: "y" });
      b.lathe("walnut", [[0, 0], [0.09, 0], [0.2, 0.06], [0.215, 0.085], [0.2, 0.085], [0.08, 0.014]], [0.45, 0.925, -0.02]);
      for (let i = 0; i < 6; i++) b.ball(i % 2 ? "food" : "leaf", 0.042, [0.45 + Math.cos(i * 1.05) * 0.09, 0.985, -0.02 + Math.sin(i * 1.05) * 0.09], { seg: 12 });
      return b.build();
    },
  },
  {
    id: "rug",
    start: 0.49, dur: 0.13, order: 0.42,
    boxes: [{ at: [1.2, 0.012, -0.75], size: [3.5, 0.024, 3.5] }],
    noShadowBlob: true,
    build() {
      const b = new Builder();
      b.cyl("rug", 1.75, 0.022, [1.2, 0.001, -0.75], { bevel: 0.01, seg: 72 });
      b.geo("claycloth", new THREE.TorusGeometry(1.66, 0.012, 6, 80), [1.2, 0.02, -0.75], { rot: [HALF, 0, 0] });
      return b.build();
    },
  },
  {
    id: "sofa",
    start: 0.54, dur: 0.16, order: 0.52,
    boxes: [{ at: [SOFA[0], 0.4, SOFA[2] + 0.14], size: [2.9, 0.8, 1.15] }],
    build() {
      const b = new Builder().frame(...SOFA);
      const bend = bendAround(2.7);
      b.box("black", [2.4, 0.07, 0.66], [0, 0.055, 0.02], { r: 0.03, m: 22, bend });
      b.box("boucle", [2.86, 0.2, 0.98], [0, 0.18, 0.02], { r: 0.1, c: 5, m: 26, bend });
      // two seat cushions
      for (const s of [-1, 1])
        b.box("boucle", [1.36, 0.2, 0.84], [s * 0.685, 0.355, 0.1], { r: 0.085, c: 5, m: 16, puff: 0.022, bend });
      // channel tufting: one soft roll next to another, lower towards the ends
      const n = 19;
      const w = 2.9 / n;
      for (let i = 0; i < n; i++) {
        const x = -1.45 + w * (i + 0.5);
        const e = Math.abs(x) / 1.45;
        const h = 0.66 - 0.16 * Math.pow(e, 5);
        const forward = 0.24 * Math.pow(e, 7);
        b.box("boucle", [w + 0.022, h, 0.23], [x, 0.13 + h / 2, -0.4 + forward], { r: 0.082, c: 4, m: 3, rot: [-0.06, 0, 0], bend });
      }
      const pillow = (x: number, z: number, s: number, mat: "claycloth" | "cream", ry: number, rz: number) =>
        b.box(mat, [s, s, 0.1], [x, 0.44 + s / 2, z], { r: 0.045, c: 4, m: 8, puff: 0.034, rot: [-0.3, ry, rz] });
      pillow(-0.98, -0.02, 0.44, "claycloth", 0.35, 0.08);
      pillow(-0.66, 0, 0.38, "cream", 0.12, -0.1);
      pillow(1.0, -0.02, 0.44, "cream", -0.4, -0.06);
      // folded throw over the seat
      b.box("claycloth", [0.5, 0.022, 0.84], [0.74, 0.482, 0.13], { r: 0.01, m: 10, bend });
      b.box("claycloth", [0.5, 0.26, 0.02], [0.74, 0.36, 0.55], { r: 0.009, m: 10, bend });
      return b.build();
    },
  },
  {
    id: "table",
    start: 0.6, dur: 0.14, order: 0.66,
    boxes: [{ at: [1.15, 0.19, -0.5], size: [1.14, 0.38, 1.14] }],
    build() {
      const b = new Builder().frame(1.15, 0.02, -0.5);
      b.cyl("travertine", 0.57, 0.075, [0, 0.29, 0], { bevel: 0.03, seg: 64 });
      for (let i = 0; i < 3; i++) {
        const a = i * 2.094 + 0.5;
        b.cyl("travertine", 0.12, 0.29, [Math.cos(a) * 0.29, 0, Math.sin(a) * 0.29], { bevel: 0.01, seg: 32, grain: "y" });
      }
      books(b, 0.2, 0.365, 0.16, 0.5);
      b.lathe("ceramic", [[0, 0], [0.055, 0], [0.105, 0.07], [0.11, 0.14], [0.07, 0.22], [0.034, 0.255], [0.036, 0.3], [0.044, 0.31], [0.03, 0.31]], [-0.16, 0.365, -0.12], { seg: 40 });
      const r = rng(9);
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7 + r();
        const o = 0.1 + r() * 0.24;
        const h = 0.4 + r() * 0.36;
        const pts = [0, 0.4, 0.75, 1].map((t) => new THREE.Vector3(-0.16 + Math.cos(a) * o * t * t, 0.62 + h * t, -0.12 + Math.sin(a) * o * t * t));
        const c = new THREE.CatmullRomCurve3(pts);
        b.geo("twig", new THREE.TubeGeometry(c, 10, 0.0032, 5));
        for (let k = 0; k < 9; k++) {
          const p = c.getPoint(0.42 + (k / 9) * 0.58);
          b.ball("cream", 0.011 + r() * 0.01, [p.x + (r() - 0.5) * 0.05, p.y, p.z + (r() - 0.5) * 0.05], { seg: 7, scale: [1, 1.7, 1] });
        }
      }
      b.lathe("ceramic", [[0, 0], [0.03, 0], [0.042, 0.035], [0.043, 0.06], [0.037, 0.06], [0.03, 0.012]], [-0.04, 0.365, 0.33], { seg: 24 });
      return b.build();
    },
  },
  {
    id: "stools",
    start: 0.6, dur: 0.13, order: 0.72,
    boxes: [-1.55, -0.9, -0.25].map((z) => ({ at: [-1.85, 0.35, z] as [number, number, number], size: [0.4, 0.7, 0.4] as [number, number, number] })),
    build() {
      const b = new Builder();
      for (const z of [-1.55, -0.9, -0.25]) {
        b.cyl("boucle", 0.19, 0.11, [-1.85, 0.6, z], { bevel: 0.045, seg: 32 });
        b.cyl("brass", 0.018, 0.59, [-1.85, 0.015, z], { seg: 16 });
        b.cyl("brass", 0.18, 0.016, [-1.85, 0, z], { seg: 32 });
        b.geo("brass", new THREE.TorusGeometry(0.13, 0.009, 8, 32), [-1.85, 0.25, z], { rot: [HALF, 0, 0] });
      }
      return b.build();
    },
  },
  {
    id: "lamp",
    start: 0.63, dur: 0.14, order: 0.8,
    boxes: [{ at: [3.15, 1.05, -2.2], size: [0.4, 2.1, 0.4] }],
    build() {
      const b = new Builder();
      const x = 3.15;
      const z = -2.2;
      b.cyl("travertine", 0.19, 0.09, [x, 0, z], { bevel: 0.015, seg: 40 });
      b.tube("brass", [[x, 0.08, z], [x, 0.9, z], [x - 0.04, 1.55, z + 0.03], [x - 0.3, 2.02, z + 0.18], [x - 0.72, 2.12, z + 0.42], [x - 1.05, 1.94, z + 0.62], [x - 1.1, 1.84, z + 0.65]], 0.012, { seg: 64, radial: 10 });
      const [sx, sy, sz] = [x - 1.1, 1.6, z + 0.65];
      b.lathe("brass", [[0.235, 0], [0.225, 0.07], [0.18, 0.15], [0.09, 0.21], [0.02, 0.235], [0.0, 0.236]], [sx, sy, sz], { seg: 48 });
      b.lathe("ceramic", [[0.0, 0.226], [0.02, 0.225], [0.085, 0.2], [0.172, 0.142], [0.216, 0.066], [0.231, 0]], [sx, sy, sz], { seg: 48 });
      b.ball("bulb", 0.055, [sx, sy + 0.08, sz], { seg: 20 });
      return b.build();
    },
  },
  {
    id: "plants",
    start: 0.65, dur: 0.13, order: 0.88,
    boxes: [
      { at: [3.35, 0.75, -3.0], size: [0.6, 1.5, 0.6] },
      { at: [-1.9, 0.95, -3.0], size: [0.7, 1.9, 0.7] },
    ],
    build() {
      const b = new Builder();
      plant(b, 3.5, -3.02, 1.45, 5, 9);
      plant(b, -1.9, -2.98, 2, 23, 12);
      return b.build();
    },
  },
  {
    id: "curtains",
    start: 0.52, dur: 0.16, order: 0.6,
    boxes: [],
    noShadowBlob: true,
    build() {
      const b = new Builder();
      let k = 0;
      for (const cx of [-2.4, 0, 2.4])
        for (const s of [-1, 1]) {
          if (cx === -2.4 && s === -1) continue; // the tall units stand here
          const w = 0.36;
          const g = new THREE.PlaneGeometry(1, 2.93, 72, 14);
          const p = g.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const u = p.getX(i) + 0.5;
            const y = p.getY(i) + 1.465;
            const drop = 1 - y / 2.93;
            const f = u * Math.PI * 2 * 6.5 + Math.sin(y * 1.1 + k) * 0.45 * drop;
            const amp = 0.022 + 0.022 * drop;
            p.setXYZ(i, (u - 0.5) * w * (1 + 0.14 * drop) + Math.cos(f * 2) * 0.004, y + 0.015, Math.sin(f) * amp);
          }
          g.computeVertexNormals();
          const uv = g.attributes.uv;
          for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.9, uv.getY(i) * 2.93);
          b.geo("curtain", g, [cx + s * 0.95, 0, -3.36], { keepUV: true });
          k++;
        }
      return b.build();
    },
  },
  {
    id: "pendants",
    start: 0.67, dur: 0.13, order: 1,
    boxes: [-1.5, -0.9, -0.3].map((z) => ({ at: [-2.7, 1.95, z] as [number, number, number], size: [0.28, 0.28, 0.28] as [number, number, number] })),
    noShadowBlob: true,
    hung: [-2.7, 3.1, -0.9],
    build() {
      const b = new Builder();
      pendantRow(b, -2.7, [-1.5, -0.9, -0.3], 1.95);
      return b.build();
    },
  },

  /* ------------------------------- pieces that depend on the quiz answers */
  {
    id: "dining",
    start: 0, dur: 1, order: 0,
    when: (a) => a.who === "children" || a.who === "parents",
    boxes: [{ at: [-1.55, 0.4, 2.15], size: [2.5, 0.8, 1.6] }],
    build() {
      const b = new Builder().frame(-1.55, 0, 2.15);
      b.box("walnut", [2, 0.045, 0.95], [0, 0.735, 0], { r: 0.02, c: 3 });
      for (const s of [-1, 1]) {
        b.cyl("walnut", 0.19, 0.71, [s * 0.58, 0, 0], { bevel: 0.01, seg: 40, grain: "y" });
      }
      b.lathe("ceramic", [[0, 0], [0.1, 0], [0.19, 0.06], [0.2, 0.09], [0.19, 0.09], [0.09, 0.012]], [0, 0.758, 0]);
      for (let i = 0; i < 5; i++) b.ball("food", 0.04, [Math.cos(i * 1.26) * 0.08, 0.82, Math.sin(i * 1.26) * 0.08], { seg: 12 });
      for (const x of [-0.64, 0, 0.64])
        for (const s of [-1, 1]) {
          b.cyl("ceramic", 0.125, 0.012, [x, 0.758, s * 0.31], { seg: 32 });
          b.cyl("claycloth", 0.08, 0.006, [x, 0.77, s * 0.31], { seg: 24, bevel: 0.002 });
        }
      for (const x of [-0.64, 0, 0.64]) {
        chair(b, -1.55 + x, 2.15 - 0.68, 0);
        chair(b, -1.55 + x, 2.15 + 0.68, Math.PI);
      }
      return b.build();
    },
  },
  {
    id: "armchair",
    start: 0, dur: 1, order: 0,
    when: (a) => a.who === "parents",
    boxes: [{ at: [2.4, 0.4, 0.5], size: [0.95, 0.8, 0.95] }],
    build() {
      const b = new Builder().frame(2.4, 0.022, 0.5, -2.24);
      for (const [x, z] of [[-0.3, 0.3], [0.3, 0.3], [-0.3, -0.3], [0.3, -0.3]]) b.cyl("walnut", 0.02, 0.17, [x, 0, z], { seg: 12 });
      b.box("claycloth", [0.84, 0.16, 0.82], [0, 0.24, 0], { r: 0.07, c: 4 });
      b.box("claycloth", [0.62, 0.17, 0.66], [0, 0.39, 0.06], { r: 0.07, c: 4, m: 6, puff: 0.025 });
      const bend = bendAround(0.75);
      for (let i = 0; i < 9; i++) b.box("claycloth", [0.15, 0.62 - Math.abs(i - 4) * 0.045, 0.16], [-0.56 + i * 0.14, 0.47 - Math.abs(i - 4) * 0.02, -0.34], { r: 0.06, c: 3, m: 2, bend });
      b.box("cream", [0.36, 0.3, 0.1], [0, 0.6, -0.12], { r: 0.045, c: 4, m: 6, puff: 0.045, rot: [-0.25, 0, 0] });
      return b.build();
    },
  },
  {
    id: "breakfast",
    start: 0, dur: 1, order: 0,
    when: (a) => a.when === "mornings",
    boxes: [],
    noShadowBlob: true,
    build() {
      const b = new Builder().frame(ISLAND_X + 0.14, 0.925, -1.05);
      b.box("walnut", [0.34, 0.02, 0.5], [0, 0.012, 0], { r: 0.008 });
      b.cyl("ceramic", 0.12, 0.012, [0, 0.022, -0.09], { seg: 32 });
      for (let i = 0; i < 3; i++) b.geo("food", new THREE.TorusGeometry(0.045, 0.02, 10, 20, 4.2), [0.02 * i - 0.02, 0.055 + i * 0.012, -0.09 + (i - 1) * 0.04], { rot: [HALF, 0, i * 1.7] });
      const cup = (x: number, z: number) => {
        b.lathe("ceramic", [[0, 0], [0.03, 0], [0.042, 0.03], [0.044, 0.07], [0.038, 0.07], [0.032, 0.012]], [x, 0.022, z], { seg: 24 });
        b.cyl("bookA", 0.036, 0.004, [x, 0.075, z], { seg: 20 });
      };
      cup(0.05, 0.14);
      cup(0.2, 0.34);
      b.lathe("ceramic", [[0, 0], [0.06, 0], [0.085, 0.06], [0.07, 0.17], [0.045, 0.22], [0.055, 0.25], [0.04, 0.25]], [-0.12, 0, 0.38], { seg: 32 });
      b.lathe("terracotta", [[0, 0], [0.035, 0], [0.05, 0.05], [0.035, 0.12], [0.04, 0.14], [0.03, 0.14]], [-0.1, 0, -0.42], { seg: 24 });
      const r = rng(4);
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7;
        b.geo("leaf", leaf(0.12 + r() * 0.08, 0.05, 0.6), [-0.1 + Math.cos(a) * 0.012, 0.13, -0.42 + Math.sin(a) * 0.012], { rot: [0.3 + r() * 0.5, a, 0] });
      }
      return b.build();
    },
  },
  {
    id: "desk",
    start: 0, dur: 1, order: 0,
    when: (a) => a.when === "allday",
    boxes: [{ at: [-0.75, 0.4, -2.95], size: [1.4, 0.76, 0.62] }],
    build() {
      const b = new Builder().frame(-0.75, 0, -2.98);
      b.box("walnut", [1.4, 0.04, 0.6], [0, 0.74, 0], { r: 0.012 });
      b.box("walnut", [1.3, 0.1, 0.5], [0, 0.67, 0], { r: 0.008 });
      for (const [x, z] of [[-0.64, 0.24], [0.64, 0.24], [-0.64, -0.24], [0.64, -0.24]]) b.box("walnut", [0.04, 0.72, 0.04], [x, 0.36, z], { r: 0.012, grain: "y" });
      b.box("steel", [0.34, 0.014, 0.24], [0.08, 0.768, 0.02], { r: 0.005 });
      b.box("steel", [0.34, 0.22, 0.008], [0.08, 0.88, -0.13], { r: 0.003, rot: [-0.28, 0, 0] });
      b.box("screen", [0.32, 0.2, 0.004], [0.08, 0.881, -0.125], { r: 0.001, rot: [-0.28, 0, 0] });
      books(b, -0.45, 0.76, 0.02, 0.15);
      b.cyl("brass", 0.07, 0.012, [0.52, 0.76, -0.1], { seg: 28 });
      b.tube("brass", [[0.52, 0.77, -0.1], [0.52, 1.0, -0.1], [0.48, 1.14, -0.05], [0.38, 1.16, 0.02]], 0.007);
      b.lathe("brass", [[0.075, 0], [0.06, 0.05], [0.02, 0.08], [0, 0.081]], [0.36, 1.08, 0.03], { seg: 28 });
      b.ball("bulb", 0.024, [0.36, 1.1, 0.03], { seg: 12 });
      chair(b, -0.75, -2.3, Math.PI);
      return b.build();
    },
  },
  {
    id: "extension",
    start: 0, dur: 1, order: 0,
    when: (a) => a.cook === "cooking",
    boxes: [{ at: [ISLAND_X, 0.46, 0.55], size: [0.92, 0.92, 0.92] }],
    build() {
      const b = new Builder().frame(ISLAND_X, 0, 0.58, HALF);
      b.box("black", [0.88, 0.08, 0.74], [0, 0.04, 0], { r: 0.003 });
      b.box("walnut", [0.9, 0.8, 0.76], [0, 0.48, 0], { r: 0.004, grain: "y" });
      b.flutes("walnut", 0.9, 0.8, [0, 0.08, 0.38], { pitch: 0.05 });
      b.box("travertine", [0.95, 0.05, 0.92], [0, 0.9, 0], { r: 0.01 });
      b.box("travertine", [0.05, 0.88, 0.92], [-0.45, 0.44, 0], { r: 0.01, grain: "y" });
      b.box("oakwood", [0.36, 0.03, 0.26], [0.1, 0.94, 0], { r: 0.01 });
      b.lathe("steel", [[0, 0], [0.12, 0], [0.13, 0.02], [0.13, 0.14], [0.122, 0.14], [0.12, 0.02]], [-0.2, 0.925, -0.12], { seg: 36 });
      for (let i = 0; i < 4; i++) b.ball("food", 0.03, [0.02 + i * 0.055, 0.985, 0.02 + (i % 2) * 0.05], { seg: 12 });
      return b.build();
    },
  },
  {
    id: "pendants2",
    start: 0, dur: 1, order: 0,
    when: (a) => a.cook === "cooking",
    boxes: [],
    noShadowBlob: true,
    hung: [-2.3, 3.1, -0.3],
    build() {
      const b = new Builder();
      pendantRow(b, -2.28, [-1.2, -0.6, 0], 2.12);
      pendantRow(b, -2.7, [0.3], 1.95);
      return b.build();
    },
  },
];
