import assert from "node:assert/strict";
import { test } from "node:test";
import { candle, END, market, newReplay, priceAt, profit, replay, STAKE, START, TICKS, type Replay, type ReplayAction } from "./replay.ts";

const run = (s: Replay, ...actions: ReplayAction[]) => actions.reduce(replay, s);

test("a candle never shows a price from the future", () => {
  for (let at = 1; at <= END; at++) {
    const c = candle(Math.floor((at - 1) / TICKS), at);
    assert.ok(c, `candle at ${at}`);
    assert.equal(c.close, priceAt(at));
    const seen = market.prices.slice(Math.floor((at - 1) / TICKS) * TICKS, at + 1);
    assert.deepEqual([c.high, c.low], [Math.max(...seen), Math.min(...seen)]);
  }
  assert.equal(candle(50, 50 * TICKS), undefined);
});

test("every mark is inside the market, in order", () => {
  for (const marks of [market.orders, market.liquidations]) {
    marks.forEach((m, i) => assert.ok(m.at > (marks[i - 1]?.at ?? 0) && m.at < END));
  }
});

test("the fall and the rise that the liquidations belong to are really there", () => {
  assert.ok(priceAt(70 * TICKS) < priceAt(65 * TICKS) - 4);
  assert.ok(priceAt(126 * TICKS) > priceAt(122 * TICKS) + 2);
});

test("playing stops at the end, and play starts again", () => {
  let s = replay(newReplay, { type: "play" });
  for (let i = 0; i < 10000 && s.playing; i++) s = replay(s, { type: "step", seconds: 0.05 });
  assert.deepEqual([s.at, s.playing], [END, false]);
  assert.deepEqual([replay(s, { type: "play" }).at, replay(s, { type: "play" }).playing], [START, true]);
});

test("seeking stays inside the market and pauses", () => {
  const s = replay(newReplay, { type: "play" });
  assert.deepEqual([replay(s, { type: "seek", at: -50 }).at, replay(s, { type: "seek", at: 1e9 }).at], [START, END]);
  assert.equal(replay(s, { type: "seek", at: 400 }).playing, false);
});

test("a buy and a sell over the same move are opposite", () => {
  const [from, to] = [65 * TICKS, 70 * TICKS];
  const trade = (side: "buy" | "sell") => run(newReplay, { type: "seek", at: from }, { type: "open", side }, { type: "seek", at: to }, { type: "close" });
  assert.ok(profit(trade("sell")) > 0);
  assert.equal(profit(trade("buy")), -profit(trade("sell")));
  assert.equal(profit(trade("buy")), (STAKE * (priceAt(to) - priceAt(from))) / priceAt(from));
});

test("going back in time undoes the trade step by step", () => {
  const s = run(newReplay, { type: "open", side: "buy" }, { type: "seek", at: newReplay.at + 40 }, { type: "close" }, { type: "seek", at: newReplay.at + 80 });
  assert.equal(s.trade?.to, newReplay.at + 40);
  const between = replay(s, { type: "seek", at: newReplay.at + 20 });
  assert.deepEqual(between.trade, { side: "buy", from: newReplay.at });
  assert.equal(replay(between, { type: "seek", at: newReplay.at - 1 }).trade, undefined);
});

test("one trade at a time", () => {
  const s = run(newReplay, { type: "open", side: "buy" }, { type: "open", side: "sell" });
  assert.equal(s.trade?.side, "buy");
});
