// The one value to change for a custom domain (also add public/CNAME).
export const siteUrl = "https://khizer-javed.github.io/portfolio";

/** "/portfolio" on GitHub Pages, "" on a custom domain. */
export const basePath = new URL(siteUrl).pathname.replace(/\/$/, "");
