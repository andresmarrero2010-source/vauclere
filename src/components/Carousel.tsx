"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/use-media";
import { ChevronIcon } from "./icons";

type Props = {
  /** Accessible name, e.g. "Perfumes de la colección". */
  label: string;
  children: ReactNode;
  /** Gap between items in px (must match the `gap-*` class used). */
  gapClass?: string;
  tone?: "light" | "dark";
};

/**
 * Horizontal, scroll-snapped list that bleeds to the viewport edge while its first
 * item lines up with the content column. Native scrolling (touch, trackpad, keys)
 * plus previous/next buttons that disable at each end.
 */
export function Carousel({ label, children, gapClass = "gap-5", tone = "light" }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const reducedMotion = useReducedMotion();
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const start = el.scrollLeft <= 4;
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
    };
    const ro = new ResizeObserver(update);
    ro.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);

  function page(direction: 1 | -1) {
    const el = track.current;
    if (!el) return;
    const first = el.querySelector("li");
    const step = first ? first.getBoundingClientRect().width : el.clientWidth * 0.8;
    const perView = Math.max(1, Math.floor(el.clientWidth / (step + 20)));
    el.scrollBy({ left: direction * perView * (step + 20), behavior: reducedMotion ? "auto" : "smooth" });
  }

  const btn = tone === "dark" ? "icon-btn icon-btn-dark" : "icon-btn";

  return (
    <div role="region" aria-roledescription="carrusel" aria-label={label}>
      <ul ref={track} className={`bleed-track flex snap-x snap-mandatory overflow-x-auto pb-2 ${gapClass}`}>
        {children}
      </ul>
      <div className="wrap mt-6 flex justify-end gap-3">
        <button type="button" className={btn} onClick={() => page(-1)} disabled={edges.start} aria-label="Anterior">
          <ChevronIcon direction="left" className="h-4 w-4" />
        </button>
        <button type="button" className={btn} onClick={() => page(1)} disabled={edges.end} aria-label="Siguiente">
          <ChevronIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
