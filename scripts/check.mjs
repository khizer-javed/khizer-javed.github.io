// Checks the built site. Run after `npm run build`: npm run check
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { basePath, siteUrl } from "../site.config.ts";

const out = process.argv[2] ?? "out";
const problems = [];
const fail = (file, message) => problems.push(`${relative(process.cwd(), file)}: ${message}`);

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    return e.isDirectory() ? walk(path) : [path];
  });
const built = walk(out);
const pages = built.filter((f) => f.endsWith(".html"));
const read = (file) => readFileSync(file, "utf8");
// Script bodies hold Next's data, not markup.
const markup = (file) => read(file).replace(/(<script[^>]*>)[\s\S]*?<\/script>/g, "$1</script>");

// Every internal address carries the base path and points at a file that exists.
function local(from, address) {
  if (/^(mailto:|data:)/.test(address)) return;
  let path = address;
  if (path.startsWith(siteUrl)) path = basePath + path.slice(siteUrl.length);
  else if (/^https?:/.test(path)) return;
  const [bare, hash] = path.split("#");
  const clean = decodeURIComponent(bare.split("?")[0]);
  let target = from;
  if (clean) {
    if (!clean.startsWith(`${basePath}/`)) return fail(from, `address outside ${basePath}/: ${address}`);
    target = join(out, clean.slice(basePath.length));
    if (clean.endsWith("/")) target = join(target, "index.html");
    if (!existsSync(target) || !statSync(target).isFile()) return fail(from, `missing file: ${address}`);
  }
  if (hash && target.endsWith(".html") && !read(target).includes(`id="${hash}"`)) fail(from, `missing anchor: ${address}`);
}

for (const page of pages) {
  const html = markup(page);
  for (const [, , value] of html.matchAll(/\s(href|src)="([^"]*)"/g)) local(page, value.replaceAll("&amp;", "&"));
  for (const [, set] of html.matchAll(/\ssrcSet="([^"]*)"/gi)) set.split(",").forEach((s) => local(page, s.trim().split(" ")[0]));

  // Share images and canonical addresses must be absolute.
  const shared = html.matchAll(/(?:property|name|rel)="(og:image|og:url|twitter:image|canonical)" (?:content|href)="([^"]*)"/g);
  for (const [, key, value] of shared) {
    if (!value.startsWith(`${siteUrl}/`)) fail(page, `${key} is not an absolute site address: ${value}`);
    else local(page, value);
  }

  // Every demo says that its data is invented.
  for (const [demo, slug] of html.matchAll(/<figure data-demo="([^"]*)"[\s\S]*?<\/figure>/g)) {
    if (!demo.includes("Simplified demo with made-up data")) fail(page, `the ${slug} demo has no "made-up data" label`);
  }

  // Internal systems have no outside links.
  if (/kataria-(pos|crm)/.test(page)) {
    const article = html.match(/<article[\s\S]*<\/article>/)?.[0] ?? "";
    for (const [, href] of article.matchAll(/href="(https?:[^"]*)"/g)) fail(page, `outside link on an internal project: ${href}`);
  }
}

for (const css of built.filter((f) => f.endsWith(".css"))) {
  for (const [, address] of read(css).matchAll(/url\(["']?(\/[^"')]+)/g)) local(css, address);
}
for (const [, address] of read(join(out, "sitemap.xml")).matchAll(/<loc>([^<]*)<\/loc>/g)) local(join(out, "sitemap.xml"), address);
for (const file of ["404.html", "favicon.ico", "og.png", "robots.txt"]) {
  if (!existsSync(join(out, file))) fail(join(out, file), "missing");
}

// Writing rules, over our own source and the built pages (not Next's own code).
const rules = [
  ["long dash", /[\u2013\u2014]|&[mn]dash;/],
  ["buzzword", /passionate|cutting-edge|leverag|seamless|\brobust\b|innovative|spearhead|synergy/i],
  ["job-hunting line", /open to (work|remote|new|roles)|looking for (a|an|my next|new)\b|available for (hire|work)/i],
  ["phone number", /(\+92|\b0092|\b03\d{2})[\s-]?\d{3}[\s-]?\d{4}/],
  ["money total", /\bRs\.?\s?[\d.,]+\s?(million|billion|crore|lakh)/i],
  ["project that must not be listed", /law\s+assistant|algo\w*\s+trading/i],
];
const text = [
  ...["src", "scripts", ".github"].flatMap(walk).filter((f) => !f.endsWith("check.mjs")),
  "README.md",
  "site.config.ts",
  ...built.filter((f) => !relative(out, f).startsWith("_next") && /\.(html|txt|xml)$/.test(f)),
];
for (const file of text) {
  if (!/\.(tsx?|mjs|json|css|md|yml|svg|html|txt|xml)$/.test(file)) continue;
  const content = read(file);
  for (const [name, pattern] of rules) {
    const match = content.match(pattern);
    if (match) fail(file, `${name}: ${JSON.stringify(match[0])}`);
  }
}

// Next names its prefetch files with dots. A folder here means those addresses will 404 (Windows builds do this).
if (process.platform !== "win32" && built.some((f) => /__next\.[^/]*\//.test(f))) {
  fail(out, "found a __next.* folder: prefetch files are misnamed");
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\ncheck failed: ${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`check passed: ${pages.length} pages, ${text.length} files read`);
