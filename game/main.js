// main.js — bootstrap game: loop render, wiring input, tombol HUD.
import { freshState, applyHotspot, applyInventoryClick } from './scene.js';
import { render } from './render.js';
import {
  hotspotAt, inventoryAt, canvasPos, playTone, setSoundOn, isSoundOn,
} from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const btnRestart = document.getElementById('btnRestart');
const btnSound = document.getElementById('btnSound');

let state = freshState();

function reset() {
  state = freshState();
  playTone('click');
}

btnRestart.addEventListener('click', reset);
btnSound.addEventListener('click', () => {
  setSoundOn(!isSoundOn());
  btnSound.textContent = isSoundOn() ? '♪ Suara: On' : '♪ Suara: Off';
});

canvas.addEventListener('mousemove', (event) => {
  const pos = canvasPos(canvas, event);
  const hit = hotspotAt(pos.x, pos.y);
  state.hovered = hit;
  canvas.style.cursor = hit || inventoryAt(pos.x, pos.y) ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  const pos = canvasPos(canvas, event);
  const item = inventoryAt(pos.x, pos.y);
  if (item) {
    applyInventoryClick(state, item);
    playTone('click');
    return;
  }
  const hit = hotspotAt(pos.x, pos.y);
  if (hit) {
    const wasLit = state.lanternLit;
    const wasOpen = state.chestOpen;
    applyHotspot(state, hit);
    if (state.lanternLit && !wasLit) playTone('light');
    else if (state.chestOpen && !wasOpen) playTone('open');
    else playTone('click');
  }
});

function frame(t) {
  render(ctx, state, t);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
