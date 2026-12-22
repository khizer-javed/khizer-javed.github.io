import { ViewTransition } from "react";
import type { Project } from "@/data/projects";
import { BoardDemo } from "./demos/BoardDemo";
import { ComposeDemo } from "./demos/ComposeDemo";
import { DemoFrame } from "./demos/DemoFrame";
import { ReplayDemo } from "./demos/ReplayDemo";
import { TillDemo } from "./demos/TillDemo";
import { ProjectLink } from "./ProjectLink";
import { Shot } from "./Shot";
import { Tags, textLink } from "./ui";

const demos = { till: TillDemo, replay: ReplayDemo, compose: ComposeDemo, board: BoardDemo };

const sizes = "(min-width: 1248px) 662px, (min-width: 1024px) 54vw, 92vw";

/** The whole block this sits in is one link to the case study, by the after: layer. */
function Title({ project: p }: { project: Project }) {
  return (
    <div className="card-title">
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

export function ProjectCard({ project: p }: { project: Project }) {
  if (p.demo) {
    const Demo = demos[p.demo];
    return (
      <article>
        <div className="group relative grid gap-x-12 gap-y-4 lg:grid-cols-12">
          <div data-enter="left" className="flex flex-col items-start gap-4 lg:col-span-5">
            <Title project={p} />
            <Links project={p} />
          </div>
          <div data-enter="right" className="flex flex-col items-start gap-4 lg:col-span-7">
            <p className="text-xl leading-snug">{p.pitch}</p>
            <p className="leading-relaxed">{p.proof}</p>
            <Tags items={p.stack} label={`${p.name} stack`} />
          </div>
        </div>
        <div data-enter="lift" className="mt-8">
          <DemoFrame project={p}>
            <Demo />
          </DemoFrame>
        </div>
      </article>
    );
  }

  return (
    <article className="group follow relative grid items-center gap-x-12 gap-y-6 lg:grid-cols-12">
      <div data-enter="lift" className="lg:col-span-7">
        <div className="tilt relative overflow-clip rounded-2xl shadow-shot group-hover:-translate-y-1.5 group-hover:shadow-lift">
          <Shot image={p.cover.image} alt={p.cover.alt} sizes={sizes} className="aspect-video w-full object-cover" />
          {/* Pointing at the card wipes across to a real page of the site. */}
          <Shot image={p.gallery.at(-1)!.image} alt="" sizes={sizes} className="peek absolute inset-0 size-full object-cover object-top" />
        </div>
      </div>
      <div data-enter="right" className="flex flex-col items-start gap-4 lg:col-span-5">
        <Title project={p} />
        <p className="text-xl leading-snug">{p.pitch}</p>
        <p className="leading-relaxed">{p.proof}</p>
        <Tags items={p.stack} label={`${p.name} stack`} />
        <Links project={p} />
      </div>
    </article>
  );
}
