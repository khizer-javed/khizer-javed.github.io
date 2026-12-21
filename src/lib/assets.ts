import { existsSync } from "node:fs";
import { join } from "node:path";
import { profile } from "@/data/profile";
import { basePath } from "../../site.config";

/** Path to a file in public/, with the base path. Plain <img> and <a> do not add it themselves. */
export const asset = (path: string) => `${basePath}/${path}`;

const inPublic = (file: string) => existsSync(join(process.cwd(), "public", file));

// Checked at build time. Both files are optional, see README.
export const hasCv = inPublic(profile.cvFile);
export const hasHeadshot = inPublic("headshot.jpg");
