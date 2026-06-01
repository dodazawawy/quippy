import { getSettings } from "./audioSettings";

let _ctx = null;

function ctx() {
  if (typeof window === "undefined") return null;
  if (!_ctx) _ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (_ctx.state === "suspended") _ctx.resume();
  return _ctx;
}

function sfxGain(base) {
  const { sfxVol, muted } = getSettings();
  return muted ? 0 : base * sfxVol;
}

export function playClick() {
  try {
    const c = ctx(); if (!c) return;
    const g = sfxGain(0.14); if (!g) return;
    const osc = c.createOscillator(), gain = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(560, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, c.currentTime + 0.06);
    gain.gain.setValueAtTime(g, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.06);
    osc.connect(gain); gain.connect(c.destination);
    osc.start(); osc.stop(c.currentTime + 0.07);
  } catch {}
}

export function playTick(urgent = false) {
  try {
    const c = ctx(); if (!c) return;
    const g = sfxGain(urgent ? 0.18 : 0.1); if (!g) return;
    const osc = c.createOscillator(), gain = c.createGain();
    osc.type = "sine";
    osc.frequency.value = urgent ? 1100 : 880;
    gain.gain.setValueAtTime(g, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08);
    osc.connect(gain); gain.connect(c.destination);
    osc.start(); osc.stop(c.currentTime + 0.1);
  } catch {}
}

export function playCountdown(n) {
  try {
    const c = ctx(); if (!c) return;
    const g = sfxGain(0.07); if (!g) return;
    const freq = n === 1 ? 1000 : n === 2 ? 800 : 640;
    const osc = c.createOscillator(), gain = c.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(g, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.28);
    osc.connect(gain); gain.connect(c.destination);
    osc.start(); osc.stop(c.currentTime + 0.3);
  } catch {}
}

export function playGameStart() {
  try {
    const c = ctx(); if (!c) return;
    const g = sfxGain(0.18); if (!g) return;
    [[0, 440], [0.1, 550], [0.2, 660], [0.32, 880]].forEach(([t, freq]) => {
      const osc = c.createOscillator(), gain = c.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const s = c.currentTime + t;
      gain.gain.setValueAtTime(g, s);
      gain.gain.exponentialRampToValueAtTime(0.001, s + 0.3);
      osc.connect(gain); gain.connect(c.destination);
      osc.start(s); osc.stop(s + 0.35);
    });
  } catch {}
}
