"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useReducedMotion, useWebGLSupport } from "@/lib/use-media";
import { BottlePoster } from "./BottlePoster";
import { viewerRotation } from "./viewer-rotation";

const FlaconViewer = dynamic(() => import("./FlaconViewer"), { ssr: false });

const FACET = Math.PI / 4; // one of the eight faces

/**
 * Interactive 3D flacon. Drag (mouse or touch) or use the arrow keys to turn it.
 * The liquid colour follows the fragrance selected elsewhere on the page.
 */
export function ViewerStage({ backdrop, label }: { backdrop: string; label: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; start: number } | null>(null);
  const webgl = useWebGLSupport();
  const reducedMotion = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "200px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, start: viewerRotation.target };
    viewerRotation.dragging = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const width = e.currentTarget.clientWidth || 1;
    viewerRotation.set(drag.current.start + ((e.clientX - drag.current.x) / width) * Math.PI * 1.6);
  }

  function endDrag() {
    drag.current = null;
    viewerRotation.dragging = false;
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      viewerRotation.set(viewerRotation.target + (e.key === "ArrowRight" ? FACET : -FACET));
    }
  }

  return (
    <div
      ref={stageRef}
      role="group"
      aria-roledescription="visor 3D"
      aria-label={label}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
      className="relative h-full w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
    >
      <BottlePoster
        className={`absolute inset-0 m-auto h-[72%] w-full transition-opacity duration-700 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      />
      {webgl && (
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
          data-testid="flacon-viewer"
        >
          <FlaconViewer
            backdrop={backdrop}
            reducedMotion={reducedMotion}
            inView={inView}
            onReady={() => setReady(true)}
          />
        </div>
      )}
    </div>
  );
}
