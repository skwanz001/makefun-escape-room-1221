// The whole night in one object: three locks, four pocket items, and the
// chain that ties them together. Every clue is already in the room —
// the sampler, the pocket watch, the calendar — nothing arrives from outside.

export const DIAL_SYMBOLS = [
  { id: "sun", glyph: "☀", name: "Sun" },
  { id: "moon", glyph: "☾", name: "Moon" },
  { id: "star", glyph: "★", name: "Star" },
  { id: "gear", glyph: "⚙", name: "Gear" },
  { id: "key", glyph: "⚷", name: "Key" },
];

// Lock 1: the desk drawer. The sampler over the desk stitches the order.
export const DRAWER_CODE = ["sun", "moon", "star"];
// Lock 2: the grandfather clock, wound and set to the minute every
// stopped clock in the shop agrees on — the pocket watch on the desk.
export const CLOCK_CODE = { hour: 11, minute: 47 };
// Lock 3: the wall safe behind the painting. The calendar page and the
// shop's founding year, printed where anyone can read it.
export const SAFE_CODE = "1893";

export const ITEMS = {
  screwdriver: { icon: "🪛", name: "Screwdriver", blurb: "A brass-handled screwdriver, still warm from the lamp." },
  ventNote: { icon: "✉", name: "Vent note", blurb: "A folded note from inside the vent." },
  windingKey: { icon: "⚷", name: "Winding key", blurb: "The grandfather clock's winding key, heavy as a coin purse." },
  doorKey: { icon: "🗝", name: "Door key", blurb: "A long iron key with VANE & SON stamped on the bow." },
};

export function freshState() {
  return {
    startedAt: null,
    elapsedBeforePause: 0,
    moves: 0,
    hintsUsed: 0,
    lastProgressAt: 0,
    inventory: [],
    flags: {
      screwdriverTaken: false,
      ventOpen: false,
      paintingMoved: false,
      drawerOpen: false,
      clockWound: false,
      clockSolved: false,
      safeOpen: false,
      escaped: false,
    },
    dials: ["gear", "key", "gear"],
    clockHands: { hour: 6, minute: 5 },
    keypadEntry: "",
  };
}

export function locksOpened(state) {
  return [state.flags.drawerOpen, state.flags.clockSolved, state.flags.safeOpen]
    .filter(Boolean).length;
}

// The final bolt is the room answering itself: the door key turns only
// once the clock has chimed the stopped minute back to life.
export function doorReady(state) {
  return state.inventory.includes("doorKey") && state.flags.clockSolved;
}

export function nextObjective(state) {
  const f = state.flags;
  if (f.escaped) return "Out, into the rain.";
  if (doorReady(state)) return "Key in hand, clock chiming. The door will turn now.";
  if (state.inventory.includes("doorKey")) return "You hold the door key — but the second bolt answers to the clock.";
  if (f.safeOpen) return "The safe gave up its key. One bolt remains, and it listens to the clock.";
  if (f.clockSolved) return "The clock ticks again. Somewhere in this room, a safe is waiting for its year.";
  if (state.inventory.includes("windingKey")) return "Wind the grandfather clock, and set it to the minute the shop stopped.";
  if (f.drawerOpen) return "The drawer is open. What it held belongs to the tall clock.";
  return "The shop door is bolted. Three locks stand between you and the street.";
}
