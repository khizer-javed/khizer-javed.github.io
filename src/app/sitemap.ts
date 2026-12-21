import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { url } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/cv/", ...projects.map((p) => `/projects/${p.slug}/`)].map((path) => ({ url: url(path) }));
}
