"use client";

import { useEffect, useRef, useState } from "react";
import { WALL_LAYERS } from "./content";
import { clamp } from "./timeline";
import { AT, world } from "./world";

const onScreen = () => world.story > AT.peel - 0.35 && world.story < AT.peel + 1.35;

/** Drag surface, keyboard control and labels for the wall peel. */
export default function PeelControl() {
  const [value, setValue] = useState(24);
  const drag = useRef<{ x: number; from: number } | null>(null);
  const [held, setHeld] = useState(false);

  const set = (v: number) => {
    world.peel = clamp(v);
    setValue(Math.round(world.peel * 100));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.altKey || e.metaKey || e.ctrlKey || !onScreen()) return;
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      e.preventDefault();
      set((world.peel ?? world.peelShown) + (e.key === "ArrowRight" ? 0.06 : -0.06));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      world.peel = null;
    };
  }, []);

  return (
    <>
      <div
        data-peel
        className={`absolute inset-0 hidden touch-pan-y select-none live:block ${held ? "cursor-grabbing" : "cursor-grab"}`}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, from: world.peel ?? world.peelShown };
          setHeld(true);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const width = e.currentTarget.clientWidth * (window.innerWidth <= window.innerHeight ? 0.8 : 0.42);
          set(drag.current.from + (e.clientX - drag.current.x) / width);
        }}
        onPointerUp={() => {
          drag.current = null;
          setHeld(false);
        }}
        onPointerCancel={() => {
          drag.current = null;
          setHeld(false);
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden overflow-hidden live:block">
        {WALL_LAYERS.map((name, i) => (
          <div key={name} id={`layer-${i}`} className="absolute left-0 top-0 flex w-[88px] flex-col items-center opacity-0 md:w-[150px]">
            <span className="h-7 w-px bg-ink md:h-10" />
            <span className="mt-1.5 rounded-[2px] bg-bone/90 px-2 py-1 text-center text-[13px] font-medium leading-tight text-ink md:text-[15px]">{name}</span>
          </div>
        ))}
      </div>
      <div className="relative mt-6 hidden max-w-[420px] live:block">
        <label htmlFor="peel" className="sr-only">
          Peel back the wall
        </label>
        <input
          id="peel"
          type="range"
          min={0}
          max={100}
          value={value}
          aria-valuetext={`${value}% peeled back`}
          className="range"
          onChange={(e) => set(Number(e.target.value) / 100)}
        />
      </div>
    </>
  );
}
