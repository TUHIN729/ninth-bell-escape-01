// audio.js — synthesised brass, bells and weather. No audio files.
let ctx = null, master = null, muted = false, ambient = null;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}
export function isMuted() { return muted; }

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.25, gain = 0.2, at = 0, slide = 0 } = {}) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + at;
  const osc = c.createOscillator(), g = c.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}
function noise({ dur = 0.2, gain = 0.12, at = 0, freq = 900 } = {}) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + at;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const filter = c.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

export const sfx = {
  click: () => tone(620, { type: 'triangle', dur: 0.07, gain: 0.1 }),
  hover: () => tone(880, { dur: 0.04, gain: 0.025 }),
  pickup: () => { tone(740, { type: 'triangle', dur: 0.14, gain: 0.14 }); tone(1108, { type: 'triangle', dur: 0.2, gain: 0.12, at: 0.07 }); },
  dial: () => { noise({ dur: 0.06, gain: 0.1, freq: 2400 }); tone(340, { type: 'square', dur: 0.05, gain: 0.04 }); },
  keypad: () => tone(1180, { type: 'square', dur: 0.07, gain: 0.05 }),
  wrong: () => { tone(164, { type: 'sawtooth', dur: 0.28, gain: 0.1 }); tone(155, { type: 'sawtooth', dur: 0.32, gain: 0.09, at: 0.05 }); },
  unlock: () => { noise({ dur: 0.12, gain: 0.14, freq: 1600 }); tone(523, { type: 'triangle', dur: 0.3, gain: 0.14, at: 0.05 }); tone(784, { type: 'triangle', dur: 0.42, gain: 0.13, at: 0.16 }); },
  power: () => { tone(90, { type: 'sawtooth', dur: 0.5, gain: 0.07, slide: 160 }); tone(1046, { dur: 0.4, gain: 0.08, at: 0.22 }); },
  bell: (n = 1) => { for (let i = 0; i < n; i++) { tone(392, { dur: 1.6, gain: 0.16, at: i * 0.55 }); tone(587, { dur: 1.1, gain: 0.07, at: i * 0.55 }); tone(1175, { dur: 0.5, gain: 0.04, at: i * 0.55 }); } },
  escape: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.7, gain: 0.15, at: i * 0.14 })),
  flood: () => { noise({ dur: 1.4, gain: 0.2, freq: 420 }); tone(98, { type: 'sawtooth', dur: 1.2, gain: 0.1, slide: -40 }); },
};

export function startAmbient() {
  const c = ensure(); if (!c || ambient) return;
  // Rain and sea: filtered noise breathing on a slow LFO.
  const len = c.sampleRate * 3;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; data[i] = last * 3.2; }
  const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
  const filter = c.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 520;
  const g = c.createGain(); g.gain.value = 0.11;
  const lfo = c.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = c.createGain(); lfoGain.gain.value = 0.05;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start(); lfo.start();
  ambient = { src, lfo };
}
