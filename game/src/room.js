// The room itself: one frame, drawn as layered SVG so every clue sits in
// plain sight — the sampler's stitched order, the pocket watch's stopped
// minute, the founding year over the door. Hotspots are real focusable
// buttons in the scene, so Tab walks the room the way a mouse does.

import { DIAL_SYMBOLS } from "./state.js";

const glyphOf = (id) => DIAL_SYMBOLS.find((d) => d.id === id).glyph;

function handAngle(value, period) {
  return (value / period) * 360 - 90;
}

function clockFace(cx, cy, r, hour, minute, { roman = false } = {}) {
  const ticks = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = roman && i % 3 === 0 ? r * 0.78 : r * 0.86;
    ticks.push(
      `<line x1="${cx + Math.cos(a) * inner}" y1="${cy + Math.sin(a) * inner}" ` +
      `x2="${cx + Math.cos(a) * r * 0.94}" y2="${cy + Math.sin(a) * r * 0.94}" ` +
      `stroke="#4a2e1b" stroke-width="${i % 3 === 0 ? 2.4 : 1.2}"/>`);
  }
  const numerals = roman
    ? [["XII", 0, -0.66], ["III", 0.68, 0.02], ["VI", 0, 0.72], ["IX", -0.68, 0.02]]
        .map(([t, dx, dy]) =>
          `<text x="${cx + dx * r}" y="${cy + dy * r + 5}" text-anchor="middle" ` +
          `font-size="${r * 0.3}" fill="#4a2e1b" font-family="Georgia, serif">${t}</text>`)
        .join("")
    : "";
  const ha = handAngle(hour % 12 + minute / 60, 12) * Math.PI / 180;
  const ma = handAngle(minute, 60) * Math.PI / 180;
  return `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#f3e7cf" stroke="#8a5f24" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.96}" fill="none" stroke="#c9963c" stroke-width="1"/>
    ${ticks.join("")}${numerals}
    <line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(ha) * r * 0.52}" y2="${cy + Math.sin(ha) * r * 0.52}"
      stroke="#241a12" stroke-width="${Math.max(2.4, r * 0.07)}" stroke-linecap="round"/>
    <line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(ma) * r * 0.8}" y2="${cy + Math.sin(ma) * r * 0.8}"
      stroke="#241a12" stroke-width="${Math.max(1.6, r * 0.045)}" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="${Math.max(2.4, r * 0.07)}" fill="#8a5f24"/>`;
}

function bookshelf() {
  const spineColors = ["#6e2434", "#27544c", "#8a5f24", "#3d4a6b", "#71502c", "#5b2a4a", "#2e5e4e", "#7a3b2e"];
  let books = "";
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (const shelfY of [176, 268, 360]) {
    let x = 44;
    while (x < 158) {
      const w = 9 + rand() * 8;
      const h = 52 + rand() * 22;
      const lean = rand() > 0.86 ? ` transform="rotate(7 ${x} ${shelfY})"` : "";
      books += `<rect x="${x}" y="${shelfY - h}" width="${w}" height="${h}" rx="1.5"
        fill="${spineColors[Math.floor(rand() * spineColors.length)]}"${lean}/>` +
        `<rect x="${x + 2}" y="${shelfY - h + 7}" width="${w - 4}" height="2" fill="#e8bc66" opacity=".65"/>`;
      x += w + 2.5;
    }
    books += `<rect x="36" y="${shelfY}" width="136" height="7" fill="#3a2413"/>`;
  }
  return `
  <g>
    <rect x="28" y="72" width="152" height="416" rx="4" fill="#4a2e1b"/>
    <rect x="36" y="82" width="136" height="398" fill="#2c1a0e"/>
    ${books}
    ${clockFace(104, 128, 30, 11, 47)}
    <rect x="48" y="428" width="112" height="34" rx="3" fill="#38260f"/>
    <text x="104" y="450" text-anchor="middle" font-size="13" letter-spacing="3" fill="#c9963c">HOROLOGY</text>
  </g>`;
}

function windowScene() {
  let rain = "";
  for (let i = 0; i < 26; i++) {
    const x = 232 + (i * 37) % 132;
    const y = 120 + (i * 53) % 210;
    rain += `<line class="rain-line" style="animation-delay:${(i % 9) * 0.13}s"
      x1="${x}" y1="${y}" x2="${x - 5}" y2="${y + 17}" stroke="#bcd6e8" stroke-width="1.6" opacity=".55"/>`;
  }
  return `
  <g>
    <path d="M222 384 L222 168 Q222 74 300 74 Q378 74 378 168 L378 384 Z" fill="url(#nightSky)"/>
    <circle cx="332" cy="128" r="21" fill="#f3e7cf"/>
    <circle cx="324" cy="121" r="18" fill="#16283a" opacity=".35"/>
    <circle cx="262" cy="112" r="1.8" fill="#e8eef4"/><circle cx="296" cy="158" r="1.4" fill="#e8eef4"/>
    <circle cx="248" cy="196" r="1.5" fill="#e8eef4"/><circle cx="352" cy="196" r="1.3" fill="#e8eef4"/>
    <path d="M222 384 L222 330 L262 306 L292 330 L326 300 L378 336 L378 384 Z" fill="#0d1a26"/>
    <rect x="246" y="338" width="9" height="12" fill="#e8bc66" opacity=".9"/>
    <rect x="336" y="344" width="8" height="11" fill="#e8bc66" opacity=".75"/>
    ${rain}
    <path d="M222 384 L222 168 Q222 74 300 74 Q378 74 378 168 L378 384" fill="none" stroke="#38260f" stroke-width="11"/>
    <line x1="300" y1="80" x2="300" y2="384" stroke="#38260f" stroke-width="7"/>
    <line x1="224" y1="238" x2="376" y2="238" stroke="#38260f" stroke-width="7"/>
    <path d="M214 70 Q238 210 226 392 L196 392 Q206 220 196 70 Z" fill="#6e2434"/>
    <path d="M386 70 Q362 210 374 392 L404 392 Q394 220 404 70 Z" fill="#6e2434"/>
    <path d="M214 70 Q238 210 226 392" fill="none" stroke="#571b29" stroke-width="5"/>
    <path d="M386 70 Q362 210 374 392" fill="none" stroke="#571b29" stroke-width="5"/>
    <rect x="206" y="384" width="188" height="12" rx="3" fill="#4a2e1b"/>
  </g>`;
}

function grandfatherClock(state) {
  const { hour, minute } = state.clockHands;
  return `
  <g>
    <rect x="412" y="66" width="96" height="434" rx="8" fill="url(#walnut)"/>
    <path d="M406 96 Q460 34 514 96 L514 108 L406 108 Z" fill="#38260f"/>
    <circle cx="460" cy="52" r="9" fill="url(#brass)"/>
    <rect x="424" y="86" width="72" height="104" rx="6" fill="#2c1a0e"/>
    ${clockFace(460, 138, 40, hour, minute, { roman: true })}
    <rect x="430" y="204" width="60" height="212" rx="30" fill="#12211f" stroke="#8a5f24" stroke-width="2.5"/>
    <g class="pendulum">
      <line x1="460" y1="214" x2="460" y2="380" stroke="#c9963c" stroke-width="3"/>
      <circle cx="460" cy="392" r="17" fill="url(#brass)" stroke="#8a5f24" stroke-width="2"/>
      <circle cx="460" cy="392" r="9" fill="none" stroke="#8a5f24" stroke-width="1.6"/>
    </g>
    <rect x="436" y="228" width="9" height="64" rx="4" fill="#8a5f24"/>
    <rect x="475" y="228" width="9" height="64" rx="4" fill="#8a5f24"/>
    <rect x="420" y="428" width="80" height="52" rx="4" fill="#38260f"/>
    <rect x="434" y="442" width="52" height="24" rx="3" fill="none" stroke="#c9963c" stroke-width="1.6"/>
    <text x="460" y="459" text-anchor="middle" font-size="12.5" letter-spacing="2" fill="#e8bc66">VANE</text>
    ${state.flags.clockSolved
      ? `<circle cx="492" cy="96" r="5" fill="#a8e6b0"/><text x="460" y="222" text-anchor="middle" font-size="11" fill="#a8e6b0" letter-spacing="2">TICKING</text>`
      : ""}
  </g>`;
}

function sampler() {
  return `
  <g>
    <rect x="544" y="78" width="182" height="124" rx="4" fill="#38260f"/>
    <rect x="554" y="88" width="162" height="104" fill="#efe0c0"/>
    <rect x="562" y="96" width="146" height="88" fill="none" stroke="#6e2434" stroke-width="1.6" stroke-dasharray="5 4"/>
    <text x="592" y="152" text-anchor="middle" font-size="40" fill="#b5761e">☀</text>
    <text x="635" y="152" text-anchor="middle" font-size="40" fill="#27544c">☾</text>
    <text x="678" y="152" text-anchor="middle" font-size="36" fill="#6e2434">★</text>
    <text x="635" y="176" text-anchor="middle" font-size="9.5" letter-spacing="0.6" fill="#5d4a2a">LIGHT · DARK · STARS</text>
  </g>`;
}

function calendar() {
  let dots = "";
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 7; c++)
      dots += `<circle cx="${756 + c * 11}" cy="${168 + r * 11}" r="2.6" fill="#8a7a5c"/>`;
  return `
  <g>
    <rect x="740" y="90" width="92" height="132" rx="3" fill="#f3e7cf" stroke="#8a7a5c"/>
    <rect x="740" y="90" width="92" height="30" fill="#6e2434"/>
    <text x="786" y="111" text-anchor="middle" font-size="14" letter-spacing="3" fill="#f3e7cf">OCTOBER</text>
    <text x="786" y="150" text-anchor="middle" font-size="30" font-weight="bold" fill="#38260f">1893</text>
    ${dots}
    <circle cx="822" cy="201" r="8" fill="none" stroke="#b03a3a" stroke-width="2.2"/>
  </g>`;
}

function safeAndPainting(state) {
  const safe = `
  <g>
    <rect x="876" y="108" width="128" height="152" rx="8" fill="#2e3a3c" stroke="#141d1e" stroke-width="3"/>
    <rect x="888" y="120" width="104" height="128" rx="6" fill="#3d4c4e" stroke="#6b7a7c" stroke-width="1.6"/>
    <rect x="902" y="132" width="76" height="26" rx="3" fill="#16211c"/>
    <text x="940" y="151" text-anchor="middle" font-family="Courier New, monospace" font-size="17" letter-spacing="4" fill="#a8e6b0">${state.flags.safeOpen ? "OPEN" : "····"}</text>
    ${[0, 1, 2].map((r) => [0, 1, 2].map((c) =>
      `<rect x="${908 + c * 24}" y="${168 + r * 22}" width="17" height="15" rx="2.5" fill="#222e30" stroke="#6b7a7c"/>`).join("")).join("")}
    <circle cx="940" cy="244" r="0" fill="none"/>
    <text x="940" y="122" text-anchor="middle" font-size="0" fill="none"></text>
  </g>`;
  const painting = `
  <g class="painting">
    <rect x="850" y="88" width="180" height="192" rx="4" fill="url(#brass)"/>
    <rect x="862" y="100" width="156" height="168" fill="#1d3a4a"/>
    <circle cx="972" cy="140" r="17" fill="#f3e7cf"/>
    <path d="M862 268 L862 214 Q916 178 962 206 Q996 188 1018 210 L1018 268 Z" fill="#27544c"/>
    <path d="M862 268 L862 240 Q940 216 1018 244 L1018 268 Z" fill="#173f3a"/>
    <path d="M896 214 L904 168 L916 168 L922 214 Z" fill="#e8dcc0"/>
    <path d="M896 196 L920 196 L922 214 L894 214 Z" fill="#6e2434"/>
    <path d="M904 168 L946 150 L946 176 Z" fill="#f3e7cf" opacity=".28"/>
    <circle cx="910" cy="162" r="5" fill="#e8bc66"/>
    <rect x="862" y="100" width="156" height="168" fill="none" stroke="#38260f" stroke-width="2"/>
  </g>`;
  return safe + painting;
}

function desk(state) {
  const dials = state.dials.map((id, i) => `
    <circle cx="${648 + i * 44}" cy="452" r="16" fill="#38260f" stroke="#c9963c" stroke-width="2.2"/>
    <text x="${648 + i * 44}" y="461" text-anchor="middle" font-size="19" fill="#e8bc66">${glyphOf(id)}</text>`).join("");
  const screwdriver = state.flags.screwdriverTaken ? "" : `
    <g transform="rotate(-24 782 384)">
      <rect x="752" y="379" width="34" height="9" rx="4" fill="#8a5f24"/>
      <rect x="786" y="381.5" width="30" height="4" fill="#b9c2c6"/>
      <path d="M816 381.5 L826 383.5 L816 385.5 Z" fill="#8f9aa0"/>
    </g>`;
  return `
  <g>
    <ellipse cx="600" cy="330" rx="150" ry="105" fill="url(#lampGlow)" class="lamp-glow"/>
    <rect x="516" y="398" width="330" height="16" rx="3" fill="#5d3a1e"/>
    <rect x="528" y="414" width="306" height="118" fill="url(#walnut)"/>
    <rect x="528" y="414" width="86" height="118" fill="#3a2413"/>
    <rect x="748" y="414" width="86" height="118" fill="#3a2413"/>
    ${[0, 1, 2].map((i) => `
      <rect x="540" y="${426 + i * 36}" width="62" height="26" rx="2" fill="none" stroke="#6b4c26" stroke-width="1.6"/>
      <circle cx="571" cy="${439 + i * 36}" r="4" fill="url(#brass)"/>
      <rect x="760" y="${426 + i * 36}" width="62" height="26" rx="2" fill="none" stroke="#6b4c26" stroke-width="1.6"/>
      <circle cx="791" cy="${439 + i * 36}" r="4" fill="url(#brass)"/>`).join("")}
    <g class="drawer-front">
      <rect x="622" y="422" width="118" height="60" rx="4" fill="#4a2e1b" stroke="#c9963c" stroke-width="1.8"/>
      ${dials}
      <text x="681" y="478" text-anchor="middle" font-size="9.5" letter-spacing="2.4" fill="#c9963c">${state.flags.drawerOpen ? "OPEN" : "THREE DIALS"}</text>
    </g>
    <g>
      <path d="M566 398 L578 348 L590 398 Z" fill="#38260f"/>
      <path d="M548 352 L578 306 L608 352 Z" fill="#27544c"/>
      <path d="M548 352 L608 352 L600 364 L556 364 Z" fill="#1d4038"/>
      <circle cx="578" cy="356" r="10" fill="#ffd98a"/>
      <ellipse cx="578" cy="398" rx="26" ry="6" fill="#38260f"/>
    </g>
    <g transform="rotate(-4 664 384)">
      <rect x="612" y="366" width="92" height="34" rx="2" fill="#efe0c0"/>
      <text x="658" y="381" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#38260f">THE EVENING POST</text>
      <line x1="620" y1="388" x2="696" y2="388" stroke="#8a7a5c" stroke-width="2"/>
      <line x1="620" y1="394" x2="682" y2="394" stroke="#8a7a5c" stroke-width="2"/>
    </g>
    <g>
      <path d="M724 362 Q736 344 752 356" fill="none" stroke="#c9963c" stroke-width="2.4"/>
      ${clockFace(728, 380, 19, 11, 47)}
    </g>
    ${screwdriver}
    <circle cx="812" cy="388" r="11" fill="none" stroke="#8a5f24" stroke-width="4" stroke-dasharray="4 3"/>
    <circle cx="640" cy="392" r="8" fill="none" stroke="#8a5f24" stroke-width="3.4" stroke-dasharray="3.4 2.6"/>
  </g>`;
}

function vent(state) {
  const inner = state.flags.ventOpen
    ? `<rect x="884" y="406" width="64" height="44" fill="#0a1412"/>
       <rect x="896" y="424" width="34" height="22" rx="2" fill="#efe0c0" transform="rotate(-6 913 435)"/>`
    : [0, 1, 2, 3].map((i) =>
        `<rect x="888" y="${412 + i * 10}" width="56" height="5" rx="2" fill="#222e30"/>`).join("");
  return `
  <g>
    <rect x="876" y="398" width="80" height="60" rx="4" fill="#3d4c4e" stroke="#222e30" stroke-width="2"/>
    ${inner}
    ${[[884, 406], [948, 406], [884, 450], [948, 450]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="3.4" fill="#b9c2c6"/><line x1="${x - 2.4}" y1="${y}" x2="${x + 2.4}" y2="${y}" stroke="#5d6a6e" stroke-width="1.4"/>`).join("")}
  </g>`;
}

function door(state) {
  const bolt = (y, lit, label) => `
    <circle cx="1046" cy="${y}" r="7" fill="${lit ? "#a8e6b0" : "#5d2a2a"}" stroke="#38260f" stroke-width="2"/>
    <text x="1046" y="${y + 24}" text-anchor="middle" font-size="9" letter-spacing="1.4" fill="#cdbb96">${label}</text>`;
  return `
  <g>
    <rect x="1056" y="66" width="182" height="458" rx="6" fill="#2c1a0e"/>
    <rect x="1066" y="76" width="162" height="42" fill="#16283a"/>
    <text x="1147" y="103" text-anchor="middle" font-size="12.5" letter-spacing="1.4" fill="#e8bc66">VANE &amp; SON · EST. 1893</text>
    ${state.flags.escaped ? `<rect x="1078" y="126" width="138" height="392" fill="#cfe0ea"/>
      <path d="M1078 518 L1078 420 L1140 386 L1216 430 L1216 518 Z" fill="#5d7183"/>
      <circle cx="1188" cy="176" r="17" fill="#f3e7cf"/>` : ""}
    <g class="door-leaf">
      <rect x="1078" y="126" width="138" height="392" rx="4" fill="url(#walnut)"/>
      ${[148, 282, 400].map((y) =>
        `<rect x="1096" y="${y}" width="102" height="104" rx="4" fill="none" stroke="#2c1a0e" stroke-width="4"/>
         <rect x="1104" y="${y + 8}" width="86" height="88" rx="3" fill="none" stroke="#6b4c26" stroke-width="1.8"/>`).join("")}
      <circle cx="1192" cy="338" r="13" fill="url(#brass)" stroke="#38260f" stroke-width="2"/>
      <rect x="1184" y="356" width="16" height="30" rx="4" fill="#38260f" stroke="#c9963c"/>
      <circle cx="1192" cy="366" r="4" fill="#0b141c"/>
      <path d="M1192 368 L1188 380 L1196 380 Z" fill="#0b141c"/>
    </g>
    ${bolt(300, state.inventory.includes("doorKey"), "KEY")}
    ${bolt(372, state.flags.clockSolved, "CLOCK")}
  </g>`;
}

function floorAndCat() {
  let planks = "";
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 150;
    planks += `<line x1="${x}" y1="524" x2="${x - 90}" y2="660" stroke="#2c1a0e" stroke-width="2.4" opacity=".7"/>`;
  }
  return `
  <g>
    <rect x="0" y="524" width="1280" height="136" fill="url(#floorWood)"/>
    ${planks}
    <line x1="0" y1="560" x2="1280" y2="560" stroke="#2c1a0e" stroke-width="1.6" opacity=".5"/>
    <line x1="0" y1="606" x2="1280" y2="606" stroke="#2c1a0e" stroke-width="1.6" opacity=".5"/>
    <path d="M420 660 L520 548 L880 548 L1010 660 Z" fill="#6e2434"/>
    <path d="M452 660 L540 562 L862 562 L972 660 Z" fill="none" stroke="#c9963c" stroke-width="2.4"/>
    <path d="M520 660 L592 580 L816 580 L900 660 Z" fill="none" stroke="#8a3a4a" stroke-width="2"/>
    <g>
      <ellipse cx="700" cy="630" rx="58" ry="24" fill="#3a3f4a"/>
      <circle cx="656" cy="618" r="21" fill="#454b58"/>
      <path d="M642 604 L638 588 L652 598 Z" fill="#454b58"/>
      <path d="M664 600 L668 584 L676 600 Z" fill="#454b58"/>
      <path d="M644 620 Q652 624 660 620" fill="none" stroke="#14181f" stroke-width="2.2"/>
      <path class="cat-tail" d="M742 648 Q786 640 782 612" fill="none" stroke="#3a3f4a" stroke-width="11" stroke-linecap="round"/>
      <text x="640" y="592" font-size="17" fill="#cdbb96" font-style="italic">z</text>
      <text x="628" y="574" font-size="13" fill="#cdbb96" font-style="italic">z</text>
    </g>
    <g>
      <path d="M986 524 L996 470 L1024 470 L1034 524 Z" fill="#7a3b2e"/>
      ${[-26, -12, 2, 16, 28].map((dx, i) =>
        `<path d="M1010 472 Q${1010 + dx} ${428 - (i % 3) * 12} ${1010 + dx * 1.7} ${404 - (i % 2) * 16}"
          fill="none" stroke="#2e5e4e" stroke-width="5" stroke-linecap="round"/>`).join("")}
    </g>
  </g>`;
}

const HOTSPOTS = [
  { id: "bookshelf", label: "Bookshelf — horology, mostly", x: 24, y: 66, w: 160, h: 426 },
  { id: "window", label: "Window — rain, and the street below", x: 196, y: 64, w: 208, h: 336 },
  { id: "clock", label: "Grandfather clock", x: 404, y: 40, w: 112, h: 466 },
  { id: "sampler", label: "Stitched sampler", x: 540, y: 74, w: 190, h: 132 },
  { id: "calendar", label: "Calendar", x: 736, y: 86, w: 100, h: 140 },
  { id: "drawer", label: "Desk drawer — three symbol dials", x: 616, y: 416, w: 130, h: 72 },
  { id: "newspaper", label: "The Evening Post", x: 614, y: 360, w: 104, h: 44 },
  { id: "pocketwatch", label: "Pocket watch", x: 700, y: 348, w: 58, h: 58 },
  { id: "lamp", label: "Oil lamp", x: 540, y: 300, w: 76, h: 104 },
  { id: "vent", label: "Wall vent", x: 870, y: 392, w: 92, h: 72 },
  { id: "door", label: "Shop door — two bolts", x: 1050, y: 60, w: 194, h: 464 },
  { id: "cat", label: "The shop cat", x: 612, y: 576, w: 190, h: 86 },
];

export function hotspotList(state) {
  const list = [...HOTSPOTS];
  if (!state.flags.screwdriverTaken)
    list.push({ id: "screwdriver", label: "Brass screwdriver", x: 744, y: 356, w: 92, h: 44 });
  if (state.flags.paintingMoved)
    list.push({ id: "safe", label: "Wall safe — keypad", x: 870, y: 102, w: 140, h: 164 });
  else
    list.push({ id: "painting", label: "Painting — a lighthouse", x: 844, y: 82, w: 192, h: 204 });
  return list;
}

export function renderRoom(state) {
  const classes = [
    state.flags.clockSolved ? "swinging" : "",
    state.flags.paintingMoved ? "painting-moved" : "",
    state.flags.drawerOpen ? "drawer-open" : "",
    state.flags.escaped ? "escaped" : "",
  ].join(" ");
  const hotspots = hotspotList(state).map((h) => `
    <g class="hotspot" data-hotspot="${h.id}" data-label="${h.label}"
       tabindex="0" role="button" aria-label="${h.label}">
      <rect class="halo" x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" rx="10"
        fill="rgba(232,188,102,.13)" stroke="#e8bc66" stroke-width="2.2"/>
      <rect x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" fill="transparent"/>
    </g>`).join("");
  return `
  <svg viewBox="0 0 1280 660" class="${classes}" role="img"
       aria-label="A clockmaker's shop at night: bookshelf, rainy window, grandfather clock, desk with a dial-locked drawer, a painting, and a bolted door.">
    <defs>
      <linearGradient id="walnut" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#5d3a1e"/><stop offset="1" stop-color="#3a2413"/>
      </linearGradient>
      <linearGradient id="floorWood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#4a2e1b"/><stop offset="1" stop-color="#2c1a0e"/>
      </linearGradient>
      <radialGradient id="brass" cx=".35" cy=".3" r=".9">
        <stop offset="0" stop-color="#e8bc66"/><stop offset="1" stop-color="#8a5f24"/>
      </radialGradient>
      <radialGradient id="lampGlow" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#ffd98a" stop-opacity=".5"/>
        <stop offset="1" stop-color="#ffd98a" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#16283a"/><stop offset="1" stop-color="#0d1a26"/>
      </linearGradient>
      <pattern id="damask" width="56" height="56" patternUnits="userSpaceOnUse">
        <path d="M28 6 L40 28 L28 50 L16 28 Z" fill="none" stroke="#1f5049" stroke-width="1.6"/>
        <circle cx="28" cy="28" r="3" fill="#1f5049"/>
        <circle cx="0" cy="0" r="2.4" fill="#1f5049"/><circle cx="56" cy="0" r="2.4" fill="#1f5049"/>
        <circle cx="0" cy="56" r="2.4" fill="#1f5049"/><circle cx="56" cy="56" r="2.4" fill="#1f5049"/>
      </pattern>
    </defs>
    <rect x="0" y="0" width="1280" height="524" fill="#173f3a"/>
    <rect x="0" y="0" width="1280" height="524" fill="url(#damask)"/>
    <rect x="0" y="0" width="1280" height="26" fill="#0e2b28"/>
    <rect x="0" y="26" width="1280" height="5" fill="#c9963c" opacity=".55"/>
    <rect x="0" y="468" width="1280" height="56" fill="#38260f"/>
    <rect x="0" y="468" width="1280" height="6" fill="#5d3a1e"/>
    ${[70, 300, 560, 820, 1080].map((x) =>
      `<rect x="${x}" y="480" width="150" height="34" rx="3" fill="none" stroke="#5d3a1e" stroke-width="2"/>`).join("")}
    ${bookshelf()}
    ${windowScene()}
    ${grandfatherClock(state)}
    ${sampler()}
    ${calendar()}
    ${safeAndPainting(state)}
    ${desk(state)}
    ${vent(state)}
    ${door(state)}
    ${floorAndCat()}
    <rect x="0" y="0" width="1280" height="660" fill="none" stroke="#0b141c" stroke-width="2"/>
    ${hotspots}
  </svg>`;
}

export { clockFace };
