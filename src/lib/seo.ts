import type { Metadata } from "next";
import { profile } from "@/data/profile";
import { siteUrl } from "../../site.config";

/** Absolute address of a page or file. `path` starts with "/". */
export const url = (path: string) => `${siteUrl}${path}`;

export const siteTitle = `${profile.name}, ${profile.headline}`;

type Page = {
  title: string;
  description: string;
  /** Path under the site, with a trailing slash. */
  path: string;
  /** 1200x630 share image, as a path under the site. */
  image?: string;
  imageAlt?: string;
};

// Next replaces openGraph and twitter as whole objects, so each page builds both here.
export function pageMeta({ title, description, path, image = "/og.png", imageAlt = siteTitle }: Page): Metadata {
  const fullTitle = path === "/" ? title : `${title} | ${profile.name}`;
  const images = [{ url: url(image), width: 1200, height: 630, alt: imageAlt }];
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url(path) },
    openGraph: { type: "website", siteName: profile.name, locale: "en_GB", url: url(path), title: fullTitle, description, images },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
  };
}
