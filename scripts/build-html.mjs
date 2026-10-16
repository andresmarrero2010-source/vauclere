// Builds a plain HTML version of the site (no Next.js runtime, no React):
// the statically rendered markup and compiled CSS from the static export, plus
// vanilla JS for the interactions (src/html/app.js) and the 3D viewer
// (src/html/viewer.js, three.js from cdnjs).
//
// Outputs:
//   html/                 standalone site for any static host (index.html + assets/)
//   artifact-html/        the same page as one HTML file with inlined CSS/JS, for Claude Artifacts
//
// Usage (bash): STATIC_EXPORT=1 npx next build && node scripts/build-html.mjs
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(root, ".next-export");
const SITE = join(root, "html");
const ART = join(root, "artifact-html");

const html = await readFile(join(SRC, "index.html"), "utf8");
const htmlTag = html.match(/<html([^>]*)>/)[1];
const lang = htmlTag.match(/lang="([^"]*)"/)?.[1] ?? "es";
const htmlClass = htmlTag.match(/class="([^"]*)"/)?.[1] ?? "";
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/)[1];

// --- Head: keep the SEO metadata, drop Next's preloads and scripts
const pick = (re) => [...head.matchAll(re)].map((m) => m[0]);
const description = pick(/<meta name="description"[^>]*\/>/g);
const social = pick(/<meta (?:property="og:(?:title|description|site_name|locale|type)"|name="twitter:(?:card|title|description)")[^>]*\/>/g);
const theme = pick(/<meta name="(?:theme-color|color-scheme)"[^>]*\/>/g);

// --- Body: the rendered page, then the structured data; no Next/React scripts
const firstScript = body.indexOf("<script");
let markup = body.slice(0, firstScript).trim();
const ldJson = body.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/)?.[0] ?? "";

// --- Images: copy with readable names, point the markup at them
const images = new Map();
markup = markup.replace(/\/_next\/static\/media\/([a-z-]+)\.[^."]+\.(jpg|png|svg)/g, (_, name, ext) => {
  images.set(`${name}.${ext}`, _);
  return `assets/${name}.${ext}`;
});

// --- CSS: the compiled stylesheet with the self-hosted fonts inlined
const cssDir = join(SRC, "_next/static/chunks");
let css = "";
for (const name of await readdir(cssDir)) if (name.endsWith(".css")) css += await readFile(join(cssDir, name), "utf8");
// Fonts may be referenced as "/_next/static/media/x.woff2" or relative "../media/x.woff2".
for (const url of new Set(css.match(/(?:\/_next\/static|\.\.)\/media\/[^)"']+\.woff2/g) ?? [])) {
  const file = url.split("/media/")[1];
  const data = await readFile(join(SRC, "_next/static/media", file));
  css = css.replaceAll(url, `data:font/woff2;base64,${data.toString("base64")}`);
}
// The sticky local nav clears the phone's status bar where the host pads for it.
css += "\n.sticky.top-0{top:env(safe-area-inset-top,0px)}\n";

const appJs = await readFile(join(root, "src/html/app.js"), "utf8");
const viewerJs = await readFile(join(root, "src/html/viewer.js"), "utf8");

for (const dir of [SITE, ART]) {
  await rm(dir, { recursive: true, force: true });
  await mkdir(join(dir, "assets"), { recursive: true });
  for (const [file, url] of images) await cp(join(SRC, url), join(dir, "assets", file));
}
await cp(join(SRC, "icon.svg"), join(SITE, "assets/icon.svg"));

// 1. Standalone site
const standalone = `<!doctype html>
<html lang="${lang}" class="${htmlClass}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Vauclère, perfumería mineral de Grasse</title>
${[...description, ...social, ...theme].join("\n")}
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/styles.css">
</head>
<body>
${markup}
${ldJson}
<script src="assets/app.js" defer></script>
<script type="module" src="assets/viewer.js"></script>
</body>
</html>
`;
await writeFile(join(SITE, "index.html"), standalone);
await writeFile(join(SITE, "assets/styles.css"), css);
await writeFile(join(SITE, "assets/app.js"), appJs);
await writeFile(join(SITE, "assets/viewer.js"), viewerJs);

// 2. Artifact page: no <html>/<head>/<body> (the host adds its own), everything inline
const prelude = `<script>document.documentElement.lang=${JSON.stringify(lang)};document.documentElement.className+=${JSON.stringify(
  " " + htmlClass,
)};</script>`;
const artifact = `<title>Vauclère</title>
${description.join("\n")}
<style>${css}</style>
${prelude}
${markup}
${ldJson}
<script>${appJs}</script>
<script type="module">${viewerJs}</script>
`;
await writeFile(join(ART, "index.html"), artifact);

// 3. One self-contained file to send: images as data URIs and three.js inlined, so it
//    opens with a double click (file://) and works offline, with no external requests.
const DELIVERY = join(root, "entrega");
await rm(DELIVERY, { recursive: true, force: true });
await mkdir(DELIVERY, { recursive: true });

let inlineMarkup = markup;
for (const file of images.keys()) {
  const ext = file.split(".").pop();
  const mime = ext === "svg" ? "image/svg+xml" : ext === "png" ? "image/png" : "image/jpeg";
  const data = (await readFile(join(SITE, "assets", file))).toString("base64");
  inlineMarkup = inlineMarkup.replaceAll(`assets/${file}`, `data:${mime};base64,${data}`);
}

// three.js 0.170 is a single ES module ending in one `export{a as B,...}`; turn that
// clause into a local THREE object so library and viewer share one inline module.
const three = await readFile(join(root, "vendor/three-0.170.0.module.min.js"), "utf8");
const exportAt = three.lastIndexOf("export{");
const exportList = three.slice(exportAt + "export{".length, three.lastIndexOf("}"));
const namespace = exportList
  .split(",")
  .map((entry) => {
    const [local, exported = local] = entry.trim().split(/\s+as\s+/);
    return `${exported}:${local}`;
  })
  .join(",");
const viewerBody = viewerJs.replace(/^import \* as THREE from "[^"]+";\s*$/m, "");
if (viewerBody === viewerJs) throw new Error("viewer.js: three.js import line not found");
const inlineViewer = `${three.slice(0, exportAt)}\nconst THREE={${namespace}};\n{\n${viewerBody}\n}`;

const iconSvg = (await readFile(join(SRC, "icon.svg"))).toString("base64");
const single = `<!doctype html>
<html lang="${lang}" class="${htmlClass}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Vauclère, perfumería mineral de Grasse</title>
${[...description, ...theme].join("\n")}
<link rel="icon" href="data:image/svg+xml;base64,${iconSvg}">
<style>${css}</style>
</head>
<body>
${inlineMarkup}
${ldJson}
<script>${appJs}</script>
<script type="module">${inlineViewer}</script>
</body>
</html>
`;
if (single.includes("�")) throw new Error("single file contains U+FFFD");
await writeFile(join(DELIVERY, "vauclere.html"), single);

console.log(
  `html/, artifact-html/ and entrega/vauclere.html written; ${images.size} images, css ${Math.round(css.length / 1024)} KB, single file ${Math.round(single.length / 1024)} KB`,
);
