/**
 * Paints every surface texture (colour + matching normal map) from noise.
 * Runs off the main thread so the page stays responsive while it works.
 */
export type TexName =
  | "oak" | "walnut" | "travertine" | "limewash" | "concrete" | "boucle" | "linen" | "brick" | "rug";
export type TexData = { name: TexName; size: number; color: Uint8Array; normal: Uint8Array };

type RGB = [number, number, number];
type Texel = [number, number, number, number]; // r, g, b (0-255), height

const cl = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const step = (v: number, a: number, b: number) => {
  const t = cl((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mixC = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

function hash(x: number, y: number, s: number) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 2147483647 ^ 0x5bd1e995);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Value noise that repeats after px by py cells, so every texture tiles. */
function noise(x: number, y: number, px: number, py: number, s: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  let fx = x - xi;
  let fy = y - yi;
  fx = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  fy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const x0 = mod(xi, px);
  const x1 = mod(xi + 1, px);
  const y0 = mod(yi, py);
  const y1 = mod(yi + 1, py);
  return lerp(lerp(hash(x0, y0, s), hash(x1, y0, s), fx), lerp(hash(x0, y1, s), hash(x1, y1, s), fx), fy);
}
function fbm(u: number, v: number, fx: number, fy: number, oct: number, s: number) {
  let a = 0.5;
  let sum = 0;
  let norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += a * noise(u * fx, v * fy, fx, fy, s + i);
    norm += a;
    a *= 0.5;
    fx *= 2;
    fy *= 2;
  }
  return sum / norm;
}

/** Distance to the nearest scattered point (cells repeat). */
function cells(x: number, y: number, p: number, s: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  let d = 9;
  for (let j = -1; j < 2; j++)
    for (let i = -1; i < 2; i++) {
      const cx = mod(xi + i, p);
      const cy = mod(yi + j, p);
      const dx = xi + i + hash(cx, cy, s) - x;
      const dy = yi + j + hash(cx, cy, s + 7) - y;
      d = Math.min(d, dx * dx + dy * dy);
    }
  return Math.sqrt(d);
}

const painters: Record<TexName, { size: number; bump: number; at: (u: number, v: number) => Texel }> = {
  // 2 m x 2 m: ten boards, grain along u
  oak: {
    size: 1024,
    bump: 2.2,
    at(u, v) {
      const rows = 10;
      const row = Math.floor(v * rows);
      const fv = v * rows - row;
      const off = hash(row, 3, 11);
      const along = mod(u + off, 1) * 1.5;
      const board = Math.floor(along);
      const fu = along - board;
      const id = row * 7 + board;
      const tone = hash(id, 5, 21);
      const warp = fbm(u, v, 3, 20, 3, id * 13);
      const rings = 0.5 + 0.5 * Math.sin((fv * 5 + warp * 9 + tone * 20) * 3.1);
      const fine = fbm(u, v, 10, 260, 3, id * 3 + 100);
      const pore = step(fbm(u, v, 24, 420, 2, 300), 0.62, 0.8);
      let c = mixC([203, 170, 129], [172, 134, 94], rings * 0.42 + fine * 0.5);
      const t = 0.9 + tone * 0.2;
      c = [c[0] * t, c[1] * t, c[2] * (t - 0.02)];
      c = mixC(c, [120, 88, 58], pore * 0.35);
      const seam = Math.min(step(fv, 0, 0.016), step(1 - fv, 0, 0.016), step(fu, 0, 0.0022), step(1.5 - along > 0.5 ? 1 - fu : 1.5 - along, 0, 0.0022));
      c = mixC([66, 46, 30], c, 0.25 + 0.75 * seam);
      return [c[0], c[1], c[2], seam * 1.3 + fine * 0.22 - pore * 0.25 + tone * 0.1];
    },
  },
  // 1.2 m x 1.2 m, grain along u
  walnut: {
    size: 512,
    bump: 0.9,
    at(u, v) {
      const warp = fbm(u, v, 2, 6, 4, 40);
      const rings = 0.5 + 0.5 * Math.sin((v * 6.2832 * 7 + warp * 22) * 1);
      const fine = fbm(u, v, 6, 150, 3, 60);
      const pore = step(fbm(u, v, 20, 256, 2, 80), 0.63, 0.82);
      let c = mixC([164, 121, 86], [111, 77, 52], rings * 0.5 + fine * 0.45);
      c = mixC(c, [74, 50, 34], pore * 0.45);
      return [c[0], c[1], c[2], fine * 0.5 - pore * 0.6];
    },
  },
  // 1 m x 1 m, bands along u
  travertine: {
    size: 512,
    bump: 2,
    at(u, v) {
      const w = fbm(u, v, 2, 4, 4, 5);
      const band = fbm(u, v + w * 0.05, 2, 22, 4, 9);
      const cloud = fbm(u, v, 5, 6, 4, 17);
      let c = mixC([232, 219, 198], [203, 180, 150], step(band, 0.32, 0.72) * 0.8 + cloud * 0.25);
      const holes = step(fbm(u, v, 38, 90, 2, 31), 0.66, 0.78) * step(band, 0.42, 0.62);
      c = mixC(c, [158, 132, 103], holes * 0.75);
      return [c[0], c[1], c[2], -holes * 1.6 + cloud * 0.1];
    },
  },
  // 3 m x 3 m, light grey values: tinted by the material colour
  limewash: {
    size: 512,
    bump: 0.8,
    at(u, v) {
      const a = fbm(u, v, 3, 3, 5, 70);
      const brush = fbm(u + a * 0.12, v - a * 0.1, 9, 16, 4, 77);
      const t = 212 + (a - 0.5) * 30 + (brush - 0.5) * 30;
      return [t + 6, t + 3, t - 2, brush * 0.7 + fbm(u, v, 90, 90, 2, 5) * 0.25];
    },
  },
  // 3 m x 3 m
  concrete: {
    size: 512,
    bump: 1.6,
    at(u, v) {
      const a = fbm(u, v, 3, 3, 5, 90);
      const b = fbm(u, v, 14, 14, 4, 95);
      const stain = step(fbm(u, v, 2, 3, 4, 99), 0.55, 0.72);
      const grit = hash(Math.floor(u * 512), Math.floor(v * 512), 8);
      const hole = (1 - step(cells(u * 34, v * 34, 34, 4), 0.03, 0.08)) * step(fbm(u, v, 7, 7, 2, 61), 0.58, 0.66);
      const t = 158 + (a - 0.5) * 40 + (b - 0.5) * 34 + (grit - 0.5) * 12 - stain * 20 - hole * 50;
      return [t + 2, t, t - 5, b * 0.8 + grit * 0.1 - hole * 1.6];
    },
  },
  // 0.4 m x 0.4 m: looped yarn
  boucle: {
    size: 512,
    bump: 5,
    at(u, v) {
      const wx = fbm(u, v, 8, 8, 2, 3) * 0.05;
      const d = cells((u + wx) * 30, (v - wx) * 30, 30, 12);
      const d2 = cells((u - wx) * 46, (v + wx) * 46, 46, 22);
      const loop = Math.max(1 - d * 1.25, (1 - d2 * 1.3) * 0.8);
      const t = 172 + cl(loop) * 78;
      return [t, t - 1, t - 4, cl(loop) * 1.6 + hash(Math.floor(u * 512), Math.floor(v * 512), 4) * 0.12];
    },
  },
  // 0.12 m x 0.12 m: plain weave
  linen: {
    size: 256,
    bump: 2.4,
    at(u, v) {
      const n = 32;
      const x = u * n;
      const y = v * n;
      const over = (Math.floor(x) + Math.floor(y)) % 2 === 0;
      const px = Math.sin((x % 1) * Math.PI);
      const py = Math.sin((y % 1) * Math.PI);
      const slub = noise(over ? u * 4 : u * n, over ? v * n : v * 4, over ? 4 : n, over ? n : 4, 6);
      const h = over ? py * (0.6 + 0.4 * px) : px * (0.6 + 0.4 * py);
      const t = 200 + h * 40 + (slub - 0.5) * 34;
      return [t, t - 1, t - 5, h];
    },
  },
  // 0.92 m x 0.92 m: four bricks by twelve courses
  brick: {
    size: 512,
    bump: 5,
    at(u, v) {
      const course = Math.floor(v * 12);
      const fv = v * 12 - course;
      const x = u * 4 + (course % 2) * 0.5;
      const col = mod(Math.floor(x), 4);
      const fu = x - Math.floor(x);
      const rough = fbm(u, v, 40, 40, 3, 14);
      const e = (rough - 0.5) * 0.05;
      const inside = Math.min(step(fu, 0.02 + e, 0.05 + e), step(1 - fu, 0.02 + e, 0.05 + e), step(fv, 0.06 + e, 0.15 + e), step(1 - fv, 0.06 + e, 0.15 + e));
      const id = hash(col, course, 2);
      const brick = mixC([176, 98, 70], [138, 70, 50], id * 0.8 + (rough - 0.5) * 0.9);
      const m = 168 + (rough - 0.5) * 60;
      const c = mixC([m, m - 5, m - 14], brick, inside);
      return [c[0], c[1], c[2], inside * 1.4 + rough * 0.7];
    },
  },
  // 0.6 m x 0.6 m: ribbed wool
  rug: {
    size: 512,
    bump: 4,
    at(u, v) {
      const w = (fbm(u, v, 8, 8, 2, 33) - 0.5) * 0.3;
      const rib = 0.5 + 0.5 * Math.sin((v * 44 + w) * Math.PI * 2);
      const knot = 0.5 + 0.5 * Math.sin((u * 60 + Math.floor(v * 44) * 0.5) * Math.PI * 2);
      const n = fbm(u, v, 60, 60, 2, 8);
      const t = 178 + rib * 36 + knot * 14 + (n - 0.5) * 36;
      return [t, t - 3, t - 9, rib * 1 + knot * 0.4 + n * 0.6];
    },
  },
};

function paint(name: TexName, scale: number): TexData {
  const { at, bump } = painters[name];
  const size = Math.max(256, Math.round(painters[name].size * scale));
  const color = new Uint8Array(size * size * 4);
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const [r, g, b, h] = at(x / size, y / size);
      color[i * 4] = cl(r, 0, 255);
      color[i * 4 + 1] = cl(g, 0, 255);
      color[i * 4 + 2] = cl(b, 0, 255);
      color[i * 4 + 3] = 255;
      height[i] = h;
    }
  const normal = new Uint8Array(size * size * 4);
  const k = bump * (size / painters[name].size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const l = height[y * size + ((x + size - 1) % size)];
      const r = height[y * size + ((x + 1) % size)];
      const d = height[((y + size - 1) % size) * size + x];
      const t = height[((y + 1) % size) * size + x];
      const nx = (l - r) * k;
      const ny = (d - t) * k;
      const len = Math.hypot(nx, ny, 1);
      normal[i * 4] = (nx / len) * 127.5 + 127.5;
      normal[i * 4 + 1] = (ny / len) * 127.5 + 127.5;
      normal[i * 4 + 2] = (1 / len) * 127.5 + 127.5;
      normal[i * 4 + 3] = 255;
    }
  return { name, size, color, normal };
}

const ctx = self as unknown as DedicatedWorkerGlobalScope;
ctx.onmessage = (e: MessageEvent<{ names: TexName[]; scale: number }>) => {
  for (const name of e.data.names) {
    const tex = paint(name, e.data.scale);
    ctx.postMessage(tex, [tex.color.buffer as ArrayBuffer, tex.normal.buffer as ArrayBuffer]);
  }
};
