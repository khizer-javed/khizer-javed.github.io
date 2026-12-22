"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { calm } from "@/lib/motion";

type Props = { groups: { group: string; items: { name: string; usedIn: string[] }[] }[]; work: string[] };

/** Press a skill and the projects that list it light up. React is on from the start, to show how it works. */
export function Skills({ groups, work }: Props) {
  const [skill, setSkill] = useState("React");
  const lit = groups.flatMap((g) => g.items).find((i) => i.name === skill)!.usedIn;

  const [wires, setWires] = useState<string[]>([]);
  const box = useRef<HTMLDivElement>(null);

  /** Side by side on a wide screen, a line runs from the pressed skill to each project that uses it, then fades. */
  const press = (name: string, button: Element) => {
    flushSync(() => {
      setSkill(name);
      setWires([]);
    });
    if (calm() || !matchMedia("(min-width: 64rem)").matches) return;
    const origin = box.current!.getBoundingClientRect();
    const from = button.getBoundingClientRect();
    const x = from.right - origin.left;
    const y = from.top + from.height / 2 - origin.top;
    setWires(
      [...box.current!.querySelectorAll("[data-lit]")].map((li) => {
        const to = li.getBoundingClientRect();
        const [toX, toY] = [to.left - origin.left, to.top + to.height / 2 - origin.top];
        const bend = (toX - x) / 2;
        return `M${x} ${y}C${x + bend} ${y} ${toX - bend} ${toY} ${toX} ${toY}`;
      }),
    );
  };

  return (
    <div ref={box} className="relative isolate mt-10 grid gap-x-12 gap-y-9 lg:grid-cols-12">
      <svg aria-hidden="true" className="wires">
        {wires.map((d) => (
          <path key={d} d={d} pathLength={1} />
        ))}
      </svg>
      <div data-enter="right" className="skill-work lg:order-2 lg:col-span-4">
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
            <h3 data-enter="up" className="mb-3 text-xl">{g.group}</h3>
            <ul data-enter="pop" aria-label={g.group} className="flex flex-wrap items-center gap-2">
              {g.items.map((i) => (
                <li key={i.name}>
                  {i.usedIn.length ? (
                    <button type="button" aria-pressed={i.name === skill} onClick={(e) => press(i.name, e.currentTarget)} className="skill">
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
