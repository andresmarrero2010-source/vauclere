// Captures the product shots from the dev-only /render route into src/assets/flacons.
// Usage: start `npm run dev`, then `npm run render:flacons [shot ...]` (BASE_URL defaults to :3000).
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const ALL = ["hero", "ambre-de-sel", "vetiver-noir", "iris-de-craie", "coffret", "atelier", "frasco", "tapon", "minerales"];
// Pass shot names as arguments to render only those.
const SHOTS = process.argv.length > 2 ? process.argv.slice(2) : ALL;
const OUT = new URL("../src/assets/flacons/", import.meta.url);

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "chrome" });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });

for (const shot of SHOTS) {
  await page.goto(`${BASE_URL}/render?shot=${shot}`);
  await page.waitForFunction(() => window.__renderReady === true, null, { timeout: 120_000 });
  await page.locator("#render-target canvas").screenshot({ path: fileURLToPath(new URL(`${shot}.jpg`, OUT)), type: "jpeg", quality: 90 });
  console.log("rendered", shot);
}
await browser.close();
