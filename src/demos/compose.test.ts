import assert from "node:assert/strict";
import { test } from "node:test";
import { compose, cut, headline, LIMIT, networks, newCompose, week } from "./compose.ts";

test("every network has its own day in the calendar", () => {
  assert.equal(new Set(week.map((n) => n.id)).size, networks.length);
});

test("an empty post cannot be scheduled", () => {
  const empty = compose(newCompose, { type: "write", text: "  " });
  assert.equal(compose(empty, { type: "schedule" }).scheduled, false);
});

test("a scheduled post can still be changed, and leaves the calendar when emptied", () => {
  let s = compose(newCompose, { type: "schedule" });
  s = compose(s, { type: "write", text: "Closed on Friday" });
  assert.deepEqual(s, { text: "Closed on Friday", scheduled: true });
  assert.equal(compose(s, { type: "write", text: "" }).scheduled, false);
});

test("long text is cut at the limit without splitting an emoji", () => {
  const family = "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}";
  assert.equal(cut(family.repeat(3), 2), family.repeat(2));
  assert.equal(compose(newCompose, { type: "write", text: "a".repeat(500) }).text.length, LIMIT);
});

test("the headline is the first sentence, shortened if it must be", () => {
  assert.equal(headline("Fresh bread! Out of the oven at 8am."), "Fresh bread!");
  assert.equal(headline("a".repeat(60)), `${"a".repeat(40)}...`);
  assert.equal(headline(""), "");
});
