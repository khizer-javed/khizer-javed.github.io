import { candle, market, priceAt, TICKS, type Mark, type Replay } from "@/demos/replay";

/** Up, down and forced trades. Checked for colour-blind readers; up candles are also hollow. */
export const chartColours = { up: "#17a49d", down: "#e0506f", forced: "#c98a1e" };
const ink = "#e8f1f0";
const quiet = "#a3b5b3";
const AXIS = 52;
const FOOT = 26;

export const slotWidth = (width: number) => (width < 520 ? 9 : 13);
/** The moment on screen sits here, with room ahead of it. */
const nowX = (width: number) => (width - AXIS) * 0.9;
export const candleAt = (x: number, width: number, at: number) => Math.floor(at / TICKS + (x - nowX(width)) / slotWidth(width));

const label = (m: Mark, forced: boolean) => (forced ? `$${m.millions}M closed` : `${m.side === "buy" ? "Buy" : "Sell"} $${m.millions}M`);

export function drawReplay(canvas: HTMLCanvasElement, width: number, height: number, s: Replay, hover: number | null) {
  const c = canvas.getContext("2d");
  if (!c || !width) return;
  const scale = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) {
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
  }
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.clearRect(0, 0, width, height);
  const font = getComputedStyle(canvas).fontFamily;
  c.font = `500 13px ${font}`;

  const slot = slotWidth(width);
  const right = width - AXIS;
  const bottom = height - FOOT;
  const x = (at: number) => nowX(width) + ((at - s.at) / TICKS) * slot;
  // One fixed scale for the whole market, so the chart never jumps.
  const [low, high] = [market.low - 1.8, market.high + 1.6];
  const y = (price: number) => 12 + ((high - price) / (high - low)) * (bottom - 12);

  // Scales
  c.textBaseline = "middle";
  c.textAlign = "center";
  const nowY = y(priceAt(s.at));
  for (let p = Math.ceil(low / 2) * 2; p < high; p += 2) {
    c.fillStyle = "rgb(255 255 255 / 0.07)";
    c.fillRect(0, Math.round(y(p)), right, 1);
    c.fillStyle = quiet;
    if (Math.abs(y(p) - nowY) > 18) c.fillText(p.toFixed(0), right + AXIS / 2, y(p));
  }
  const first = Math.max(0, candleAt(0, width, s.at));
  const last = Math.floor((s.at - 1) / TICKS);
  for (let i = Math.ceil(first / 10) * 10; i <= last; i += 10) {
    const px = x(i * TICKS);
    if (px > 30 && px < right - 30) c.fillText(`${i} min`, px, height - 11);
  }

  c.save();
  c.beginPath();
  c.rect(0, 0, right, bottom);
  c.clip();

  // Candles
  const body = slot - 3;
  for (let i = first; i <= last; i++) {
    const k = candle(i, s.at);
    if (!k) continue;
    const px = x(i * TICKS) + 1.5;
    const up = k.close >= k.open;
    c.strokeStyle = c.fillStyle = up ? chartColours.up : chartColours.down;
    c.lineWidth = 1.5;
    const [top, base] = [y(Math.max(k.open, k.close)), y(Math.min(k.open, k.close))];
    const mid = px + body / 2;
    c.beginPath();
    c.moveTo(mid, y(k.high));
    c.lineTo(mid, top);
    c.moveTo(mid, base);
    c.lineTo(mid, y(k.low));
    c.stroke();
    if (up) c.strokeRect(px + 0.75, top, body - 1.5, Math.max(1.5, base - top));
    else c.fillRect(px, top, body, Math.max(2, base - top));
  }

  // Marks: circles for large orders, diamonds for liquidations. The name goes on the big ones that have room.
  const mark = (m: Mark, forced: boolean) => {
    if (m.at > s.at) return;
    const k = candle(Math.floor(m.at / TICKS), s.at);
    const px = x(Math.floor(m.at / TICKS) * TICKS) + slot / 2;
    if (!k || px < -40) return;
    const r = 4 + Math.sqrt(m.millions) * 2.6;
    // Buying is drawn under the candle and selling above it. Forced trades go on the other side, clear of both.
    const under = (m.side === "buy") !== forced;
    const py = under ? y(k.low) + r + 5 : y(k.high) - r - 5;
    c.beginPath();
    if (forced) {
      c.moveTo(px, py - r);
      c.lineTo(px + r, py);
      c.lineTo(px, py + r);
      c.lineTo(px - r, py);
      c.closePath();
      c.fillStyle = chartColours.forced;
    } else {
      c.arc(px, py, r, 0, 7);
      c.fillStyle = m.side === "buy" ? chartColours.up : chartColours.down;
    }
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = "#0c1616";
    c.stroke();
    if (m.millions < (forced ? 3.5 : 3)) return;
    // Beside the mark, on the side the price has left empty. The dark edge keeps it readable over a candle.
    const text = label(m, forced);
    const room = c.measureText(text).width + r + 8;
    const side = forced ? -1 : 1;
    if (px < 0 || px + side * room < 0 || px + side * room > right) return;
    c.textAlign = side > 0 ? "left" : "right";
    c.lineWidth = 5;
    c.strokeText(text, px + side * (r + 6), py);
    c.fillStyle = ink;
    c.fillText(text, px + side * (r + 6), py);
  };
  if (s.orders) market.orders.forEach((m) => mark(m, false));
  if (s.liquidations) market.liquidations.forEach((m) => mark(m, true));

  // The practice trade, from where it was opened
  if (s.trade) {
    const [from, to] = [x(s.trade.from), x(s.trade.to ?? s.at)];
    c.setLineDash([5, 4]);
    c.strokeStyle = ink;
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(from, y(priceAt(s.trade.from)));
    c.lineTo(to, y(priceAt(s.trade.from)));
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = ink;
    for (const [px, at] of [[from, s.trade.from], ...(s.trade.to === undefined ? [] : [[to, s.trade.to]])]) {
      c.beginPath();
      c.arc(px, y(priceAt(at)), 4.5, 0, 7);
      c.fill();
    }
  }
  c.restore();

  // The price now
  c.textAlign = "center";
  c.fillStyle = "rgb(255 255 255 / 0.35)";
  c.fillRect(0, Math.round(nowY), right, 1);
  c.fillStyle = ink;
  c.beginPath();
  c.roundRect(right + 2, nowY - 11, AXIS - 4, 22, 4);
  c.fill();
  c.fillStyle = "#0c1616";
  c.fillText(priceAt(s.at).toFixed(2), right + AXIS / 2, nowY + 0.5);

  // What is under the pointer
  if (hover === null) return;
  const i = candleAt(hover, width, s.at);
  const k = candle(i, s.at);
  if (!k || hover > right) return;
  const cx = x(i * TICKS) + slot / 2;
  c.fillStyle = "rgb(255 255 255 / 0.3)";
  c.fillRect(Math.round(cx), 0, 1, bottom);
  const here = (m: Mark) => Math.floor(m.at / TICKS) === i && m.at <= s.at;
  const lines = [
    `Minute ${i}`,
    `Open ${k.open.toFixed(2)}, close ${k.close.toFixed(2)}`,
    `High ${k.high.toFixed(2)}, low ${k.low.toFixed(2)}`,
    ...(s.orders ? market.orders.filter(here).map((m) => `Large order: ${label(m, false)}`) : []),
    ...(s.liquidations ? market.liquidations.filter(here).map((m) => `Liquidations: ${label(m, true)}`) : []),
  ];
  const w = Math.max(...lines.map((l) => c.measureText(l).width)) + 24;
  const h = lines.length * 19 + 14;
  const bx = cx + 14 + w > right ? cx - 14 - w : cx + 14;
  c.fillStyle = "#1f3131";
  c.beginPath();
  c.roundRect(bx, 10, w, h, 6);
  c.fill();
  c.fillStyle = ink;
  c.textAlign = "left";
  lines.forEach((l, n) => c.fillText(l, bx + 12, 10 + 16.5 + n * 19));
}
