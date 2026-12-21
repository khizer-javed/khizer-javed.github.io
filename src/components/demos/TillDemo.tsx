"use client";

import { useEffect, useReducer, useRef, useState, type CSSProperties } from "react";
import { bill, COPIES, newTill, nextToSend, products, till, type Till, type TillAction } from "@/demos/till";
import { useFirstView } from "./useFirstView";

/** A little longer than the trip animation in globals.css (650 ms), so a busy browser still shows the whole journey. */
const TRIP = 750;
/** Copies leave one after another, this many ms apart. */
const GAP = 45;
const money = (n: number) => n.toLocaleString("en-US");
const sales = (n: number) => (n === 1 ? "1 sale" : `${n} sales`);

/** What is happening, in one sentence. */
function story(s: Till) {
  const waiting = s.queue.length;
  const { items } = bill(s.basket);
  if (!s.on) return items ? "The till is off. The basket is saved, so switch it on again and carry on." : "The till is off. Switch it on again.";
  if (!s.online) {
    return waiting
      ? `No internet, and the till still sells. ${sales(waiting)} ${waiting === 1 ? "is" : "are"} saved here until the connection is back.`
      : "The internet is cut. Sell something: the till does not need it.";
  }
  if (s.repeated) {
    return s.repeated.received < COPIES
      ? `Sale ${s.repeated.no} is going out ${COPIES} times at once.`
      : `The server received sale ${s.repeated.no} ${s.repeated.received} times and stored it once.`;
  }
  if (waiting) return `Sending ${sales(waiting)}. The till keeps each one until the server confirms it.`;
  if (s.made) return `${s.made === 1 ? "The sale" : `All ${s.made} sales`} arrived. Nothing missing, nothing doubled.`;
  return "Tap a product, then Pay, and follow the sale to the server.";
}

export function TillDemo() {
  const [s, dispatch] = useReducer(till, newTill);
  const [touched, setTouched] = useState(false);
  const example = useRef<ReturnType<typeof setTimeout>[]>([]);
  const trips = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const still = useRef(false);

  /** Anything the visitor does ends the example. */
  const act = (a: TillAction) => {
    example.current.forEach(clearTimeout);
    setTouched(true);
    dispatch(a);
  };

  const view = useFirstView<HTMLDivElement>(() => {
    if (touched) return;
    const steps: TillAction[] = [{ type: "add", id: "rice" }, { type: "add", id: "milk" }, { type: "add", id: "milk" }, { type: "pay" }];
    example.current = steps.map((a, i) => setTimeout(() => dispatch(a), 500 + i * 550));
  });

  // The till sends waiting sales one after another.
  const next = nextToSend(s)?.no;
  useEffect(() => {
    if (next === undefined) return;
    const wait = setTimeout(() => dispatch({ type: "send" }), 220);
    return () => clearTimeout(wait);
  }, [next]);

  // Every message on the cable arrives after its trip. Messages lost with the cable never do.
  useEffect(() => {
    const onCable = new Set(s.cable.map((p) => `${p.leg}${p.id}`));
    for (const [key, timer] of trips.current) {
      if (onCable.has(key)) continue;
      clearTimeout(timer);
      trips.current.delete(key);
    }
    s.cable.forEach((p) => {
      const key = `${p.leg}${p.id}`;
      if (trips.current.has(key)) return;
      const trip = still.current ? 60 : TRIP;
      const queued = p.leg === "out" ? p.copy * GAP : 0;
      trips.current.set(key, setTimeout(() => dispatch({ type: "arrive", id: p.id }), trip + queued));
    });
  }, [s.cable]);

  useEffect(() => {
    still.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers = trips.current;
    return () => {
      example.current.forEach(clearTimeout);
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  const { lines, items, total } = bill(s.basket);
  const waiting = s.queue.length;
  const status = !s.on ? "Off" : !s.online ? "Offline" : waiting ? "Sending" : "Online";

  return (
    <div ref={view} className="till">
      <p aria-live={touched ? "polite" : "off"} className="demo-story">
        {story(s)}
      </p>

      <section aria-label="The till" className="till-counter" data-off={!s.on || undefined}>
        <header className="flex items-center justify-between gap-3">
          <h4 className="font-display text-lg font-semibold">Counter</h4>
          <p className="mr-auto text-sm tabular-nums">{sales(s.made)} made</p>
          <span className={`till-status ${!s.on ? "bg-white/20" : s.online ? "bg-[#d5f5df] text-[#0b4a22]" : "bg-[#ffe3a3] text-[#4a3000]"}`}>
            {status}
          </span>
        </header>

        <div className="till-screen">
          <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <button key={p.id} type="button" disabled={!s.on} onClick={() => act({ type: "add", id: p.id })} className="till-product">
                <span className="leading-tight font-medium">{p.name}</span>
                <span className="text-[#475569] tabular-nums">{money(p.price)}</span>
                {s.basket[p.id] > 0 && (
                  <span key={s.basket[p.id]} className="till-count">
                    <span className="sr-only">in the basket: </span>
                    {s.basket[p.id]}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex flex-col rounded-lg bg-white p-3 text-[#0f172a]">
            <ul className="till-lines" aria-label="Basket">
              {lines.map((l) => (
                <li key={l.id} className="flex justify-between gap-3">
                  <span className="truncate">
                    {l.qty} x {l.name}
                  </span>
                  <span className="tabular-nums">{money(l.sum)}</span>
                </li>
              ))}
              {!items && <li className="text-[#475569]">The basket is empty.</li>}
            </ul>
            <p className="mt-auto flex items-end justify-between pt-2 font-display font-semibold">
              <span>Total</span>
              <span className="text-3xl leading-none tabular-nums">{money(total)}</span>
            </p>
            <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
              {/* Not `disabled`: they empty the basket themselves, and a disabled button drops the keyboard's place. */}
              <button type="button" aria-disabled={!s.on || !items} onClick={() => act({ type: "pay" })} className="demo-key bg-[#0a4fa3] text-white">
                Pay
              </button>
              <button type="button" aria-disabled={!s.on || !items} onClick={() => act({ type: "clear" })} className="demo-key bg-[#e2e8f0] px-4">
                Clear
              </button>
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-between gap-3">
          <p className="till-queue">
            <span>Waiting to send:</span> {waiting === 0 && "none"}
            {s.queue.slice(0, 3).map((q) => (
              <span key={q.no} className="till-slip">
                {q.no}
              </span>
            ))}
            {waiting > 3 && `+${waiting - 3}`}
          </p>
          <button type="button" onClick={() => act({ type: "power" })} className="demo-key shrink-0 bg-white/15 px-4 text-white hover:bg-white/25">
            {s.on ? "Switch till off" : "Switch till on"}
          </button>
        </footer>
      </section>

      <div className="till-link">
        <div aria-hidden="true" className="till-cable" data-cut={!s.online || undefined}>
          {s.cable.map((p) => (
            <span
              key={`${p.leg}${p.id}`}
              data-leg={p.leg}
              style={{ "--wait": `${p.leg === "out" ? p.copy * GAP : 0}ms`, "--lane": [0, -1, 1, -2, 2][p.copy % 5] } as CSSProperties}
            >
              {p.leg === "out" ? p.sale.no : "OK"}
            </span>
          ))}
        </div>
        <button type="button" onClick={() => act({ type: "cable" })} className="demo-key relative bg-ink px-4 text-ground">
          {s.online ? "Cut the internet" : "Reconnect"}
        </button>
      </div>

      <section aria-label="The server" className="till-server">
        <h4 className="font-display text-lg font-semibold">Server</h4>
        <dl className="grid grid-cols-2 gap-2">
          {[
            ["Received", s.received],
            ["Stored", s.stored.length],
          ].map(([label, n]) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-[#b9cccb]">{label}</dt>
              <dd className="font-display text-3xl font-semibold tabular-nums">{n}</dd>
            </div>
          ))}
        </dl>
        <ol className="till-stored" aria-label="Stored sales, newest first">
          {s.stored
            .slice(-4)
            .reverse()
            .map((x) => (
              <li key={x.no}>
                <span>Sale {x.no}</span>
                <span className="tabular-nums">{money(x.total)}</span>
              </li>
            ))}
          {!s.stored.length && <li className="!bg-transparent text-[#b9cccb]">No sales yet.</li>}
        </ol>
        <button type="button" disabled={!s.on || !s.online} onClick={() => act({ type: "repeat" })} className="demo-key mt-auto bg-brand text-on-brand">
          Send one sale {COPIES} times
        </button>
      </section>
    </div>
  );
}
