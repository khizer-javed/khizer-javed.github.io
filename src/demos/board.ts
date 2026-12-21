/** The Kataria CRM demo: a ticket board and the weekly report made from it. All tickets are invented. */
export const columns = ["Open", "In progress", "Done"] as const;
export type Column = (typeof columns)[number];
export type Ticket = { id: string; title: string; hours: number; column: Column };
export type BoardAction = { type: "move"; id: string; to: Column } | { type: "reset" };

export const newBoard: Ticket[] = [
  { id: "slots", title: "Delivery slot picker", hours: 5, column: "Open" },
  { id: "voucher", title: "Voucher rounding bug", hours: 2, column: "Open" },
  { id: "search", title: "Typo-tolerant search", hours: 6, column: "In progress" },
  { id: "tracking", title: "Order tracking page", hours: 8, column: "In progress" },
  { id: "login", title: "Phone login", hours: 3, column: "Done" },
];

export const nextStep = {
  Open: { label: "Start", to: "In progress" },
  "In progress": { label: "Finish", to: "Done" },
  Done: { label: "Reopen", to: "Open" },
} as const satisfies Record<Column, { label: string; to: Column }>;

export function board(s: Ticket[], a: BoardAction): Ticket[] {
  if (a.type === "reset") return newBoard;
  const ticket = s.find((t) => t.id === a.id);
  // The moved ticket goes last, so each column keeps the order in which tickets arrived.
  return !ticket || ticket.column === a.to ? s : [...s.filter((t) => t !== ticket), { ...ticket, column: a.to }];
}

/** The report is never stored. It is read from the board, so the two cannot disagree. */
export function report(s: Ticket[]) {
  const finished = s.filter((t) => t.column === "Done");
  return {
    finished,
    hours: finished.reduce((sum, t) => sum + t.hours, 0),
    moving: s.filter((t) => t.column === "In progress").length,
    open: s.filter((t) => t.column === "Open").length,
  };
}
