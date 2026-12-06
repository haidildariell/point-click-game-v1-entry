// render.js — melukis seluruh adegan di canvas 2D, tanpa gambar luar.
// Semua bentuk digambar prosedural: gradien langit, laut, kayu, dan karakter Maren.

import { CANVAS_W, CANVAS_H, HOTSPOTS, ITEMS } from './scene.js';

const DIALOG = { x: 24, y: 556, w: 836, h: 140 };
const INVENTORY = { x: 884, y: 556, w: 372, h: 140 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function woodPlank(ctx, x, y, w, h, base, dark) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + h * 0.35);
  ctx.bezierCurveTo(x + w * 0.4, y + h * 0.28, x + w * 0.6, y + h * 0.45, x + w - 6, y + h * 0.38);
  ctx.moveTo(x + 8, y + h * 0.7);
  ctx.bezierCurveTo(x + w * 0.35, y + h * 0.62, x + w * 0.65, y + h * 0.78, x + w - 8, y + h * 0.68);
  ctx.stroke();
}

// Langit senja + laut + tebing di dalam jendela bundar.
function drawWindowView(ctx, cx, cy, r, t) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#2b1a4e');
  sky.addColorStop(0.35, '#7a2e5d');
  sky.addColorStop(0.62, '#e2603f');
  sky.addColorStop(0.8, '#f5a54a');
  sky.addColorStop(1, '#ffd98a');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Matahari terbenam.
  const sunY = cy + r * 0.28;
  const sun = ctx.createRadialGradient(cx, sunY, 4, cx, sunY, 64);
  sun.addColorStop(0, 'rgba(255,244,190,1)');
  sun.addColorStop(0.4, 'rgba(255,190,90,0.9)');
  sun.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(cx, sunY, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(cx, sunY, 26, 0, Math.PI * 2);
  ctx.fill();

  // Laut.
  const sea = ctx.createLinearGradient(0, sunY, 0, cy + r);
  sea.addColorStop(0, '#c96a3f');
  sea.addColorStop(0.5, '#5d2a52');
  sea.addColorStop(1, '#241536');
  ctx.fillStyle = sea;
  ctx.fillRect(cx - r, sunY, r * 2, cy + r - sunY);
  ctx.strokeStyle = 'rgba(255,220,150,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const wy = sunY + 14 + i * 16;
    const wob = Math.sin(t / 700 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(cx - 70 + wob, wy);
    ctx.lineTo(cx + 70 + wob, wy);
    ctx.stroke();
  }

  // Tebing di kiri bawah jendela.
  ctx.fillStyle = '#1c1026';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r);
  ctx.lineTo(cx - r, cy + r * 0.45);
  ctx.lineTo(cx - r * 0.45, cy + r * 0.75);
  ctx.lineTo(cx - r * 0.2, cy + r);
  ctx.closePath();
  ctx.fill();
  // Kapal kecil di kejauhan.
  ctx.fillStyle = '#120a1e';
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.25, sunY + 26);
  ctx.lineTo(cx + r * 0.55, sunY + 26);
  ctx.lineTo(cx + r * 0.48, sunY + 36);
  ctx.lineTo(cx + r * 0.32, sunY + 36);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx + r * 0.38, sunY + 6, 3, 20);

  ctx.restore();

  // Bingkai jendela + jeruji.
  ctx.strokeStyle = '#4a2c14';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#3a2210';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
}

// Penjaga mercusuar Maren: jubah biru tua, syal merah, rambut pirang.
function drawKeeper(ctx, x, y, t) {
  const sway = Math.sin(t / 900) * 2;
  ctx.save();
  ctx.translate(x + sway, y);

  // Jubah.
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.moveTo(-34, 96);
  ctx.quadraticCurveTo(-40, 10, -20, -18);
  ctx.lineTo(20, -18);
  ctx.quadraticCurveTo(40, 10, 34, 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#24405e';
  ctx.beginPath();
  ctx.moveTo(-34, 96);
  ctx.lineTo(34, 96);
  ctx.lineTo(30, 78);
  ctx.lineTo(-30, 78);
  ctx.closePath();
  ctx.fill();

  // Syal merah.
  ctx.fillStyle = '#a33327';
  ctx.fillRect(-22, -16, 44, 12);
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(30, 26);
  ctx.lineTo(20, 28);
  ctx.lineTo(8, -4);
  ctx.closePath();
  ctx.fill();

  // Kepala + rambut.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(0, -38, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(0, -42, 18, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-18, -44, 7, 30);
  ctx.fillRect(11, -44, 7, 30);

  // Lengan memegang lentera kecil.
  ctx.strokeStyle = '#2e4a6b';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, 6);
  ctx.lineTo(26, 26);
  ctx.stroke();
  ctx.fillStyle = '#f5c04a';
  ctx.beginPath();
  ctx.arc(30, 30, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTelescope(ctx, x, y, hovered, t) {
  ctx.save();
  ctx.translate(x, y);
  // Tripod.
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(-34, 92);
  ctx.moveTo(0, 10);
  ctx.lineTo(34, 92);
  ctx.moveTo(0, 10);
  ctx.lineTo(0, 94);
  ctx.stroke();
  // Tabung kuningan.
  ctx.rotate(-0.5);
  const brass = ctx.createLinearGradient(0, -16, 0, 16);
  brass.addColorStop(0, '#f2d06b');
  brass.addColorStop(0.5, '#b98a2e');
  brass.addColorStop(1, '#7a5a18');
  ctx.fillStyle = brass;
  roundRect(ctx, -78, -15, 150, 30, 14);
  ctx.fill();
  ctx.fillStyle = '#3a2a10';
  ctx.beginPath();
  ctx.arc(-78, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9fd8ef';
  ctx.beginPath();
  ctx.arc(-78, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4d15';
  ctx.fillRect(58, -19, 16, 38);
  ctx.restore();
  if (hovered) drawGlow(ctx, x, y, 95, 'rgba(242,208,107,0.35)');
}

function drawChest(ctx, x, y, open, hovered) {
  ctx.save();
  ctx.translate(x, y);
  if (hovered) drawGlow(ctx, 0, 0, 110, 'rgba(210,150,60,0.35)');
  // Badan peti.
  ctx.fillStyle = '#6b4423';
  roundRect(ctx, -88, -18, 176, 84, 10);
  ctx.fill();
  ctx.fillStyle = '#7d5230';
  ctx.fillRect(-88, -18, 176, 20);
  ctx.strokeStyle = '#3a2210';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-58, -18);
  ctx.lineTo(-58, 66);
  ctx.moveTo(58, -18);
  ctx.lineTo(58, 66);
  ctx.stroke();
  // Tutup.
  ctx.fillStyle = open ? '#8a5f36' : '#5d3a1a';
  ctx.beginPath();
  if (open) {
    ctx.moveTo(-88, -18);
    ctx.lineTo(-108, -78);
    ctx.lineTo(68, -78);
    ctx.lineTo(88, -18);
  } else {
    ctx.moveTo(-88, -18);
    ctx.quadraticCurveTo(0, -72, 88, -18);
  }
  ctx.closePath();
  ctx.fill();
  // Isi saat terbuka: sumbu + catatan.
  if (open) {
    ctx.fillStyle = '#e8d9a8';
    ctx.fillRect(-52, -66, 44, 34);
    ctx.strokeStyle = '#8a7a4a';
    ctx.lineWidth = 2;
    ctx.strokeRect(-52, -66, 44, 34);
    ctx.beginPath();
    ctx.moveTo(-46, -56);
    ctx.lineTo(-14, -56);
    ctx.moveTo(-46, -46);
    ctx.lineTo(-20, -46);
    ctx.stroke();
    ctx.strokeStyle = '#f5e6b8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(30, -70);
    ctx.quadraticCurveTo(44, -40, 34, -20);
    ctx.stroke();
  }
  // Gembok.
  if (!open) {
    ctx.fillStyle = '#c9a227';
    roundRect(ctx, -16, -34, 32, 26, 5);
    ctx.fill();
    ctx.strokeStyle = '#8a6d1a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -34, 10, Math.PI, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLantern(ctx, x, y, lit, won, t) {
  ctx.save();
  ctx.translate(x, y);
  // Rantai.
  ctx.strokeStyle = '#4a3420';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -95);
  ctx.lineTo(0, -52);
  ctx.stroke();
  const flick = lit ? 0.75 + Math.sin(t / 130) * 0.12 + Math.sin(t / 47) * 0.08 : 0;
  if (lit) {
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, won ? 320 : 190);
    glow.addColorStop(0, `rgba(255,214,110,${0.55 * flick + 0.25})`);
    glow.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, won ? 320 : 190, 0, Math.PI * 2);
    ctx.fill();
  }
  // Badan lentera.
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(-34, -52, 68, 12);
  ctx.fillRect(-34, 44, 68, 12);
  // Kaca: hangat samar saat mati supaya bentuk lentera tetap terbaca.
  ctx.fillStyle = lit ? '#ffe9a0' : 'rgba(214,164,90,0.45)';
  ctx.fillRect(-28, -40, 56, 84);
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 4;
  ctx.strokeRect(-34, -52, 68, 108);
  ctx.beginPath();
  ctx.moveTo(-28, -40);
  ctx.lineTo(28, 44);
  ctx.moveTo(28, -40);
  ctx.lineTo(-28, 44);
  ctx.stroke();
  // Api.
  if (lit) {
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.quadraticCurveTo(-13, 8, 0, -16);
    ctx.quadraticCurveTo(13, 8, 0, 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a0';
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.quadraticCurveTo(-7, 12, 0, -4);
    ctx.quadraticCurveTo(7, 12, 0, 30);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawGlow(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,150,0.9)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.arc(x, y, r - 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawDialog(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,10,6,0.88)';
  roundRect(ctx, DIALOG.x, DIALOG.y, DIALOG.w, DIALOG.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#b98a3e';
  ctx.lineWidth = 2;
  roundRect(ctx, DIALOG.x, DIALOG.y, DIALOG.w, DIALOG.h, 12);
  ctx.stroke();
  ctx.fillStyle = '#f5d98a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(state.speaker, DIALOG.x + 20, DIALOG.y + 30);
  ctx.fillStyle = '#f2e8d0';
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue, DIALOG.w - 40);
  lines.slice(0, 4).forEach((ln, i) => {
    ctx.fillText(ln, DIALOG.x + 20, DIALOG.y + 60 + i * 26);
  });
  ctx.restore();
}

function drawItemIcon(ctx, item, cx, cy, selected) {
  ctx.save();
  ctx.translate(cx, cy);
  if (item.shape === 'key') {
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-8, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 8);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 8);
    ctx.stroke();
  } else {
    ctx.fillStyle = item.color;
    roundRect(ctx, -14, -12, 28, 26, 4);
    ctx.fill();
    ctx.fillStyle = '#4a7a3a';
    ctx.fillRect(-14, -16, 28, 6);
    ctx.strokeStyle = '#2c4a22';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(22, -14);
    ctx.stroke();
  }
  ctx.restore();
  if (selected) {
    ctx.save();
    ctx.strokeStyle = '#ffe9a0';
    ctx.lineWidth = 3;
    roundRect(ctx, cx - 26, cy - 26, 52, 52, 8);
    ctx.stroke();
    ctx.restore();
  }
}

function drawInventory(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,10,6,0.88)';
  roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#b98a3e';
  ctx.lineWidth = 2;
  roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h, 12);
  ctx.stroke();
  ctx.fillStyle = '#f5d98a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('INVENTORY', INVENTORY.x + 16, INVENTORY.y + 26);
  ITEMS.forEach((item, i) => {
    const cx = INVENTORY.x + 52 + i * 78;
    const cy = INVENTORY.y + 66;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    roundRect(ctx, cx - 30, cy - 30, 60, 60, 8);
    ctx.fill();
    drawItemIcon(ctx, item, cx, cy, state.selectedItem === item.id);
    // Nama item dua baris supaya tidak bertumpuk antar slot.
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    const nameWords = item.name.split(' ');
    ctx.fillText(nameWords[0], cx, cy + 44);
    if (nameWords[1]) ctx.fillText(nameWords.slice(1).join(' '), cx, cy + 60);
    ctx.textAlign = 'left';
  });
  // Petunjuk singkat di baris judul (kanan), supaya tidak bentrok label item.
  ctx.fillStyle = '#c9b98a';
  ctx.font = 'italic 12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('klik item = pilih', INVENTORY.x + INVENTORY.w - 14, INVENTORY.y + 26);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawHud(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,10,6,0.72)';
  ctx.fillRect(0, 0, CANVAS_W, 46);
  ctx.fillStyle = '#f5d98a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('The Last Lighthouse Keeper', 24, 30);
  ctx.fillStyle = '#d8c49a';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Klik teleskop, peti, dan lentera — nyalakan cahaya sebelum badai tiba.', CANVAS_W / 2 + 60, 29);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawWinBanner(ctx, t) {
  const pulse = 0.85 + Math.sin(t / 400) * 0.15;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = 'rgba(20,12,4,0.55)';
  roundRect(ctx, 340, 210, 600, 84, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd66a';
  ctx.lineWidth = 2;
  roundRect(ctx, 340, 210, 600, 84, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a0';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CAHAYA MENYALA', 640, 250);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('Maren menjaga laut satu malam lagi.', 640, 280);
  ctx.restore();
}

export function render(ctx, state, t) {
  // Dinding kayu interior.
  ctx.fillStyle = '#4a2c17';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  for (let i = 0; i < 8; i++) {
    woodPlank(ctx, i * 160, 0, 160, 556, i % 2 ? '#54331b' : '#4a2c17', '#33200f');
  }
  // Lantai.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(0, 500, CANVAS_W, 56);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let x = 0; x < CANVAS_W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 500);
    ctx.lineTo(x - 20, 556);
    ctx.stroke();
  }
  // Jendela bundar kiri: pemandangan senja.
  drawWindowView(ctx, 430, 250, 150, t);
  // Jendela kecil kanan.
  drawWindowView(ctx, 1080, 210, 88, t);

  // Lentera gantung di tengah atas.
  drawLantern(ctx, 640, 185, state.lanternLit, state.won, t);
  // Teleskop kiri, peti kanan.
  drawTelescope(ctx, 205, 330, state.hovered === 'telescope', t);
  drawChest(ctx, 1020, 470, state.chestOpen, state.hovered === 'chest');
  if (state.hovered === 'lantern') drawGlow(ctx, 640, 185, 100, 'rgba(255,220,120,0.35)');

  // Penjaga Maren di tengah adegan.
  drawKeeper(ctx, 640, 380, t);

  // Label hotspot saat hover.
  if (state.hovered) {
    const hs = HOTSPOTS.find((h) => h.id === state.hovered);
    if (hs) {
      ctx.save();
      ctx.font = 'bold 16px Georgia, serif';
      const w = ctx.measureText(hs.label).width + 28;
      ctx.fillStyle = 'rgba(16,10,6,0.9)';
      roundRect(ctx, hs.x - w / 2, hs.y - hs.r - 40, w, 30, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9a0';
      ctx.textAlign = 'center';
      ctx.fillText(hs.label, hs.x, hs.y - hs.r - 18);
      ctx.restore();
    }
  }

  if (state.won) drawWinBanner(ctx, t);

  drawHud(ctx, state);
  drawDialog(ctx, state);
  drawInventory(ctx, state);
}
