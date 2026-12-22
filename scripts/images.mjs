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

// The portrait, cut out of its flat cyan background. The soft shadow behind it becomes transparency, so it falls on
// whatever the page puts there. Starts from the edges, so the shirt and face are never touched.
{
  const { data, info } = await sharp(`${SRC}/portrait.jpg`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const [R, G, B] = [28, 188, 180];
  /** How bright the background is here (1 is unshaded), or 0 when the pixel is not background. */
  const light = (i) => {
    const [r, g, b] = data.subarray(i * 3, i * 3 + 3);
    const k = (g + b) / (G + B);
    const off = Math.max(Math.abs(r - R * k) / 2, Math.abs(g - G * k), Math.abs(b - B * k));
    return k > 0.3 && off < 13 ? Math.min(k, 1) : 0;
  };
  const isBackground = new Uint8Array(w * h);
  const queue = [];
  for (let x = 0; x < w; x++) queue.push(x);
  for (let y = 0; y < h; y++) queue.push(y * w, y * w + w - 1);
  while (queue.length) {
    const i = queue.pop();
    if (isBackground[i] || !light(i)) continue;
    isBackground[i] = 1;
    if (i % w) queue.push(i - 1);
    if (i % w < w - 1) queue.push(i + 1);
    if (i >= w) queue.push(i - w);
    if (i < w * (h - 1)) queue.push(i + w);
  }
  const person = Buffer.alloc(w * h, 255);
  const shade = Buffer.alloc(w * h);
  for (let i = 0; i < w * h; i++) {
    if (!isBackground[i]) continue;
    person[i] = 0;
    // The photo ends before the shadow does, so the shadow fades out by the side edges.
    const fade = Math.min(1, (i % w) / 120, (w - 1 - (i % w)) / 80);
    shade[i] = Math.round((1 - light(i)) * 255 * fade);
  }
  // One pixel in, then softened, so no cyan fringe shows on the letters.
  const one = { raw: { width: w, height: h, channels: 1 } };
  const edge = await sharp(person, one).blur(1.6).linear(2, -255).toColourspace("b-w").raw().toBuffer();
  // The shadow carries on a little way under the softened edge, or a light line shows between the two.
  const outside = Buffer.from(isBackground.map((v) => v * 255));
  const [nearShade, nearOutside] = await Promise.all(
    [shade, outside].map((b) => sharp(b, one).blur(2.5).toColourspace("b-w").raw().toBuffer()),
  );
  const cut = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const a = edge[i] / 255;
    const under = isBackground[i] ? shade[i] / 255 : nearOutside[i] ? nearShade[i] / nearOutside[i] : 0;
    const alpha = a + under * (1 - a);
    for (let c = 0; c < 3; c++) cut[i * 4 + c] = alpha ? (data[i * 3 + c] * a) / alpha : 0;
    cut[i * 4 + 3] = Math.round(alpha * 255);
  }
  // Ends below the folded arms; the page hides the straight bottom edge.
  const portrait = await sharp(cut, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: 0, top: 300, width: w, height: h - 300 })
    .png()
    .toBuffer();
  // AVIF is a third of the size here, and this is the first big picture a phone loads. WebP is for older browsers.
  await Promise.all([
    ...[500, 700, 900, 1300].map((size) =>
      sharp(portrait).resize({ width: size }).avif({ quality: 55 }).toFile(`${OUT}/portrait-${size}.avif`),
    ),
    sharp(portrait).resize({ width: 900 }).webp({ quality: 80, alphaQuality: 90 }).toFile(`${OUT}/portrait-900.webp`),
  ]);
}

await writeFile("src/data/images.generated.json", JSON.stringify(manifest, null, 2) + "\n");
console.log(`images: ${Object.keys(manifest).length} screenshots, ${logos.length + 1} logos`);
