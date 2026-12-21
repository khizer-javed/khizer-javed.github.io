import type { ReactNode } from "react";
import type { Project } from "@/data/projects";
import { Shot } from "../Shot";

export const demoLabel = "Simplified demo with made-up data";

/** Holds a working demo. With scripts off its buttons would do nothing, so the cover picture stands in (see .demo in globals.css). */
export function DemoFrame({ project: p, children }: { project: Project; children: ReactNode }) {
  return (
    <figure data-demo={p.slug} className="demo">
      <div className="demo-live">
        {children}
        <figcaption className="mt-3 text-sm text-muted">{demoLabel}.</figcaption>
      </div>
      <Shot
        image={p.cover.image}
        alt={p.cover.alt}
        sizes="(min-width: 1248px) 1168px, 92vw"
        className="demo-still aspect-video w-full rounded-2xl object-cover shadow-shot"
      />
    </figure>
  );
}
