// Path-traces the product shots from the dev-only /render route into src/assets/flacons.
// Usage: start `npm run dev`, then `npm run render:flacons [shot ...]`.
// BASE_URL defaults to :3000; SAMPLES (default 600) trades render time for less noise.
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const SAMPLES = Number(process.env.SAMPLES ?? 600);
const ALL = ["hero", "ambre-de-sel", "vetiver-noir", "iris-de-craie", "coffret", "atelier", "frasco", "tapon", "minerales"];
// Pass shot names as arguments to render only those.
const SHOTS = process.argv.length > 2 ? process.argv.slice(2) : ALL;
const OUT = new URL("../src/assets/flacons/", import.meta.url);

await mkdir(OUT, { recursive: true });
// The path tracer needs the real GPU; headless Chrome uses it through ANGLE/D3D11.
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "chrome", args: ["--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1700, height: 1100 }, deviceScaleFactor: 2 });

for (const shot of SHOTS) {
  const started = Date.now();
  await page.goto(`${BASE_URL}/render?shot=${shot}&samples=${SAMPLES}`);
  const progress = setInterval(async () => {
    const n = await page.evaluate(() => window.__renderSamples ?? 0).catch(() => 0);
    process.stdout.write(`\r${shot}: ${n}/${SAMPLES} samples`);
  }, 5000);
  await page.waitForFunction(() => window.__renderReady === true, null, { timeout: 20 * 60_000, polling: 1000 });
  clearInterval(progress);
  await page.locator("#render-target canvas").screenshot({ path: fileURLToPath(new URL(`${shot}.jpg`, OUT)), type: "jpeg", quality: 92 });
  console.log(`\rrendered ${shot} in ${Math.round((Date.now() - started) / 1000)} s`);
}
await browser.close();
