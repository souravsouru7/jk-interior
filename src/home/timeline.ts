/** Pure functions that turn the story value into what should be seen. */
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
export const ramp = (v: number, a: number, b: number) => smooth(range(v, a, b));
export const outQuint = (t: number) => 1 - Math.pow(1 - t, 5);
export const damp = (a: number, b: number, lambda: number, dt: number) => mix(a, b, 1 - Math.exp(-lambda * dt));

export const processStep = (story: number) => (clamp(story, 4, 5) - 4) * 5;

/** Day counter: planning is quick, execution takes most of the sixty days. */
const DAYS = [1, 6, 19, 27, 60, 60];
export function dayAt(progress: number) {
  const s = clamp(progress) * 5;
  const i = Math.min(4, Math.floor(s));
  return Math.floor(mix(DAYS[i], DAYS[i + 1], s - i));
}

/** How far a piece of furniture has been set down: 0 absent, 1 landed. */
export function presence(story: number, heroStart: number, heroDur: number, order: number) {
  if (story < 3) return range(story, heroStart, heroStart + heroDur);
  if (story < 4) return 1 - range(story, 3.08 + (1 - order) * 0.25, 3.5 + (1 - order) * 0.25);
  if (story < 5) return range(processStep(story), 3.02 + order * 0.55, 3.42 + order * 0.55);
  return 1;
}

/** Walnut outlines of the planned furniture (process, "Design"). */
export function outline(story: number, order: number) {
  if (story <= 4 || story >= 5) return 0;
  const s = processStep(story);
  return ramp(s, 1 + order * 0.45, 1.4 + order * 0.45) * (1 - ramp(s, 3.1 + order * 0.55, 3.5 + order * 0.55));
}

export const floorGrid = (story: number) =>
  ramp(processStep(story), 0.85, 1.25) * (1 - ramp(processStep(story), 2, 2.5)) * (story < 5 ? 1 : 0);

/** 0 = raw concrete, 1 = finished oak and limewash. */
export function finish(story: number) {
  if (story < 3) return ramp(story, 0.2, 0.58);
  if (story < 4) return 1 - ramp(story, 3.1, 3.75);
  if (story < 5) return ramp(processStep(story), 2, 2.8);
  return 1;
}

/** Weight of the high "architect's model" view. */
export const modelView = (story: number) => ramp(story, 3.05, 3.7) * (1 - ramp(story, 5.1, 5.6));

/** The mess: 0 at rest, 1 gone. Each item has its own delay and duration. */
export const messGone = (story: number, delay: number, dur: number) => range(story, 0.2 + delay, 0.2 + delay + dur);
export const windUp = (story: number) => ramp(story, 0.15, 0.2);

/* ---------------------------------------------------------------- camera */
type Shot = { t: number; p: number[]; l: number[]; fov: number; sx?: number; sy?: number };

/** sx / sy slide the picture right / up (fraction of the screen) to leave room for text. */
const WIDE: Shot[] = [
  { t: 0, p: [-0.5, 1.62, 6.5], l: [0.05, 1.35, -1], fov: 46, sx: 0.08 },
  { t: 0.35, p: [-0.15, 1.56, 5.6], l: [0.3, 1.25, -1.2], fov: 45.5, sx: 0.09 },
  { t: 0.7, p: [0.25, 1.4, 4.5], l: [0.75, 1.05, -1.5], fov: 44, sx: 0.12 },
  { t: 1, p: [0.55, 1.2, 3.35], l: [1.15, 0.82, -1.8], fov: 42, sx: 0.17 },
  { t: 2, p: [-0.3, 1.5, 5.1], l: [0.1, 1.3, -1.5], fov: 47, sx: 0.12 },
  { t: 3, p: [0.1, 1.6, 4.9], l: [0.2, 1.25, -1.5], fov: 47, sx: 0.12 },
  { t: 3.5, p: [2, 5.4, 8], l: [0.2, 0.7, -0.8], fov: 42, sx: 0.13 },
  { t: 4, p: [4.5, 11.3, 13], l: [0, 0.3, 0], fov: 36, sx: 0.195, sy: -0.03 },
  { t: 5, p: [2.3, 10.7, 13.7], l: [0, 0.3, 0], fov: 36, sx: 0.195, sy: -0.03 },
  { t: 5.5, p: [0.1, 3.4, 4.6], l: [3, 1.1, 0.8], fov: 40, sx: 0.17 },
  { t: 6, p: [-0.95, 1.5, 1.8], l: [4.5, 1.5, 1.8], fov: 40, sx: 0.18 },
  { t: 8, p: [-0.75, 1.5, 1.8], l: [4.5, 1.5, 1.8], fov: 40, sx: 0.18 },
  { t: 9, p: [0.35, 2.3, 7.6], l: [-0.45, 0.95, -0.4], fov: 44, sx: 0.17 },
  { t: 11, p: [0.1, 2.15, 7.2], l: [-0.45, 0.95, -0.4], fov: 44, sx: 0.17 },
  { t: 11.35, p: [0.9, 1.75, 3.4], l: [1.7, 1.3, -1.2], fov: 46, sx: 0.12 },
  { t: 11.62, p: [1.25, 1.55, 1.1], l: [4.2, 1.35, 0.9], fov: 48, sx: 0.08 },
  { t: 11.85, p: [1.3, 1.5, 0.2], l: [3.1, 1.35, 3], fov: 46, sx: 0.13 },
  { t: 12.1, p: [1.25, 1.5, -0.2], l: [1.62, 1.32, 3.5], fov: 44, sx: 0.18 },
  { t: 13, p: [1.45, 1.48, 0.55], l: [1.62, 1.32, 3.5], fov: 43, sx: 0.18 },
  { t: 14, p: [1.45, 1.48, 0.65], l: [1.62, 1.32, 3.5], fov: 43, sx: 0.18 },
];

const TALL: Shot[] = [
  { t: 0, p: [0, 1.65, 8.2], l: [0.1, 1.35, -1], fov: 60, sy: 0.1 },
  { t: 0.35, p: [0.2, 1.6, 7.3], l: [0.3, 1.3, -1.2], fov: 60, sy: 0.12 },
  { t: 0.7, p: [0.6, 1.45, 6], l: [0.8, 1.1, -1.5], fov: 59, sy: 0.15 },
  { t: 1, p: [1, 1.3, 5], l: [1.2, 0.85, -1.9], fov: 60, sy: 0.275 },
  { t: 2, p: [0.4, 1.55, 6.6], l: [0.5, 1.3, -1.5], fov: 60, sy: 0.17 },
  { t: 3, p: [0.6, 1.6, 6.3], l: [0.5, 1.3, -1.5], fov: 60, sy: 0.17 },
  { t: 3.5, p: [2, 6.5, 10], l: [0.2, 0.7, -0.6], fov: 60, sy: 0.15 },
  { t: 4, p: [3.4, 11.6, 12.4], l: [0, 0, 0], fov: 58, sy: 0.15 },
  { t: 5, p: [1.7, 11.2, 12.8], l: [0, 0, 0], fov: 58, sy: 0.15 },
  { t: 5.5, p: [-0.2, 4.4, 5.2], l: [3, 1.1, 0.8], fov: 58, sy: 0.12 },
  { t: 6, p: [-1.95, 1.5, 1.8], l: [4.5, 1.5, 1.8], fov: 58, sy: 0.1 },
  { t: 8, p: [-1.85, 1.5, 1.8], l: [4.5, 1.5, 1.8], fov: 58, sy: 0.1 },
  { t: 9, p: [0.2, 2.9, 9.4], l: [-0.55, 0.9, -0.2], fov: 62, sy: 0.2 },
  { t: 11, p: [0, 2.7, 9], l: [-0.55, 0.9, -0.2], fov: 62, sy: 0.2 },
  { t: 11.35, p: [0.9, 1.8, 3.6], l: [1.7, 1.3, -1.2], fov: 60, sy: 0.15 },
  { t: 11.62, p: [1.25, 1.55, 0.6], l: [4.2, 1.35, 0.6], fov: 58, sy: 0.12 },
  { t: 11.85, p: [1.3, 1.5, -0.6], l: [3.1, 1.35, 3], fov: 56, sy: 0.14 },
  { t: 12.1, p: [1.4, 1.5, -1.3], l: [1.6, 1.2, 3.5], fov: 58, sy: 0.23 },
  { t: 13, p: [1.5, 1.48, -0.8], l: [1.6, 1.2, 3.5], fov: 58, sy: 0.23 },
  { t: 14, p: [1.5, 1.48, -0.7], l: [1.6, 1.2, 3.5], fov: 58, sy: 0.23 },
];

const vec = (s: Shot) => [...s.p, ...s.l, s.fov, s.sx ?? 0, s.sy ?? 0];

/**
 * Monotone cubic interpolation: smooth through every key, and it never
 * overshoots or doubles back between two keys.
 */
function track(shots: Shot[]) {
  const t = shots.map((s) => s.t);
  const v = shots.map(vec);
  const n = t.length;
  const dims = v[0].length;
  const m = v.map(() => new Array<number>(dims).fill(0));
  for (let d = 0; d < dims; d++) {
    const slope = (i: number) => (v[i + 1][d] - v[i][d]) / (t[i + 1] - t[i]);
    for (let i = 1; i < n - 1; i++) {
      const a = slope(i - 1);
      const b = slope(i);
      if (a * b > 0) {
        const h0 = t[i] - t[i - 1];
        const h1 = t[i + 1] - t[i];
        const w1 = 2 * h1 + h0;
        const w2 = h1 + 2 * h0;
        m[i][d] = (w1 + w2) / (w1 / a + w2 / b);
      }
    }
  }
  return (at: number, out: number[]) => {
    const x = clamp(at, t[0], t[n - 1]);
    let i = 0;
    while (i < n - 2 && x > t[i + 1]) i++;
    const h = t[i + 1] - t[i];
    const u = (x - t[i]) / h;
    const u2 = u * u;
    const u3 = u2 * u;
    for (let d = 0; d < dims; d++) {
      out[d] =
        (2 * u3 - 3 * u2 + 1) * v[i][d] + (u3 - 2 * u2 + u) * h * m[i][d] + (-2 * u3 + 3 * u2) * v[i + 1][d] + (u3 - u2) * h * m[i + 1][d];
    }
    return out;
  };
}

const wide = track(WIDE);
const tall = track(TALL);
const a: number[] = [];
const b: number[] = [];

/** [px, py, pz, lx, ly, lz, fov, shiftX, shiftY] for this story value and screen shape. */
export function cameraAt(story: number, aspect: number, out: number[]) {
  const k = 1 - ramp(aspect, 1, 1.35);
  wide(story, a);
  tall(story, b);
  for (let i = 0; i < 9; i++) out[i] = mix(a[i], b[i], k);
  return out;
}

/* -------------------------------------------------------------- lighting */
export type Light = {
  alt: number; // sun height, degrees
  az: number; // sun direction, degrees from the window wall
  sun: number[];
  sunI: number;
  fill: number[];
  fillI: number;
  env: number;
  skyTop: number[];
  skyLow: number[];
  lamps: number;
  exposure: number;
};

const rgb = (hex: number) =>
  [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });

const L = (
  h: number, alt: number, az: number, sun: number, sunI: number, fill: number, fillI: number,
  env: number, top: number, low: number, lamps: number, exposure: number,
): [number, Light] => [
  h,
  { alt, az, sun: rgb(sun), sunI, fill: rgb(fill), fillI, env, skyTop: rgb(top), skyLow: rgb(low), lamps, exposure },
];

const NIGHT = [22, -34, 0x8fa6d8, 0.35, 0x9a8f98, 0.24, 0.1, 0x0d1730, 0x26304e, 1, 1.12] as const;

const HOURS: [number, Light][] = [
  L(0, ...NIGHT),
  L(4.6, ...NIGHT),
  L(5.6, 30, -30, 0xffd9c0, 1.4, 0xc3cbe0, 0.7, 0.3, 0x7f9cc6, 0xf0cfc0, 0.45, 1.05),
  L(7.2, 40, -28, 0xfff0e0, 4.2, 0xdce6f4, 1.15, 0.46, 0x9dbfe4, 0xe9eef2, 0, 1),
  L(9.8, 48, -18, 0xfff6ea, 4.8, 0xe6ecf4, 1.25, 0.5, 0x8fb6e2, 0xe4edf4, 0, 1),
  L(12.5, 54, 6, 0xffffff, 4.6, 0xf1f1ee, 1.4, 0.54, 0x86b2e4, 0xe3eef6, 0, 1),
  L(15.6, 42, 20, 0xfff3df, 4.8, 0xf2ece2, 1.3, 0.5, 0x8fb5e0, 0xeceae2, 0, 1),
  L(17.3, 21, 26, 0xffb873, 5.6, 0xf3d5b8, 0.85, 0.36, 0x8fa9cb, 0xffcf94, 0.3, 1.04),
  L(18.6, 13, 30, 0xff9250, 3.4, 0xdcb4a6, 0.6, 0.26, 0x6b7db0, 0xffa770, 0.75, 1.08),
  L(19.6, 14, 24, 0x9fa5dc, 0.7, 0x8f92bd, 0.38, 0.15, 0x2a3a6b, 0xb87f86, 1, 1.12),
  L(20.8, ...NIGHT),
  L(24, ...NIGHT),
];

export function mixLight(x: Light, y: Light, t: number, out: Light): Light {
  const c = (p: number[], q: number[]) => [mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t)];
  out.sun = c(x.sun, y.sun);
  out.fill = c(x.fill, y.fill);
  out.skyTop = c(x.skyTop, y.skyTop);
  out.skyLow = c(x.skyLow, y.skyLow);
  for (const k of ["alt", "az", "sunI", "fillI", "env", "lamps", "exposure"] as const) out[k] = mix(x[k], y[k], t);
  return out;
}

export const newLight = (): Light => ({ ...HOURS[0][1] });

export function lightAtHour(hour: number, out: Light) {
  const h = ((hour % 24) + 24) % 24;
  let i = 0;
  while (h > HOURS[i + 1][0]) i++;
  const t = range(h, HOURS[i][0], HOURS[i + 1][0]);
  return mixLight(HOURS[i][1], HOURS[i + 1][1], t * t * (3 - 2 * t), out);
}

export const formatHour = (hour: number) => {
  const total = Math.round((((hour % 24) + 24) % 24) * 60) % 1440;
  const h = Math.floor(total / 60);
  const m = String(total % 60).padStart(2, "0");
  return `${h % 12 === 0 ? 12 : h % 12}:${m} ${h < 12 ? "am" : "pm"}`;
};

export const lightLine = (hour: number) => {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 5 && h < 10) return "Soft morning sun.";
  if (h >= 10 && h < 16) return "Bright daylight.";
  if (h >= 16 && h < 19) return "Low golden sun.";
  return "The lamps are on.";
};
