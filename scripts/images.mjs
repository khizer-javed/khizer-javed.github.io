// Builds web images from assets-incoming/. Never upscales.
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const SRC = "assets-incoming";
const OUT = "public/img";

const projects = {
  rawtape: ["rawtape-cover", "rawtape-chart", "rawtape-indicators", "rawtape-widgets"],
  "kataria-pos": ["pos-cover", "pos-counter", "pos-overview"],
  abev: ["abev-cover", "abev-board", "abev-analytics"],
  "kataria-crm": ["crm-cover", "crm-board", "crm-dashboard"],
  inteliwaretech: ["inteliwaretech-cover", "inteliwaretech-home", "inteliwaretech-portfolio"],
};
// Cuts the browser scrollbar, and the sentence broken across lines in the portfolio shot. Both page shots share a height.
const crops = {
  "inteliwaretech-cover": { width: 1546, height: 784 },
  "inteliwaretech-home": { width: 1546, height: 640 },
  "inteliwaretech-portfolio": { width: 1546, height: 640 },
};
// Mouse cursors caught in the screenshots, painted over with the flat colour around them.
const cursors = {
  "rawtape-chart": ["1497,791 1512,791 1512,807 1497,807", "rgb(15,15,17)"],
  "rawtape-widgets": ["1507,802 1512,802 1512,807 1507,807", "rgb(15,15,17)"],
  "inteliwaretech-portfolio": ["1496,115 1516,115 1516,142 1496,142", "rgb(255,255,255)"],
};
const logos = ["kataria", "rawtape-logo", "inteliwaretech", "codex", "bellmedex"];

await mkdir(OUT, { recursive: true });
const manifest = {};

for (const [slug, names] of Object.entries(projects)) {
  for (const name of names) {
    const file = `${SRC}/${name}.jpg`;
    const meta = await sharp(file).metadata();
    const crop = crops[name];
    const [points, fill] = cursors[name] ?? [];
    const patch = `<svg width="${meta.width}" height="${meta.height}"><polygon points="${points}" fill="${fill}"/></svg>`;
    const clean = await sharp(file).composite(points ? [{ input: Buffer.from(patch) }] : []).png().toBuffer();
    const load = () => (crop ? sharp(clean).extract({ left: 0, top: 0, ...crop }) : sharp(clean));
    const full = crop?.width ?? meta.width;
    const height = crop?.height ?? meta.height;
    const widths = [800, Math.min(1600, full)];
    for (const w of widths) {
      await load().resize({ width: w }).webp({ quality: 82 }).toFile(`${OUT}/${name}-${w}.webp`);
    }
    const width = widths[1];
    manifest[name] = { widths, width, height: Math.round((height * width) / full) };
    if (name === names[0]) {
      await load().resize(1200, 630, { fit: "cover" }).jpeg({ quality: 85 }).toFile(`${OUT}/og-${slug}.jpg`);
    }
  }
}

for (const name of logos) {
  await sharp(`${SRC}/logos/${name}.png`).resize(128, 128).webp({ quality: 90 }).toFile(`${OUT}/logo-${name}.webp`);
}
await sharp(`${SRC}/abev-logo.png`).resize({ width: 320 }).webp({ quality: 90 }).toFile(`${OUT}/logo-abev.webp`);

await writeFile("src/data/images.generated.json", JSON.stringify(manifest, null, 2) + "\n");
console.log(`images: ${Object.keys(manifest).length} screenshots, ${logos.length + 1} logos`);
