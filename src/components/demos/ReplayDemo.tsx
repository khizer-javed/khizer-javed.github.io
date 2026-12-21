"use client";

import { useEffect, useReducer, useRef, useState, type PointerEvent } from "react";
import { END, market, newReplay, priceAt, profit, replay, STAKE, START, TICKS, type Mark, type Replay, type ReplayAction } from "@/demos/replay";
import { chartColours, drawReplay, slotWidth } from "./drawReplay";
import { useFirstView } from "./useFirstView";

const dollars = (n: number) => `${n < 0 ? "-" : "+"}$${Math.abs(n).toFixed(2)}`;
const minute = (at: number) => Math.floor(at / TICKS);

/** What is happening, in one sentence. */
function story(s: Replay) {
  if (s.trade) {
    const { side, from, to } = s.trade;
    const did = `You ${side === "buy" ? "bought" : "sold"} at ${priceAt(from).toFixed(2)}`;
    return to === undefined
      ? `${did} with $${STAKE.toLocaleString("en-US")} of play money. Result so far: ${dollars(profit(s))}.`
      : `${did} and closed at ${priceAt(to).toFixed(2)}. Result: ${dollars(profit(s))}. Go back and try it differently.`;
  }
  const recent = (m: Mark) => m.at <= s.at && s.at - m.at < 6 * TICKS;
  const forced = s.liquidations && market.liquidations.findLast(recent);
  if (forced) {
    return `The price ${forced.side === "sell" ? "fell" : "rose"} fast, so losing trades were closed by force. Those are liquidations, the diamonds.`;
  }
  const order = s.orders && market.orders.findLast(recent);
  if (order) return `Someone ${order.side === "buy" ? "bought" : "sold"} $${order.millions} million at once. Large orders are the circles.`;
  return "Press Play, or drag the chart to go back in time.";
}

export function ReplayDemo() {
  const [s, dispatch] = useReducer(replay, newReplay);
  const [touched, setTouched] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [onScreen, setOnScreen] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [, fontsReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tradeKey = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; at: number } | null>(null);
  const example = useRef<ReturnType<typeof setTimeout>>(undefined);

  /** Anything the visitor does ends the example. */
  const act = (a: ReplayAction) => {
    clearTimeout(example.current);
    setTouched(true);
    dispatch(a);
  };

  const view = useFirstView<HTMLDivElement>(() => {
    if (touched) return;
    dispatch({ type: "play" });
    example.current = setTimeout(() => dispatch({ type: "pause" }), 4600);
  });

  useEffect(() => {
    const el = canvas.current!;
    const resize = new ResizeObserver(() => setSize({ width: el.clientWidth, height: el.clientHeight }));
    const seen = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin: "300px" });
    resize.observe(el);
    seen.observe(el);
    document.fonts.ready.then(() => fontsReady(true));
    return () => {
      resize.disconnect();
      seen.disconnect();
      clearTimeout(example.current);
    };
  }, []);

  // Runs only while playing and on screen. Browsers stop it by themselves in a hidden tab.
  const running = s.playing && onScreen;
  useEffect(() => {
    if (!running) return;
    let before = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      dispatch({ type: "step", seconds: Math.min(0.1, Math.max(0, now - before) / 1000) });
      before = now;
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [running]);

  useEffect(() => {
    if (canvas.current && onScreen) drawReplay(canvas.current, size.width, size.height, s, hover);
  });

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, at: s.at };
    setHover(null);
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (drag.current) {
      const moved = e.clientX - drag.current.x;
      if (Math.abs(moved) > 2) act({ type: "seek", at: drag.current.at - (moved / slotWidth(size.width)) * TICKS });
    } else if (e.pointerType === "mouse") {
      setHover(e.clientX - e.currentTarget.getBoundingClientRect().left);
    }
  };
  const up = () => (drag.current = null);

  const open = s.trade && s.trade.to === undefined;
  const now = `Minute ${minute(s.at)}, price ${priceAt(s.at).toFixed(2)}`;

  return (
    <div ref={view} className="replay">
      <p aria-live={touched && !s.playing ? "polite" : "off"} className="demo-story">
        {story(s)}
      </p>
      <div className="replay-panel">
        <canvas
          ref={canvas}
          role="img"
          aria-label={`Price chart of an invented market. ${now}. Use the time slider below to move through it.`}
          className="replay-chart"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onPointerLeave={() => setHover(null)}
        />
        <div className="replay-keys">
          <div className="flex grow basis-72 items-center gap-3">
            <button type="button" onClick={() => act({ type: s.playing ? "pause" : "play" })} className="demo-key w-24 bg-brand text-on-brand">
              {s.playing ? "Pause" : s.at < END ? "Play" : "Restart"}
            </button>
            <input
              type="range"
              aria-label="Time"
              aria-valuetext={now}
              min={START}
              max={END}
              step={1}
              value={Math.floor(s.at)}
              onChange={(e) => act({ type: "seek", at: Number(e.target.value) })}
              className="replay-time"
            />
          </div>
          <div className="flex gap-2">
            {(["orders", "liquidations"] as const).map((layer) => (
              <button key={layer} type="button" aria-pressed={s[layer]} onClick={() => act({ type: "layer", layer })} className="demo-key replay-layer">
                <svg aria-hidden="true" viewBox="0 0 14 14" className="size-3.5">
                  {layer === "orders" ? <circle cx="7" cy="7" r="6" fill={chartColours.up} /> : <path d="M7 0l7 7-7 7-7-7z" fill={chartColours.forced} />}
                </svg>
                {layer === "orders" ? "Large orders" : "Liquidations"}
              </button>
            ))}
          </div>
          <div className="grid w-full grid-cols-2 gap-2 sm:w-72">
            {/* One button for both jobs, so the keyboard keeps its place. */}
            <button
              ref={tradeKey}
              type="button"
              onClick={() => act(open ? { type: "close" } : { type: "open", side: "buy" })}
              className={`demo-key ${open ? "col-span-2 bg-white text-on-brand" : "bg-white/15 text-white hover:bg-white/25"}`}
            >
              {open ? `Close trade (${dollars(profit(s))})` : "Practice buy"}
            </button>
            {!open && (
              <button
                type="button"
                onClick={() => {
                  tradeKey.current?.focus({ preventScroll: true });
                  act({ type: "open", side: "sell" });
                }}
                className="demo-key bg-white/15 text-white hover:bg-white/25"
              >
                Practice sell
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
