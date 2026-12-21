"use client";

import { useLayoutEffect, useReducer, useRef } from "react";
import { compose, headline, LIMIT, networks, newCompose, week, type Compose } from "@/demos/compose";
import { fly } from "./fly";
import { useExample } from "./useFirstView";

const extra = " Out of the oven at 8am.";

/** What is happening, in one sentence. */
function story(s: Compose, touched: boolean) {
  if (!s.text.trim()) return "Write something and watch all six versions fill in.";
  if (s.text.length >= LIMIT) return `That is the most this small demo takes: ${LIMIT} characters.`;
  if (s.scheduled) return "All six are in the calendar. Change the text, and every one of them changes too.";
  return touched ? "Six versions from one text. Press Schedule when you like it." : "Write a post once. Each network gets its own shape.";
}

/** One picture for every shape: the frame crops it. */
function Picture() {
  return (
    <svg aria-hidden="true" viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <path fill="#f6c453" d="M0 0h300v300H0z" />
      <circle cx="150" cy="128" r="92" fill="#fbdc8c" />
      <path fill="#7a3d10" d="M0 178h300v122H0z" />
      <path fill="#a9591c" d="M62 178c0-58 40-88 88-88s88 30 88 88c0 10-8 14-18 14H80c-10 0-18-4-18-14z" />
      <path fill="none" stroke="#fbdc8c" strokeWidth="9" strokeLinecap="round" d="M108 118l20 36M142 106l20 40M178 110l18 36" />
    </svg>
  );
}

export function ComposeDemo() {
  const [s, dispatch] = useReducer(compose, newCompose);
  const root = useRef<HTMLDivElement>(null);
  const { view, touched, act } = useExample<HTMLDivElement>([
    // Types the second sentence, then schedules.
    ...[...extra].map((_, i): [number, () => void] => [
      500 + i * 55,
      () => dispatch({ type: "write", text: newCompose.text + extra.slice(0, i + 1) }),
    ]),
    [2500, () => dispatch({ type: "schedule" })],
  ]);

  // Each version flies from its card to its day.
  useLayoutEffect(() => {
    if (!s.scheduled) return;
    networks.forEach((n, i) => {
      const card = root.current!.querySelector(`[data-card="${n.id}"]`)!;
      const slot = root.current!.querySelector(`[data-slot="${n.id}"]`)!;
      fly(slot, card.getBoundingClientRect(), i * 90);
    });
  }, [s.scheduled]);

  const text = s.text.trim() || "Your post";
  const title = headline(text);

  return (
    <div className="compose">
      {/* The example waits for this part, so the calendar is on screen when the post goes into it. */}
      <div ref={view} aria-hidden="true" className="compose-start" />
      <p aria-live={touched ? "polite" : "off"} className="demo-story">
        {story(s, touched)}
      </p>
      <div ref={root} className="compose-panel">
        <div className="compose-write">
          <label htmlFor="compose-text" className="font-display text-lg font-semibold">
            Your post
          </label>
          <textarea
            id="compose-text"
            rows={2}
            maxLength={LIMIT}
            value={s.text}
            onFocus={() => act()}
            onChange={(e) => {
              const { value } = e.target;
              act(() => dispatch({ type: "write", text: value }));
            }}
          />
          <button
            type="button"
            aria-disabled={!s.text.trim()}
            onClick={() => act(() => dispatch({ type: s.scheduled ? "takeBack" : "schedule" }))}
            className="demo-key bg-[#2563eb] text-white"
          >
            {s.scheduled ? "Take back" : "Schedule"}
          </button>
        </div>

        <div role="region" aria-label="The six versions" tabIndex={0} className="compose-cards">
          {networks.map((n) => (
            <div key={n.id} data-card={n.id} className="compose-card">
              <h4>{n.name}</h4>
              {n.id !== "threads" && (
                <div className="compose-picture">
                  <Picture />
                  <p>
                    <span className={n.id === "tiktok" ? "line-clamp-8" : "line-clamp-3"}>{n.id === "tiktok" ? text : title}</span>
                  </p>
                </div>
              )}
              {n.id !== "tiktok" && <p className="compose-text">{text}</p>}
            </div>
          ))}
        </div>

        <ol aria-label="Calendar" className="compose-week">
          {week.map((n) => (
            <li key={n.id}>
              <p>
                {n.day} <span className="text-[#a9b6cb] tabular-nums">{n.time}</span>
              </p>
              {s.scheduled && (
                <div data-slot={n.id} className="compose-slot">
                  <span className="font-medium">{n.name}</span>
                  <span className="truncate">{text}</span>
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
