import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a plain static copy (the HTML build, the Artifact and GitHub Pages).
const staticExport = process.env.STATIC_EXPORT === "1";
// GitHub Pages serves a project site under /<repo>; the workflow passes it as BASE_PATH.
const basePath = process.env.BASE_PATH || undefined;

export default function config(phase: string): NextConfig {
  return {
    ...(staticExport && { output: "export", distDir: ".next-export", images: { unoptimized: true }, basePath }),
    // Partial prerendering cannot run in export mode; the page uses no cached data.
    // The dev badge would otherwise appear in the captured product shots.
    devIndicators: false,
    cacheComponents: !staticExport,
    partialPrefetching: !staticExport,
    // `*.dev.tsx` routes (the product-photo studio) exist only in `next dev`.
    // The static export leaves out the `sitemap.ts` and `robots.ts` route handlers;
    // scripts/pages-extras.mjs writes those files for GitHub Pages instead.
    pageExtensions:
      phase === PHASE_DEVELOPMENT_SERVER ? ["dev.tsx", "tsx", "ts"] : staticExport ? ["tsx"] : ["tsx", "ts"],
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
