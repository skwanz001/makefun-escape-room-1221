// Every sound is synthesized: no audio files, nothing fetched.
// Wood, brass and paper get small, weighted noises; success gets a chime.

let ctx = null;
let enabled = true;
let gestured = false;

// Browsers refuse audio before a real gesture; stay silent (and warning
// free) until the player's first click or keypress anywhere on the page.
window.addEventListener("pointerdown", () => { gestured = true; ensureContext(); }, { once: true });
window.addEventListener("keydown", () => { gestured = true; ensureContext(); }, { once: true });

function ensureContext() {
  if (!gestured) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setSoundEnabled(on) {
  enabled = on;
  if (on) ensureContext();
}
export function soundEnabled() { return enabled; }

function tone(freq, { type = "sine", dur = 0.18, gain = 0.12, delay = 0, slideTo = null } = {}) {
  if (!enabled) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.09, gain = 0.1, delay = 0, lowpass = 900 } = {}) {
  if (!enabled) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const frames = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  hoverTick() { tone(1400, { type: "triangle", dur: 0.03, gain: 0.015 }); },
  click() { noiseBurst({ dur: 0.05, gain: 0.08, lowpass: 2400 }); tone(620, { type: "triangle", dur: 0.06, gain: 0.05 }); },
  paper() { noiseBurst({ dur: 0.22, gain: 0.06, lowpass: 3200 }); },
  pickup() { tone(880, { dur: 0.12, gain: 0.08 }); tone(1318, { dur: 0.16, gain: 0.07, delay: 0.07 }); },
  dialTurn() { noiseBurst({ dur: 0.06, gain: 0.12, lowpass: 1200 }); tone(196, { type: "square", dur: 0.07, gain: 0.04 }); },
  keypadBeep() { tone(1046, { type: "square", dur: 0.07, gain: 0.035 }); },
  refused() { tone(160, { type: "sawtooth", dur: 0.22, gain: 0.06, slideTo: 110 }); },
  screwTurn() {
    for (let i = 0; i < 4; i++) noiseBurst({ dur: 0.05, gain: 0.07, delay: i * 0.11, lowpass: 1800 });
  },
  slideWood() { noiseBurst({ dur: 0.55, gain: 0.1, lowpass: 500 }); },
  unlock() {
    noiseBurst({ dur: 0.08, gain: 0.14, lowpass: 1600 });
    tone(523, { dur: 0.3, gain: 0.09, delay: 0.05 });
    tone(784, { dur: 0.42, gain: 0.09, delay: 0.16 });
  },
  clockChime() {
    // A small tower of bells for the minute the shop stopped.
    [392, 523, 659, 784].forEach((f, i) =>
      tone(f, { dur: 1.1, gain: 0.1, delay: i * 0.34 }));
    tone(196, { dur: 1.6, gain: 0.08, delay: 1.36 });
  },
  doorBolt() {
    noiseBurst({ dur: 0.16, gain: 0.16, lowpass: 700 });
    tone(98, { type: "triangle", dur: 0.5, gain: 0.12, delay: 0.1 });
  },
  catPurr() { tone(58, { type: "sawtooth", dur: 0.7, gain: 0.05 }); },
};
