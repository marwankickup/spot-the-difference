// audio.js — tiny WebAudio synth for Double Take. No files, no network:
// every sound is a few oscillators shaped on the fly.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playFound(streak) {
  const base = 520 + Math.min(streak, 8) * 45;
  tone(base, 0, 0.14, 'triangle', 0.2);
  tone(base * 1.5, 0.07, 0.18, 'triangle', 0.18);
}

export function playMiss() {
  tone(160, 0, 0.16, 'sawtooth', 0.07);
  tone(120, 0.05, 0.2, 'sawtooth', 0.06);
}

export function playHint() {
  tone(880, 0, 0.12, 'sine', 0.12);
  tone(1174, 0.09, 0.16, 'sine', 0.12);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.24, 'triangle', 0.18));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.14, 0.22, 'triangle', 0.14));
}

export function playTick() {
  tone(990, 0, 0.05, 'square', 0.05);
}
