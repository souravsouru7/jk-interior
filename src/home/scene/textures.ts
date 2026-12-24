import * as THREE from "three";
import type { TexData, TexName } from "./textures.worker";

export type { TexName };
export type TexSet = Record<TexName, { map: THREE.DataTexture; normalMap: THREE.DataTexture }>;

/** Shared between workers, slowest first: each takes the next one as soon as it is free. */
const NAMES: TexName[] = ["oak", "walnut", "travertine", "limewash", "concrete", "boucle", "brick", "rug", "linen"];

function empty(srgb: boolean, anisotropy: number) {
  const t = new THREE.DataTexture(null, 1, 1, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = anisotropy;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return t;
}

function paint(t: THREE.DataTexture, data: Uint8Array<ArrayBuffer>, size: number) {
  t.image = { data, width: size, height: size };
  // the graphics card has its own copy afterwards, so give the memory back
  t.onUpdate = () => {
    t.image = { data: null as unknown as Uint8ClampedArray, width: size, height: size };
    t.onUpdate = null as unknown as () => void;
  };
  t.needsUpdate = true;
}

/**
 * The textures exist at once, still empty, so the materials that use them can be compiled
 * while the workers paint. Nothing may be drawn before `ready`.
 */
export function loadTextures(phone: boolean, onProgress: (part: number) => void): { tex: TexSet; ready: Promise<void>; cancel: () => void } {
  const aniso = phone ? 4 : 8;
  const tex = Object.fromEntries(NAMES.map((n) => [n, { map: empty(true, aniso), normalMap: empty(false, aniso) }])) as TexSet;
  const count = Math.min(4, Math.max(2, (navigator.hardwareConcurrency || 4) - 2));
  const workers = Array.from({ length: count }, () => new Worker(new URL("./textures.worker.ts", import.meta.url)));
  const cancel = () => workers.forEach((w) => w.terminate());
  const ready = new Promise<void>((resolve, reject) => {
    const queue = [...NAMES];
    let left = queue.length;
    workers.forEach((w) => {
      const next = () => {
        const name = queue.shift();
        if (name) w.postMessage({ names: [name], scale: phone ? 0.5 : 1 });
      };
      w.onerror = (e) => reject(new Error(e.message));
      w.onmessage = ({ data }: MessageEvent<TexData>) => {
        paint(tex[data.name].map, data.color as Uint8Array<ArrayBuffer>, data.size);
        paint(tex[data.name].normalMap, data.normal as Uint8Array<ArrayBuffer>, data.size);
        onProgress(1 - --left / NAMES.length);
        next();
        if (left === 0) {
          cancel();
          resolve();
        }
      };
      next();
    });
  });
  return { tex, ready, cancel };
}
