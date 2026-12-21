// Zoom panels: stepping close to one part of the room. Each panel is a
// small brass plate with the lock, clue or story beat it holds, and it
// talks back to main through the api object — panels never own state.

import { DIAL_SYMBOLS, DRAWER_CODE, CLOCK_CODE, SAFE_CODE, ITEMS } from "./state.js";
import { clockFace } from "./room.js";
import { sfx } from "./audio.js";

const glyphOf = (id) => DIAL_SYMBOLS.find((d) => d.id === id);

function readingPanel(title, inner, note) {
  return { title, html: `<div class="reading">${inner}</div>`, note };
}

function samplerPanel() {
  return {
    title: "The stitched sampler",
    html: `<div class="panel-art"><svg viewBox="0 0 360 170" width="360" height="170">
      <rect x="6" y="6" width="348" height="158" fill="#efe0c0" stroke="#38260f" stroke-width="6"/>
      <rect x="20" y="20" width="320" height="130" fill="none" stroke="#6e2434" stroke-width="2" stroke-dasharray="6 5"/>
      <text x="90" y="102" text-anchor="middle" font-size="62" fill="#b5761e">☀</text>
      <text x="180" y="102" text-anchor="middle" font-size="62" fill="#27544c">☾</text>
      <text x="270" y="102" text-anchor="middle" font-size="56" fill="#6e2434">★</text>
      <text x="180" y="140" text-anchor="middle" font-size="14" letter-spacing="2" fill="#5d4a2a">FIRST LIGHT · THEN DARK · THEN STARS</text>
    </svg></div>`,
    note: "Stitched by a careful hand, hung where the desk can see it. Three signs, in an order.",
  };
}

function newspaperPanel() {
  return readingPanel("The Evening Post", `
    <p class="headline">CLOCKMAKER VANISHES AT MIDNIGHT</p>
    <p class="dateline">Friday, 31 October 1893 · Price one penny</p>
    <p>Elias Vane, whose shop has stood on this street since <em>1893</em>, locked his
    door at midnight and was not seen again. Neighbours report every clock in the
    window stopped at the same minute, though none will say which.</p>
    <p style="margin-top:8px">His cat, interviewed at the scene, declined to comment.</p>`,
    "The founding year is printed twice on this page. Elias liked people to know.");
}

function pocketWatchPanel() {
  return {
    title: "Elias's pocket watch",
    html: `<div class="panel-art"><svg viewBox="0 0 200 230" width="200" height="230">
      <path d="M100 44 Q70 6 44 22" fill="none" stroke="#c9963c" stroke-width="4"/>
      <circle cx="100" cy="52" r="13" fill="none" stroke="#c9963c" stroke-width="5"/>
      ${clockFace(100, 140, 78, 11, 47, { roman: true })}
    </svg></div>`,
    note: "Stopped at 11:47, chain still warm. Whatever happened, happened at this minute.",
  };
}

function calendarPanel() {
  return readingPanel("Wall calendar", `
    <p class="headline">OCTOBER 1893</p>
    <p class="dateline">Vane &amp; Son · Est. 1893</p>
    <p>Every day crossed off in pencil but one. The 31st is circled in red,
    twice, as if once were not enough to be sure.</p>`,
    "1893 again — over the door, on the calendar, in the paper. Elias was proud of that year.");
}

function drawerPanel(state, api) {
  return {
    title: "Desk drawer — three dials",
    html: `
      <p style="font-style:italic;color:#5d4a2a">Brass wheels, each with five signs.
      Click a wheel to turn it. Something in the room knows the order.</p>
      <div class="dial-row">${state.dials.map((id, i) => `
        <div class="dial">
          <button type="button" class="dial-wheel" data-dial="${i}"
            aria-label="Dial ${i + 1}, showing ${glyphOf(id).name}. Click to turn.">${glyphOf(id).glyph}</button>
          <span class="dial-name" data-dial-name="${i}">${glyphOf(id).name}</span>
        </div>`).join("")}
      </div>`,
    note: state.flags.drawerOpen ? "Open. The winding key is yours." : "The drawer does not rattle. It is waiting for the right three signs.",
    onMount(root) {
      root.querySelectorAll("[data-dial]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (state.flags.drawerOpen) return;
          const i = Number(btn.dataset.dial);
          const order = DIAL_SYMBOLS.map((d) => d.id);
          state.dials[i] = order[(order.indexOf(state.dials[i]) + 1) % order.length];
          btn.textContent = glyphOf(state.dials[i]).glyph;
          btn.setAttribute("aria-label", `Dial ${i + 1}, showing ${glyphOf(state.dials[i]).name}. Click to turn.`);
          root.querySelector(`[data-dial-name="${i}"]`).textContent = glyphOf(state.dials[i]).name;
          btn.style.transform = "rotate(24deg)";
          setTimeout(() => { btn.style.transform = ""; }, 160);
          sfx.dialTurn();
          api.countMove();
          if (state.dials.join() === DRAWER_CODE.join()) api.unlockDrawer(root);
          api.rerenderRoom();
        });
      });
    },
  };
}

function clockPanel(state, api) {
  const { hour, minute } = state.clockHands;
  const wound = state.flags.clockWound;
  const hasKey = state.inventory.includes("windingKey");
  return {
    title: "The grandfather clock",
    html: `
      <div class="panel-art"><svg viewBox="0 0 220 220" width="220" height="220">
        ${clockFace(110, 110, 100, hour, minute, { roman: true })}
      </svg></div>
      <p style="font-size:19px">Hands at <strong data-clock-readout>${hour}:${String(minute).padStart(2, "0")}</strong>
      ${state.flags.clockSolved ? "— and ticking, at last." : wound ? "— wound, and waiting." : "— silent, unwound."}</p>
      ${!wound && hasKey ? `<p style="margin-top:12px"><button type="button" data-wind>Wind it with the brass key</button></p>` : ""}
      ${wound && !state.flags.clockSolved ? `
      <div class="clock-controls">
        <div class="ctl"><span>Hour</span>
          <button type="button" data-step="hour:1" aria-label="Hour forward">＋</button>
          <button type="button" data-step="hour:-1" aria-label="Hour back">－</button></div>
        <div class="ctl"><span>Minute</span>
          <button type="button" data-step="minute:5" aria-label="Five minutes forward">＋5</button>
          <button type="button" data-step="minute:1" aria-label="One minute forward">＋1</button>
          <button type="button" data-step="minute:-1" aria-label="One minute back">－1</button>
          <button type="button" data-step="minute:-5" aria-label="Five minutes back">－5</button></div>
      </div>` : ""}`,
    note: state.flags.clockSolved
      ? "11:47, and the pendulum swings like a metronome for the whole street."
      : hasKey
        ? "Wind her back to the hour she stopped. The pocket watch knows the minute."
        : "The winding hole is empty. Its key is locked away somewhere in this room.",
    onMount(root) {
      const windBtn = root.querySelector("[data-wind]");
      if (windBtn) windBtn.addEventListener("click", () => api.windClock());
      root.querySelectorAll("[data-step]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const [field, delta] = btn.dataset.step.split(":");
          api.moveClockHands(field, Number(delta));
        });
      });
      api.setKeyHandler((key) => {
        if (!state.flags.clockWound || state.flags.clockSolved) return false;
        if (key === "ArrowUp") api.moveClockHands("minute", 1);
        else if (key === "ArrowDown") api.moveClockHands("minute", -1);
        else if (key === "ArrowRight") api.moveClockHands("hour", 1);
        else if (key === "ArrowLeft") api.moveClockHands("hour", -1);
        else return false;
        return true;
      });
    },
  };
}

function safePanel(state, api) {
  return {
    title: "Wall safe — keypad",
    html: `
      <p style="font-style:italic;color:#5d4a2a">Four digits. Elias chose a year he was proud of —
      it is written all over this room.</p>
      <div class="keypad-display" data-keypad-display>${state.keypadEntry.padEnd(4, "·")}</div>
      <div class="keypad-grid">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-key="${n}">${n}</button>`).join("")}
        <button type="button" class="wide" data-key="clear">CLEAR</button>
        <button type="button" data-key="0">0</button>
        <button type="button" class="wide" data-key="back">⌫</button>
      </div>`,
    note: state.flags.safeOpen ? "Open, and empty now but for dust shaped like a key." : "Type the year, or click it in. Four digits, no more.",
    onMount(root) {
      const display = root.querySelector("[data-keypad-display]");
      const press = (key) => {
        if (state.flags.safeOpen) return;
        if (key === "clear") state.keypadEntry = "";
        else if (key === "back") state.keypadEntry = state.keypadEntry.slice(0, -1);
        else if (state.keypadEntry.length < 4) state.keypadEntry += key;
        display.textContent = state.keypadEntry.padEnd(4, "·");
        sfx.keypadBeep();
        if (state.keypadEntry.length === 4) {
          if (state.keypadEntry === SAFE_CODE) api.unlockSafe(root);
          else {
            sfx.refused();
            display.classList.add("shake");
            api.say("The safe buzzes, unimpressed. <strong>Not that year.</strong>");
            setTimeout(() => { state.keypadEntry = ""; display.textContent = "····"; display.classList.remove("shake"); }, 450);
          }
        }
      };
      root.querySelectorAll("[data-key]").forEach((btn) =>
        btn.addEventListener("click", () => press(btn.dataset.key)));
      api.setKeyHandler((key) => {
        if (/^[0-9]$/.test(key)) { press(key); return true; }
        if (key === "Backspace") { press("back"); return true; }
        return false;
      });
    },
  };
}

function ventPanel(state, api) {
  if (state.flags.ventOpen) {
    return readingPanel("Inside the vent", `
      <p>A folded note, in Elias's small, exact hand:</p>
      <p style="margin-top:10px;font-size:19px;text-align:center"><em>“What hangs straight,
      hides crooked. Slide it aside and mind the year.”</em></p>
      <p style="margin-top:10px;text-align:right">— E. Vane</p>`,
      "The note is in your pockets now. The painting hangs very straight indeed.");
  }
  const hasDriver = state.inventory.includes("screwdriver");
  return {
    title: "Wall vent",
    html: `<p style="font-size:16px;line-height:1.6">Four screws, one grille, and something
      pale behind the slats that is not dust.</p>
      ${hasDriver ? `<p style="margin-top:14px"><button type="button" data-unscrew>Unscrew the grille</button></p>` : ""}`,
    note: hasDriver ? "Your screwdriver fits these screws exactly. Of course it does."
      : "The screws want a tool. There is one in this room, catching the lamplight.",
    onMount(root) {
      const btn = root.querySelector("[data-unscrew]");
      if (btn) btn.addEventListener("click", () => api.openVent());
    },
  };
}

function paintingPanel(state, api) {
  return {
    title: "Painting — a lighthouse",
    html: `<div class="panel-art"><svg viewBox="0 0 300 200" width="300" height="200">
      <rect x="4" y="4" width="292" height="192" fill="#1d3a4a" stroke="#8a5f24" stroke-width="8"/>
      <circle cx="238" cy="48" r="20" fill="#f3e7cf"/>
      <path d="M4 196 L4 140 Q110 96 196 128 Q256 104 296 134 L296 196 Z" fill="#27544c"/>
      <path d="M84 140 L94 74 L110 74 L118 140 Z" fill="#e8dcc0"/>
      <path d="M86 112 L116 112 L118 140 L84 140 Z" fill="#6e2434"/>
      <path d="M102 74 L196 48 L196 96 Z" fill="#f3e7cf" opacity=".3"/>
      <circle cx="102" cy="66" r="7" fill="#e8bc66"/>
    </svg></div>
    <p style="margin-top:10px"><button type="button" data-slide>Slide the painting aside</button></p>`,
    note: "It hangs perfectly straight. In this shop, that is suspicious.",
    onMount(root) {
      root.querySelector("[data-slide]").addEventListener("click", () => api.slidePainting());
    },
  };
}

function doorPanel(state, api) {
  const hasKey = state.inventory.includes("doorKey");
  const clockDone = state.flags.clockSolved;
  return {
    title: "The shop door",
    html: `<div class="reading">
      <p>Two bolts. The lower one takes a long iron key.
      The upper one has no keyhole at all — only a wire running up the wall,
      toward the tall clock, as if the door were <em>listening</em> for something.</p>
      <p style="margin-top:10px">Key bolt: <strong>${hasKey ? "key in your pocket" : "locked, no key"}</strong><br>
      Clock bolt: <strong>${clockDone ? "released — the clock is chiming" : "held fast, waiting for the chime"}</strong></p>
    </div>
    ${hasKey ? `<p style="margin-top:14px"><button type="button" data-turn>Turn the door key</button></p>` : ""}`,
    note: hasKey && clockDone ? "Both bolts agree. Turn it."
      : hasKey ? "The key will turn, but the upper bolt will not listen until the clock chimes."
      : "Locked, twice over, by a man who hid his keys in plain sight.",
    onMount(root) {
      const btn = root.querySelector("[data-turn]");
      if (btn) btn.addEventListener("click", () => api.tryDoor(root));
    },
  };
}

const FLAVOUR = {
  bookshelf: () => readingPanel("The bookshelf", `
    <p><em>Horology for the Patient</em>, <em>Gears &amp; Their Tempers</em>,
    <em>The Care of Pendulums</em> — and one slim volume with no title at all,
    which turns out to be a sandwich, pressed flat between covers.</p>
    <p style="margin-top:8px">The little shelf clock stopped at <strong>11:47</strong> too.</p>`,
    "Elias read about time the way other men read about the sea."),
  window: () => readingPanel("The window", `
    <p>Rain on the glass, lamplight on the wet street, and your own reflection
    looking back like it knows something. The latch is painted shut — Elias
    trusted locks, not windows.</p>`,
    "The street is right there. The door is the only honest way out."),
  lamp: () => readingPanel("The oil lamp", `
    <p>Still burning, trimmed and steady. Elias left it lit for whoever
    came next — or for the cat, who has opinions about the dark.</p>`,
    "Warm light, and everything important in the room is inside it."),
  cat: () => readingPanel("The shop cat", `
    <p>Asleep on the rug with one paw over her eyes, in the exact centre
    of the room, as is her right. She has seen the whole night and is
    keeping it to herself.</p>`,
    "She purrs, briefly, without waking. No help at all."),
};

export function panelFor(id, state, api) {
  switch (id) {
    case "sampler": return samplerPanel();
    case "newspaper": return newspaperPanel();
    case "pocketwatch": return pocketWatchPanel();
    case "calendar": return calendarPanel();
    case "drawer": return drawerPanel(state, api);
    case "clock": return clockPanel(state, api);
    case "safe": return safePanel(state, api);
    case "vent": return ventPanel(state, api);
    case "painting": return paintingPanel(state, api);
    case "door": return doorPanel(state, api);
    default: return FLAVOUR[id] ? FLAVOUR[id]() : null;
  }
}

export function itemPanel(itemId, state, api) {
  if (itemId === "ventNote") return ventPanel({ ...state, flags: { ...state.flags, ventOpen: true } }, api);
  const item = ITEMS[itemId];
  return readingPanel(item.name, `<p style="font-size:34px;text-align:center">${item.icon}</p>
    <p style="margin-top:8px;text-align:center">${item.blurb}</p>`,
    itemId === "screwdriver" ? "Four screws somewhere are nervous."
      : itemId === "windingKey" ? "It belongs to the tall clock. Click the clock to use it."
      : "It belongs to the door. Click the door to use it.");
}
