// The Rawtape demo: an invented market that can be played, dragged back in time and practised on.
// Only plus, minus, times and divide, so the server and every browser get exactly the same prices.

/** Price changes inside one candle. */
export const TICKS = 8;
/** Playing speed, in price changes a second. */
const SPEED = 14;
/** Play money in each practice trade, in dollars. */
export const STAKE = 1000;

export type Side = "buy" | "sell";
/** `at` is the moment it happened, counted in price changes from the start. */
export type Mark = { at: number; side: Side; millions: number };
export type Candle = { open: number; high: number; low: number; close: number };

export type Replay = {
  /** The moment on screen. Nothing after it is ever shown. */
  at: number;
  playing: boolean;
  orders: boolean;
  liquidations: boolean;
  trade?: { side: Side; from: number; to?: number };
};

export type ReplayAction =
  | { type: "play" }
  | { type: "pause" }
  | { type: "step"; seconds: number }
  | { type: "seek"; at: number }
  | { type: "layer"; layer: "orders" | "liquidations" }
  | { type: "open"; side: Side }
  | { type: "close" };

/** Candles, push per price change, restlessness. */
const phases = [
  [40, 0.004, 0.2],
  [22, 0.016, 0.17],
  [3, -0.05, 0.2],
  [5, -0.17, 0.26],
  [12, 0.035, 0.22],
  [24, 0.002, 0.17],
  [16, 0.045, 0.19],
  [4, 0.13, 0.24],
  [24, -0.012, 0.19],
];

export const market = (() => {
  let seed = 20261;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const prices = [100];
  for (const [candles, push, noise] of phases) {
    for (let i = 0; i < candles * TICKS; i++) {
      prices.push(Math.round((prices[prices.length - 1] + push + (random() + random() - 1) * noise) * 100) / 100);
    }
  }
  const at = (candle: number, tick = 4) => candle * TICKS + tick;
  const orders: Mark[] = [
    { at: at(12), side: "buy", millions: 2.1 },
    { at: at(27), side: "sell", millions: 1.8 },
    { at: at(41), side: "buy", millions: 3.4 },
    { at: at(55), side: "buy", millions: 2.6 },
    { at: at(64), side: "sell", millions: 6.2 },
    { at: at(67), side: "sell", millions: 4.8 },
    { at: at(71), side: "buy", millions: 5.1 },
    { at: at(90), side: "sell", millions: 2.2 },
    { at: at(108), side: "buy", millions: 3.9 },
    { at: at(121), side: "buy", millions: 6.7 },
    { at: at(133), side: "sell", millions: 3.1 },
  ];
  const liquidations: Mark[] = [
    { at: at(65, 6), side: "sell", millions: 0.9 },
    { at: at(66, 5), side: "sell", millions: 1.7 },
    { at: at(67, 7), side: "sell", millions: 3.2 },
    { at: at(68, 6), side: "sell", millions: 4.4 },
    { at: at(69, 5), side: "sell", millions: 2.3 },
    { at: at(122, 5), side: "buy", millions: 1.6 },
    { at: at(123, 6), side: "buy", millions: 3.8 },
    { at: at(124, 6), side: "buy", millions: 2.4 },
  ];
  return { prices, orders, liquidations, low: Math.min(...prices), high: Math.max(...prices) };
})();

export const START = 30 * TICKS;
export const END = market.prices.length - 1;
/** Just before the sharp fall, so the first seconds show what the marks are for. */
export const newReplay: Replay = { at: 63 * TICKS, playing: false, orders: true, liquidations: true };

const clamp = (at: number) => Math.min(END, Math.max(START, at));
export const priceAt = (at: number) => market.prices[Math.floor(at)];

/** One candle as it looked at that moment, or nothing if it had not started. */
export function candle(i: number, at: number): Candle | undefined {
  const from = i * TICKS;
  if (i < 0 || from >= at) return;
  const seen = market.prices.slice(from, Math.min(from + TICKS, Math.floor(at)) + 1);
  return { open: seen[0], high: Math.max(...seen), low: Math.min(...seen), close: seen[seen.length - 1] };
}

/** Profit of the practice trade in dollars, without fees. */
export function profit({ trade, at }: Replay) {
  if (!trade) return 0;
  const from = priceAt(trade.from);
  const move = (priceAt(trade.to ?? at) - from) / from;
  return STAKE * (trade.side === "buy" ? move : -move);
}

export function replay(s: Replay, a: ReplayAction): Replay {
  switch (a.type) {
    case "play":
      return s.at < END ? { ...s, playing: true } : { ...s, at: START, playing: true, trade: undefined };
    case "pause":
      return { ...s, playing: false };
    case "step": {
      if (!s.playing) return s;
      const at = clamp(s.at + a.seconds * SPEED);
      return { ...s, at, playing: at < END };
    }
    case "seek": {
      const at = clamp(a.at);
      // Going back undoes what had not happened yet: first the closing of a trade, then the trade itself.
      let trade = s.trade;
      if (trade && trade.from > at) trade = undefined;
      else if (trade?.to !== undefined && trade.to > at) trade = { side: trade.side, from: trade.from };
      return { ...s, at, playing: false, trade };
    }
    case "layer":
      return { ...s, [a.layer]: !s[a.layer] };
    case "open":
      return s.trade && s.trade.to === undefined ? s : { ...s, trade: { side: a.side, from: s.at } };
    case "close":
      return s.trade && s.trade.to === undefined ? { ...s, trade: { ...s.trade, to: s.at } } : s;
  }
}
