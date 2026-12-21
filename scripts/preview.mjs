// Serves out/ under the real base path, like GitHub Pages does.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { gzipSync } from "node:zlib";
import { basePath } from "../site.config.ts";

const root = join(process.cwd(), "out");
const port = Number(process.env.PORT ?? 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".pdf": "application/pdf", ".woff2": "font/woff2",
};

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path === basePath) return res.writeHead(301, { location: `${basePath}/` }).end();
  let file = path.startsWith(`${basePath}/`) ? normalize(join(root, path.slice(basePath.length))) : null;
  // Next names prefetch files wrongly when built on Windows: folders instead of dots. Linux builds are fine.
  if (process.platform === "win32") {
    file = file?.replace(/(__next\.)(\w.+)(\.txt)$/, (_, a, b, c) => a + b.split(".").join(sep) + c);
  }
  try {
    if (!file?.startsWith(root + sep) && file !== root + sep) throw new Error("outside");
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    const body = await readFile(file);
    const headers = { "content-type": types[extname(file)] ?? "application/octet-stream" };
    const zip = /text|json|xml/.test(headers["content-type"]) && /gzip/.test(req.headers["accept-encoding"]);
    if (zip) headers["content-encoding"] = "gzip";
    res.writeHead(200, headers).end(zip ? gzipSync(body) : body);
  } catch {
    const body = await readFile(join(root, "404.html")).catch(() => "Not found");
    res.writeHead(404, { "content-type": types[".html"] }).end(body);
  }
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}${basePath}/`));
