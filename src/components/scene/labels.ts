"use client";

import { useEffect, useState } from "react";
import type * as THREE from "three";
import { fragrances } from "@/lib/fragrances";
import { makeLabelTexture, type LabelFonts } from "./textures";

export const LABEL_FONTS: LabelFonts = { display: "Marcellus, serif", sans: '"Hanken Grotesk", sans-serif' };

/** Resolves once the brand fonts can be drawn on a canvas. */
export function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    Promise.all([document.fonts.load("64px Marcellus"), document.fonts.load('500 24px "Hanken Grotesk"')])
      .catch(() => undefined)
      .then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}

/** One paper label per fragrance, drawn once the fonts are available. */
export function useLabelTextures(): THREE.Texture[] | null {
  const fontsReady = useFontsReady();
  const [labels, setLabels] = useState<THREE.Texture[] | null>(null);
  useEffect(() => {
    if (!fontsReady) return;
    const made = fragrances.map((f) => makeLabelTexture(f, LABEL_FONTS));
    // Deferred so the state update happens outside the effect body.
    const id = requestAnimationFrame(() => setLabels(made));
    return () => {
      cancelAnimationFrame(id);
      made.forEach((t) => t.dispose());
    };
  }, [fontsReady]);
  return labels;
}
