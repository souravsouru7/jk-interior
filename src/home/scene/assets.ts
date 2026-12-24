import * as THREE from "three";
import type { Part } from "./builder";
import { PIECES, type PieceDef } from "./pieces";
import { loading } from "../loading";
import { makeLibrary, type Library, type Uniform } from "./materials";
import { MESS, type MessDef } from "./site";
import { loadTextures } from "./textures";

export type Assets = {
  lib: Library;
  pieces: { def: PieceDef; parts: Part[] }[];
  mess: { def: MessDef; parts: Part[] }[];
  /** Resolves when the textures are painted. */
  painted: Promise<void>;
};

const breathe = () => new Promise<void>((r) => setTimeout(r, 0));

/**
 * Textures are painted in workers; the geometry is built here in small steps
 * with pauses between them, so the page never freezes while the scene loads.
 */
export async function loadAssets(phone: boolean, signal: AbortSignal): Promise<Assets> {
  const textures = loadTextures(phone, (v) => loading.report("textures", v));
  signal.addEventListener("abort", textures.cancel);
  // reported by whoever waits for it; without this an early failure counts as unhandled
  textures.ready.catch(() => {});
  const pieces: Assets["pieces"] = [];
  const mess: Assets["mess"] = [];
  const built = () => loading.report("shapes", (mess.length + pieces.length) / (MESS.length + PIECES.length));
  for (const def of MESS) {
    mess.push({ def, parts: def.build() });
    built();
    await breathe();
  }
  for (const def of PIECES) {
    pieces.push({ def, parts: def.build() });
    built();
    await breathe();
  }
  const lib = makeLibrary(textures.tex);
  if (signal.aborted) throw new DOMException("cancelled", "AbortError");
  return { lib, pieces, mess, painted: textures.ready };
}

export function disposeAssets(a: Assets) {
  for (const { parts } of [...a.pieces, ...a.mess]) parts.forEach((p) => p.geo.dispose());
  Object.values(a.lib.tex).forEach((t) => {
    t.map.dispose();
    t.normalMap.dispose();
  });
  a.lib.all.forEach((m) => m.dispose());
}

/** Turns built parts into meshes that share one dissolve value. */
export function assemble(parts: Part[], lib: Library, fade: Uniform, sway?: Uniform) {
  const group = new THREE.Group();
  for (const { mat, geo } of parts) {
    const mesh = new THREE.Mesh(geo, lib.get(mat, fade, sway));
    const glows = mat === "opal" || mat === "bulb" || mat === "led";
    mesh.castShadow = !glows && mat !== "curtain";
    mesh.receiveShadow = !glows;
    group.add(mesh);
  }
  return group;
}
