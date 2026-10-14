"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { sceneState } from "@/lib/scene-state";
import { useMediaQuery, useReducedMotion, useWebGLSupport } from "@/lib/use-media";
import { BottlePoster } from "./BottlePoster";

const BottleScene = dynamic(() => import("./BottleScene"), { ssr: false });

export function BottleStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const webgl = useWebGLSupport();
  const reducedMotion = useReducedMotion();
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);

  // Pause the render loop while the stage is off screen.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "100px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Subtle camera parallax on desktop pointers only.
  useEffect(() => {
    if (!finePointer || reducedMotion) {
      sceneState.pointerX = 0;
      sceneState.pointerY = 0;
      return;
    }
    const onMove = (e: PointerEvent) => {
      sceneState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [finePointer, reducedMotion]);

  return (
    <div
      ref={stageRef}
      role="img"
      aria-label="Frasco octogonal de cristal tallado, con tapón de piedra, sobre una losa de caliza"
      className="relative h-full w-full"
    >
      <BottlePoster
        className={`absolute inset-0 m-auto h-[78%] w-full transition-opacity duration-700 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      />
      {webgl && (
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
          data-testid="bottle-canvas"
        >
          <BottleScene reducedMotion={reducedMotion} inView={inView} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
