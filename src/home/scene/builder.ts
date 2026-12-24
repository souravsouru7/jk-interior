import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { MatName } from "./materials";

type V3 = [number, number, number];
type Axis = "x" | "y" | "z";
type Deform = (p: THREE.Vector3, n: THREE.Vector3) => void;
type Place = { rot?: V3; scale?: V3; bend?: Deform };
type Grain = { grain?: Axis };

/**
 * A box with rounded edges. `c` is the number of segments in each rounded
 * corner, `m` the number across the flat part (needed only when bending),
 * `puff` swells the faces outward like a cushion.
 */
export function roundedBox(w: number, h: number, d: number, r: number, c = 2, m = 1, puff = 0) {
  const size = [w, h, d];
  const R = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const n = 2 * c + m;
  const geo = new THREE.BoxGeometry(w, h, d, n, n, n).toNonIndexed();
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  const at = (size1: number, i: number) => {
    const half = size1 / 2;
    if (i <= c) return -half + (R * i) / c;
    if (i >= n - c) return half - (R * (n - i)) / c;
    return -half + R + ((size1 - 2 * R) * (i - c)) / m;
  };
  const p = new THREE.Vector3();
  const q = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    const v = [p.x, p.y, p.z].map((x, k) => at(size[k], Math.round((x / size[k] + 0.5) * n)));
    q.set(...(v.map((x, k) => THREE.MathUtils.clamp(x, -size[k] / 2 + R, size[k] / 2 - R)) as V3));
    p.set(v[0], v[1], v[2]).sub(q).normalize();
    if (puff) {
      const f = v.map((x, k) => Math.cos((x / size[k]) * Math.PI * 0.94));
      const big = p.x * p.x * f[1] * f[2] + p.y * p.y * f[0] * f[2] + p.z * p.z * f[0] * f[1];
      q.addScaledVector(p, puff * big);
    }
    q.addScaledVector(p, R);
    pos.setXYZ(i, q.x, q.y, q.z);
    nor.setXYZ(i, p.x, p.y, p.z);
  }
  if (puff) smoothNormals(geo);
  return geo;
}

/** Averages normals between vertices that share a position. */
export function smoothNormals(geo: THREE.BufferGeometry) {
  const pos = geo.attributes.position;
  const sums = new Map<string, THREE.Vector3>();
  const keys: string[] = [];
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < pos.count; i++)
    keys.push(`${Math.round(pos.getX(i) * 5e3)},${Math.round(pos.getY(i) * 5e3)},${Math.round(pos.getZ(i) * 5e3)}`);
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1).sub(a);
    c.fromBufferAttribute(pos, i + 2).sub(a);
    b.cross(c);
    for (let k = 0; k < 3; k++) {
      const key = keys[i + k];
      const s = sums.get(key);
      if (s) s.add(b);
      else sums.set(key, b.clone());
    }
  }
  const nor = geo.attributes.normal;
  sums.forEach((s) => s.normalize());
  for (let i = 0; i < pos.count; i++) {
    const s = sums.get(keys[i])!;
    nor.setXYZ(i, s.x, s.y, s.z);
  }
}

/** Gives every triangle texture coordinates in metres, looking along its main axis. */
export function metreUV(geo: THREE.BufferGeometry, grain: Axis = "x", ox = 0, oy = 0) {
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const axes: Axis[] = ["x", "y", "z"];
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1).sub(a);
    c.fromBufferAttribute(pos, i + 2).sub(a);
    b.cross(c);
    const n = [Math.abs(b.x), Math.abs(b.y), Math.abs(b.z)];
    const main = n[0] > n[1] && n[0] > n[2] ? 0 : n[1] > n[2] ? 1 : 2;
    const rest = axes.filter((_, k) => k !== main);
    const u = rest.includes(grain) ? grain : rest[0];
    const v = rest.find((x) => x !== u)!;
    for (let k = 0; k < 3; k++) {
      a.fromBufferAttribute(pos, i + k);
      uv[(i + k) * 2] = a[u] + ox;
      uv[(i + k) * 2 + 1] = a[v] + oy;
    }
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}

export type Part = { mat: MatName; geo: THREE.BufferGeometry };

/** Collects simple shapes and merges them into one mesh per material. */
export class Builder {
  private bins = new Map<MatName, THREE.BufferGeometry[]>();
  private seed = 1;
  private xf = new THREE.Matrix4();

  /** Everything added after this call is placed inside this transform. */
  frame(x = 0, y = 0, z = 0, ry = 0) {
    this.xf.makeRotationY(ry).setPosition(x, y, z);
    return this;
  }

  geo(mat: MatName, g: THREE.BufferGeometry, at: V3 = [0, 0, 0], o: Place & Grain & { keepUV?: boolean } = {}) {
    const flat = g.index ? g.toNonIndexed() : g;
    if (!o.keepUV) {
      this.seed = (this.seed * 16807) % 2147483647;
      metreUV(flat, o.grain, (this.seed % 97) / 13, (this.seed % 89) / 17);
    }
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...at),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot ?? [0, 0, 0]))),
      new THREE.Vector3(...(o.scale ?? [1, 1, 1])),
    );
    flat.applyMatrix4(m);
    if (o.bend) {
      const p = new THREE.Vector3();
      const n = new THREE.Vector3();
      const { position, normal } = flat.attributes;
      for (let i = 0; i < position.count; i++) {
        p.fromBufferAttribute(position, i);
        n.fromBufferAttribute(normal, i);
        o.bend(p, n);
        position.setXYZ(i, p.x, p.y, p.z);
        normal.setXYZ(i, n.x, n.y, n.z);
      }
    }
    flat.applyMatrix4(this.xf);
    for (const k of Object.keys(flat.attributes)) if (!["position", "normal", "uv"].includes(k)) flat.deleteAttribute(k);
    const bin = this.bins.get(mat);
    if (bin) bin.push(flat);
    else this.bins.set(mat, [flat]);
    return this;
  }

  box(mat: MatName, size: V3, at: V3, o: Place & Grain & { r?: number; c?: number; m?: number; puff?: number } = {}) {
    return this.geo(mat, roundedBox(...size, o.r ?? 0.006, o.c ?? 2, o.m ?? 1, o.puff ?? 0), at, o);
  }

  /** Cylinder standing on `at`, with softened rims. */
  cyl(mat: MatName, r: number, h: number, at: V3, o: Place & Grain & { r2?: number; bevel?: number; seg?: number } = {}) {
    const b = Math.min(o.bevel ?? 0.006, h / 2, r);
    const top = o.r2 ?? r;
    return this.lathe(mat, [[0, 0], [r - b, 0], [r - b * 0.3, b * 0.3], [r, b], [top, h - b], [top - b * 0.3, h - b * 0.3], [top - b, h], [0, h]], at, o);
  }

  /** Turned shape from [radius, height] points. */
  lathe(mat: MatName, pts: [number, number][], at: V3, o: Place & Grain & { seg?: number } = {}) {
    return this.geo(mat, new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(Math.max(x, 1e-4), y)), o.seg ?? 32), at, o);
  }

  tube(mat: MatName, pts: V3[], r: number, o: Place & { seg?: number; radial?: number; closed?: boolean } = {}) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), o.closed ?? false, "centripetal");
    return this.geo(mat, new THREE.TubeGeometry(curve, o.seg ?? 24, r, o.radial ?? 8, o.closed ?? false), [0, 0, 0], o);
  }

  ball(mat: MatName, r: number, at: V3, o: Place & { seg?: number } = {}) {
    return this.geo(mat, new THREE.SphereGeometry(r, o.seg ?? 24, Math.round((o.seg ?? 24) * 0.7)), at, o);
  }

  /** A panel of vertical half-round reeds, facing +z, bottom centre on `at`. */
  flutes(mat: MatName, w: number, h: number, at: V3, o: Place & { pitch?: number; depth?: number } = {}) {
    const count = Math.max(1, Math.round(w / (o.pitch ?? 0.045)));
    const pitch = w / count;
    const depth = o.depth ?? pitch * 0.42;
    const K = 6;
    const pos: number[] = [];
    const nor: number[] = [];
    const uv: number[] = [];
    const col = (i: number, k: number) => {
      const a = (k / K) * Math.PI;
      const x = -w / 2 + pitch * (i + 0.5 - 0.5 * Math.cos(a));
      const l = Math.hypot(Math.cos(a) * depth, Math.sin(a) * pitch * 0.5);
      return { x, z: Math.sin(a) * depth, nx: (-Math.cos(a) * depth) / l, nz: (Math.sin(a) * pitch * 0.5) / l };
    };
    for (let i = 0; i < count; i++)
      for (let k = 0; k < K; k++) {
        const a = col(i, k);
        const b = col(i, k + 1);
        for (const [p, y] of [[a, 0], [b, 0], [b, h], [a, 0], [b, h], [a, h]] as const) {
          pos.push(p.x, y, p.z);
          nor.push(p.nx, 0, p.nz);
          uv.push(y + at[1], p.x + i * 0.031);
        }
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    return this.geo(mat, g, at, { ...o, keepUV: true });
  }

  build(): Part[] {
    return [...this.bins].map(([mat, list]) => ({ mat, geo: mergeGeometries(list, false)! }));
  }
}

/** Bends the x axis around a circle of radius R whose centre is in front (+z). */
export const bendAround = (R: number): Deform => (p, n) => {
  const a = p.x / R;
  const r = R - p.z;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  p.set(r * s, p.y, R - r * c);
  n.set(n.x * c - n.z * s, n.y, n.x * s + n.z * c);
};

export function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
