import type { Metadata } from "next";
import { primaryButton, quietButton } from "@/components/ui";
import { profile } from "@/data/profile";
import { asset, hasCv } from "@/lib/assets";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "CV",
  description: `CV of ${profile.name}, ${profile.headline}.`,
  path: "/cv/",
});

export default function CvPage() {
  return (
    <section className="wrap py-16 lg:py-28">
      <h1 className="text-[clamp(2.75rem,2rem+4vw,5rem)] leading-none tracking-[-0.03em]">CV</h1>
      <p className="mt-6 max-w-[52ch] text-xl leading-relaxed">
        {hasCv
          ? "My full CV as a PDF: experience, projects, skills and education."
          : "The PDF is not here yet. Email me and I will send it to you."}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        {hasCv ? (
          <>
            <a href={asset(profile.cvFile)} download className={primaryButton}>
              Download the PDF
            </a>
            <a href={asset(profile.cvFile)} className={quietButton}>
              Open it in the browser
            </a>
          </>
        ) : (
          <>
            <a href={`mailto:${profile.email}?subject=CV%20request`} className={primaryButton}>
              Email me for the CV
            </a>
            <a href={profile.linkedin} className={quietButton}>
              See my LinkedIn
            </a>
          </>
        )}
      </div>
    </section>
  );
}
