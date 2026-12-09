// Adds robots.txt and sitemap.xml to the static export (GitHub Pages).
// Usage: NEXT_PUBLIC_SITE_URL=https://user.github.io/repo node scripts/pages-extras.mjs
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
if (!site) throw new Error("NEXT_PUBLIC_SITE_URL is required");
const out = join(import.meta.dirname, "..", ".next-export");

writeFileSync(join(out, "robots.txt"), `User-Agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
writeFileSync(
  join(out, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site}/</loc><changefreq>monthly</changefreq><priority>1</priority></url>
</urlset>
`,
);
console.log("robots.txt and sitemap.xml written for", site);
