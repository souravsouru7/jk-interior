"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import StoryDriver from "./StoryDriver";
import { loading } from "./loading";
import { setMode } from "./mode";

const Scene = dynamic(() => import("./scene/Scene"), { ssr: false });

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Without this, a 3D file that fails to download would take the whole page down with it. */
class Catch extends Component<{ onFail: () => void; children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Fixed backdrop: a still image first, then the 3D scene fades in over it. */
export default function Stage() {
  const [live, setLive] = useState(false);
  const [mount, setMount] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    clearTimeout(window.__jkGuard);
    loading.reset();
    setLive(setMode());
  }, []);

  // the opener is waiting for the room, so start at once; a link into the page paints first
  useEffect(() => {
    if (!live) return;
    const go = () => setMount(true);
    if (!location.hash) return go();
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(go, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(go, 300);
    return () => clearTimeout(id);
  }, [live]);

  const onReady = useCallback(() => {
    stage.current?.setAttribute("data-ready", "true");
    loading.finish("ready");
  }, []);
  const onFail = useCallback(() => {
    loading.finish("failed");
    stage.current?.removeAttribute("data-ready");
    setMode(false);
    setMount(false);
    setLive(false);
  }, []);

  // nothing has moved for a long time: show the complete still version instead of waiting for ever
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => {
      if (loading.state !== "loading") clearInterval(id);
      else if (loading.quiet > 25000) onFail();
    }, 1000);
    return () => clearInterval(id);
  }, [live, onFail]);

  return (
    <>
      <div ref={stage} className="stage" aria-hidden="true">
        <div className="still" />
        <div className="tint" />
        {mount && (
          <Catch onFail={onFail}>
            <Scene onReady={onReady} onFail={onFail} />
          </Catch>
        )}
        <div className="scrim" />
        <div className="haze" data-haze />
      </div>
      {live && <StoryDriver />}
    </>
  );
}
