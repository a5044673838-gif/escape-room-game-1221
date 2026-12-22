// Tiny synthesized sound effects. No audio files, no network: every noise is
// a WebAudio oscillator with a short envelope, created on first user gesture.
let ctx = null;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slide = 0) {
  const ac = ensure(); if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

export const sfx = {
  unlockAudio() { ensure(); },
  click() { tone(660, 0.07, 'triangle', 0.08); },
  examine() { tone(420, 0.12, 'sine', 0.09); tone(630, 0.14, 'sine', 0.07, 0.07); },
  find() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, i * 0.09)); },
  dial() { tone(240, 0.06, 'square', 0.045); tone(180, 0.05, 'square', 0.04, 0.045); },
  keypad() { tone(880, 0.09, 'sine', 0.1); },
  wrong() { tone(160, 0.28, 'sawtooth', 0.08, 0, -60); tone(120, 0.3, 'sawtooth', 0.07, 0.12, -40); },
  open() { tone(196, 0.35, 'triangle', 0.12); tone(294, 0.4, 'triangle', 0.11, 0.14); tone(392, 0.5, 'triangle', 0.1, 0.28); },
  lock() { tone(140, 0.12, 'square', 0.09); tone(980, 0.16, 'triangle', 0.1, 0.1); tone(1318, 0.3, 'triangle', 0.09, 0.2); },
  creak() { tone(90, 0.7, 'sawtooth', 0.05, 0, 140); },
  win() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, 'triangle', 0.12, i * 0.14)); },
  lose() { [330, 262, 196, 131].forEach((f, i) => tone(f, 0.5, 'sine', 0.11, i * 0.2)); },
};
