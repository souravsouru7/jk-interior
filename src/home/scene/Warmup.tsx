import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";
import { loading } from "../loading";
import { world } from "../world";
import type { Assets } from "./assets";
import { live, type Quality } from "./live";

/** Story positions drawn once behind the opener: every moment at which something new appears. */
const STOPS = [0, 0.28, 0.36, 0.44, 0.52, 0.6, 0.7, 0.82, 0.97, 1.6, 2.5, 3.4, 4.3, 4.6, 4.9, 5.5, 6.4, 8.9, 10.5, 11.3, 11.6, 11.9, 12.5, 13];
/** The heaviest views of the hero, used to time this machine. */
const HEAVY = [0.6, 0.97];
/** Milliseconds a frame may take: leaves room for the page itself at 60 frames a second. */
const BUDGET = 12.5;
/** Pixels drawn for each CSS pixel, from the softest picture to the sharpest. */
const STEPS = [0.62, 0.8, 1, 1.25, 1.5];
/** A phone screen is small and dense, so it needs more of them to look sharp. */
export const minDpr = (phone: boolean) => (phone ? 1 : STEPS[0]);

const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

type Props = {
  assets: Assets;
  quality: Quality;
  setQuality: (change: Partial<Quality>) => void;
  onReady: () => void;
  onFail: () => void;
};

/**
 * Prepares everything while the opener covers the page: compiles the materials, puts every
 * texture and shape on the graphics card, plays the whole story once, and picks the sharpest
 * setting this machine can hold. Nothing is left to be prepared while somebody scrolls.
 */
export default function Warmup({ assets, quality, setQuality, onReady, onFail }: Props) {
  const { gl, scene, camera, advance } = useThree();

  useEffect(() => {
    let alive = true;
    const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    const context = gl.getContext();
    const pixel = new Uint8Array(4);
    const mark = (name: string) => performance.mark(`jk:${name}`);

    /** Runs a draw call the way the effects do: into a texture, without tone mapping. */
    const aside = <T,>(work: () => T) => {
      const tone = gl.toneMapping;
      gl.toneMapping = THREE.NoToneMapping;
      gl.setRenderTarget(target);
      const result = work();
      gl.setRenderTarget(null);
      gl.toneMapping = tone;
      return result;
    };
    const draw = (story: number) => {
      live.rehearse = story;
      advance(performance.now() / 1000);
    };
    /** Middle one of a few frame times, waiting for the graphics card each time. */
    const time = async (story: number) => {
      const times: number[] = [];
      for (let i = 0; i < 5 && alive; i++) {
        await frame();
        const from = performance.now();
        draw(story + i * 0.0005);
        context.readPixels(0, 0, 1, 1, context.RGBA, context.UNSIGNED_BYTE, pixel);
        if (i > 0) times.push(performance.now() - from);
      }
      return times.sort((a, b) => a - b)[1] ?? BUDGET;
    };
    const slowest = async () => {
      let ms = 0;
      for (const s of HEAVY) ms = Math.max(ms, await time(s));
      return ms;
    };
    /** Plays a piece of the hero as a visitor would see it: do nearly all frames arrive in time? */
    const onTime = async () => {
      const gaps: number[] = [];
      let last = 0;
      for (let i = 0; i < 26 && alive; i++) {
        await frame();
        const now = performance.now();
        if (i > 5) gaps.push(now - last);
        last = now;
        draw(HEAVY[0] + i * 0.012);
      }
      return gaps.reduce((a, b) => a + b, 0) / gaps.length < 18.5;
    };
    const apply = async (change: Partial<Quality>) => {
      setQuality(change);
      for (let i = 0; i < 3; i++) await frame();
      // the first frame at a new setting does its own preparing
      if (alive) draw(HEAVY[1]);
    };

    const run = async () => {
      mark("scene");
      loading.report("code", 1);
      await document.fonts.ready;

      // hand the shaders over one at a time: all at once would hold up the whole browser
      const drawables: THREE.Object3D[] = [];
      scene.traverse((o) => {
        if ((o as THREE.Mesh).isMesh || (o as THREE.Points).isPoints || (o as THREE.Line).isLine) drawables.push(o);
      });
      let known = 0;
      for (const o of drawables) {
        aside(() => gl.compile(o, camera, scene));
        const count = gl.info.programs?.length ?? 0;
        if (count === known) continue;
        known = count;
        await frame();
        if (!alive) return;
      }
      const compiled = aside(() => gl.compileAsync(scene, camera));
      loading.report("shaders", 0.3);
      // drawing any earlier would make the browser wait for the shaders and freeze the page
      await Promise.all([assets.painted, Promise.race([compiled.then(() => mark("compiled")), new Promise((r) => setTimeout(r, 15000))])]);
      if (!alive) return;
      loading.report("shaders", 1);

      const textures = Object.values(assets.lib.tex).flatMap((t) => [t.map, t.normalMap]);
      for (const [i, t] of textures.entries()) {
        gl.initTexture(t);
        loading.report("upload", (i + 1) / textures.length);
        await frame();
        if (!alive) return;
      }
      mark("textures-uploaded");

      // put every shape on the graphics card, a few at a time, whether or not it is in view
      const holders: THREE.Object3D[] = [];
      const things: { o: THREE.Object3D; visible: boolean; culled: boolean }[] = [];
      scene.traverse((o) => {
        const drawn = (o as THREE.Mesh).isMesh || (o as THREE.Points).isPoints || (o as THREE.Line).isLine;
        if (drawn) things.push({ o, visible: o.visible, culled: o.frustumCulled });
        else if (!o.visible) holders.push(o);
      });
      const BATCH = 14;
      for (let i = 0; i < things.length; i += BATCH) {
        holders.forEach((o) => (o.visible = true));
        things.forEach(({ o }, n) => {
          o.visible = n >= i && n < i + BATCH;
          o.frustumCulled = false;
        });
        gl.shadowMap.needsUpdate = true;
        aside(() => gl.render(scene, camera));
        holders.forEach((o) => (o.visible = false));
        things.forEach(({ o, visible, culled }) => {
          o.visible = visible;
          o.frustumCulled = culled;
        });
        loading.report("rehearsal", 0.4 * Math.min(1, (i + BATCH) / things.length));
        await frame();
        if (!alive) return;
      }
      mark("shapes-uploaded");

      // play the story once
      for (const [i, s] of STOPS.entries()) {
        world.showText(s);
        gl.shadowMap.needsUpdate = true;
        draw(s);
        loading.report("rehearsal", 0.4 + 0.35 * ((i + 1) / STOPS.length));
        await frame();
        if (!alive) return;
      }
      world.showText(null);
      mark("rehearsed");

      // then find the sharpest picture this machine can move smoothly
      const softest = minDpr(quality.phone);
      const sharpest = Math.min(window.devicePixelRatio || 1, 1.5);
      const ms = await slowest();
      loading.report("rehearsal", 0.85);
      if (ms * (sharpest / softest) ** 2 < BUDGET) {
        await apply({ dpr: sharpest });
        if (!quality.phone && (await slowest()) < BUDGET * 0.45) {
          await apply({ rich: true });
          if ((await slowest()) > BUDGET) await apply({ rich: false });
        }
      } else {
        // go up one step at a time while the frames still arrive on time
        let good = softest;
        for (const step of STEPS.filter((s) => s > softest)) {
          const dpr = Math.min(step, sharpest);
          if (dpr <= good || !alive) break;
          await apply({ dpr });
          if (!(await onTime())) {
            await apply({ dpr: good });
            break;
          }
          good = dpr;
        }
      }
      if (!alive) return;
      loading.report("rehearsal", 0.98);

      // back to where the visitor is
      live.rehearse = null;
      live.extras = {};
      live.door = live.lean = live.peel = 0;
      live.snap = true;
      gl.shadowMap.needsUpdate = true;
      advance(performance.now() / 1000);
      await frame();
      mark("ready");
      if (alive) onReady();
    };
    run().catch(() => alive && onFail());
    return () => {
      alive = false;
      live.rehearse = null;
      live.snap = true;
      target.dispose();
    };
    // the quality it starts from is only read once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [advance, assets, camera, gl, onFail, onReady, scene, setQuality]);
  return null;
}

