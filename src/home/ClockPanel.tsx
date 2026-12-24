"use client";

import { useEffect, useRef, useState } from "react";
import { formatHour, lightLine, ramp } from "./timeline";
import { localHour, world } from "./world";

/** Tints the still image when there is no 3D scene to relight. */
function tint(hour: number) {
  const gold = ramp(hour, 15.5, 17.5) * (1 - ramp(hour, 18.5, 19.5));
  const night = Math.max(ramp(hour, 18.5, 20.5), 1 - ramp(hour, 4.8, 6.5));
  return `rgb(${255 - night * 88} ${255 - gold * 28 - night * 104} ${255 - gold * 70 - night * 112})`;
}

export default function ClockPanel() {
  const [now, setNow] = useState<number | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const release = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const update = () => setNow(localHour());
    update();
    const id = setInterval(update, 60_000);
    return () => {
      clearInterval(id);
      clearTimeout(release.current);
      world.previewHour = null;
    };
  }, []);

  const hour = preview ?? now;
  useEffect(() => {
    if (hour !== null) document.querySelector<HTMLElement>(".home")?.style.setProperty("--tint", tint(hour));
  }, [hour]);

  const show = (value: number) => {
    clearTimeout(release.current);
    world.previewHour = value;
    setPreview(value);
  };
  const letGo = (delay: number) => {
    clearTimeout(release.current);
    release.current = setTimeout(() => {
      world.previewHour = null;
      setPreview(null);
    }, delay);
  };

  return (
    <>
      <p
        className="mt-7 w-fit rounded-full border border-ink/25 bg-bone/90 px-5 py-2.5 text-[17px] font-medium leading-snug text-ink md:absolute md:right-[5vw] md:top-24 md:mt-0 live:max-md:order-first live:max-md:mb-4 live:max-md:mt-0"
        suppressHydrationWarning
      >
        {hour === null ? "Reading your clock." : `${formatHour(hour)}. ${lightLine(hour)}`}
      </p>
      <div className="mt-8 max-w-[420px]">
        <label htmlFor="hour" className="block text-[17px] font-medium text-ink">
          Try another time
        </label>
        <input
          id="hour"
          type="range"
          min={0}
          max={23.75}
          step={0.25}
          value={hour ?? 12}
          aria-valuetext={hour === null ? undefined : formatHour(hour)}
          className="range mt-1"
          onChange={(e) => show(Number(e.target.value))}
          onPointerUp={() => letGo(900)}
          onPointerCancel={() => letGo(900)}
          onKeyUp={() => letGo(3500)}
          onBlur={() => preview !== null && letGo(300)}
        />
      </div>
    </>
  );
}
