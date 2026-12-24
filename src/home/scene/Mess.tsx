import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { messGone, windUp } from "../timeline";
import { assemble, type Assets } from "./assets";
import { blob } from "./Furniture";
import { live } from "./live";
import { flyPath } from "./site";

const camEnd = new THREE.Vector3();
const p = new THREE.Vector3();

export default function Mess({ assets }: { assets: Assets }) {
  const { root, items } = useMemo(() => {
    const root = new THREE.Group();
    const items = assets.mess.map(({ def, parts }) => {
      const g = assemble(parts, assets.lib, { value: 1 });
      g.rotation.y = def.ry ?? 0;
      root.add(g);
      const shade = def.foot && blob(def.foot[0], def.foot[1], 0.6, 0.16);
      if (shade) {
        shade.mesh.position.set(def.at[0], 0.005, def.at[2]);
        shade.mesh.rotation.y = def.ry ?? 0;
        root.add(shade.mesh);
      }
      return { def, g, shade };
    });
    return { root, items };
  }, [assets]);

  useFrame(({ camera }) => {
    const { story, time } = live;
    root.visible = story < 0.62;
    if (!root.visible) return;
    camEnd.copy(camera.position);
    const sink = windUp(story);
    items.forEach(({ def, g, shade }, i) => {
      const raw = messGone(story, def.weight * 0.17, 0.13 + def.weight * 0.05);
      // slow to leave the ground, then it is gone
      const t = raw * raw * (1.6 - 0.6 * raw);
      g.visible = raw < 1;
      flyPath(def, i, t, camEnd, p);
      g.position.copy(p);
      if (!def.hangs) g.position.y -= 0.035 * sink * (1 - t);
      const turn = t * (1.6 + (i % 5) * 0.5) * def.side;
      g.rotation.set(t * (0.7 + (i % 3) * 0.5), (def.ry ?? 0) + turn, t * 0.8 * def.side);
      if (def.hangs) {
        g.rotation.x += Math.sin(time * 0.8 + i * 1.9) * 0.035;
        g.rotation.z += Math.sin(time * 0.63 + i * 2.7) * 0.045;
        g.position.y += 0.05 * sink * (1 - t);
      }
      if (shade) shade.uAlpha.value = Math.pow(1 - Math.min(1, raw * 2.4), 2);
    });
  });

  return <primitive object={root} dispose={null} />;
}
