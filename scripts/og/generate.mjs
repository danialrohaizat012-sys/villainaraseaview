// Jana imej preview pautan (Open Graph) 1200x630.  Guna: node scripts/og/generate.mjs
// Memerlukan playwright (npx playwright) & akses ke Google Fonts.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const img = (f) => pathToFileURL(path.join(root, "public/images", f)).href;
// salinan JS bagi src/lib/palm.ts
const src = readFileSync(path.join(root, "src/lib/palm.ts"), "utf8")
  .replace(/opts: \{[^}]*\} = \{\}/, "opts = {}").replace(/\((\w): number\)/g, "($1)").replace("const leafs: string[] = [];", "const leafs = [];")
  .replace("export function", "function");
const palmFrondPaths = new Function(src + "; return palmFrondPaths;")();
const palm = JSON.stringify(palmFrondPaths({ leaves: 20, length: 300, bend: 70 }));

const jobs = [
  { out: "og.jpg", img1: "beach-pool.jpg", img2: "villa-kitchen.jpg" },
  { out: "og-room-a.jpg", title: "Room A", sub: "Katil Queen & Super Single · 3 dewasa atau 2 dewasa + 2 kanak-kanak", img1: "roomstay-bedroom.jpg", img2: "beach-pool.jpg" },
  { out: "og-room-b.jpg", title: "Room B", sub: "2 katil Queen · pemandangan kolam & pantai", img1: "roomstay-b-bedroom.jpg", img2: "beach-pool.jpg" },
  { out: "og-villa-1.jpg", title: "Villa 1", sub: "3 bilik tidur + dapur · karaoke & Smart TV 75\" · maks 10 orang", img1: "villa-kitchen.jpg", img2: "villa1-bedroom2.jpg" },
  { out: "og-villa-2.jpg", title: "Villa 2", sub: "3 bilik tidur betul-betul di tepi kolam renang 100 kaki", img1: "villa2-exterior.jpg", img2: "beach-pool.jpg" },
];

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const j of jobs) {
  const qs = new URLSearchParams({ img1: img(j.img1), ...(j.img2 ? { img2: img(j.img2) } : {}), ...(j.title ? { title: j.title, sub: j.sub } : {}), palm });
  await p.goto(pathToFileURL(path.join(import.meta.dirname, "template.html")).href + "?" + qs);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(root, "public", j.out), type: "jpeg", quality: 88 });
  console.log("✓", j.out);
}
await b.close();
