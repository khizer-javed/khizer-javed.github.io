import { ViewTransition } from "react";
import type { Project } from "@/data/projects";
import { DemoFrame } from "./demos/DemoFrame";
import { ReplayDemo } from "./demos/ReplayDemo";
import { TillDemo } from "./demos/TillDemo";
import { ProjectLink } from "./ProjectLink";
import { Shot } from "./Shot";
import { Tags, textLink } from "./ui";

const demos = { till: TillDemo, replay: ReplayDemo };

/** The whole block this sits in is one link to the case study, by the after: layer. */
function Title({ project: p }: { project: Project }) {
  return (
    <div>
      <h3 className="text-3xl sm:text-4xl">
        <ProjectLink
          href={`/projects/${p.slug}/`}
          className="group-hover:text-accent after:absolute after:inset-0 after:rounded-2xl"
        >
          <ViewTransition name={`title-${p.slug}`} share="title" default="none">
            <span className="inline-block">{p.name}</span>
          </ViewTransition>
        </ProjectLink>
      </h3>
      <p className="mt-2 text-muted">
        {p.role}
        {p.period && `, ${p.period}`}
      </p>
    </div>
  );
}

function Links({ project: p }: { project: Project }) {
  return (
    <p className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <span aria-hidden="true" className={textLink}>
        Read the case study
      </span>
      {p.internal && <span className="text-muted">Internal system</span>}
      {p.links.length > 0 && (
        <a href={p.links[0].href} className={`${textLink} relative z-10`}>
          {p.links[0].label}
        </a>
      )}
    </p>
  );
}

export function ProjectCard({ project: p, index }: { project: Project; index: number }) {
  if (p.demo) {
    const Demo = demos[p.demo];
    return (
      <article>
        <div className="group relative grid gap-x-12 gap-y-4 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-4 lg:col-span-5">
            <Title project={p} />
            <Links project={p} />
          </div>
          <div className="flex flex-col items-start gap-4 lg:col-span-7">
            <p className="text-xl leading-snug">{p.pitch}</p>
            <p className="leading-relaxed">{p.proof}</p>
            <Tags items={p.stack} label={`${p.name} stack`} />
          </div>
        </div>
        <div className="mt-8">
          <DemoFrame project={p}>
            <Demo />
          </DemoFrame>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative grid items-center gap-x-12 gap-y-6 lg:grid-cols-12">
      <div className={`lg:col-span-7 ${index > 0 ? "reveal" : ""} ${index % 2 ? "lg:order-2" : ""}`}>
        <Shot
          image={p.cover.image}
          alt={p.cover.alt}
          eager={index === 0}
          sizes="(min-width: 1248px) 662px, (min-width: 1024px) 54vw, 92vw"
          className="aspect-video w-full rounded-2xl object-cover shadow-shot transition-[translate,box-shadow] duration-300 group-hover:-translate-y-1.5 group-hover:shadow-lift"
        />
      </div>
      <div className="flex flex-col items-start gap-4 lg:col-span-5">
        <Title project={p} />
        <p className="text-xl leading-snug">{p.pitch}</p>
        <p className="leading-relaxed">{p.proof}</p>
        <Tags items={p.stack} label={`${p.name} stack`} />
        <Links project={p} />
      </div>
    </article>
  );
}
