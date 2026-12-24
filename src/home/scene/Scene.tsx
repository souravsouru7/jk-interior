"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { cameraAt, clamp, damp, finish, lightAtHour, mix, mixLight, modelView, newLight, processStep, ramp } from "../timeline";
import { AT, localHour, world } from "../world";
import { disposeAssets, loadAssets, type Assets } from "./assets";
import Door, { PLATE } from "./Door";
import Effects from "./Effects";
import Furniture from "./Furniture";
import { Beams, CoveWash, Dust, Lights } from "./Lighting";
import { live, type Quality } from "./live";
import Mess from "./Mess";
import PeelWall from "./PeelWall";
import Room from "./Room";
import Warmup, { minDpr } from "./Warmup";

const chaosLight = newLight();
const calmLight = newLight();
const clockLight = newLight();
const quizLight = newLight();
const heroLight = newLight();
lightAtHour(11, chaosLight);
chaosLight.sun = [1, 0.95, 0.86];
chaosLight.alt = 40;
chaosLight.az = 24;
chaosLight.fillI = 0.8;
chaosLight.env = 0.4;
lightAtHour(17.25, calmLight);
calmLight.fillI = 0.85;
calmLight.env = 0.42;
calmLight.sunI = 6;

const cam: number[] = [];

/** Runs first each frame: turns scroll, clock and answers into the values everything else reads. */
function Director({ assets }: { assets: Assets }) {
  const hour = useRef(localHour());
  const answerMood = useRef({ morning: 0, evening: 0 });
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    scene.background = new THREE.Color(1.3, 1.16, 0.98);
  }, [scene]);

  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, 0.05);
    const rehearsing = live.rehearse !== null;
    const snap = live.snap || rehearsing;
    live.snap = false;
    live.dt = dt;
    live.time += dt;
    assets.lib.time.value = live.time;
    const goal = live.rehearse ?? world.story;
    live.story = snap ? goal : damp(live.story, goal, 11, dt);
    if (Math.abs(live.story - goal) < 0.0002) live.story = goal;
    const { story } = live;

    // clock: ease along the shorter way round the dial
    const target = world.previewHour ?? localHour();
    const gap = ((((target - hour.current) % 24) + 36) % 24) - 12;
    hour.current = snap ? target : hour.current + gap * (1 - Math.exp(-3.2 * dt));
    lightAtHour(hour.current, clockLight);

    // hero has its own light: a dusty working day that turns golden
    mixLight(chaosLight, calmLight, ramp(story, 0.62, 0.98), heroLight);
    heroLight.lamps = 0.62 * ramp(story, 0.84, 0.97);
    mixLight(heroLight, clockLight, ramp(story, 1.1, 1.85), live.light);

    // quiz answers set a mood while that section is on screen
    const mood = answerMood.current;
    mood.morning = damp(mood.morning, world.answers.when === "mornings" ? 1 : 0, 2.6, dt);
    mood.evening = damp(mood.evening, world.answers.when === "evenings" ? 1 : 0, 2.6, dt);
    const here = ramp(story, 8.4, 8.8) * (1 - ramp(story, 11.05, 11.6));
    if (here > 0) {
      lightAtHour(8.2, quizLight);
      if (mood.morning > 0.001) mixLight(live.light, quizLight, mood.morning * here, live.light);
      lightAtHour(19.25, quizLight);
      if (mood.evening > 0.001) mixLight(live.light, quizLight, mood.evening * here, live.light);
    }

    // lamps: off in the bare shell, on at handover, otherwise by the clock
    let lamps = live.light.lamps;
    if (story > 3 && story < 6) {
      const s = processStep(story);
      const off = ramp(story, 3.1, 3.6) * (1 - ramp(s, 4.02, 4.4));
      const on = ramp(s, 4.02, 4.4) * (1 - ramp(story, 5.3, 5.8));
      lamps = mix(lamps * (1 - off), 1, on);
    }
    live.lamps = lamps;

    live.model = modelView(story);
    assets.lib.reveal.value = finish(story);

    const alt = THREE.MathUtils.degToRad(live.light.alt);
    const az = THREE.MathUtils.degToRad(live.light.az);
    live.sunDir.set(Math.sin(az) * Math.cos(alt), Math.sin(alt), -Math.cos(az) * Math.cos(alt));

    // peel: opens a little by itself as an invitation, then follows the hand
    const invite = 0.24 * ramp(story, 5.95, 6.25) * (1 - ramp(story, 7.6, 7.95));
    const wanted = world.peel === null ? invite : world.peel * ramp(story, 5.6, 6) * (1 - ramp(story, 7.6, 7.95));
    live.peel = snap ? wanted : damp(live.peel, wanted, 9, dt);
    world.peelShown = live.peel;

    // the door waits for the form, then opens on its own clock
    live.door = rehearsing ? Number(live.story > 12.2) : clamp(live.door + (world.unlocked ? dt / 2.8 : -dt));
    live.lean = damp(live.lean, world.leaning && !world.unlocked ? 1 : 0, 2.6, dt);

    for (const { def } of assets.pieces) {
      if (!def.when) continue;
      if (rehearsing) {
        live.extras[def.id] = 1;
        continue;
      }
      const now = live.extras[def.id] ?? 0;
      live.extras[def.id] = clamp(now + (def.when(world.answers) ? dt / 1.15 : -dt / 0.8));
    }

    // camera
    cameraAt(story, size.width / size.height, cam);
    const atDoor = ramp(story, 11.85, 12.1);
    if (atDoor > 0) {
      const tall = size.width / size.height < 1.15;
      const near = live.lean * atDoor;
      const close = [PLATE[0], PLATE[1], PLATE[2] - (tall ? 1.55 : 2), PLATE[0], PLATE[1] - 0.06, PLATE[2]];
      for (let i = 0; i < 6; i++) cam[i] = mix(cam[i], close[i], near);
      // once it opens, step towards the garden
      cam[2] += ramp(live.door, 0.4, 1) * atDoor * (tall ? 1.5 : 0.9);
    }
    const wide = size.width >= 768 ? 1 : 0;
    const px = world.pointer.x * 0.07 * wide;
    const py = world.pointer.y * 0.035 * wide;
    camera.position.set(cam[0] + px, cam[1] + py, cam[2]);
    live.look.set(cam[3], cam[4], cam[5]);
    camera.lookAt(live.look);
    const c = camera as THREE.PerspectiveCamera;
    c.fov = cam[6];
    c.setViewOffset(size.width, size.height, -cam[7] * size.width, cam[8] * size.height, size.width, size.height);
  }, -1);
  return null;
}

/** If frames keep coming late, draws fewer pixels. Never touches materials or effects: rebuilding those freezes the page. */
function Governor({ dpr, min, setQuality }: { dpr: number; min: number; setQuality: (change: Partial<Quality>) => void }) {
  const late = useRef(0);
  const rest = useRef(3);
  useFrame((_, delta) => {
    if ((rest.current -= delta) > 0 || delta > 0.25) return;
    late.current = damp(late.current, delta > 0.024 ? 1 : 0, 1.6, delta);
    if (late.current < 0.6 || dpr <= min) return;
    late.current = 0;
    rest.current = 4;
    setQuality({ dpr: Math.max(min, dpr * 0.85) });
  });
  return null;
}

/** False while the tab is hidden or the solid sections cover the canvas. */
function useOnScreen() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const update = () => {
      const covered = world.story > AT.work + 0.02 && world.story < AT.work + 0.98;
      setOn(!(document.hidden || covered || world.story > 13.98));
    };
    world.wake = update;
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      world.wake = () => {};
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return on;
}

export default function Scene({ onReady, onFail }: { onReady: () => void; onFail: () => void }) {
  const [assets, setAssets] = useState<Assets | null>(null);
  const [ready, setReady] = useState(false);
  const [quality, change] = useState<Quality>(() => {
    const phone = window.matchMedia("(max-width: 767px), (pointer: coarse) and (max-width: 1100px)").matches;
    // the warm-up raises it as far as this machine allows
    return { phone, rich: false, dpr: minDpr(phone) };
  });
  const [setQuality] = useState(() => (part: Partial<Quality>) => change((q) => ({ ...q, ...part })));
  const { phone, rich, dpr } = quality;
  const onScreen = useOnScreen();

  useEffect(() => {
    const stop = new AbortController();
    let loaded: Assets | null = null;
    loadAssets(phone, stop.signal)
      .then((a) => {
        loaded = a;
        setAssets(a);
      })
      .catch((e) => {
        if (e?.name !== "AbortError") onFail();
      });
    return () => {
      stop.abort();
      if (loaded) disposeAssets(loaded);
    };
  }, [phone, onFail]);

  const [done] = useState(() => () => {
    setReady(true);
    onReady();
  });

  if (!assets) return null;

  return (
    <Canvas
      shadows="soft"
      frameloop={ready && onScreen ? "always" : "never"}
      dpr={dpr}
      gl={{ antialias: false, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace }}
      camera={{ fov: 46, near: 0.1, far: 60, position: [0, 1.6, 6.5] }}
      style={{ pointerEvents: "none" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", onFail, { once: true });
        // reading shader logs blocks the page, so only do it while developing
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
      }}
    >
      <Director assets={assets} />
      <Room assets={assets} />
      <Lights assets={assets} phone={phone} />
      <CoveWash />
      <PeelWall assets={assets} />
      <Furniture assets={assets} />
      <Mess assets={assets} />
      <Door assets={assets} />
      <Beams slices={rich ? 14 : 8} />
      <Dust count={phone ? 60 : 260} />
      <Effects phone={phone} rich={rich} />
      <Warmup assets={assets} quality={quality} setQuality={setQuality} onReady={done} onFail={onFail} />
      {ready && <Governor dpr={dpr} min={minDpr(phone)} setQuality={setQuality} />}
    </Canvas>
  );
}
