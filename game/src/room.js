// Drawing the one room: stone wall, arched window, fireplace, bookshelf,
// grandfather clock, painting (with the symbol clue in plain sight), desk,
// rug, and the heavy door with its three labelled locks. Pure canvas shapes,
// no images. Coordinates are in the 1280x720 logical space.
export const SYMBOLS = ['moon', 'star', 'wave', 'flame'];

export function drawSymbol(g, name, x, y, s, color) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = color; g.strokeStyle = color; g.lineWidth = 3; g.lineCap = 'round';
  if (name === 'moon') {
    g.beginPath(); g.arc(0, 0, 13, Math.PI * 0.35, Math.PI * 1.65); g.arc(7, 0, 10.5, Math.PI * 1.5, Math.PI * 0.5, true);
    g.closePath(); g.fill();
  } else if (name === 'star') {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath(); g.fill();
  } else if (name === 'wave') {
    g.lineWidth = 4;
    for (const dy of [-7, 4]) {
      g.beginPath();
      for (let px = -15; px <= 15; px += 3) {
        const py = dy + Math.sin((px + 15) / 30 * Math.PI * 2) * 4.5;
        px === -15 ? g.moveTo(px, py) : g.lineTo(px, py);
      }
      g.stroke();
    }
  } else { // flame
    g.beginPath();
    g.moveTo(0, -16); g.quadraticCurveTo(11, -2, 8, 7);
    g.quadraticCurveTo(5, 15, 0, 15); g.quadraticCurveTo(-8, 14, -8, 5);
    g.quadraticCurveTo(-8, -4, 0, -16); g.fill();
  }
  g.restore();
}

function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

export function drawRoom(g, st, t) {
  // ---- wall & floor ----
  const wall = g.createLinearGradient(0, 54, 0, 618);
  wall.addColorStop(0, '#4b3a2c'); wall.addColorStop(0.7, '#3d2e22'); wall.addColorStop(1, '#2e2118');
  g.fillStyle = wall; g.fillRect(0, 54, 1280, 564);
  // stone bricks
  g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = 70 + row * 52;
    g.beginPath(); g.moveTo(0, y); g.lineTo(1280, y); g.stroke();
    for (let i = 0; i < 10; i++) {
      const x = ((i * 137 + (row % 2) * 68) % 1280);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 52); g.stroke();
    }
  }
  // floor boards
  const floor = g.createLinearGradient(0, 520, 0, 618);
  floor.addColorStop(0, '#5a3d22'); floor.addColorStop(1, '#3c2814');
  g.fillStyle = floor; g.fillRect(0, 520, 1280, 98);
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(i * 98 - 30, 618); g.lineTo(i * 98 + 30, 520); g.stroke(); }
  g.fillStyle = 'rgba(255,190,110,0.10)'; g.fillRect(0, 520, 1280, 6);

  drawWindow(g, t);
  drawBookshelf(g, st);
  drawClock(g, t);
  drawPaintingAndSafe(g, st); // after shelf/clock: the slid painting hangs in front
  drawFireplace(g, t);
  drawDesk(g, st, t);
  drawRug(g, st);
  drawDoor(g, st, t);
  drawLanternGlow(g, st, t);
}

function drawWindow(g, t) {
  const x = 58, y = 92, w = 186, h = 268;
  // arch frame
  g.fillStyle = '#2a1c10';
  g.beginPath(); g.moveTo(x - 8, y + h); g.lineTo(x - 8, y + 70);
  g.quadraticCurveTo(x + w / 2, y - 46, x + w + 8, y + 70); g.lineTo(x + w + 8, y + h); g.closePath(); g.fill();
  // night sky
  const sky = g.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0d1b3d'); sky.addColorStop(1, '#27406e');
  g.fillStyle = sky;
  g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + 70);
  g.quadraticCurveTo(x + w / 2, y - 36, x + w, y + 70); g.lineTo(x + w, y + h); g.closePath(); g.fill();
  g.save(); g.clip();
  // stars (deterministic)
  for (let i = 0; i < 46; i++) {
    const sx = x + ((i * 53) % w), sy = y + 6 + ((i * 37) % (h - 40));
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.9 + i * 1.7));
    g.fillStyle = `rgba(255,246,214,${tw})`;
    g.beginPath(); g.arc(sx, sy, i % 5 === 0 ? 2.2 : 1.3, 0, Math.PI * 2); g.fill();
  }
  // moon + halo
  const halo = g.createRadialGradient(x + 128, y + 62, 6, x + 128, y + 62, 62);
  halo.addColorStop(0, 'rgba(255,240,190,0.5)'); halo.addColorStop(1, 'rgba(255,240,190,0)');
  g.fillStyle = halo; g.fillRect(x + 60, y, 140, 140);
  drawSymbol(g, 'moon', x + 126, y + 62, 1.9, '#ffeeb8');
  // distant rooftops
  g.fillStyle = '#0a1428';
  g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + h - 42); g.lineTo(x + 46, y + h - 78);
  g.lineTo(x + 92, y + h - 42); g.lineTo(x + 132, y + h - 66); g.lineTo(x + w, y + h - 38);
  g.lineTo(x + w, y + h); g.closePath(); g.fill();
  g.fillStyle = '#ffd97a';
  [[x + 34, y + h - 34], [x + 108, y + h - 30], [x + 150, y + h - 22]].forEach(([wx, wy]) => g.fillRect(wx, wy, 7, 9));
  g.restore();
  // mullions + sill
  g.strokeStyle = '#2a1c10'; g.lineWidth = 7;
  g.beginPath(); g.moveTo(x + w / 2, y + 8); g.lineTo(x + w / 2, y + h); g.stroke();
  g.beginPath(); g.moveTo(x, y + 150); g.lineTo(x + w, y + 150); g.stroke();
  g.fillStyle = '#3a2817'; g.fillRect(x - 14, y + h, w + 28, 14);
  label(g, 'WINDOW', x + w / 2, y + h + 30);
}

function drawPaintingAndSafe(g, st) {
  const x = 282, y = 100, w = 228, h = 158;
  // safe recess (revealed when painting slides right)
  if (st.paintingSlid) {
    g.fillStyle = '#191008'; g.fillRect(x, y, w, h);
    const sx = x + 34, sy = y + 16, sw = 160, sh = 126;
    const steel = g.createLinearGradient(sx, sy, sx + sw, sy + sh);
    steel.addColorStop(0, '#5b6470'); steel.addColorStop(1, '#333a44');
    g.fillStyle = steel; rr(g, sx, sy, sw, sh, 10); g.fill();
    g.strokeStyle = '#141a20'; g.lineWidth = 3; rr(g, sx, sy, sw, sh, 10); g.stroke();
    g.strokeStyle = '#79828e'; g.lineWidth = 2; rr(g, sx + 10, sy + 10, sw - 20, sh - 20, 8); g.stroke();
    // dial wheel + keypad dots on the safe face
    g.strokeStyle = '#c8d2dc'; g.lineWidth = 5;
    g.beginPath(); g.arc(sx + 46, sy + 62, 26, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.4;
      g.beginPath(); g.moveTo(sx + 46, sy + 62);
      g.lineTo(sx + 46 + Math.cos(a) * 26, sy + 62 + Math.sin(a) * 26); g.stroke();
    }
    g.fillStyle = '#0d2b1e'; rr(g, sx + 92, sy + 26, 54, 30, 5); g.fill();
    g.fillStyle = st.safeOpen ? '#2fd08c' : '#7ee2ae';
    g.font = 'bold 19px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(st.safeOpen ? 'OPEN' : '• • •', sx + 119, sy + 42);
    g.fillStyle = '#1c242e';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      g.beginPath(); g.arc(sx + 102 + c * 17, sy + 72 + r * 17, 6, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#ffd97a'; g.font = 'bold 15px Georgia, serif';
    g.fillText(st.safeOpen ? 'WALL SAFE — OPEN' : 'WALL SAFE · KEYPAD', sx + sw / 2, sy + sh + 18);
  }
  // painting (slides right when open)
  const px = x + (st.paintingSlid ? 150 : 0);
  g.fillStyle = '#8a6220'; rr(g, px - 8, y - 8, w + 16, h + 16, 6); g.fill();
  g.fillStyle = '#c9973f'; rr(g, px - 3, y - 3, w + 6, h + 6, 4); g.fill();
  const art = g.createLinearGradient(0, y, 0, y + h);
  art.addColorStop(0, '#1d2f57'); art.addColorStop(0.62, '#3c5a7a'); art.addColorStop(1, '#173a4a');
  g.fillStyle = art; g.fillRect(px, y, w, h);
  g.save(); g.beginPath(); g.rect(px, y, w, h); g.clip();
  for (let i = 0; i < 26; i++) {
    g.fillStyle = 'rgba(255,246,214,0.85)';
    g.beginPath(); g.arc(px + ((i * 41) % w), y + 8 + ((i * 29) % 70), 1.4, 0, Math.PI * 2); g.fill();
  }
  // THE CLUE, hidden in plain sight: moon, star, wave left to right
  drawSymbol(g, 'moon', px + 48, y + 52, 1.55, '#ffeeb8');
  drawSymbol(g, 'star', px + 114, y + 44, 1.5, '#ffd97a');
  // sea with waves
  g.fillStyle = '#12455c'; g.fillRect(px, y + 104, w, h - 104);
  drawSymbol(g, 'wave', px + 180, y + 78, 1.5, '#9fe3ff');
  g.strokeStyle = 'rgba(159,227,255,0.75)'; g.lineWidth = 3; g.lineCap = 'round';
  for (let r = 0; r < 3; r++) {
    g.beginPath();
    for (let i = 0; i <= w; i += 6) {
      const wy = y + 116 + r * 15 + Math.sin(i / 26 + r) * 3.5;
      i === 0 ? g.moveTo(px + i, wy) : g.lineTo(px + i, wy);
    }
    g.stroke();
  }
  // little lighthouse
  g.fillStyle = '#e8dcc0'; g.fillRect(px + 196, y + 58, 13, 48);
  g.fillStyle = '#b03a2e'; g.fillRect(px + 196, y + 72, 13, 9); g.fillRect(px + 196, y + 90, 13, 9);
  g.fillStyle = '#ffd97a'; g.beginPath(); g.arc(px + 202, y + 52, 6, 0, Math.PI * 2); g.fill();
  g.restore();
  label(g, st.paintingSlid ? 'PAINTING (slid aside)' : 'PAINTING', px + w / 2, y + h + 26);
}

const BOOK_COLORS = ['#8c3b2e', '#2e5a7a', '#3f6b3a', '#7a5a1e', '#5a3a6e', '#94502a', '#2a6e6a', '#a03a4a', '#44557a', '#6e7a2a'];
function drawBookshelf(g, st) {
  const x = 548, y = 92, w = 204, h = 352;
  g.fillStyle = '#33200f'; rr(g, x, y, w, h, 6); g.fill();
  g.fillStyle = '#241608'; g.fillRect(x + 12, y + 12, w - 24, h - 24);
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 22 + shelf * 84;
    let bx = x + 20;
    for (let i = 0; bx < x + w - 34; i++) {
      const bw = 13 + ((i * 7 + shelf * 11) % 9);
      const bh = 52 + ((i * 13 + shelf * 7) % 14);
      if (shelf === 1 && i === 5) { bx += 26; continue; } // gap where a book was pulled
      g.fillStyle = BOOK_COLORS[(i + shelf * 3) % BOOK_COLORS.length];
      g.fillRect(bx, sy + 66 - bh, bw, bh);
      g.fillStyle = 'rgba(255,220,150,0.8)'; g.fillRect(bx + 2, sy + 66 - bh + 7, bw - 4, 3);
      g.fillRect(bx + 2, sy + 58, bw - 4, 3);
      bx += bw + 3;
    }
    g.fillStyle = '#4a3016'; g.fillRect(x + 10, sy + 66, w - 20, 9);
  }
  // pulled-out book with a ribbon, if not yet taken the note sits here
  if (!st.inv.includes('note')) {
    g.fillStyle = '#e8dcc0'; rr(g, x + 118, y + 118, 30, 40, 3); g.fill();
    g.strokeStyle = '#8a7a55'; g.lineWidth = 2;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + 124, y + 128 + i * 9); g.lineTo(x + 142, y + 128 + i * 9); g.stroke(); }
    g.fillStyle = '#b03a2e'; g.fillRect(x + 130, y + 118, 5, 46);
  }
  label(g, 'BOOKSHELF', x + w / 2, y + h + 24);
}

function drawClock(g, t) {
  const x = 786, y = 92, w = 116, h = 368;
  g.fillStyle = '#3a2410'; rr(g, x, y, w, h, 10); g.fill();
  g.strokeStyle = '#c98a3a'; g.lineWidth = 2.5; rr(g, x + 5, y + 5, w - 10, h - 10, 8); g.stroke();
  // face: stopped at 7:24 — the safe code clue
  const cx = x + w / 2, cy = y + 72, r = 44;
  g.fillStyle = '#f3e6c8'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#8a6220'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#3a2a16'; g.font = 'bold 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = n * Math.PI / 6 - Math.PI / 2;
    g.fillText(String(n), cx + Math.cos(a) * (r - 13), cy + Math.sin(a) * (r - 13));
  }
  const hourA = (7 + 24 / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = 24 / 60 * Math.PI * 2 - Math.PI / 2;
  g.strokeStyle = '#241608'; g.lineCap = 'round';
  g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(hourA) * 22, cy + Math.sin(hourA) * 22); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(minA) * 33, cy + Math.sin(minA) * 33); g.stroke();
  g.fillStyle = '#b03a2e'; g.beginPath(); g.arc(cx, cy, 4.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffd97a'; g.font = 'bold 16px Georgia, serif';
  g.fillText('7 : 24', cx, cy + r + 20);
  // glass + pendulum (still swinging, barely)
  g.fillStyle = 'rgba(180,220,255,0.10)'; rr(g, x + 18, y + 150, w - 36, 178, 8); g.fill();
  g.strokeStyle = '#6e4a1e'; g.lineWidth = 2; rr(g, x + 18, y + 150, w - 36, 178, 8); g.stroke();
  const swing = Math.sin(t * 1.6) * 0.16;
  const px = cx + Math.sin(swing) * 128, py = y + 168 + Math.cos(swing) * 128;
  g.strokeStyle = '#c9973f'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(cx, y + 168); g.lineTo(px, py); g.stroke();
  const bob = g.createRadialGradient(px - 6, py - 6, 2, px, py, 22);
  bob.addColorStop(0, '#ffe9a8'); bob.addColorStop(1, '#a8741e');
  g.fillStyle = bob; g.beginPath(); g.arc(px, py, 20, 0, Math.PI * 2); g.fill();
  label(g, 'CLOCK', cx, y + h + 24);
}

function drawFireplace(g, t) {
  const x = 282, y = 330, w = 228, h = 190;
  g.fillStyle = '#5a4636'; rr(g, x, y, w, h, 8); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 2;
  for (let r = 0; r < 5; r++) { g.beginPath(); g.moveTo(x, y + 22 + r * 36); g.lineTo(x + w, y + 22 + r * 36); g.stroke(); }
  g.fillStyle = '#6e5844'; g.fillRect(x - 10, y - 14, w + 20, 18); // mantel
  // candles on mantel
  for (const cx of [x + 26, x + w - 26]) {
    g.fillStyle = '#e8dcc0'; g.fillRect(cx - 5, y - 44, 10, 30);
    const fl = Math.sin(t * 9 + cx) * 1.6;
    g.fillStyle = '#ffb84c'; g.beginPath(); g.ellipse(cx + fl, y - 52, 4.5, 8, fl * 0.06, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff0c0'; g.beginPath(); g.ellipse(cx + fl, y - 50, 2, 4.5, 0, 0, Math.PI * 2); g.fill();
  }
  // firebox
  g.fillStyle = '#160d06';
  g.beginPath(); g.moveTo(x + 44, y + h); g.lineTo(x + 44, y + 78);
  g.quadraticCurveTo(x + w / 2, y + 26, x + w - 44, y + 78); g.lineTo(x + w - 44, y + h); g.closePath(); g.fill();
  // logs
  g.fillStyle = '#4a2c14';
  g.save(); g.translate(x + w / 2, y + h - 22); g.rotate(0.12); rr(g, -52, -9, 104, 17, 8); g.fill(); g.restore();
  g.save(); g.translate(x + w / 2, y + h - 34); g.rotate(-0.16); rr(g, -46, -8, 92, 15, 7); g.fill(); g.restore();
  // flames
  for (let i = 0; i < 7; i++) {
    const fx = x + 66 + i * 16, fh = 52 + Math.sin(t * 7 + i * 2.1) * 14 + (i % 3) * 9;
    const grad = g.createLinearGradient(0, y + h - 26, 0, y + h - 26 - fh);
    grad.addColorStop(0, 'rgba(255,110,30,0.95)'); grad.addColorStop(0.6, 'rgba(255,170,50,0.9)'); grad.addColorStop(1, 'rgba(255,230,150,0.15)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(fx - 13, y + h - 24);
    g.quadraticCurveTo(fx - 12, y + h - 24 - fh * 0.6, fx + Math.sin(t * 6 + i) * 5, y + h - 24 - fh);
    g.quadraticCurveTo(fx + 12, y + h - 24 - fh * 0.6, fx + 13, y + h - 24);
    g.closePath(); g.fill();
  }
  g.fillStyle = 'rgba(255,150,60,0.16)';
  g.beginPath(); g.ellipse(x + w / 2, y + h - 30, 110, 66, 0, 0, Math.PI * 2); g.fill();
  label(g, 'FIREPLACE', x + w / 2, y + h + 24);
}

function drawDesk(g, st, t) {
  const x = 548, y = 478, w = 354, h = 118;
  // top
  g.fillStyle = '#5a3a1c'; rr(g, x - 8, y - 12, w + 16, 20, 5); g.fill();
  g.fillStyle = '#6e4a24'; g.fillRect(x - 8, y - 12, w + 16, 6);
  // body
  g.fillStyle = '#46300f'; g.fillRect(x, y + 8, w, h - 8);
  // drawer with symbol dials
  const dx = x + 26, dy = y + 24, dw = 196, dh = 72;
  g.fillStyle = st.drawerOpen ? '#2a1a08' : '#54391a'; rr(g, dx, dy, dw, dh, 7); g.fill();
  g.strokeStyle = '#c98a3a'; g.lineWidth = 2; rr(g, dx, dy, dw, dh, 7); g.stroke();
  if (st.drawerOpen) {
    g.fillStyle = '#170e04'; rr(g, dx + 8, dy + 8, dw - 16, dh - 16, 5); g.fill();
    g.fillStyle = '#7ee2ae'; g.font = 'bold 16px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('DRAWER OPEN ✓', dx + dw / 2, dy + dh / 2);
  } else {
    st.dial.forEach((sym, i) => {
      const cx = dx + 42 + i * 56, cy = dy + 32;
      g.fillStyle = '#241608'; g.beginPath(); g.arc(cx, cy, 23, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#e8b64c'; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, 23, 0, Math.PI * 2); g.stroke();
      drawSymbol(g, SYMBOLS[sym], cx, cy, 1.05, '#ffd97a');
    });
    g.fillStyle = '#f3d9a4'; g.font = 'bold 13px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('SYMBOL DIAL DRAWER — click to turn', dx + dw / 2, dy + dh - 11);
  }
  // papers + inkwell + lantern on the desk
  g.fillStyle = '#e8dcc0'; g.save(); g.translate(x + 262, y - 20); g.rotate(-0.08); g.fillRect(-30, -8, 60, 26); g.restore();
  g.strokeStyle = '#8a7a55'; g.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + 240, y - 24 + i * 7); g.lineTo(x + 284 - i * 6, y - 24 + i * 7); g.stroke(); }
  drawLantern(g, x + 322, y - 44, t, st.oil);
}

export function drawLantern(g, x, y, t, oil) {
  const flick = 0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 5.3);
  const glow = g.createRadialGradient(x, y + 16, 4, x, y + 16, 120 * flick);
  glow.addColorStop(0, `rgba(255,196,96,${0.5 * Math.min(1, oil / 40 + 0.25)})`);
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  g.fillStyle = glow; g.fillRect(x - 130, y - 110, 260, 260);
  g.strokeStyle = '#2a1c10'; g.lineWidth = 3;
  g.beginPath(); g.arc(x, y - 12, 11, Math.PI, 0); g.stroke();
  g.fillStyle = '#2a1c10'; rr(g, x - 17, y - 4, 34, 46, 6); g.fill();
  const glass = g.createLinearGradient(0, y, 0, y + 42);
  glass.addColorStop(0, '#ffe2a0'); glass.addColorStop(1, '#f08c3a');
  g.fillStyle = glass; rr(g, x - 12, y + 2, 24, 34, 5); g.fill();
  const fh = 12 + Math.sin(t * 9) * 2.5;
  g.fillStyle = '#fff6d8'; g.beginPath(); g.ellipse(x, y + 24 - fh / 2, 4.5, fh / 2 + 3, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#2a1c10'; g.fillRect(x - 19, y + 42, 38, 6);
}

function drawRug(g, st) {
  const cx = 430, cy = 562;
  g.save(); g.translate(cx, cy); g.scale(1, 0.3);
  g.fillStyle = '#6e2430'; g.beginPath(); g.arc(0, 0, 192, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#c9973f'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 175, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#8c3b4a'; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 150, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#c9973f'; g.lineWidth = 4;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    g.beginPath(); g.arc(Math.cos(a) * 128, Math.sin(a) * 128, 17, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = '#8c3b4a'; g.beginPath(); g.arc(0, 0, 58, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#ffd97a'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 58, 0, Math.PI * 2); g.stroke();
  g.restore();
  if (st.rugLifted && !st.inv.includes('oil')) {
    // (oil is taken the moment the rug is lifted, so this rarely shows)
  }
  if (st.rugLifted) {
    g.fillStyle = '#4a1620';
    g.beginPath(); g.ellipse(cx + 168, cy - 8, 66, 20, -0.25, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffd97a'; g.font = 'bold 14px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('corner lifted', cx + 168, cy - 8);
  }
  label(g, 'RUG', cx - 138, cy + 26);
}

function drawDoor(g, st, t) {
  const x = 992, y = 84, w = 238, h = 534;
  // stone arch + frame
  g.fillStyle = '#241608'; rr(g, x - 16, y - 16, w + 32, h + 16, 14); g.fill();
  if (st.escaped) {
    const light = g.createLinearGradient(x, y, x + w, y + h);
    light.addColorStop(0, '#fff3c4'); light.addColorStop(1, '#ffb84c');
    g.fillStyle = light; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * 0.7, y); g.lineTo(x + w, y); g.lineTo(x + w * 0.35, y + h); g.closePath(); g.fill();
    // door swung open to the left
    g.fillStyle = '#4a3016';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 62, y + 42); g.lineTo(x - 62, y + h - 30); g.lineTo(x, y + h); g.closePath(); g.fill();
    g.strokeStyle = '#2a1c10'; g.lineWidth = 3; g.stroke();
    return;
  }
  // planks
  for (let i = 0; i < 5; i++) {
    const px = x + i * (w / 5);
    const grad = g.createLinearGradient(px, y, px + w / 5, y);
    grad.addColorStop(0, '#5d3f1f'); grad.addColorStop(0.5, '#6e4a24'); grad.addColorStop(1, '#4a3016');
    g.fillStyle = grad; g.fillRect(px, y, w / 5 - 2, h);
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(px + 12, y + 30); g.quadraticCurveTo(px + 8, y + h / 2, px + 14, y + h - 30); g.stroke();
  }
  // iron bands + studs
  for (const by of [y + 46, y + h - 76]) {
    g.fillStyle = '#23272e'; g.fillRect(x, by, w, 26);
    g.fillStyle = '#4a525e';
    for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x + 22 + i * 40, by + 13, 5, 0, Math.PI * 2); g.fill(); }
  }
  // small barred window in the door
  g.fillStyle = '#101c33'; rr(g, x + w / 2 - 34, y + 96, 68, 76, 8); g.fill();
  g.strokeStyle = '#23272e'; g.lineWidth = 6; rr(g, x + w / 2 - 34, y + 96, 68, 76, 8); g.stroke();
  g.lineWidth = 5;
  for (const bx of [-17, 0, 17]) { g.beginPath(); g.moveTo(x + w / 2 + bx, y + 96); g.lineTo(x + w / 2 + bx, y + 172); g.stroke(); }
  drawSymbol(g, 'moon', x + w / 2 + 16, y + 118, 0.8, '#ffeeb8');

  drawLockPlate(g, st, 0, x + w / 2, y + 232, 'LOCK 1 · KEY');
  drawLockPlate(g, st, 1, x + w / 2, y + 336, 'LOCK 2 · SEAL');
  drawLockPlate(g, st, 2, x + w / 2, y + 440, 'LOCK 3 · DIAL');
  label(g, 'THE DOOR — 3 LOCKS', x + w / 2, y - 30);
}

function drawLockPlate(g, st, idx, cx, cy, text) {
  const open = st.locks[idx];
  g.fillStyle = open ? '#1d4030' : '#2c313a'; rr(g, cx - 86, cy - 40, 172, 80, 12); g.fill();
  g.strokeStyle = open ? '#2fd08c' : '#c9973f'; g.lineWidth = 3; rr(g, cx - 86, cy - 40, 172, 80, 12); g.stroke();
  g.fillStyle = open ? '#7ee2ae' : '#ffd97a';
  g.font = 'bold 18px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(open ? text + ' ✓' : text, cx, cy - 24);
  if (idx === 0) { // keyhole
    g.fillStyle = open ? '#2fd08c' : '#0d0f12';
    g.beginPath(); g.arc(cx, cy + 8, 11, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(cx - 6, cy + 12); g.lineTo(cx + 6, cy + 12); g.lineTo(cx + 9, cy + 30); g.lineTo(cx - 9, cy + 30); g.closePath(); g.fill();
    g.strokeStyle = '#e8b64c'; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy + 8, 15, 0, Math.PI * 2); g.stroke();
  } else if (idx === 1) { // seal socket
    g.strokeStyle = open ? '#2fd08c' : '#5a6470'; g.lineWidth = 3.5;
    g.beginPath(); g.arc(cx, cy + 14, 17, 0, Math.PI * 2); g.stroke();
    if (open || st.inv.includes('seal')) {
      g.fillStyle = '#2fd08c';
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, r = i % 2 ? 6 : 13;
        const px = cx + Math.cos(a) * r, py = cy + 14 + Math.sin(a) * r;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.closePath(); g.fill();
    } else {
      g.fillStyle = '#8a94a2'; g.font = 'bold 15px Georgia, serif';
      g.fillText('empty socket', cx, cy + 14);
    }
  } else { // rotating dial ring
    const a = st.doorDial * Math.PI / 4;
    g.strokeStyle = open ? '#2fd08c' : '#c9973f'; g.lineWidth = 4;
    g.beginPath(); g.arc(cx, cy + 14, 19, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 8; i++) {
      const ta = a + i * Math.PI / 4;
      g.strokeStyle = i === 0 ? '#ff5a4a' : '#8a94a2'; g.lineWidth = i === 0 ? 5 : 3;
      g.beginPath();
      g.moveTo(cx + Math.cos(ta) * 13, cy + 14 + Math.sin(ta) * 13);
      g.lineTo(cx + Math.cos(ta) * 21, cy + 14 + Math.sin(ta) * 21);
      g.stroke();
    }
    // fixed alignment notch at top
    g.fillStyle = '#ffd97a';
    g.beginPath(); g.moveTo(cx - 7, cy - 14); g.lineTo(cx + 7, cy - 14); g.lineTo(cx, cy - 4); g.closePath(); g.fill();
    if (!open) {
      g.fillStyle = '#cbb083'; g.font = '13px Georgia, serif';
      g.fillText('click: turn ring', cx + 58, cy + 14);
    }
  }
}

function drawMoonShaft(g, t) {
  // a pale shaft from the arched window, with drifting dust motes
  const grad = g.createLinearGradient(150, 120, 560, 600);
  grad.addColorStop(0, 'rgba(170,200,255,0.16)');
  grad.addColorStop(1, 'rgba(170,200,255,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(90, 130); g.lineTo(230, 130); g.lineTo(590, 612); g.lineTo(330, 612);
  g.closePath(); g.fill();
  for (let i = 0; i < 26; i++) {
    const mx = 150 + ((i * 67 + Math.sin(t * 0.4 + i) * 14 + 400) % 400);
    const my = 150 + ((i * 43) % 420) + Math.sin(t * 0.6 + i * 2.3) * 6;
    g.fillStyle = `rgba(255,240,200,${0.25 + 0.3 * Math.abs(Math.sin(t + i))})`;
    g.beginPath(); g.arc(mx, my, 1.8, 0, Math.PI * 2); g.fill();
  }
}

function drawLanternGlow(g, st, t) {
  drawMoonShaft(g, t);
  // vignette that deepens as oil runs low
  const dark = 0.34 + (1 - st.oil / 100) * 0.38;
  const v = g.createRadialGradient(640, 350, 300, 640, 350, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, `rgba(5,2,0,${dark})`);
  g.fillStyle = v; g.fillRect(0, 54, 1280, 564);
}

export function label(g, text, x, y) {
  g.font = 'bold 14px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(text).width + 18;
  g.fillStyle = 'rgba(16,9,4,0.72)'; rr(g, x - w / 2, y - 12, w, 24, 12); g.fill();
  g.strokeStyle = 'rgba(201,138,58,0.55)'; g.lineWidth = 1.2; rr(g, x - w / 2, y - 12, w, 24, 12); g.stroke();
  g.fillStyle = '#f3d9a4'; g.fillText(text, x, y + 1);
}
