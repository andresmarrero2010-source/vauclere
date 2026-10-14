"use client";

import * as THREE from "three";
import type { Fragrance } from "@/lib/fragrances";

/**
 * Procedural textures for the product photography: everything is drawn on a canvas,
 * so the scene has no external assets.
 */

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function toTexture(canvas: HTMLCanvasElement, repeat = false) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** White Carrara-like marble: soft clouds plus a few long grey veins. */
export function makeMarbleTexture(seed = 7, size = 2048) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const r = rng(seed);
  g.fillStyle = "#efede8";
  g.fillRect(0, 0, size, size);

  // Cloudy undertone
  g.filter = "blur(40px)";
  for (let i = 0; i < 70; i++) {
    g.fillStyle = `rgba(${200 + r() * 30}, ${198 + r() * 28}, ${192 + r() * 28}, ${0.25 + r() * 0.25})`;
    g.beginPath();
    g.ellipse(r() * size, r() * size, 80 + r() * 260, 40 + r() * 120, r() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }

  // Veins: wandering polylines, drawn soft then sharp
  const vein = (width: number, alpha: number, blur: number) => {
    g.filter = `blur(${blur}px)`;
    g.strokeStyle = `rgba(110, 112, 112, ${alpha})`;
    g.lineWidth = width;
    g.lineCap = "round";
    g.beginPath();
    let x = r() * size * 0.3 - size * 0.1;
    let y = r() * size;
    let a = -0.35 + r() * 0.5;
    g.moveTo(x, y);
    for (let i = 0; i < 160; i++) {
      a += (r() - 0.5) * 0.35;
      x += Math.cos(a) * 18;
      y += Math.sin(a) * 18;
      g.lineTo(x, y);
    }
    g.stroke();
  };
  for (let i = 0; i < 12; i++) vein(14 + r() * 20, 0.08, 12);
  for (let i = 0; i < 10; i++) vein(1.5 + r() * 2, 0.14 + r() * 0.1, 1.2);
  g.filter = "none";
  return toTexture(c, true);
}

export type LabelFonts = { display: string; sans: string };

/** Cream paper label with gold rule, wordmark and fragrance name. */
export function makeLabelTexture(f: Pick<Fragrance, "name">, fonts: LabelFonts) {
  const w = 600;
  const h = 860;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f4efe4";
  g.fillRect(0, 0, w, h);
  // Fine paper grain
  const r = rng(3);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(120, 100, 70, ${r() * 0.05})`;
    g.fillRect(r() * w, r() * h, 1.2, 1.2);
  }
  // Gold double rule
  g.strokeStyle = "#b08d4f";
  g.lineWidth = 3;
  g.strokeRect(22, 22, w - 44, h - 44);
  g.lineWidth = 1.2;
  g.strokeRect(34, 34, w - 68, h - 68);

  g.fillStyle = "#1c2627";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  const spaced = (text: string, y: number, font: string, spacing: number, color = "#1c2627") => {
    g.font = font;
    g.fillStyle = color;
    (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${spacing}px`;
    g.fillText(text, w / 2 + spacing / 2, y);
  };
  spaced("VAUCLÈRE", 190, `400 64px ${fonts.display}`, 10);
  spaced("GRASSE", 240, `500 22px ${fonts.sans}`, 8, "#6b6455");
  // Small gold octagon mark
  g.strokeStyle = "#b08d4f";
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = w / 2 + Math.cos(a) * 16;
    const y = 300 + Math.sin(a) * 16;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.closePath();
  g.stroke();

  spaced("EAU DE PARFUM", 420, `500 24px ${fonts.sans}`, 6, "#3b4440");
  // Fragrance name, sized to fit
  let size = 66;
  g.font = `400 ${size}px ${fonts.display}`;
  while (g.measureText(f.name).width > w - 130 && size > 30) {
    size -= 2;
    g.font = `400 ${size}px ${fonts.display}`;
  }
  spaced(f.name, 520, `400 ${size}px ${fonts.display}`, 1);
  g.fillStyle = "#b08d4f";
  g.fillRect(w / 2 - 40, 568, 80, 2);
  spaced("VAPORISATEUR NATURAL SPRAY", 700, `500 16px ${fonts.sans}`, 4, "#6b6455");
  spaced("100 ml", 760, `500 22px ${fonts.sans}`, 3, "#3b4440");
  return toTexture(c);
}

/** Front of the Vauclère box: chalk paper with a gold-foil wordmark. */
export function makeBoxTexture(fonts: LabelFonts) {
  const w = 1024;
  const h = 700;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#e9e4d9");
  grad.addColorStop(1, "#ddd6c8");
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 14000; i++) {
    g.fillStyle = `rgba(90, 80, 60, ${r() * 0.04})`;
    g.fillRect(r() * w, r() * h, 1.5, 1.5);
  }
  const foil = g.createLinearGradient(0, h * 0.4, 0, h * 0.6);
  foil.addColorStop(0, "#d9bd7f");
  foil.addColorStop(0.5, "#a9843f");
  foil.addColorStop(1, "#cfb06e");
  g.fillStyle = foil;
  g.textAlign = "center";
  (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "26px";
  g.font = `400 110px ${fonts.display}`;
  g.fillText("VAUCLÈRE", w / 2 + 13, h * 0.52);
  (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "14px";
  g.font = `500 30px ${fonts.sans}`;
  g.fillText("GRASSE", w / 2 + 7, h * 0.66);
  return toTexture(c);
}

/**
 * Out-of-focus interior behind the set: warm plaster wall, a bright window on the left
 * with greenery on the sill, a gilded frame on the right. Painted pre-blurred.
 */
export function makeInteriorTexture(seed = 2, w = 2048, h = 1152) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  const r = rng(seed);
  const wall = g.createLinearGradient(0, 0, w, 0);
  wall.addColorStop(0, "#efe7da");
  wall.addColorStop(0.55, "#e6dccd");
  wall.addColorStop(1, "#d9cdbb");
  g.fillStyle = wall;
  g.fillRect(0, 0, w, h);

  g.filter = "blur(26px)";
  // Window with mullions
  g.fillStyle = "#fffaf1";
  g.fillRect(w * 0.04, h * 0.02, w * 0.28, h * 0.58);
  g.fillStyle = "rgba(205, 194, 176, 0.9)";
  g.fillRect(w * 0.175, h * 0.02, w * 0.012, h * 0.58);
  g.fillRect(w * 0.04, h * 0.3, w * 0.28, h * 0.012);
  // Sill
  g.fillStyle = "#e2d8c8";
  g.fillRect(0, h * 0.6, w * 0.4, h * 0.06);
  // Greenery and pale blooms on the sill
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(${70 + r() * 40}, ${110 + r() * 40}, ${70 + r() * 30}, 0.75)`;
    g.beginPath();
    g.ellipse(w * (0.03 + r() * 0.3), h * (0.52 + r() * 0.09), 18 + r() * 40, 10 + r() * 22, r() * 3, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 9; i++) {
    g.fillStyle = `rgba(244, ${214 + r() * 20}, ${214 + r() * 16}, 0.9)`;
    g.beginPath();
    g.arc(w * (0.05 + r() * 0.28), h * (0.53 + r() * 0.06), 16 + r() * 18, 0, Math.PI * 2);
    g.fill();
  }
  // Gilded frame on the right
  g.strokeStyle = "rgba(168, 128, 64, 0.85)";
  g.lineWidth = 46;
  g.strokeRect(w * 0.66, h * 0.04, w * 0.3, h * 0.5);
  g.fillStyle = "rgba(226, 218, 205, 0.9)";
  g.fillRect(w * 0.68, h * 0.08, w * 0.26, h * 0.42);
  // Console top
  g.fillStyle = "#e9e3d8";
  g.fillRect(w * 0.6, h * 0.6, w * 0.4, h * 0.05);
  g.filter = "blur(10px)";
  g.drawImage(c, 0, 0);
  g.filter = "none";
  return toTexture(c);
}
