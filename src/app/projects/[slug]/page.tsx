import { ViewTransition } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CountUp } from "@/components/CountUp";
import { Entrances } from "@/components/Entrances";
import { Gallery } from "@/components/Gallery";
import { JsonLd } from "@/components/JsonLd";
import { Pointer } from "@/components/Pointer";
import { Shot, shotProps } from "@/components/Shot";
import { SectionTitle, Tags, textLink } from "@/components/ui";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { asset } from "@/lib/assets";
import { pageMeta, url } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug)!;
  return pageMeta({
    title: project.name,
    description: project.pitch,
    path: `/projects/${slug}/`,
    image: `/img/og-${slug}.jpg`,
    imageAlt: project.cover.alt,
  });
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  const p = projects[index];
  const neighbours = [
    { label: "Previous", project: projects.at(index - 1)!, className: "" },
    { label: "Next", project: projects[(index + 1) % projects.length], className: "sm:text-right" },
  ];

  return (
    <article>
      <Entrances />
      <Pointer />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: p.name,
          description: p.pitch,
          url: url(`/projects/${p.slug}/`),
          image: url(`/img/og-${p.slug}.jpg`),
          keywords: p.stack.join(", "),
          author: { "@type": "Person", name: profile.name, url: url("/") },
        }}
      />
      <header className="wrap pt-6 sm:pt-10">
        <Link href="/#projects" className={textLink}>
          All projects
        </Link>
        {p.slug === "rawtape" && (
          <img src={asset("img/logo-rawtape-logo.webp")} alt="" width={64} height={64} className="mt-8 size-16 rounded-xl" />
        )}
        {p.slug === "abev" && (
          // White lettering, so it needs a dark tile in both themes.
          <span className="mt-8 grid h-16 w-fit place-items-center rounded-xl bg-[#0b1020] px-5">
            <img src={asset("img/logo-abev.webp")} alt="" width={320} height={99} className="h-auto w-24" />
          </span>
        )}
        <h1 className="mt-6 text-[clamp(2.25rem,1.5rem+3.4vw,4.25rem)] leading-none tracking-[-0.03em]">
          <ViewTransition name={`title-${p.slug}`} share="title" default="none">
            <span className="inline-block">{p.title ?? p.name}</span>
          </ViewTransition>
        </h1>
        <p className="arrive mt-5 max-w-[48ch] text-xl leading-snug sm:text-2xl">{p.pitch}</p>
        <div className="mt-8 grid gap-x-12 gap-y-6 lg:grid-cols-12">
          <dl className="arrive [--n:2] grid justify-start gap-x-10 gap-y-4 sm:grid-cols-[auto_auto] lg:col-span-7">
            {[
              ["Role", p.role],
              ["Company", p.company],
              ["Dates", p.period],
            ].map(
              ([label, value]) =>
                value && (
                  <div key={label}>
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                ),
            )}
            <div>
              <dt className="text-muted">{p.internal ? "Access" : "Live"}</dt>
              <dd className="flex flex-wrap gap-x-5 font-medium">
                {p.internal
                  ? "Internal system, not public"
                  : p.links.map((l) => (
                      <a key={l.href} href={l.href} className={textLink}>
                        {l.label}
                      </a>
                    ))}
              </dd>
            </div>
          </dl>
          <div className="arrive [--n:3] lg:col-span-5">
            <Tags items={p.stack} label="Stack" />
          </div>
        </div>
      </header>

      <div className="arrive-cover wrap mt-10 sm:mt-14">
        <Shot
          image={p.cover.image}
          alt={p.cover.alt}
          eager
          sizes="(min-width: 1248px) 1168px, 92vw"
          className="h-auto w-full rounded-2xl shadow-shot"
        />
      </div>

      <section className="wrap mt-20 grid gap-x-12 gap-y-6 lg:mt-28 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionTitle>The problem</SectionTitle>
        </div>
        <div data-enter="sharpen" className="lg:col-span-8">
          <p className="max-w-[56ch] text-xl leading-relaxed">{p.problem}</p>
        </div>
      </section>

      <section className="wrap mt-20 grid gap-x-12 gap-y-8 lg:mt-28 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionTitle>What I built</SectionTitle>
        </div>
        <ul className="grid gap-10 sm:grid-cols-2 lg:col-span-8">
          {p.built.map((b) => (
            <li key={b.title} data-enter="right">
              <h3 className="text-xl">{b.title}</h3>
              <p className="mt-2 leading-relaxed">{b.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {p.results && (
        <section className="mt-20 bg-tint py-16 lg:mt-28 lg:py-24">
          <div className="wrap grid gap-x-12 gap-y-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionTitle>Results</SectionTitle>
            </div>
            <dl className="grid gap-10 sm:grid-cols-2 lg:col-span-8">
              {p.results.map((r) => (
                <div key={r.label} data-enter="up" className="flex flex-col-reverse justify-end gap-2">
                  <dt className="max-w-[32ch] leading-relaxed">{r.label}</dt>
                  <dd className="font-display text-4xl font-semibold tracking-tight text-accent sm:text-5xl">
                    <CountUp value={r.value} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <section className="wrap mt-20 lg:mt-28">
        <SectionTitle>Screenshots</SectionTitle>
        {p.sampleData && <p data-enter="up" className="mt-3 text-lg text-muted">Screens rebuilt with sample data.</p>}
        <div className="mt-10">
          <Gallery
            name={p.name}
            items={p.gallery.map((g) => ({ ...shotProps(g.image), alt: g.alt, caption: g.caption }))}
          />
        </div>
      </section>

      <nav aria-label="More projects" className="wrap mt-24 mb-20 grid gap-4 sm:grid-cols-2">
        {neighbours.map((n) => (
          <Link
            key={n.label}
            href={`/projects/${n.project.slug}/`}
            data-enter="deal"
            className={`follow tilt rounded-2xl bg-tint bg-(image:--light) p-6 hover:bg-ink/12 sm:p-8 ${n.className}`}
          >
            <span className="block text-muted">{n.label}</span>
            <span className="mt-1 block font-display text-2xl font-semibold tracking-tight">{n.project.name}</span>
          </Link>
        ))}
      </nav>
    </article>
  );
}
