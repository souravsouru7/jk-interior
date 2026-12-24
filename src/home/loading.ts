/**
 * How far the 3D room has loaded. The scene reports to it and the opener listens,
 * without going through React, because it changes many times a second.
 */
const WEIGHT = { code: 0.08, shapes: 0.08, textures: 0.3, upload: 0.08, shaders: 0.2, rehearsal: 0.26 };
export type Part = keyof typeof WEIGHT;
export type LoadState = "loading" | "ready" | "failed";

let done: Partial<Record<Part, number>> = {};
let state: LoadState = "loading";
let changed = 0;

export const loading = {
  reset() {
    done = {};
    state = "loading";
    changed = performance.now();
  },
  report(part: Part, value: number) {
    if (value <= (done[part] ?? 0)) return;
    done[part] = Math.min(1, value);
    changed = performance.now();
  },
  finish(result: "ready" | "failed") {
    if (state === "loading") state = result;
  },
  get state() {
    return state;
  },
  /** 0 to 1. It reaches 1 only when the room is really ready. */
  get progress() {
    if (state === "ready") return 1;
    const sum = Object.entries(WEIGHT).reduce((a, [k, w]) => a + w * (done[k as Part] ?? 0), 0);
    return Math.min(0.99, sum);
  },
  /** Milliseconds since anything last moved. Time in a hidden tab does not count. */
  get quiet() {
    if (document.hidden) changed = performance.now();
    return performance.now() - changed;
  },
};
