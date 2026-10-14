"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type ReactNode } from "react";
import { sceneState, setActiveFragrance } from "@/lib/scene-state";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Wraps the hero and the three fragrances and tells the 3D scene which
 * fragrance is being read and how far the reader has scrolled.
 */
export function ScentStory({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Which fragrance is in view drives the liquid colour (also with reduced motion).
      gsap.utils.toArray<HTMLElement>("[data-scent]").forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 62%",
          end: "bottom 62%",
          onToggle: (self) => {
            if (self.isActive) setActiveFragrance(Number(el.dataset.scent));
          },
        });
      });

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            sceneState.progress = self.progress;
          },
        });

        return () => {
          sceneState.progress = 0;
        };
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
