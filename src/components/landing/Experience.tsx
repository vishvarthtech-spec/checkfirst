"use client";

import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { Button } from "@astryxdesign/core/Button";
import type { Stage } from "./stage";
import styles from "./landing.module.css";

/** The fixed 3D canvas behind the page, plus smooth scrolling. */
export function Experience() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduced ? null : new Lenis({ autoRaf: true, anchors: true, lerp: 0.1 });
    let cancelled = false;
    // Three.js loads after the copy is on screen, so it never blocks reading.
    import("./stage")
      .then(({ createStage }) => {
        if (cancelled || !canvas.current) return;
        stage.current = createStage(canvas.current, reduced);
        setReady(true);
        if (reduced) setPaused(true);
      })
      .catch((error) => console.warn("3D scene unavailable; showing the page without it.", error));
    return () => {
      cancelled = true;
      lenis?.destroy();
      stage.current?.dispose();
      stage.current = null;
    };
  }, []);

  const toggle = () => {
    stage.current?.setPaused(!paused);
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
