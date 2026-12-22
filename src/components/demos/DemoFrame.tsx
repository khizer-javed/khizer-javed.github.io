import type { ReactNode } from "react";
import type { Project } from "@/data/projects";
import { Shot } from "../Shot";
import { DemoGuard } from "./DemoGuard";

export const demoLabel = "Simplified demo with made-up data";

/** Holds a working demo. With scripts off its buttons would do nothing, so the cover picture stands in (see .demo in globals.css). */
export function DemoFrame({ project: p, children }: { project: Project; children: ReactNode }) {
  const cover = { image: p.cover.image, alt: p.cover.alt, sizes: "(min-width: 1248px) 1168px, 92vw" };
  const frame = "aspect-video w-full rounded-2xl object-cover shadow-shot";

  return (
    <figure data-demo={p.slug} className="demo follow">
      <div className="demo-live">
        <DemoGuard fallback={<Shot {...cover} className={frame} />}>
          {children}
          <figcaption className="mt-3 text-sm text-muted">{demoLabel}.</figcaption>
        </DemoGuard>
      </div>
      <Shot {...cover} className={`demo-still ${frame}`} />
    </figure>
  );
}
