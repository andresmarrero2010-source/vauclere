// Turns the static export (.next-export) into a page that can be published as a
// Claude Artifact: relative asset URLs, fonts inlined into the CSS, and no
// <html>/<head>/<body> wrapper (the Artifact host provides its own skeleton).
// Usage (bash): STATIC_EXPORT=1 npm run export:artifact
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(root, ".next-export");
const OUT = join(root, "artifact");

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
// Published under site/_next: the Artifact service reserves top-level names starting
// with "_", and Next detects its asset prefix by finding "/_next/" in script URLs.
const ASSETS = "site/_next/";
await cp(join(SRC, "_next"), join(OUT, ASSETS), { recursive: true });

// 1. CSS: inline the self-hosted fonts as data URIs.
const cssDir = join(OUT, ASSETS, "static/chunks");
for (const name of await readdir(cssDir)) {
  if (!name.endsWith(".css")) continue;
  const file = join(cssDir, name);
  let css = await readFile(file, "utf8");
  const urls = [...new Set(css.match(/\/_next\/static\/media\/[^)"']+\.woff2/g) ?? [])];
  for (const url of urls) {
    const data = await readFile(join(SRC, url));
    css = css.replaceAll(url, `data:font/woff2;base64,${data.toString("base64")}`);
  }
  await writeFile(file, css);
}
// The original .woff2 files stay published: React's preload hints still request them.

// The Artifact service rejects files containing a literal U+FFFD. It only appears inside
// string literals of the legacy polyfill chunk, where the � escape is equivalent.
for (const name of await readdir(cssDir)) {
  if (!name.endsWith(".js")) continue;
  const file = join(cssDir, name);
  const js = await readFile(file, "utf8");
  if (js.includes("�")) await writeFile(file, js.replaceAll("�", "\\uFFFD"));
}

// 2. HTML: split the document, make asset URLs relative, keep only what the page needs.
let html = await readFile(join(SRC, "index.html"), "utf8");
const htmlTag = html.match(/<html([^>]*)>/)[1];
const lang = htmlTag.match(/lang="([^"]*)"/)?.[1] ?? "es";
const htmlClass = htmlTag.match(/class="([^"]*)"/)?.[1] ?? "";
let head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/)[1];

head = head
  .replace(/<meta charSet="utf-8"\/>/, "")
  .replace(/<meta name="viewport"[^>]*\/>/, "")
  .replace(/<title>[^<]*<\/title>/, "<title>Vauclère</title>")
  .replace(/<link rel="(icon|canonical)"[^>]*\/>/g, "")
  .replace(/<meta property="og:(url|image)[^"]*"[^>]*\/>/g, "")
  .replace(/<meta name="twitter:image[^"]*"[^>]*\/>/g, "")
  .replace(/<link rel="preload" href="\/_next\/static\/media\/[^"]+\.woff2"[^>]*\/>/g, "");

// Next and Turbopack match chunks by absolute path ("/<prefix>/_next/..."), so script
// and stylesheet tags cannot be relative. Each one (head and body: the app bootstrap
// lives in <body>) is replaced in place by a parse-time write that uses the path the
// page is actually served from, keeping its attributes (async, noModule...).
const absolutize = (s) =>
  s
    .replace(/<link rel="preload" as="script"[^>]*\/>/g, "")
    .replace(
      /<script src="\/_next\/([^"]+)"([^>]*)><\/script>/g,
      (_, path, attrs) => `<script>document.write('<script src="' + __vb + '${path}"${attrs}><\\/script>')</script>`,
    )
    .replace(
      /<link rel="stylesheet" href="\/_next\/([^"]+)"([^>]*)\/>/g,
      (_, path, attrs) => `<script>document.write('<link rel="stylesheet" href="' + __vb + '${path}"${attrs}>')</script>`,
    );

// The React Server Components payload (self.__next_f rows) names chunks, stylesheets,
// fonts and images by "/_next/..." too. Each row is passed through __vfix, which adds
// the real prefix before Next reads it (works whether or not Next has booted yet).
const fixFlight = (s) =>
  s.replace(
    /<script>self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)<\/script>/g,
    (_, str) => `<script>self.__next_f.push([1,__vfix(${str})])</script>`,
  );

// Images and other plain references can be relative.
const relativize = (s) => fixFlight(absolutize(s)).replace(/(src|href)="\/_next\//g, `$1="${ASSETS}`);

// No whitespace between top-level tags: the host puts this content inside <body>, and
// stray text nodes there make React's hydration of <body> fail.
const prelude =
  `<script>` +
  `document.documentElement.lang = ${JSON.stringify(lang)};` +
  `document.documentElement.className += ${JSON.stringify(" " + htmlClass)};` +
  `var __vb = new URL(${JSON.stringify(ASSETS)}, document.baseURI).pathname;` +
  `window.TURBOPACK_CHUNK_BASE_PATH = __vb;` +
  `function __vfix(s) { return s.split('"/_next/').join('"' + __vb).split('"/icon.svg').join('"' + __vb.slice(0, -6) + 'icon.svg'); }` +
  `</script>` +
  // The sticky local nav clears the phone's status bar inside the Artifact viewer.
  `<style>.sticky.top-0 { top: env(safe-area-inset-top, 0px); }</style>`;

await cp(join(SRC, "icon.svg"), join(OUT, "site/icon.svg"));
await writeFile(join(OUT, "index.html"), prelude + relativize(head).trim() + relativize(body).trim());

// 3. List the files to publish next to the page.
const files = [];
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) await walk(p);
    else if (entry.name !== "index.html") files.push(relative(OUT, p).replaceAll("\\", "/"));
  }
}
await walk(OUT);
await writeFile(join(OUT, "files.json"), JSON.stringify(files, null, 2));
console.log(`artifact/index.html + ${files.length} files`);
