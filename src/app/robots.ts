import type { MetadataRoute } from "next";
import { url } from "@/lib/seo";

export const dynamic = "force-static";

// Search engines read this only at a domain root, so it takes effect with a custom domain.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: url("/sitemap.xml") };
}
