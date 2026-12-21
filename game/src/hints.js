// Hints wait for a stall: the button stays quiet until the room has had
// no progress for a while, then each press walks one step closer to the
// answer for wherever the player actually is in the chain.

export const STALL_SECONDS = 40;

const HINT_LADDERS = [
  {
    when: (s) => !s.flags.drawerOpen,
    hints: [
      "Elias stitched his habits into the sampler above the desk. Read it left to right.",
      "The sampler shows three signs in a row. The desk drawer has three dials.",
      "Set the drawer dials to Sun, Moon, Star — the sampler's order.",
    ],
  },
  {
    when: (s) => s.flags.drawerOpen && !s.flags.clockSolved,
    hints: [
      "Every stopped clock in the shop agrees on one minute. The pocket watch on the desk still shows it.",
      "Wind the grandfather clock with the key from the drawer, then move its hands.",
      "Set the tall clock to 11:47 — the minute on the pocket watch — and let it chime.",
    ],
  },
  {
    when: (s) => s.flags.clockSolved && !s.flags.safeOpen,
    hints: [
      "Something in this room hangs straight and hides crooked. A note in the vent says as much.",
      "Slide the painting aside. Behind it, a safe wants a year — the shop's first year.",
      "The calendar and the shop sign agree: the safe code is 1893.",
    ],
  },
  {
    when: (s) => s.flags.safeOpen && !s.flags.escaped,
    hints: [
      "You have the door key. The door's second bolt answers to the clock — is it chiming?",
      "Click the door with the key in your pockets. If it refuses, the clock is not set.",
    ],
  },
];

export function hintFor(state, tier) {
  const ladder = HINT_LADDERS.find((l) => l.when(state));
  if (!ladder) return "The rain is waiting. So is the street.";
  return ladder.hints[Math.min(tier, ladder.hints.length - 1)];
}

export function secondsSinceProgress(state, nowMs) {
  return Math.max(0, (nowMs - state.lastProgressAt) / 1000);
}
