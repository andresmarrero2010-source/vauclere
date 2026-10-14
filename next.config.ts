import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a plain static copy (used to publish the demo as a Claude Artifact).
const staticExport = process.env.STATIC_EXPORT === "1";

export default function config(phase: string): NextConfig {
  return {
    ...(staticExport && { output: "export", distDir: ".next-export", images: { unoptimized: true } }),
    // Partial prerendering cannot run in export mode; the page uses no cached data.
    // The dev badge would otherwise appear in the captured product shots.
    devIndicators: false,
    cacheComponents: !staticExport,
    partialPrefetching: !staticExport,
    // `*.dev.tsx` routes (the product-photo studio) exist only in `next dev`.
    // The static export leaves out the server-generated metadata routes
    // (`opengraph-image.og.tsx`, `sitemap.ts`, `robots.ts`).
    pageExtensions:
      phase === PHASE_DEVELOPMENT_SERVER
        ? ["dev.tsx", "og.tsx", "tsx", "ts"]
        : staticExport
          ? ["tsx"]
          : ["og.tsx", "tsx", "ts"],
    turbopack: {
      rules: {
        "*.css": {
          loaders: ["@tailwindcss/turbopack"],
          as: "*.css",
        },
      },
    },
  };
}
