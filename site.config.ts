// The one value to change for a custom domain (also add public/CNAME).
// The repo must be named khizer-javed.github.io for GitHub to serve it at the root.
export const siteUrl = "https://khizer-javed.github.io";

/** "/repo-name" when the repo is not named <user>.github.io, "" at the root or on a custom domain. */
export const basePath = new URL(siteUrl).pathname.replace(/\/$/, "");
