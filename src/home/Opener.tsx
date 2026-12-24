"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { LogoInline } from "../components/Logo";
import { loading } from "./loading";
import type { Start } from "./opener.worker";
import { LABELS, LABEL_SCALE, PAPER, WALNUT, type Labels } from "./openerDraw";
import { createPlayer, type Order, type Pace, type Told } from "./openerPlayer";
import { clamp } from "./timeline";
import { world } from "./world";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const WORDS: [from: number, text: string][] = [
  [0, "First, we measure."],
  [0.45, "Then every piece gets its place."],
  [0.82, "Nothing is left to guess."],
];
const SCROLL_KEYS = new Set([" ", "PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown"]);
const SEEN = "jk-opener-seen";

/** Puts a canvas in the opener and draws the plan on it: in a worker where the browser can, else here. */
function startDrawing(el: HTMLElement, pace: Pace, onTold: (now: Told) => void) {
  const known: Order = {}; // everything sent so far, in case the worker has to be replaced
  let end = () => {};
  let pass: (order: Order) => void = () => {};
  const fresh = () => {
    const cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    el.prepend(cv);
    return cv;
  };
  const here = () => {
    const cv = fresh();
    const c = cv.getContext("2d");
    if (!c) return;
    const player = createPlayer(c, pace, onTold);
    pass = player.take;
    end = () => {
      player.stop();
      cv.remove();
    };
  };
  if (typeof Worker === "function" && typeof OffscreenCanvas === "function" && "transferControlToOffscreen" in HTMLCanvasElement.prototype) {
    const worker = new Worker(new URL("./opener.worker.ts", import.meta.url));
    const cv = fresh();
    const canvas = cv.transferControlToOffscreen();
    worker.postMessage({ canvas, pace } satisfies Start, [canvas]);
    worker.onmessage = ({ data }: MessageEvent<Told>) => onTold(data);
    pass = (order) => worker.postMessage(order);
    end = () => {
      worker.terminate();
      cv.remove();
    };
    worker.onerror = () => {
      end();
      here();
      pass(known);
    };
  } else here();
  return {
    send(order: Order) {
      Object.assign(known, order);
      pass(order);
    },
    end: () => end(),
  };
}

/** The measurements on the plan, set in the site's font. */
async function makeLabels(): Promise<Labels> {
  const font = `500 17px ${getComputedStyle(document.documentElement).getPropertyValue("--font-body").trim() || "Arial"}, sans-serif`;
  await document.fonts.load(font);
  const made = LABELS.map(async (text) => {
    const cv = document.createElement("canvas");
    const c = cv.getContext("2d")!;
    c.font = font;
    const w = Math.ceil(c.measureText(text).width) + 16;
    cv.width = w * LABEL_SCALE;
    cv.height = 24 * LABEL_SCALE;
    c.scale(LABEL_SCALE, LABEL_SCALE);
    c.fillStyle = PAPER;
    c.fillRect(0, 0, w, 24);
    c.font = font;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = WALNUT;
    c.fillText(text, w / 2, 13);
    return [text, await createImageBitmap(cv)] as const;
  });
  return Object.fromEntries(await Promise.all(made));
}

/**
 * Covers the page while the 3D room loads: its floor plan is drawn as far as loading has come.
 * It opens only when the whole room is ready, or leaves when the still version takes over.
 * Hidden by CSS in the still version, and for links into the page such as /#contact.
 */
export default function Opener() {
  const box = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLParagraphElement>(null);
  const percent = useRef<HTMLParagraphElement>(null);

  useIsoLayoutEffect(() => {
    const el = box.current!;
    const root = el.closest<HTMLElement>(".home")!;
    if (location.hash.length > 1) root.setAttribute("data-direct", "");
    if (!window.__jkLive || root.hasAttribute("data-direct")) {
      el.dataset.state = "gone";
      return;
    }

    let seen = false;
    try {
      seen = !!sessionStorage.getItem(SEEN);
      sessionStorage.setItem(SEEN, "1");
    } catch {}
    const shortest = seen ? 0.6 : 2.4; // seconds to draw the plan when everything is already there
    const opening = seen ? 1.7 : 2.6;

    // nothing behind the opener can be scrolled or focused until it opens
    const behind = Array.from(root.children).filter((n) => n !== el && !n.classList.contains("stage") && n.tagName !== "SCRIPT");
    behind.forEach((n) => n.setAttribute("inert", ""));
    root.setAttribute("data-opening", "");
    const stop = (e: Event) => {
      if (e instanceof KeyboardEvent && !SCROLL_KEYS.has(e.key)) return;
      if (e.cancelable) e.preventDefault();
      e.stopImmediatePropagation();
    };
    const hold = { capture: true, passive: false } as const;
    const EVENTS = ["wheel", "touchmove", "keydown"] as const;
    EVENTS.forEach((n) => window.addEventListener(n, stop, hold));
    let held = true;
    const release = () => {
      if (!held) return;
      held = false;
      EVENTS.forEach((n) => window.removeEventListener(n, stop, hold));
      behind.forEach((n) => n.removeAttribute("inert"));
      root.removeAttribute("data-opening");
    };

    let now: Told = { shown: 0, open: 0 };
    let text = "";
    let told = -1;
    let timer: ReturnType<typeof setTimeout>;
    let phase: "drawing" | "pause" | "opening" | "over" = "drawing";

    const finish = () => {
      phase = "over";
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener("resize", size);
      plan.end();
      release();
    };
    const leave = (after: number) => {
      phase = "over";
      release();
      if (after) el.dataset.state = "leaving";
      timer = setTimeout(() => {
        finish();
        el.dataset.state = "gone";
      }, after);
    };

    const onTold = (next: Told) => {
      if (phase === "over") return;
      now = next;
      const { shown, open } = now;
      const line = WORDS.filter(([from]) => shown >= from).pop()![1];
      if (line !== text) {
        text = line;
        const span = document.createElement("span");
        span.textContent = line;
        words.current!.replaceChildren(span);
      }
      const n = Math.floor(clamp(shown) * 100);
      if (n !== told) {
        told = n;
        percent.current!.textContent = `Loading ${n}%`;
        el.setAttribute("aria-valuenow", String(n));
      }
      if (shown === 1 && phase === "drawing") {
        phase = "pause";
        timer = setTimeout(() => {
          // only the first view of the story has the room where the plan ends up
          if (world.story > 0.02) return leave(700);
          phase = "opening";
          el.dataset.state = "opening";
          plan.send({ turn: true });
        }, 300);
      }
      if (open > 0) words.current!.style.opacity = percent.current!.style.opacity = String(1 - clamp(open / 0.16));
      if (open > 0.78) release();
      if (open === 1) leave(0);
    };

    const plan = startDrawing(el, { shortest, opening }, onTold);
    const size = () => plan.send({ size: [el.clientWidth, el.clientHeight, Math.min(window.devicePixelRatio || 1, 2)] });
    size();
    window.addEventListener("resize", size);
    makeLabels().then((labels) => phase !== "over" && plan.send({ labels })).catch(() => {});

    let sent = 0;
    const watch = () => {
      if (loading.state === "failed") return leave(700);
      if (loading.progress !== sent) plan.send({ loaded: (sent = loading.progress) });
      if (sent < 1) frame = requestAnimationFrame(watch);
    };
    let frame = requestAnimationFrame(watch);
    el.dataset.state = "open";

    return finish;
  }, []);

  return (
    <div ref={box} className="opener" role="progressbar" aria-label="Loading the room" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
      <div className="opener-logo">
        <LogoInline />
      </div>
      <p ref={words} className="opener-words">{WORDS[0][1]}</p>
      <p ref={percent} className="opener-percent">Loading 0%</p>
    </div>
  );
}
