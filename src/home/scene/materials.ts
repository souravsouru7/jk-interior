import * as THREE from "three";
import type { TexName, TexSet } from "./textures";

export type MatName =
  | "oakwood" | "walnut" | "travertine" | "boucle" | "cream" | "claycloth" | "rug" | "curtain" | "brass" | "black"
  | "terracotta" | "soil" | "leaf" | "twig" | "ceramic" | "opal" | "bulb" | "led" | "paper" | "bookA" | "bookB" | "steel"
  | "plaster" | "cardboard" | "tape" | "ply" | "yellow" | "bucket" | "bag" | "tile" | "conduit" | "copper" | "wireRed"
  | "wireBlue" | "wireBlack" | "food" | "screen" | "stone";

export type Uniform<T = number> = { value: T };

/** Side length in metres that one repeat of each texture covers. */
const TILE: Record<TexName, number> = {
  oak: 2, walnut: 1.2, travertine: 1, limewash: 3, concrete: 3, boucle: 0.4, linen: 0.12, brick: 0.92, rug: 0.6,
};

type Spec = {
  tex?: TexName;
  bump?: number;
  color: number;
  rough: number;
  metal?: number;
  coat?: number;
  sheen?: number;
  glow?: number;
  glowColor?: number;
  double?: boolean;
};

const SPECS: Record<MatName, Spec> = {
  oakwood: { tex: "oak", color: 0xffffff, rough: 0.55 },
  walnut: { tex: "walnut", color: 0xffffff, rough: 0.5, bump: 0.6 },
  travertine: { tex: "travertine", color: 0xffffff, rough: 0.42, coat: 0.18 },
  boucle: { tex: "boucle", color: 0xf4ebdd, rough: 1, sheen: 0.55 },
  cream: { tex: "linen", color: 0xefe3d0, rough: 0.95, sheen: 0.4 },
  claycloth: { tex: "linen", color: 0xc08e6a, rough: 0.95, sheen: 0.5 },
  rug: { tex: "rug", color: 0xf0e4d2, rough: 1, sheen: 0.3 },
  curtain: { tex: "linen", color: 0xfbf3e6, rough: 0.95, sheen: 0.3, bump: 0.5, double: true },
  brass: { color: 0xb8915a, rough: 0.3, metal: 1 },
  black: { color: 0x1f1b18, rough: 0.45, metal: 0.2 },
  terracotta: { tex: "limewash", color: 0xc98d68, rough: 0.9 },
  soil: { tex: "concrete", color: 0x4a382b, rough: 1 },
  leaf: { color: 0x54663f, rough: 0.55, double: true },
  twig: { color: 0x8a6b4f, rough: 0.9 },
  ceramic: { tex: "limewash", color: 0xf6eee2, rough: 0.5 },
  opal: { color: 0xfff7ea, rough: 0.25, glow: 2.6, glowColor: 0xffcf96 },
  bulb: { color: 0xfff2dc, rough: 0.4, glow: 7, glowColor: 0xffc27d },
  led: { color: 0xfff2dc, rough: 0.6, glow: 4.5, glowColor: 0xffc27d },
  paper: { color: 0xf3ecdf, rough: 0.9 },
  bookA: { color: 0x9c6b4c, rough: 0.8 },
  bookB: { color: 0x5b6152, rough: 0.8 },
  steel: { color: 0xb9b6b0, rough: 0.28, metal: 1 },
  plaster: { tex: "limewash", color: 0xf7f0e5, rough: 0.92 },
  cardboard: { tex: "limewash", color: 0xd3a677, rough: 0.95, bump: 0.2 },
  tape: { color: 0xcdb088, rough: 0.35 },
  ply: { tex: "travertine", color: 0xe0b27a, rough: 0.8, bump: 0.15 },
  yellow: { color: 0xe3ab22, rough: 0.5 },
  bucket: { color: 0xe9e6df, rough: 0.45 },
  bag: { tex: "limewash", color: 0xb9b3a8, rough: 0.95 },
  tile: { tex: "limewash", color: 0xb9ab9a, rough: 0.4 },
  conduit: { color: 0xe07a2c, rough: 0.5 },
  copper: { color: 0xc87b4a, rough: 0.35, metal: 1 },
  wireRed: { color: 0xa8362a, rough: 0.5 },
  wireBlue: { color: 0x2f4f86, rough: 0.5 },
  wireBlack: { color: 0x24211f, rough: 0.5 },
  food: { color: 0xc98a45, rough: 0.8 },
  screen: { color: 0x15171a, rough: 0.2, metal: 0.4 },
  stone: { tex: "travertine", color: 0xece3d6, rough: 0.6 },
};

const DITHER = /* glsl */ `
  if (uFade < 0.999) {
    float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    if (ign >= uFade) discard;
  }`;

/** Lets a material dissolve in and out without transparency sorting problems. */
function addFade(mat: THREE.Material, fade: Uniform) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uFade = fade;
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "uniform float uFade;\nvoid main() {")
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\n${DITHER}`);
  };
}

/** Linen that breathes slowly, more towards the hem. */
function addBreath(mat: THREE.Material, fade: Uniform, time: Uniform, sway: Uniform) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uFade = fade;
    shader.uniforms.uTime = time;
    shader.uniforms.uSway = sway;
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", "uniform float uTime;\nuniform float uSway;\nvoid main() {")
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `#include <begin_vertex>
        float hang = 1.0 - clamp(position.y / 3.0, 0.0, 1.0);
        float slow = sin(uTime * 0.55 + position.x * 1.7) * 0.6 + sin(uTime * 0.31 + position.x * 4.1) * 0.4;
        transformed.z += hang * hang * (slow * 0.022 + uSway * 0.12);
        transformed.x += hang * sin(uTime * 0.4 + position.x * 2.3) * 0.008;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "uniform float uFade;\nvoid main() {")
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\n${DITHER}`);
  };
}

export type Library = {
  tex: TexSet;
  time: Uniform;
  /** 0 = raw concrete, 1 = finished. Shared by floor, walls and ceiling. */
  reveal: Uniform;
  /** Creates the named material, dissolving with `fade`. */
  get: (name: MatName, fade: Uniform, sway?: Uniform) => THREE.MeshStandardMaterial;
  /** Room surface that turns from concrete into its finish. */
  surface: (kind: "floor" | "wall" | "ceiling", fade?: Uniform) => THREE.MeshStandardMaterial;
  /** Emissive materials and how bright each is when the lamps are fully on. */
  glows: { mat: THREE.MeshStandardMaterial; full: number }[];
  all: THREE.Material[];
};

/**
 * A lamp that is off, or too far away, still costs its full share of every pixel in three.js.
 * This skips it, which is most of them for most of the story.
 */
const SKIP = "if ( directLight.visible ) RE_Direct( directLight,";
if (!THREE.ShaderChunk.lights_fragment_begin.includes(SKIP))
  THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replaceAll("RE_Direct( directLight,", SKIP);

export function makeLibrary(tex: TexSet): Library {
  for (const name of Object.keys(TILE) as TexName[]) {
    const r = 1 / TILE[name];
    tex[name].map.repeat.set(r, r);
    tex[name].normalMap.repeat.set(r, r);
  }
  const time: Uniform = { value: 0 };
  const reveal: Uniform = { value: 0 };
  const glows: Library["glows"] = [];
  const all: THREE.Material[] = [];
  const still: Uniform = { value: 0 };

  const get: Library["get"] = (name, fade, sway) => {
    const s = SPECS[name];
    // the costlier physical model only where its sheen or clearcoat can be seen
    const physical = s.sheen || s.coat ? new THREE.MeshPhysicalMaterial() : null;
    const mat: THREE.MeshStandardMaterial = physical ?? new THREE.MeshStandardMaterial();
    mat.setValues({
      color: s.color,
      roughness: s.rough,
      metalness: s.metal ?? 0,
      side: s.double ? THREE.DoubleSide : THREE.FrontSide,
    });
    if (s.tex) {
      mat.map = tex[s.tex].map;
      mat.normalMap = tex[s.tex].normalMap;
      mat.normalScale.setScalar(s.bump ?? 1);
    }
    if (physical && s.coat) {
      physical.clearcoat = s.coat;
      physical.clearcoatRoughness = 0.3;
    }
    if (physical && s.sheen) {
      physical.sheen = s.sheen;
      physical.sheenRoughness = 0.6;
      physical.sheenColor.set(0xfff1de);
    }
    if (s.glow) {
      mat.emissive.set(s.glowColor!);
      mat.emissiveIntensity = 0;
      glows.push({ mat, full: s.glow });
    }
    if (name === "curtain") {
      // light passes through the cloth
      mat.emissive.set(0xfff0dc);
      mat.emissiveMap = tex.linen.map;
      mat.emissiveIntensity = 0;
      addBreath(mat, fade, time, sway ?? still);
    } else addFade(mat, fade);
    all.push(mat);
    return mat;
  };

  const surface: Library["surface"] = (kind, fade = { value: 1 }) => {
    const floor = kind === "floor";
    const fin = floor ? tex.oak : tex.limewash;
    const base = { map: fin.map, normalMap: fin.normalMap, color: 0xffffff, roughness: floor ? 0.38 : 0.94 };
    const mat = new THREE.MeshStandardMaterial(base);
    mat.normalScale.setScalar(floor ? 0.7 : 0.9);
    const tint = new THREE.Color(floor ? 0xffffff : kind === "wall" ? 0xf3e6d3 : 0xfbf5ea);
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        uFade: fade,
        uReveal: reveal,
        uTint: { value: tint },
        uRawMap: { value: tex.concrete.map },
        uRawNormal: { value: tex.concrete.normalMap },
        uNoise: { value: tex.limewash.map },
        // the finish texture's own repeat, undone for the concrete
        uRawScale: { value: (floor ? TILE.oak : TILE.limewash) / TILE.concrete },
      });
      shader.vertexShader = shader.vertexShader
        .replace("void main() {", "varying vec3 vRoom;\nvoid main() {")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRoom = (modelMatrix * vec4(position, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "void main() {",
          /* glsl */ `uniform float uFade, uReveal, uRawScale;
          uniform vec3 uTint;
          uniform sampler2D uRawMap, uRawNormal, uNoise;
          varying vec3 vRoom;
          void main() {`,
        )
        .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\n${DITHER}`)
        .replace(
          "#include <map_fragment>",
          /* glsl */ `
          vec2 rawUv = vMapUv * uRawScale;
          float grainy = texture2D(uNoise, vRoom.xz * 0.21 + vRoom.y * 0.17).r;
          float far = clamp((vRoom.z + 3.5) / 9.0, 0.0, 1.0);
          float done = smoothstep(0.0, 0.24, uReveal * 1.6 - far * 0.85 - (grainy - 0.62) * 1.1 - 0.18);
          vec3 fin = texture2D(map, vMapUv).rgb * uTint;
          float broad = texture2D(uNoise, vRoom.xz * 0.09 + vRoom.y * 0.11).r;
          fin *= 0.97 + broad * 0.06;
          vec3 raw = texture2D(uRawMap, rawUv).rgb;
          diffuseColor.rgb *= mix(raw, fin, done);`,
        )
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(0.93, roughness, done);")
        .replace(
          "#include <normal_fragment_maps>",
          /* glsl */ `
          vec3 mapN = mix(texture2D(uRawNormal, rawUv).xyz, texture2D(normalMap, vNormalMapUv).xyz, done) * 2.0 - 1.0;
          mapN.xy *= normalScale;
          normal = normalize(tbn * mapN);`,
        );
    };
    all.push(mat);
    return mat;
  };

  return { tex, time, reveal, get, surface, glows, all };
}
