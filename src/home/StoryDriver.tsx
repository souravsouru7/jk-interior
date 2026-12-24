"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";
import { STEPS } from "./content";
import { clamp, dayAt, ramp, range } from "./timeline";
import { world } from "./world";

/** Turns page scroll into the single story value and moves the text with it. */
export default function StoryDriver() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = document.querySelector<HTMLElement>(".home")!;
    const q = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
    const sections = Array.from(root.querySelectorAll<HTMLElement>("[data-story]"));
    const chaos = q("[data-hero-chaos]");
    const calm = q("[data-hero-calm]");
    const order = q("[data-order]");
    const bar = q("[data-order-bar]");
    const haze = q("[data-haze]");
    const tall = window.matchMedia("(max-width: 767px), (max-aspect-ratio: 1/1)");
    const day = q("[data-day]");
    const steps = Array.from(root.querySelectorAll<HTMLElement>("[data-step]"));
    const marks = Array.from(root.querySelectorAll<HTMLElement>("[data-mark]"));

    // [scroll, story] pairs; between two of them the story moves evenly
    let stops: [number, number][] = [[0, 0]];
    const measure = () => {
      const vh = window.innerHeight;
      const top = window.scrollY;
      stops = [];
      sections.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const start = Math.max(0, r.top + top);
        const end = Math.max(start + 1, start + r.height - vh);
        stops.push([start, i * 2], [end, i * 2 + 1]);
      });
      stops.push([Math.max(stops[stops.length - 1][0] + 1, document.documentElement.scrollHeight - vh), sections.length * 2]);
    };
    // phones: [story, height at which the text starts], so the haze covers only the text
    let tops: [number, number][] = [[0, 0]];
    const measureText = () => {
      const top = (el: HTMLElement | null) => {
        const kids = Array.from(el?.children ?? []) as HTMLElement[];
        const at = kids.filter((k) => k.offsetHeight > 0 && getComputedStyle(k).position !== "absolute").map((k) => k.offsetTop);
        return Math.max(0, Math.min(window.innerHeight, ...at) - 52);
      };
      const text = (id: string) => top(root.querySelector(`#${id} [data-text]`));
      const [a, b, hours, process, wall, door] = [top(chaos), top(calm), text("hours"), text("process"), text("behind-the-walls"), text("contact")];
      tops = [[0, a], [0.4, a], [0.75, b], [1, b], [2, hours], [3, hours], [4, process], [5, process], [6, wall], [7, wall], [12, door], [14, door]];
    };
    const hazeAt = (s: number) => {
      let i = 0;
      while (i < tops.length - 2 && s > tops[i + 1][0]) i++;
      const [p, n] = [tops[i], tops[i + 1] ?? tops[i]];
      return p[1] + (n[1] - p[1]) * ramp(s, p[0], Math.max(n[0], p[0] + 0.001));
    };
    const convert = (v: number, from: 0 | 1, to: 0 | 1) => {
      let i = 0;
      while (i < stops.length - 2 && v > stops[i + 1][from]) i++;
      const [a, b] = [stops[i], stops[i + 1]];
      return a[to] + (b[to] - a[to]) * clamp((v - a[from]) / (b[from] - a[from] || 1));
    };

    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, autoRaf: false });
    const tick = (t: number) => lenis.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    window.__jkLenis = lenis;

    const block = (el: HTMLElement, on: number, y: number) => {
      el.style.opacity = on.toFixed(3);
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      el.style.pointerEvents = on > 0.6 ? "auto" : "none";
    };

    let shownDay = "";
    let shownStep = -1;
    const paint = (s: number) => {
      const out = ramp(s, 0.19, 0.33);
      block(chaos, 1 - out, -70 * out);
      const inn = ramp(s, 0.8, 0.93);
      block(calm, inn, 46 * (1 - inn));
      order.style.opacity = (ramp(s, 0.25, 0.31) * (1 - ramp(s, 0.74, 0.8))).toFixed(3);
      bar.style.transform = `scaleX(${range(s, 0.25, 0.78).toFixed(4)})`;
      // the haze steps aside while there is no text to protect, and behind the quiz card
      const clear = ramp(s, 0.22, 0.36) * (1 - ramp(s, 0.72, 0.9));
      const card = ramp(s, 9.2, 9.9) * (1 - ramp(s, 11.2, 11.9));
      haze.style.opacity = ((1 - clear) * (1 - card)).toFixed(3);
      haze.style.transform = tall.matches ? `translate3d(0, ${hazeAt(s).toFixed(1)}px, 0)` : "none";

      const p = clamp(s, 4, 5) - 4;
      const text = String(dayAt(p)).padStart(2, "0");
      if (text !== shownDay) day.textContent = shownDay = text;
      const at = p * STEPS.length;
      steps.forEach((el, i) => {
        const a = i === 0 ? 1 : ramp(at, i - 0.02, i + 0.2);
        const b = i === steps.length - 1 ? 0 : ramp(at, i + 0.8, i + 0.98);
        block(el, a * (1 - b), 34 * (1 - a) - 34 * b);
      });
      const now = Math.min(STEPS.length - 1, Math.floor(at + 0.02));
      if (now !== shownStep) {
        shownStep = now;
        marks.forEach((el, i) => el.setAttribute("aria-current", i === now ? "step" : "false"));
      }
    };

    const draw = () => {
      world.story = convert(window.scrollY, 0, 1);
      world.wake();
      paint(world.story);
    };
    world.showText = (s) => paint(s ?? world.story);

    // before the trigger exists: it draws at once when the page opens part-way down
    measure();
    measureText();
    const trigger = ScrollTrigger.create({
      trigger: root,
      start: "top top",
      end: "bottom bottom",
      onUpdate: draw,
      onRefresh: () => {
        measure();
        measureText();
        draw();
      },
    });
    draw();

    // the door form changes height between its steps
    const resized = new ResizeObserver(() => {
      measureText();
      draw();
    });
    root.querySelectorAll("[data-text] > *").forEach((el) => resized.observe(el));

    const scrollToStory = (s: number) => lenis.scrollTo(convert(s, 1, 0), { duration: 1.6, force: true });
    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || e.metaKey || e.ctrlKey) return;
      const target = document.querySelector<HTMLElement>(link.hash);
      if (!target) return;
      e.preventDefault();
      lenis.start();
      lenis.scrollTo(target, { duration: 1.9, force: true });
      history.pushState(null, "", link.hash);
      target.focus({ preventScroll: true });
    };
    // tabbing to a button that has not faded in yet brings its moment into view
    const onFocus = (e: FocusEvent) => {
      const holder = (e.target as HTMLElement).closest<HTMLElement>("[data-at]");
      if (holder && Number(holder.style.opacity || 1) < 0.5) scrollToStory(Number(holder.dataset.at));
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      gsap.to(world.pointer, { x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2, duration: 1.4, ease: "power2.out", overwrite: true });
    };
    root.addEventListener("click", onClick);
    root.addEventListener("focusin", onFocus);
    window.addEventListener("pointermove", onPointer, { passive: true });
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) lenis.scrollTo(target, { immediate: true, force: true });
    }

    return () => {
      world.showText = () => {};
      root.removeEventListener("click", onClick);
      root.removeEventListener("focusin", onFocus);
      window.removeEventListener("pointermove", onPointer);
      resized.disconnect();
      trigger.kill();
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete window.__jkLenis;
      for (const el of [chaos, calm, order, haze, ...steps]) el.removeAttribute("style");
    };
  }, []);
  return null;
}

declare global {
  interface Window {
    __jkLenis?: Lenis;
  }
}
