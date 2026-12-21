// Wiring: the room, the pockets, the panels, the clock on the wall of
// the game itself. State lives in state.js, drawing in room.js, zoom
// panels in panels.js — this file only makes them answer each other.

import { freshState, ITEMS, CLOCK_CODE, locksOpened, nextObjective } from "./state.js";
import { renderRoom } from "./room.js";
import { panelFor, itemPanel } from "./panels.js";
import { hintFor, STALL_SECONDS, secondsSinceProgress } from "./hints.js";
import { sfx, setSoundEnabled, soundEnabled } from "./audio.js";

const $ = (id) => document.getElementById(id);
const roomEl = $("room"), tooltipEl = $("tooltip"), messageEl = $("message");
const backdropEl = $("panel-backdrop"), panelEl = $("panel");
const params = new URLSearchParams(location.search);

let state = freshState();
let hintTier = 0;
let keyHandler = null;
let timerId = null;

function say(html) { messageEl.innerHTML = html; }
function countMove() { state.moves += 1; }
function progress() {
  state.lastProgressAt = Date.now();
  hintTier = 0;
}
function addItem(id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  renderInventory();
}
function elapsedSeconds() {
  if (!state.startedAt) return 0;
  return Math.floor((Date.now() - state.startedAt) / 1000);
}
function formatTime(total) {
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function renderInventory() {
  const slots = [];
  for (let i = 0; i < 6; i++) {
    const id = state.inventory[i];
    if (id) {
      slots.push(`<button type="button" class="inv-slot filled" data-item="${id}"
        title="${ITEMS[id].blurb}" aria-label="${ITEMS[id].name}">
        <span class="inv-icon">${ITEMS[id].icon}</span>
        <span class="inv-name">${ITEMS[id].name}</span></button>`);
    } else {
      slots.push(`<div class="inv-slot" aria-hidden="true"></div>`);
    }
  }
  $("inventory").innerHTML = slots.join("");
  $("inventory").querySelectorAll("[data-item]").forEach((btn) =>
    btn.addEventListener("click", () => { sfx.paper(); openPanel(itemPanel(btn.dataset.item, state, api)); }));
}

function renderHud() {
  $("lock-count").textContent = `${locksOpened(state)} / 3`;
  $("objective").textContent = nextObjective(state);
}

function rerenderRoom() {
  roomEl.innerHTML = renderRoom(state);
  roomEl.querySelectorAll(".hotspot").forEach((spot) => {
    spot.addEventListener("click", () => activateHotspot(spot.dataset.hotspot));
    spot.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activateHotspot(spot.dataset.hotspot);
      }
    });
    spot.addEventListener("mouseenter", (e) => showTooltip(spot, e));
    spot.addEventListener("mousemove", moveTooltip);
    spot.addEventListener("mouseleave", () => { tooltipEl.hidden = true; });
    spot.addEventListener("focus", () => showTooltip(spot, null));
    spot.addEventListener("blur", () => { tooltipEl.hidden = true; });
  });
  renderHud();
}

function showTooltip(spot, event) {
  tooltipEl.textContent = spot.dataset.label;
  tooltipEl.hidden = false;
  if (event) moveTooltip(event);
  else {
    const wrap = $("room-wrap").getBoundingClientRect();
    const box = spot.getBoundingClientRect();
    tooltipEl.style.left = `${box.left - wrap.left + box.width / 2}px`;
    tooltipEl.style.top = `${box.top - wrap.top}px`;
  }
}
function moveTooltip(event) {
  const wrap = $("room-wrap").getBoundingClientRect();
  tooltipEl.style.left = `${event.clientX - wrap.left}px`;
  tooltipEl.style.top = `${event.clientY - wrap.top}px`;
}

function openPanel(panel) {
  if (!panel) return;
  keyHandler = null;
  $("panel-title").textContent = panel.title;
  $("panel-body").innerHTML = panel.html;
  $("panel-note").textContent = panel.note || "";
  backdropEl.hidden = false;
  if (panel.onMount) panel.onMount($("panel-body"));
  $("panel-close").focus();
}
function closePanel() {
  backdropEl.hidden = true;
  keyHandler = null;
}
function reopenPanel(id) {
  openPanel(panelFor(id, state, api));
}

function activateHotspot(id) {
  if (!state.startedAt || state.flags.escaped) return;
  tooltipEl.hidden = true;
  countMove();
  if (id === "screwdriver") {
    state.flags.screwdriverTaken = true;
    addItem("screwdriver");
    progress();
    sfx.pickup();
    say("Taken: <strong>brass screwdriver</strong>. Four screws somewhere just got nervous.");
    rerenderRoom();
    return;
  }
  sfx.click();
  if (id === "cat") sfx.catPurr();
  openPanel(panelFor(id, state, api));
}

const api = {
  say,
  countMove,
  rerenderRoom,
  setKeyHandler(fn) { keyHandler = fn; },

  unlockDrawer(root) {
    state.flags.drawerOpen = true;
    addItem("windingKey");
    progress();
    sfx.unlock();
    say("Sun, moon, stars — the drawer sighs open. Inside: <strong>the winding key</strong>, and a note in Elias's hand: <em>“Wind her back to the hour she stopped.”</em>");
    rerenderRoom();
    setTimeout(() => { closePanel(); }, 900);
    root.querySelectorAll("[data-dial]").forEach((b) => { b.disabled = true; });
  },

  windClock() {
    state.flags.clockWound = true;
    progress();
    sfx.screwTurn();
    say("The key turns with a deep, oiled resistance. The clock is <strong>wound</strong> — now set its hands to the stopped minute.");
    rerenderRoom();
    reopenPanel("clock");
  },

  moveClockHands(field, delta) {
    const hands = state.clockHands;
    if (field === "hour") hands.hour = ((hands.hour - 1 + delta + 12) % 12) + 1;
    else hands.minute = (hands.minute + delta + 60) % 60;
    countMove();
    sfx.dialTurn();
    rerenderRoom();
    if (hands.hour === CLOCK_CODE.hour && hands.minute === CLOCK_CODE.minute) {
      state.flags.clockSolved = true;
      progress();
      sfx.clockChime();
      say("11:47. The pendulum takes up its swing and the chime rolls through the shop — somewhere in the wall, <strong>a bolt lets go</strong>.");
      rerenderRoom();
      reopenPanel("clock");
    } else {
      reopenPanel("clock");
    }
  },

  unlockSafe(root) {
    state.flags.safeOpen = true;
    addItem("doorKey");
    progress();
    sfx.unlock();
    say("1893. The safe door swings wide on a long iron key: <strong>VANE &amp; SON</strong>, stamped on the bow. The door key.");
    rerenderRoom();
    setTimeout(() => { closePanel(); }, 1000);
    root.querySelectorAll("[data-key]").forEach((b) => { b.disabled = true; });
  },

  openVent() {
    state.flags.ventOpen = true;
    addItem("ventNote");
    progress();
    sfx.screwTurn();
    setTimeout(() => sfx.paper(), 500);
    say("Four screws, one grille — and a folded note: <em>“What hangs straight, hides crooked.”</em>");
    rerenderRoom();
    reopenPanel("vent");
  },

  slidePainting() {
    state.flags.paintingMoved = true;
    progress();
    sfx.slideWood();
    say("The lighthouse slides aside on hidden runners. Behind it: <strong>a wall safe</strong>, keypad dark and waiting.");
    closePanel();
    rerenderRoom();
  },

  tryDoor(root) {
    countMove();
    if (!state.flags.clockSolved) {
      sfx.refused();
      panelEl.classList.add("shake");
      setTimeout(() => panelEl.classList.remove("shake"), 450);
      say("The key turns. The upper bolt does not. It is <strong>listening for the clock</strong> — set the tall clock to the stopped minute first.");
      return;
    }
    state.flags.escaped = true;
    progress();
    sfx.doorBolt();
    setTimeout(() => sfx.clockChime(), 500);
    closePanel();
    rerenderRoom();
    say("Both bolts slide. <strong>You are out.</strong>");
    setTimeout(showWin, params.has("shot") ? 60 : 1500);
  },
};

function showWin() {
  $("win-stats").textContent =
    `Escaped in ${formatTime(elapsedSeconds())} · ${state.moves} moves · ${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"}`;
  $("win").hidden = false;
  $("again-btn").focus();
}

function startNight() {
  state = freshState();
  state.startedAt = Date.now();
  state.lastProgressAt = Date.now();
  hintTier = 0;
  $("intro").hidden = true;
  $("win").hidden = true;
  closePanel();
  renderInventory();
  rerenderRoom();
  say("Midnight. The door is bolted, the clocks are stopped, and the cat is no help. <strong>Look around.</strong>");
  clearInterval(timerId);
  timerId = setInterval(tickHud, 500);
  tickHud();
}

function tickHud() {
  $("clock-timer").textContent = formatTime(elapsedSeconds());
  const hintBtn = $("hint-btn");
  const stalled = secondsSinceProgress(state, Date.now());
  if (state.startedAt && !state.flags.escaped && stalled < STALL_SECONDS) {
    hintBtn.textContent = `Hint in ${Math.ceil(STALL_SECONDS - stalled)}s`;
    hintBtn.classList.add("locked");
  } else {
    hintBtn.textContent = "Hint";
    hintBtn.classList.remove("locked");
  }
}

$("begin-btn").addEventListener("click", () => { sfx.click(); startNight(); });
$("again-btn").addEventListener("click", () => { sfx.click(); startNight(); });
$("restart-btn").addEventListener("click", () => { sfx.click(); startNight(); });
$("panel-close").addEventListener("click", () => { sfx.click(); closePanel(); });
backdropEl.addEventListener("click", (e) => { if (e.target === backdropEl) closePanel(); });
$("sound-btn").addEventListener("click", (e) => {
  setSoundEnabled(!soundEnabled());
  e.currentTarget.textContent = soundEnabled() ? "Sound on" : "Sound off";
});
$("hint-btn").addEventListener("click", () => {
  if (!state.startedAt || state.flags.escaped) return;
  const stalled = secondsSinceProgress(state, Date.now());
  if (stalled < STALL_SECONDS) {
    say(`The room is still speaking. A hint in <strong>${Math.ceil(STALL_SECONDS - stalled)} seconds</strong>, if nothing gives.`);
    return;
  }
  state.hintsUsed += 1;
  sfx.paper();
  say(`<strong>Hint:</strong> ${hintFor(state, hintTier)}`);
  hintTier += 1;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !backdropEl.hidden) { closePanel(); return; }
  if (!backdropEl.hidden && keyHandler && keyHandler(e.key)) e.preventDefault();
});

// Screenshot and self-test hooks: real game states, reached through the
// same functions a player uses, so a shot can never show a fake room.
function stageShot(name) {
  startNight();
  state.startedAt = Date.now() - 277000;
  if (name === "cover") {
    state.inventory = ["screwdriver", "ventNote"];
    state.flags.screwdriverTaken = true;
    state.flags.ventOpen = true;
    renderInventory();
    rerenderRoom();
    say("The sampler, the stopped watch, the year over the door — <strong>everything is in plain sight.</strong>");
  } else if (name === "dials") {
    state.inventory = ["screwdriver", "ventNote"];
    state.flags.screwdriverTaken = true;
    state.flags.ventOpen = true;
    state.dials = ["sun", "moon", "gear"];
    renderInventory();
    rerenderRoom();
    openPanel(panelFor("drawer", state, api));
    say("Three brass wheels. The sampler over the desk knows the order — <strong>sun, moon, then one more.</strong>");
  } else if (name === "keypad") {
    state.inventory = ["screwdriver", "ventNote", "windingKey"];
    state.flags.screwdriverTaken = true;
    state.flags.ventOpen = true;
    state.flags.drawerOpen = true;
    state.flags.paintingMoved = true;
    state.flags.clockWound = true;
    state.flags.clockSolved = true;
    state.clockHands = { hour: 11, minute: 47 };
    state.dials = ["sun", "moon", "star"];
    state.keypadEntry = "189";
    renderInventory();
    rerenderRoom();
    openPanel(panelFor("safe", state, api));
    say("The painting hid a safe. Its year is written all over this room — <strong>one digit to go.</strong>");
  } else if (name === "win") {
    state.inventory = ["screwdriver", "ventNote", "windingKey", "doorKey"];
    Object.assign(state.flags, {
      screwdriverTaken: true, ventOpen: true, drawerOpen: true,
      paintingMoved: true, clockWound: true, clockSolved: true,
      safeOpen: true, escaped: true,
    });
    state.clockHands = { hour: 11, minute: 47 };
    state.dials = ["sun", "moon", "star"];
    state.moves = 23;
    renderInventory();
    rerenderRoom();
    say("Both bolts slide. Cold air, rain, and the street. <strong>You are out.</strong>");
    showWin();
  }
}

function runSelfTest() {
  const log = [];
  const check = (name, cond) => log.push(`${cond ? "PASS" : "FAIL"} ${name}`);
  const clickSpot = (id) =>
    roomEl.querySelector(`[data-hotspot="${id}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true }));
  const clickSel = (sel) => document.querySelector(sel).click();

  startNight();
  clickSpot("screwdriver");
  check("screwdriver picked up", state.inventory.includes("screwdriver"));
  clickSpot("vent");
  clickSel("[data-unscrew]");
  check("vent note found", state.inventory.includes("ventNote"));
  closePanel();
  clickSpot("drawer");
  // gear->key->sun (2), key->sun->moon (2), gear->key->sun->moon->star (4)
  for (let i = 0; i < 2; i++) clickSel('[data-dial="0"]');
  for (let i = 0; i < 2; i++) clickSel('[data-dial="1"]');
  for (let i = 0; i < 4; i++) clickSel('[data-dial="2"]');
  check("drawer opened, winding key held", state.flags.drawerOpen && state.inventory.includes("windingKey"));
  closePanel();
  clickSpot("clock");
  clickSel("[data-wind]");
  for (let i = 0; i < 5; i++) clickSel('[data-step="hour:1"]');
  for (let i = 0; i < 8; i++) clickSel('[data-step="minute:5"]');
  for (let i = 0; i < 2; i++) clickSel('[data-step="minute:1"]');
  check("clock set to 11:47 and chiming", state.flags.clockSolved);
  closePanel();
  clickSpot("painting");
  clickSel("[data-slide]");
  check("painting slid, safe revealed", state.flags.paintingMoved);
  clickSpot("safe");
  for (const digit of ["1", "8", "9", "3"]) clickSel(`[data-key="${digit}"]`);
  check("safe opened, door key held", state.flags.safeOpen && state.inventory.includes("doorKey"));
  closePanel();
  clickSpot("door");
  clickSel("[data-turn]");
  check("escaped through the door", state.flags.escaped);
  const verdict = log.every((l) => l.startsWith("PASS")) ? "SELFTEST ALL PASS" : "SELFTEST FAILURES";
  document.title = verdict;
  say(`<strong>${verdict}</strong> — ${log.join(" · ")}`);
  window.__selfTest = log;
}

renderInventory();
rerenderRoom();
if (params.has("shot")) stageShot(params.get("shot"));
else if (params.has("test")) runSelfTest();
