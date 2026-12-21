import type { Metadata } from "next";
import Link from "next/link";
import { primaryButton, quietButton } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="wrap py-16 lg:py-28">
      <h1 className="text-[clamp(2.75rem,2rem+4vw,5rem)] leading-none tracking-[-0.03em]">Page not found</h1>
      <p className="mt-6 max-w-[52ch] text-xl leading-relaxed">
        This address does not match any page here. The link may be old or mistyped.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className={primaryButton}>
          Go to the home page
        </Link>
        <Link href="/#projects" className={quietButton}>
          See my projects
        </Link>
      </div>
    </section>
  );
}
