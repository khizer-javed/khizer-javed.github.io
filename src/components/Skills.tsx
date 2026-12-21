"use client";

import { useState } from "react";

type Props = { groups: { group: string; items: { name: string; usedIn: string[] }[] }[]; work: string[] };

/** Press a skill and the projects that list it light up. React is on from the start, to show how it works. */
export function Skills({ groups, work }: Props) {
  const [skill, setSkill] = useState("React");
  const lit = groups.flatMap((g) => g.items).find((i) => i.name === skill)!.usedIn;

  return (
    <div className="mt-10 grid gap-x-12 gap-y-9 lg:grid-cols-12">
      <div className="skill-work lg:order-2 lg:col-span-4">
        <p role="status" className="font-medium">
          {skill} is in the stack of {lit.length} of these {work.length} projects:
        </p>
        <ul>
          {work.map((name) => (
            <li key={name} data-lit={lit.includes(name) || undefined}>
              {name}
              {lit.includes(name) && <span className="sr-only"> (yes)</span>}
            </li>
          ))}
        </ul>
      </div>
      <div className="grid gap-x-12 gap-y-9 md:grid-cols-2 lg:col-span-8">
        {groups.map((g) => (
          <div key={g.group}>
            <h3 className="mb-3 text-xl">{g.group}</h3>
            <ul aria-label={g.group} className="flex flex-wrap items-center gap-2">
              {g.items.map((i) => (
                <li key={i.name}>
                  {i.usedIn.length ? (
                    <button type="button" aria-pressed={i.name === skill} onClick={() => setSkill(i.name)} className="skill">
                      {i.name}
                    </button>
                  ) : (
                    <span className="px-1 text-muted">{i.name}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
