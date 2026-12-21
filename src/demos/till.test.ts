import assert from "node:assert/strict";
import { test } from "node:test";
import { bill, COPIES, newTill, nextToSend, products, till, type Till, type TillAction } from "./till.ts";

const run = (s: Till, ...actions: TillAction[]) => actions.reduce(till, s);

/** Let the cable and the queue empty, as they do on screen when nobody touches anything. */
function settle(s: Till) {
  if (!s.on) s = till(s, { type: "power" });
  if (!s.online) s = till(s, { type: "cable" });
  for (let i = 0; i < 5000 && (s.cable.length || nextToSend(s)); i++) {
    s = till(s, s.cable.length ? { type: "arrive", id: s.cable[0].id } : { type: "send" });
  }
  assert.equal(s.queue.length, 0, "the queue empties");
  return s;
}

function check(s: Till, where: string) {
  const stored = s.stored.map((x) => x.no);
  assert.equal(new Set(stored).size, stored.length, `${where}: a sale is stored twice`);
  const safe = new Set([...stored, ...s.queue.map((x) => x.no)]);
  assert.equal(safe.size, s.made, `${where}: a sale is neither on the till nor on the server`);
}

test("the bill adds up", () => {
  const s = run(newTill, { type: "add", id: "rice" }, { type: "add", id: "milk" }, { type: "add", id: "milk" });
  assert.deepEqual([bill(s.basket).items, bill(s.basket).total], [3, 2450 + 2 * 280]);
});

test("nothing is sold from an empty basket", () => {
  assert.equal(till(newTill, { type: "pay" }).made, 0);
});

test("with the internet cut, the till sells and the sales wait", () => {
  let s = till(newTill, { type: "cable" });
  for (let i = 0; i < 3; i++) s = run(s, { type: "add", id: "tea" }, { type: "pay" }, { type: "send" });
  assert.deepEqual([s.queue.length, s.stored.length, s.cable.length], [3, 0, 0]);
  s = settle(s);
  assert.equal(s.stored.length, 3);
});

test("one sale sent 20 times is received 20 times and stored once", () => {
  let s = till(newTill, { type: "repeat" });
  assert.equal(s.cable.length, COPIES);
  s = settle(s);
  assert.deepEqual([s.received, s.repeated?.received, s.stored.length, s.made], [20, 20, 1, 1]);
});

test("the basket is still there after the till was switched off", () => {
  const s = run(newTill, { type: "add", id: "eggs" }, { type: "power" }, { type: "add", id: "eggs" }, { type: "power" });
  assert.deepEqual(s.basket, { eggs: 1 });
});

test("a reply lost on the cable means a second copy, not a second sale", () => {
  let s = run(newTill, { type: "add", id: "bread" }, { type: "pay" }, { type: "send" });
  s = till(s, { type: "arrive", id: s.cable[0].id });
  s = till(s, { type: "cable" });
  assert.deepEqual([s.stored.length, s.queue.length], [1, 1]);
  s = settle(s);
  assert.deepEqual([s.received, s.stored.length], [2, 1]);
});

test("50 random days: every sale made is stored once", () => {
  for (let seed = 1; seed <= 50; seed++) {
    let n = seed * 2654435761;
    const random = (max: number) => {
      n = (Math.imul(n ^ (n >>> 15), 2246822519) + 1013904223) >>> 0;
      return n % max;
    };
    let s = newTill;
    for (let step = 0; step < 400; step++) {
      const roll = random(100);
      const action: TillAction =
        roll < 25 ? { type: "add", id: products[random(products.length)].id }
        : roll < 42 ? { type: "pay" }
        : roll < 60 ? { type: "send" }
        : roll < 88 ? { type: "arrive", id: s.cable.length ? s.cable[random(s.cable.length)].id : -1 }
        : roll < 93 ? { type: "cable" }
        : roll < 97 ? { type: "power" }
        : roll < 98 ? { type: "clear" }
        : { type: "repeat" };
      s = till(s, action);
      check(s, `seed ${seed}, step ${step}, ${action.type}`);
    }
    const made = s.made;
    s = settle(s);
    check(s, `seed ${seed}, end`);
    assert.ok(made > 10, `seed ${seed} made only ${made} sales`);
    assert.equal(s.stored.length, made, `seed ${seed}`);
  }
});
