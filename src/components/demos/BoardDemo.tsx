"use client";

import { useLayoutEffect, useReducer, useRef, useState } from "react";
import { board, columns, newBoard, nextStep, report, type Column } from "@/demos/board";
import { fly } from "./fly";
import { useExample } from "./useFirstView";

const tickets = (n: number) => (n === 1 ? "1 ticket" : `${n} tickets`);

export function BoardDemo() {
  const [s, dispatch] = useReducer(board, newBoard);
  const [dragged, setDragged] = useState<string>();
  const [over, setOver] = useState<Column>();
  const [last, setLast] = useState<string>();
  const root = useRef<HTMLDivElement>(null);
  const moved = useRef<{ id: string; from: DOMRect; focus: boolean }>(undefined);

  /** Moves a ticket by its button: it flies to its new column, and the keyboard goes with it. */
  const step = (id: string, focus: boolean, to: Column) => {
    moved.current = { id, focus, from: root.current!.querySelector(`[data-ticket="${id}"]`)!.getBoundingClientRect() };
    setLast(id);
    dispatch({ type: "move", id, to });
  };
  const { view, touched, act } = useExample<HTMLDivElement>([
    [900, () => step("voucher", false, "In progress")],
    [2100, () => step("search", false, "Done")],
  ]);

  useLayoutEffect(() => {
    const m = moved.current;
    if (!m) return;
    moved.current = undefined;
    const ticket = root.current!.querySelector(`[data-ticket="${m.id}"]`)!;
    if (m.focus) ticket.querySelector("button")!.focus({ preventScroll: true });
    fly(ticket, m.from);
  }, [s]);

  const r = report(s);
  const ticket = s.find((t) => t.id === last);
  const story = !ticket
    ? "Finish a ticket and watch the weekly report write itself."
    : r.finished.length === s.length
      ? "Everything is done, and the report already says so."
      : {
          Open: `"${ticket.title}" is open again, so the report no longer counts it.`,
          "In progress": `"${ticket.title}" is in progress. Finish it to add it to the report.`,
          Done: `"${ticket.title}" is done, and it is already in the weekly report.`,
        }[ticket.column];

  return (
    <div ref={view} className="board">
      <p aria-live={touched ? "polite" : "off"} className="demo-story">
        {story}
      </p>
      <div ref={root} className="board-columns">
        {columns.map((column) => {
          const here = s.filter((t) => t.column === column);
          return (
            <section
              key={column}
              aria-label={column}
              data-over={(dragged && over === column) || undefined}
              className="board-column"
              onDragOver={(e) => {
                if (!dragged) return;
                e.preventDefault();
                setOver(column);
              }}
              onDrop={(e) => {
                if (!dragged) return;
                e.preventDefault();
                setLast(dragged);
                dispatch({ type: "move", id: dragged, to: column });
                setDragged(undefined);
              }}
            >
              <h4>
                {column} <span className="tabular-nums">{here.length}</span>
              </h4>
              <ul>
                {here.map((t) => (
                  <li
                    key={t.id}
                    data-ticket={t.id}
                    draggable
                    onDragStart={(e) => {
                      act();
                      e.dataTransfer.setData("text/plain", t.title);
                      e.dataTransfer.effectAllowed = "move";
                      setDragged(t.id);
                    }}
                    onDragEnd={() => {
                      setDragged(undefined);
                      setOver(undefined);
                    }}
                    className="board-ticket"
                  >
                    <span className="min-w-0">
                      <span className="line-clamp-2 leading-tight font-medium">{t.title}</span>
                      <span className="text-sm text-[#52606d] tabular-nums">{t.hours} h</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => act(() => step(t.id, true, nextStep[column].to))}
                      className={`demo-key ${column === "In progress" ? "bg-[#1d3a5c] text-white" : "bg-[#efe9de]"}`}
                    >
                      {nextStep[column].label}
                      <span className="sr-only"> {t.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <section aria-label="Weekly report" className="board-report">
        <h4 className="font-display text-lg font-semibold">Weekly report</h4>
        <p className="text-sm text-[#52606d]">Goes out by email, written from the board.</p>
        <p className="mt-4 font-medium">
          Finished: {tickets(r.finished.length)}, {r.hours} h
        </p>
        <ul className="board-lines">
          {r.finished.map((t) => (
            <li key={t.id}>
              <span className="truncate">{t.title}</span>
              <span className="tabular-nums">{t.hours} h</span>
            </li>
          ))}
        </ul>
        <p className="mt-auto pt-3">
          Still in progress: {r.moving}. Not started: {r.open}.
        </p>
        <button
          type="button"
          onClick={() =>
            act(() => {
              setLast(undefined);
              dispatch({ type: "reset" });
            })
          }
          className="demo-key mt-3 bg-[#efe9de]"
        >
          Start the week again
        </button>
      </section>
    </div>
  );
}
