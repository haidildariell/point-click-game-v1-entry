// input.js — mouse hover/klik di canvas + suara WebAudio (tanpa file eksternal).
import { HOTSPOTS, ITEMS } from './scene.js';

// Posisi slot inventory di canvas (sinkron dengan render.js).
const SLOT_Y = 556 + 66;
const SLOT_X0 = 884 + 52;
const SLOT_STEP = 78;

export function hotspotAt(x, y) {
  for (const hs of HOTSPOTS) {
    const dx = x - hs.x;
    const dy = y - hs.y;
    if (dx * dx + dy * dy <= hs.r * hs.r) return hs.id;
  }
  return null;
}

export function inventoryAt(x, y) {
  if (y < 556 || y > 696 || x < 884 || x > 1256) return null;
  for (let i = 0; i < ITEMS.length; i++) {
    const cx = SLOT_X0 + i * SLOT_STEP;
    if (Math.abs(x - cx) <= 32 && Math.abs(y - SLOT_Y) <= 32) return ITEMS[i].id;
  }
  return null;
}

export function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

// Suara kecil via WebAudio: klik, buka, dan nyala. Tanpa file eksternal.
let audioCtx = null;
let soundOn = true;

export function setSoundOn(on) {
  soundOn = on;
}

export function isSoundOn() {
  return soundOn;
}

function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function playTone(kind) {
  if (!soundOn) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const freqs = { click: [660, 0.07], open: [392, 0.16], light: [523, 0.3] };
  const [freq, dur] = freqs[kind] || freqs.click;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}
