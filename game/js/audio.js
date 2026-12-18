// Synthesised table sounds: card snaps, chip clicks, ember chimes. No files.
import { G } from './state.js';
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slide = 0) {
  if (G.muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + when;
  const osc = c.createOscillator(), g = c.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination); osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.08, when = 0) {
  if (G.muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + when;
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = c.createBufferSource(); src.buffer = buf;
  const g = c.createGain(); g.gain.value = gain;
  const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1400;
  src.connect(f).connect(g).connect(c.destination); src.start(t);
}
export function playEvent(name) {
  if (name === 'card') { noise(0.09, 0.10); tone(320, 0.07, 'triangle', 0.05); }
  else if (name === 'chip') { tone(1560, 0.06, 'square', 0.04); tone(2090, 0.08, 'square', 0.035, 0.05); }
  else if (name === 'win-trick') { tone(660, 0.12, 'triangle', 0.10); tone(880, 0.16, 'triangle', 0.10, 0.08); }
  else if (name === 'lose-trick') { tone(330, 0.18, 'triangle', 0.09, 0, -120); }
  else if (name === 'exact') { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, i * 0.09)); noise(0.3, 0.05, 0.1); }
  else if (name === 'miss') { tone(220, 0.3, 'sawtooth', 0.06, 0, -90); }
  else if (name === 'win') { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.34, 'triangle', 0.12, i * 0.12)); }
  else if (name === 'loss') { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.11, i * 0.16)); }
}
export const unlockAudio = () => ac();

// Ambient ledger-room pad: slow minor arpeggio, starts on first interaction.
let musicTimer = null, step = 0;
const SCALE = [220, 261.63, 329.63, 392, 329.63, 261.63, 246.94, 196];
export function startMusic() {
  if (musicTimer) return;
  musicTimer = setInterval(() => {
    if (G.muted || G.phase === 'title') return;
    tone(SCALE[step % SCALE.length], 1.9, 'sine', 0.028);
    if (step % 4 === 0) tone(SCALE[step % SCALE.length] / 2, 3.4, 'triangle', 0.022);
    step++;
  }, 1150);
}
