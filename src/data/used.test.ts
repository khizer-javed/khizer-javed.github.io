import assert from "node:assert/strict";
import { test } from "node:test";
import { alsoCalled, skillGroups, work } from "./used.ts";

const items = skillGroups.flatMap((g) => g.items);
const usedIn = (name: string) => items.find((i) => i.name === name)?.usedIn;

test("every second name belongs to a real skill and a real project list", () => {
  for (const [skill, other] of Object.entries(alsoCalled)) {
    assert.ok(usedIn(skill), skill);
    assert.ok(work.some((w) => w.stack.includes(other)), other);
  }
});

test("skills point only at projects that list them", () => {
  assert.deepEqual(usedIn("Redis"), ["PCC Price Compare Engine", "Cargo and Grains Management Systems"]);
  assert.deepEqual(usedIn(".NET"), ["Kataria POS"]);
  assert.ok(usedIn("React")?.includes("Kataria CRM"));
  assert.deepEqual(usedIn("SQL"), []);
});

test("every listed tool can be reached from a skill", () => {
  const known = new Set(items.flatMap((i) => [i.name, alsoCalled[i.name]]));
  assert.deepEqual([...new Set(work.flatMap((w) => w.stack))].filter((t) => !known.has(t)), []);
});
