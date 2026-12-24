/**
 * Draws the opener: the floor plan of the room, to its real measurements (metres).
 * It uses the same camera as the 3D scene, so when the plan tips over and the walls
 * rise, every line ends up exactly on the room behind it.
 */
import { cameraAt, mix, ramp, range, smooth } from "./timeline";

export type Pencil = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
/** The two measurements, ready made: the thread that draws the plan does not have the site's font. */
export type Labels = Record<string, ImageBitmap>;
export const LABELS = ["7.0 m", "9.0 m"];
export const LABEL_SCALE = 2;

type Point = [x: number, y: number, z: number];
type Line = { from: number; to: number; pts: Point[]; width: number; wall?: boolean; height?: number; label?: string; at?: Point };

export const PAPER = "#f6f0e7";
const INK = "#33271f";
export const WALNUT = "#8c6446";

const LINES: Line[] = [];
const add = (from: number, to: number, pts: Point[], more: Partial<Line> = {}) => LINES.push({ from, to, pts, width: 1.6, ...more });
const box = (x: number, z: number, w: number, d: number): Point[] => [
  [x - w / 2, 0, z - d / 2], [x + w / 2, 0, z - d / 2], [x + w / 2, 0, z + d / 2], [x - w / 2, 0, z + d / 2], [x - w / 2, 0, z - d / 2],
];
const ring = (x: number, z: number, r: number, n = 48): Point[] =>
  Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos((i / n) * Math.PI * 2), 0, z + r * Math.sin((i / n) * Math.PI * 2)]);

const ARCHES = [-2.4, 0, 2.4];
const wall = { width: 2.6, wall: true };
const thin = { width: 1.3, wall: true };

// first the walls, windows and door
add(0, 0.13, [[-4.8, 0, 3.5], [-4.8, 0, -3.8], [4.8, 0, -3.8], [4.8, 0, 3.5]], wall);
// the front wall goes early: from inside the room it would cross the first words
add(0.08, 0.12, [[1.14, 0, 3.5], [-4.5, 0, 3.5]], { width: 2.6 });
add(0.12, 0.18, [[-4.5, 0, 3.5], [-4.5, 0, -3.5], [-3.15, 0, -3.5]], wall);
add(0.13, 0.17, [[4.5, 0, -3.5], [4.5, 0, 3.5]], wall);
add(0.17, 0.18, [[4.5, 0, 3.5], [2.12, 0, 3.5]], { width: 2.6 });
ARCHES.forEach((c, i) => {
  const s = 0.17 + i * 0.04;
  add(s, s + 0.05, [[c - 0.75, 0, -3.8], [c - 0.75, 0, -3.5], [c + 0.75, 0, -3.5], [c + 0.75, 0, -3.8]], thin);
  add(s + 0.02, s + 0.06, [[c - 0.75, 0, -3.65], [c + 0.75, 0, -3.65]], thin);
  if (i < 2) add(s + 0.02, s + 0.05, [[c + 0.75, 0, -3.5], [c + 1.65, 0, -3.5]], wall);
});
add(0.27, 0.29, [[3.15, 0, -3.5], [4.5, 0, -3.5]], wall);
add(0.28, 0.33, [
  [1.14, 0, 3.5],
  [1.14, 0, 2.52],
  ...Array.from({ length: 17 }, (_, i): Point => [1.14 + 0.98 * Math.sin((i / 32) * Math.PI), 0, 3.5 - 0.98 * Math.cos((i / 32) * Math.PI)]),
], { width: 1.3 });
add(0.32, 0.42, [[-5.35, 0, -3.5], [-5.35, 0, 3.5]], { width: 1, label: LABELS[0], at: [-5.35, 0, 0] });
add(0.36, 0.46, [[-4.5, 0, 4.1], [4.5, 0, 4.1]], { width: 1, label: LABELS[1], at: [-0.8, 0, 4.1] });
// then the furniture, where it stands in the 3D room
add(0.45, 0.51, box(-4.18, -2.55, 0.64, 1.3), { height: 2.6 });
add(0.48, 0.55, box(-4.18, -0.3, 0.64, 3.2), { height: 0.92 });
add(0.53, 0.59, box(4.24, -1.75, 0.52, 3.3), { height: 2.8 });
add(0.56, 0.63, box(-2.6, -0.9, 0.92, 2), { height: 0.92 });
[-1.55, -0.9, -0.25].forEach((z, i) => add(0.62 + i * 0.012, 0.655 + i * 0.012, ring(-1.85, z, 0.2, 24), { height: 0.7 }));
add(0.66, 0.76, ring(1.2, -0.75, 1.75, 72), { height: 0.02 });
add(0.73, 0.82, [
  [-0.25, 0, -1.35], [-0.25, 0, -2.1], [0.05, 0, -2.4], [2.35, 0, -2.4], [2.65, 0, -2.1],
  [2.65, 0, -1.35], [2.25, 0, -1.3], [1.2, 0, -1.62], [0.15, 0, -1.3], [-0.25, 0, -1.35],
], { height: 0.75 });
add(0.8, 0.83, [[0.05, 0, -2.12], [1.2, 0, -2.18], [2.35, 0, -2.12]], { height: 0.75 });
add(0.82, 0.88, ring(1.15, -0.5, 0.57), { height: 0.38 });
add(0.87, 0.9, ring(3.15, -2.2, 0.2, 24), { height: 2.1 });
add(0.89, 0.93, ring(3.35, -3, 0.3, 24), { height: 1.4 });
add(0.92, 0.96, ring(-1.9, -3, 0.33, 24), { height: 1.6 });
add(0.95, 0.99, ring(2.4, 0.5, 0.45, 32), { height: 0.8 });

/** What rises out of the plan: corners, ceiling and window arches, r = 0 to 1. */
const RISING: ((r: number) => Point[])[] = [
  ...([[-4.5, -3.5], [4.5, -3.5], [-4.5, 3.5], [4.5, 3.5]] as const).map(([x, z]) => (r: number): Point[] => [[x, 0, z], [x, 3.1 * r, z]]),
  (r) => [[-4.5, 3.1 * r, 3.5], [-4.5, 3.1 * r, -3.5], [4.5, 3.1 * r, -3.5], [4.5, 3.1 * r, 3.5]],
  ...ARCHES.map((c) => (r: number): Point[] => [
    [c - 0.75, 0.32 * r, -3.5],
    [c + 0.75, 0.32 * r, -3.5],
    ...Array.from({ length: 25 }, (_, i): Point => [c + 0.75 * Math.cos((i / 24) * Math.PI), (1.85 + 0.75 * Math.sin((i / 24) * Math.PI)) * r, -3.5]),
    [c - 0.75, 0.32 * r, -3.5],
  ]),
];

const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v: number[]) => v.map((n) => n / Math.hypot(...v));
const NEAR = 0.25;

/** Camera between straight above the plan (g = 0) and the first view of the 3D story (g = 1). */
function lens(w: number, h: number, g: number) {
  const aspect = w / h;
  const wide = ramp(aspect, 1, 1.35);
  const hero = cameraAt(0, aspect, []);
  const tan = Math.tan((hero[6] * Math.PI) / 360);
  // far enough away for the whole plan, with room for the words beside or below it
  const above = Math.max(mix(4.7 / 0.62, 5 / 0.93, wide) / tan, 6 / (tan * aspect * mix(1, 0.6, wide)));
  const [hx, hy, hz, lx, ly, lz] = hero;
  const far = mix(above, Math.hypot(hy - ly, hz - lz), g);
  // swing down in an arc, so the plan tips over instead of sliding
  const tilt = mix(0.004, Math.atan2(hz - lz, hy - ly), g);
  const look = [mix(0, lx, g), mix(0, ly, g), mix(-0.05, lz, g)];
  const eye = [mix(0, hx, g), look[1] + far * Math.cos(tilt), look[2] + far * Math.sin(tilt)];
  const forward = unit(look.map((v, i) => v - eye[i]));
  const right = unit(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const sx = mix(mix(0, 0.17, wide), hero[7], g);
  const sy = mix(mix(0.15, 0, wide), hero[8], g);
  const view = (p: Point) => {
    const d = p.map((v, i) => v - eye[i]);
    return [dot(d, right), dot(d, up), dot(d, forward)];
  };
  const flat = ([x, y, z]: number[]): [number, number] => [(0.5 + x / (z * tan * aspect) / 2 + sx) * w, (0.5 - y / (z * tan) / 2 - sy) * h];
  return { view, flat };
}

/**
 * p: how much of the plan is drawn, k: how far the plan has turned into the room (both 0 to 1).
 * The paper fades at the end of k and shows whatever is behind the canvas.
 */
export function drawPlan(c: Pencil, w: number, h: number, p: number, k: number, labels: Labels) {
  const { view, flat } = lens(w, h, smooth(range(k, 0.02, 0.8)));
  const rise = smooth(range(k, 0.12, 0.72));
  const small = w < 768 ? 0.8 : 1;

  /** Draws the first part of a line in space, cut off at the lens. Returns where the pen is. */
  const stroke = (pts: Point[], part = 1) => {
    const v = pts.map(view);
    const lengths = v.slice(1).map((q, i) => Math.hypot(q[0] - v[i][0], q[1] - v[i][1], q[2] - v[i][2]));
    let left = lengths.reduce((a, b) => a + b, 0) * part;
    let pen: [number, number] | null = null;
    c.beginPath();
    for (let i = 0; i < lengths.length && left > 0; i++) {
      const f = Math.min(1, left / (lengths[i] || 1));
      left -= lengths[i];
      let a = v[i];
      let b = v[i + 1].map((q, j) => mix(a[j], q, f));
      if (a[2] < NEAR && b[2] < NEAR) continue;
      const cut = (from: number[], to: number[]) => from.map((q, j) => mix(q, to[j], (NEAR - from[2]) / (to[2] - from[2])));
      if (a[2] < NEAR) a = cut(a, b);
      else if (b[2] < NEAR) b = cut(b, a);
      c.moveTo(...flat(a));
      c.lineTo(...(pen = flat(b)));
    }
    c.stroke();
    return pen;
  };

  c.clearRect(0, 0, w, h);
  c.globalAlpha = 1 - ramp(k, 0.6, 1);
  c.fillStyle = PAPER;
  c.fillRect(0, 0, w, h);
  c.lineCap = c.lineJoin = "round";

  // one square of the paper is one metre
  const grid = 0.13 * (1 - range(k, 0.35, 0.75));
  if (grid > 0) {
    c.globalAlpha = grid;
    c.strokeStyle = WALNUT;
    c.lineWidth = 1;
    for (let i = -14; i <= 14; i++) stroke([[i, 0, -10], [i, 0, 18]]);
    for (let i = -10; i <= 18; i++) stroke([[-14, 0, i], [14, 0, i]]);
  }

  const lines = 1 - ramp(k, 0.74, 1);
  let pen: [number, number] | null = null;
  for (const l of LINES) {
    const part = range(p, l.from, l.to);
    const alpha = lines * (l.wall ? 1 : l.label ? 1 - range(k, 0, 0.15) : 1 - range(k, 0.35, 0.7));
    if (!part || alpha <= 0) continue;
    c.globalAlpha = alpha;
    c.strokeStyle = l.label ? WALNUT : INK;
    c.lineWidth = l.width * small;
    const at = stroke(l.pts, part);
    if (part < 1) pen = at;
    if (l.height && rise > 0) {
      const top = l.pts.map(([x, , z]): Point => [x, l.height! * rise, z]);
      c.lineWidth = 1.2 * small;
      stroke(top);
      const n = l.pts.length;
      for (const i of n < 12 ? l.pts.keys() : [0, n >> 2, n >> 1, (n * 3) >> 2]) stroke([l.pts[i], top[i]]);
    }
    if (l.label && labels[l.label] && part > 0.55) {
      const [x, y] = flat(view(l.at!));
      c.globalAlpha = alpha * range(part, 0.55, 1);
      const tag = labels[l.label];
      const [tw, th] = [tag.width / LABEL_SCALE, tag.height / LABEL_SCALE];
      c.save();
      c.translate(x, y);
      if (l.at![2] === 0) c.rotate(-Math.PI / 2);
      c.drawImage(tag, -tw / 2, -th / 2, tw, th);
      c.restore();
    }
  }
  if (rise > 0) {
    c.globalAlpha = lines;
    c.strokeStyle = INK;
    c.lineWidth = 1.8 * small;
    for (const shape of RISING) stroke(shape(rise));
  }
  if (pen && !k) {
    // the pencil
    c.globalAlpha = 1;
    c.fillStyle = c.strokeStyle = WALNUT;
    c.beginPath();
    c.arc(pen[0], pen[1], 4.5, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(pen[0], pen[1]);
    c.lineTo(pen[0] + 30, pen[1] - 46);
    c.stroke();
  }
  c.globalAlpha = 1;
}
