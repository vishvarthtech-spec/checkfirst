"use client";

import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { Button } from "@astryxdesign/core/Button";
import type { World } from "./world";
import styles from "./journey.module.css";

/** The fixed 3D world behind the page, plus smooth scrolling. */
export function Journey() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<World | null>(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduced ? null : new Lenis({ autoRaf: true, anchors: true, lerp: 0.09 });
    let cancelled = false;
    const family = getComputedStyle(document.querySelector("h1") ?? document.body).fontFamily;
    // Signs in the world are drawn with the heading font, so wait for it.
    Promise.all([import("./world"), document.fonts.load(`600 44px ${family}`).catch(() => [])])
      .then(([{ createWorld }]) => {
        if (cancelled || !canvas.current) return;
        world.current = createWorld(canvas.current, reduced);
        setReady(true);
        if (reduced) setPaused(true);
      })
      .catch((error) => console.warn("3D world unavailable; showing the page without it.", error));
    return () => {
      cancelled = true;
      lenis?.destroy();
      world.current?.dispose();
      world.current = null;
    };
  }, []);

  const toggle = () => {
    world.current?.setPaused(!paused);
    setPaused(!paused);
  };

  return (
    <>
      <canvas ref={canvas} className={styles.canvas} data-ready={ready} aria-hidden="true" />
      {ready && (
        <aside className={styles.pause} aria-label="Animation">
          <Button
            isIconOnly
            label={paused ? "Play animation" : "Pause animation"}
            icon={
              <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d={paused ? "M4 2.5v11l9.5-5.5z" : "M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z"} />
              </svg>
            }
            onClick={toggle}
          />
        </aside>
      )}
    </>
  );
}
