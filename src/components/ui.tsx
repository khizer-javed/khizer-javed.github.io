import Link from "next/link";
import { profile } from "@/data/profile";
import { asset, hasCv } from "@/lib/assets";

const button =
  "inline-flex min-h-12 items-center justify-center rounded-full px-4 min-[23rem]:px-6 font-medium transition-[background-color,scale] active:scale-[0.98]";
export const primaryButton = `${button} bg-brand text-on-brand hover:bg-brand/80`;
export const quietButton = `${button} bg-tint hover:bg-ink/15`;
/** On the cyan field, where the usual buttons would disappear. */
export const heroButton = `${button} lg:px-5 bg-on-brand text-white hover:bg-on-brand/85`;
export const heroQuietButton = `${button} lg:px-5 bg-white/90 text-on-brand hover:bg-white`;
export const textLink =
  "inline-flex min-h-11 min-w-11 items-center font-medium text-accent underline decoration-accent/40 decoration-2 underline-offset-4 hover:decoration-accent";

export function Tags({ items, label }: { items: string[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-2">
      {items.map((t) => (
        <li key={t} className="rounded-md bg-tint px-2.5 py-1 text-sm">
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Points to the PDF once it is in public/, and to the /cv page until then. */
export function CvButton({ className }: { className: string }) {
  return hasCv ? (
    <a href={asset(profile.cvFile)} download className={className}>
      Download CV
    </a>
  ) : (
    <Link href="/cv/" className={className}>
      Download CV
    </Link>
  );
}
