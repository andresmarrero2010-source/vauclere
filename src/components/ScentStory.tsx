"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type ReactNode } from "react";
import { sceneState, setActiveFragrance } from "@/lib/scene-state";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Wraps the hero and the three fragrances. Owns the page's single intro
 * sequence and tells the 3D scene which fragrance is being read.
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

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.fromTo(
          "[data-intro-line]",
          { yPercent: 108, autoAlpha: 1 },
          { yPercent: 0, duration: 1.15, stagger: 0.1 },
        )
          .fromTo(
            "[data-intro-fade]",
            { autoAlpha: 0, y: 14 },
            { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08 },
            "-=0.7",
          )
          .fromTo(
            "[data-intro-stage]",
            { autoAlpha: 0, scale: 0.97 },
            { autoAlpha: 1, scale: 1, duration: 1.5, ease: "power2.out" },
            0.1,
          );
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
