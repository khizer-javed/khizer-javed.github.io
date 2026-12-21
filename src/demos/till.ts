// The Kataria POS demo: a till that saves every sale, sends it with its own number, and keeps it until the server confirms.
// Everything that matters is in this state, so the tests run exactly what a visitor runs.

export type Product = { id: string; name: string; price: number };
export type Sale = { no: number; items: number; total: number };
/** One message on the cable: a sale going out, or the server's reply coming back. */
export type Packet = { id: number; sale: Sale; leg: "out" | "back"; /** Its place among copies sent at once. */ copy: number };

export type Till = {
  on: boolean;
  online: boolean;
  /** Saved on the till: product id to quantity. */
  basket: Record<string, number>;
  /** Saved on the till: sales the server has not confirmed yet. */
  queue: Sale[];
  made: number;
  cable: Packet[];
  packets: number;
  /** Messages that reached the server, copies included. */
  received: number;
  stored: Sale[];
  /** The newest sale, when it was sent many times on purpose. */
  repeated?: { no: number; received: number };
};

export type TillAction =
  | { type: "add"; id: string }
  | { type: "clear" }
  | { type: "pay" }
  | { type: "repeat" }
  | { type: "cable" }
  | { type: "power" }
  /** The till sends its oldest waiting sale. */
  | { type: "send" }
  /** A message reaches the end of the cable. */
  | { type: "arrive"; id: number };

export const COPIES = 20;
const FIRST_SALE = 101;

export const products: Product[] = [
  { id: "rice", name: "Rice 5kg", price: 2450 },
  { id: "oil", name: "Oil 3L", price: 1890 },
  { id: "tea", name: "Tea 900g", price: 1650 },
  { id: "eggs", name: "Eggs, 12", price: 390 },
  { id: "milk", name: "Milk 1L", price: 280 },
  { id: "bread", name: "Bread", price: 240 },
];

export const newTill: Till = {
  on: true,
  online: true,
  basket: {},
  queue: [],
  made: 0,
  cable: [],
  packets: 0,
  received: 0,
  stored: [],
};

export function bill(basket: Till["basket"]) {
  const lines = products.filter((p) => basket[p.id]).map((p) => ({ ...p, qty: basket[p.id], sum: basket[p.id] * p.price }));
  return { lines, items: lines.reduce((n, l) => n + l.qty, 0), total: lines.reduce((n, l) => n + l.sum, 0) };
}

/** The oldest waiting sale that is not already on the cable. */
export const nextToSend = (s: Till) =>
  s.on && s.online ? s.queue.find((sale) => !s.cable.some((p) => p.sale.no === sale.no)) : undefined;

function ring(s: Till): Till {
  const { items, total } = bill(s.basket);
  return { ...s, basket: {}, repeated: undefined, made: s.made + 1, queue: [...s.queue, { no: FIRST_SALE + s.made, items, total }] };
}

function put(s: Till, sale: Sale, copies = 1): Till {
  const out = Array.from({ length: copies }, (_, i): Packet => ({ id: s.packets + i, sale, leg: "out", copy: i }));
  return { ...s, cable: [...s.cable, ...out], packets: s.packets + copies };
}

function arrive(s: Till, packet: Packet): Till {
  const cable = s.cable.filter((p) => p !== packet);
  const { sale } = packet;
  if (packet.leg === "back") {
    // A till that is off hears nothing, so it keeps the sale and sends it again later.
    return { ...s, cable, queue: s.on ? s.queue.filter((q) => q.no !== sale.no) : s.queue };
  }
  // The sale number is the key: a copy is answered like the first one, but stored only once.
  const known = s.stored.some((x) => x.no === sale.no);
  return {
    ...s,
    cable: [...cable, { ...packet, leg: "back" }],
    received: s.received + 1,
    stored: known ? s.stored : [...s.stored, sale],
    repeated: s.repeated?.no === sale.no ? { no: sale.no, received: s.repeated.received + 1 } : s.repeated,
  };
}

export function till(s: Till, a: TillAction): Till {
  switch (a.type) {
    case "add":
      return s.on ? { ...s, basket: { ...s.basket, [a.id]: (s.basket[a.id] ?? 0) + 1 } } : s;
    case "clear":
      return s.on ? { ...s, basket: {} } : s;
    case "pay":
      return s.on && bill(s.basket).items ? ring(s) : s;
    case "repeat": {
      if (!s.on || !s.online) return s;
      const rung = ring(bill(s.basket).items ? s : { ...s, basket: { milk: 1 } });
      const sale = rung.queue[rung.queue.length - 1];
      return { ...put(rung, sale, COPIES), repeated: { no: sale.no, received: 0 } };
    }
    case "cable":
      // Whatever was on the cable is lost, in both directions.
      return { ...s, online: !s.online, cable: [] };
    case "power":
      return { ...s, on: !s.on };
    case "send": {
      const sale = nextToSend(s);
      return sale ? put(s, sale) : s;
    }
    case "arrive": {
      const packet = s.cable.find((p) => p.id === a.id);
      return packet ? arrive(s, packet) : s;
    }
  }
}
