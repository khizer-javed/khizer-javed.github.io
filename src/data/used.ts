import { moreWork, skills } from "./profile.ts";
import { projects } from "./projects.ts";

/** Everything on this page that lists its tools. */
export const work = [
  ...projects.map((p) => ({ name: p.name, stack: p.stack })),
  ...moreWork.flatMap((w) => (w.stack ? [{ name: w.title, stack: w.stack }] : [])),
];

/** Skills that a project lists under a slightly different name. */
export const alsoCalled: Record<string, string> = {
  React: "React 19",
  ".NET": ".NET 10",
  "WPF (MVVM)": "WPF",
  "Microsoft SQL Server": "SQL Server",
  "Kubernetes (k3s)": "Kubernetes",
};

const usedIn = (skill: string) =>
  work.filter((w) => w.stack.includes(skill) || w.stack.includes(alsoCalled[skill])).map((w) => w.name);

/** Only what the project lists say. A skill that none of them lists stays plain text. */
export const skillGroups = skills.map((s) => ({
  group: s.group,
  items: s.items.map((name) => ({ name, usedIn: usedIn(name) })),
}));
