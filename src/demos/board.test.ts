import assert from "node:assert/strict";
import { test } from "node:test";
import { board, columns, newBoard, nextStep, report } from "./board.ts";

test("a finished ticket is added to the report with its hours", () => {
  const before = report(newBoard);
  const after = report(board(newBoard, { type: "move", id: "search", to: "Done" }));
  assert.equal(after.finished.at(-1)?.id, "search");
  assert.deepEqual([after.hours, after.moving, after.open], [before.hours + 6, before.moving - 1, before.open]);
});

test("the button on a ticket leads through every column and back", () => {
  let s = newBoard;
  for (const expected of ["In progress", "Done", "Open"]) {
    s = board(s, { type: "move", id: "slots", to: nextStep[s.find((t) => t.id === "slots")!.column].to });
    assert.equal(s.find((t) => t.id === "slots")!.column, expected);
  }
});

test("something else dropped on the board changes nothing", () => {
  assert.equal(board(newBoard, { type: "move", id: "a picture", to: "Done" }), newBoard);
});

test("500 moves: no ticket is lost or doubled, and the report always adds up", () => {
  let s = newBoard;
  for (let i = 0; i < 500; i++) {
    s = board(s, { type: "move", id: newBoard[(i * 7 + (i >> 3)) % 5].id, to: columns[(i * 5 + (i >> 2)) % 3] });
    assert.deepEqual(s.map((t) => t.id).sort(), newBoard.map((t) => t.id).sort());
    const r = report(s);
    assert.equal(r.finished.length + r.moving + r.open, newBoard.length);
  }
});
