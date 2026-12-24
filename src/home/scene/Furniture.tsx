import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { outline, outQuint, presence, range, smooth } from "../timeline";
import { assemble, type Assets } from "./assets";
import { live } from "./live";
import type { Uniform } from "./materials";

const DROP = 0.9;

const blobGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

/** Soft dark patch where something meets the floor. */
export function blob(w: number, d: number, strength: number, soft = 0.28) {
  const uAlpha: Uniform = { value: 0 };
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uAlpha, uHalf: { value: new THREE.Vector2(w / 2, d / 2) }, uSoft: { value: soft }, uMax: { value: strength } },
    vertexShader: /* glsl */ `
      uniform vec2 uHalf; uniform float uSoft; varying vec2 vP;
      void main() {
        vP = position.xz * 2.0 * (uHalf + uSoft);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(vP.x, position.y, vP.y, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec2 uHalf; uniform float uSoft, uAlpha, uMax; varying vec2 vP;
      void main() {
        vec2 q = abs(vP) - uHalf + uSoft * 0.6;
        float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
        float a = 1.0 - smoothstep(-uSoft * 0.5, uSoft * 1.5, d);
        gl_FragColor = vec4(0.09, 0.055, 0.035, a * a * uMax * uAlpha);
      }`,
  });
  const mesh = new THREE.Mesh(blobGeo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  return { mesh, uAlpha };
}

type Piece = {
  id: string;
  root: THREE.Group;
  body: THREE.Group;
  fade: Uniform;
  sway: Uniform;
  blobs: { mesh: THREE.Mesh; uAlpha: Uniform }[];
  lines: LineSegments2[];
  def: Assets["pieces"][number]["def"];
};

export default function Furniture({ assets }: { assets: Assets }) {
  const { root, items } = useMemo(() => {
    const root = new THREE.Group();
    const items: Piece[] = assets.pieces.map(({ def, parts }) => {
      const fade = { value: 1 };
      const sway = { value: 0 };
      const g = new THREE.Group();
      const body = assemble(parts, assets.lib, fade, sway);
      if (def.hung) {
        // swing around the ceiling, not around the floor
        g.position.set(...def.hung);
        body.position.set(-def.hung[0], -def.hung[1], -def.hung[2]);
      }
      g.add(body);
      root.add(g);
      const blobs = def.noShadowBlob
        ? []
        : def.boxes
            .filter((b) => b.at[1] - b.size[1] / 2 < 0.1)
            .map((b) => {
              const s = blob(b.size[0], b.size[2], 0.62);
              s.mesh.position.set(b.at[0], def.id === "sofa" || def.id === "table" ? 0.026 : 0.004, b.at[2]);
              root.add(s.mesh);
              return s;
            });
      const lines = def.when
        ? []
        : def.boxes.map((b) => {
            const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(...b.size).translate(0, b.size[1] / 2, 0));
            const line = new LineSegments2(
              new LineSegmentsGeometry().fromEdgesGeometry(edges),
              new LineMaterial({ color: 0x7a5236, linewidth: 1.8, transparent: true, opacity: 0 }),
            );
            line.position.set(b.at[0], b.at[1] - b.size[1] / 2, b.at[2]);
            line.visible = false;
            root.add(line);
            return line;
          });
      return { id: def.id, root: g, body, fade, sway, blobs, lines, def };
    });
    return { root, items };
  }, [assets]);

  useFrame(() => {
    const { story, time } = live;
    for (const it of items) {
      const { def } = it;
      const raw = def.when ? (story > 8 ? (live.extras[def.id] ?? 0) : 0) : presence(story, def.start, def.dur, def.order);
      const landed = outQuint(raw);
      const lift = DROP * (1 - landed);
      it.fade.value = smooth(range(raw, 0, 0.34));
      it.root.visible = raw > 0.002;
      it.root.position.y = (def.hung ? def.hung[1] : 0) + lift;
      for (const b of it.blobs) {
        b.uAlpha.value = Math.pow(landed, 3) * it.fade.value;
        b.mesh.visible = it.root.visible;
      }
      // one swing after landing, dying away
      const after = def.when ? range(raw, 0.55, 1) : range(story, def.start + def.dur * 0.55, def.start + def.dur * 0.55 + 0.2);
      const swing = Math.sin(after * Math.PI * 3) * Math.pow(1 - after, 2);
      if (def.hung) {
        it.root.rotation.z = swing * 0.07 + Math.sin(time * 0.6) * 0.0025;
        it.root.rotation.x = swing * 0.04 + Math.sin(time * 0.47 + 1) * 0.002;
      }
      it.sway.value = def.id === "curtains" ? swing : 0;

      const o = outline(story, def.order);
      for (const line of it.lines) {
        line.visible = o > 0.004;
        line.material.opacity = o;
        line.scale.y = 0.02 + 0.98 * o;
      }
    }
  });

  return <primitive object={root} dispose={null} />;
}
