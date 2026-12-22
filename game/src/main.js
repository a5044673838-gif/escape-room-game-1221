// The Lantern Keeper's Study — a one-room escape game.
// Boot, main loop, HUD, title / win / lose screens, and deterministic
// screenshot states (?shot=title|room|keypad|escaped).
import { drawRoom, drawLantern } from './room.js';
import { newState, HOTSPOTS, activate, turnDial, pressKey, useHint, useItem, locksOpen, drawDialOverlay, drawKeypadOverlay, keypadButtons } from './puzzles.js';
import { drawInventory, inventoryHit, wrapText } from './inventory.js';
import { fitCanvas, bindInput } from './input.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const g = canvas.getContext('2d');
let view = fitCanvas(canvas);

let st = newState();
let mouse = { x: -99, y: -99 };
let hoverHot = null, hoverInv = null;
const shot = new URLSearchParams(location.search).get('shot');

function applyShot(name) {
  if (name === 'title') { st.screen = 'title'; }
  else if (name === 'room') {
    st.screen = 'play'; st.elapsed = 167; st.oil = 71; st.score = 650;
    st.inv = ['key', 'seal', 'oil', 'note'];
    st.drawerOpen = true; st.safeOpen = true; st.rugLifted = true;
    st.paintingSeen = true; st.clockSeen = true;
    st.locks = [true, false, false]; st.doorDial = 5;
    st.message = 'Lock 1 is open. The emerald seal is warm in your pocket — Lock 2 is waiting.';
  } else if (name === 'keypad') {
    st.screen = 'play'; st.elapsed = 96; st.oil = 84; st.score = 400;
    st.inv = ['key', 'note'];
    st.drawerOpen = true; st.paintingSlid = true; st.paintingSeen = true; st.clockSeen = true;
    st.overlay = 'keypad'; st.keypad = '72';
    st.message = 'Behind the painting: a wall safe. The clock said 7:24…';
  } else if (name === 'escaped') {
    st.screen = 'win'; st.escaped = true; st.elapsed = 214; st.oil = 58; st.score = 1742;
    st.inv = ['key', 'seal', 'note'];
    st.drawerOpen = true; st.safeOpen = true; st.rugLifted = true; st.paintingSlid = true;
    st.locks = [true, true, true]; st.doorDial = 0; st.hintsUsed = 1;
    st.message = 'Dawn over the rooftops. You are out.';
  }
}
if (shot) applyShot(shot);

function restart() {
  const keepShot = shot;
  st = newState();
  st.screen = 'play';
  if (keepShot) applyShot(keepShot);
  sfx.click();
}

function fmtTime(s) {
  const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

function rating(st) {
  if (st.score >= 2150) return '★ ★ ★  MASTER KEEPER';
  if (st.score >= 1800) return '★ ★  LANTERN KEEPER';
  if (st.score >= 1400) return '★  NIGHT WATCH';
  return 'APPRENTICE — but out!';
}

// ---------- HUD ----------
function drawHud() {
  const grad = g.createLinearGradient(0, 0, 0, 54);
  grad.addColorStop(0, '#2b1d12'); grad.addColorStop(1, '#1c1209');
  g.fillStyle = grad; g.fillRect(0, 0, 1280, 54);
  g.fillStyle = '#c98a3a'; g.fillRect(0, 54, 1280, 3);
  g.textBaseline = 'middle';
  g.textAlign = 'left'; g.fillStyle = '#ffd97a'; g.font = 'bold 21px Georgia, serif';
  g.fillText("THE LANTERN KEEPER'S STUDY", 20, 28);
  // timer
  g.fillStyle = '#f3e6c8'; g.font = 'bold 22px monospace'; g.textAlign = 'center';
  g.fillText('TIME ' + fmtTime(st.elapsed), 512, 28);
  // locks
  g.font = 'bold 19px Georgia, serif'; g.fillStyle = '#f3d9a4';
  g.fillText(`LOCKS ${locksOpen(st)}/3`, 660, 28);
  for (let i = 0; i < 3; i++) {
    g.fillStyle = st.locks[i] ? '#2fd08c' : '#5d4c34';
    g.beginPath(); g.arc(742 + i * 26, 27, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#17100a'; g.font = 'bold 12px Georgia, serif';
    g.fillText(st.locks[i] ? '✓' : String(i + 1), 742 + i * 26, 28);
  }
  // oil meter
  g.textAlign = 'left'; g.fillStyle = '#f3d9a4'; g.font = 'bold 16px Georgia, serif';
  g.fillText('OIL', 848, 28);
  g.fillStyle = '#241608'; g.beginPath(); g.roundRect(896, 17, 128, 20, 10); g.fill();
  const oilGrad = g.createLinearGradient(896, 0, 1024, 0);
  oilGrad.addColorStop(0, '#f08c3a'); oilGrad.addColorStop(1, '#ffd97a');
  g.fillStyle = st.oil < 22 ? '#ff5a4a' : oilGrad;
  if (st.oil > 1) { g.beginPath(); g.roundRect(898, 19, Math.max(8, 124 * st.oil / 100), 16, 8); g.fill(); }
  g.strokeStyle = '#c98a3a'; g.lineWidth = 1.6; g.beginPath(); g.roundRect(896, 17, 128, 20, 10); g.stroke();
  // score + hint button
  g.fillStyle = '#ffd97a'; g.font = 'bold 19px Georgia, serif';
  g.fillText('SCORE ' + st.score, 1042, 28);
  const hb = hintButton();
  g.fillStyle = mouse.x >= hb.x && mouse.x <= hb.x + hb.w && mouse.y >= hb.y && mouse.y <= hb.y + hb.h ? '#6e4a24' : '#46300f';
  g.beginPath(); g.roundRect(hb.x, hb.y, hb.w, hb.h, 9); g.fill();
  g.strokeStyle = '#e8b64c'; g.lineWidth = 2; g.beginPath(); g.roundRect(hb.x, hb.y, hb.w, hb.h, 9); g.stroke();
  g.fillStyle = '#fff2d8'; g.font = 'bold 17px Georgia, serif'; g.textAlign = 'center';
  g.fillText('HINT (H)', hb.x + hb.w / 2, hb.y + hb.h / 2 + 1);
}
function hintButton() { return { x: 1172, y: 9, w: 92, h: 36 }; }

// ---------- screens ----------
function drawTitle(t) {
  drawRoom(g, st, t);
  g.fillStyle = 'rgba(10,5,2,0.58)'; g.fillRect(0, 54, 1280, 564);
  drawInventory(g, st, null);
  const x = 290, y = 108, w = 700, h = 452;
  const grad = g.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, 'rgba(48,32,16,0.96)'); grad.addColorStop(1, 'rgba(28,17,8,0.96)');
  g.fillStyle = grad; g.beginPath(); g.roundRect(x, y, w, h, 22); g.fill();
  g.strokeStyle = '#c9973f'; g.lineWidth = 3.5; g.beginPath(); g.roundRect(x, y, w, h, 22); g.stroke();
  drawLantern(g, x + w / 2, y + 26, t, 100);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffd97a'; g.font = 'bold 52px Georgia, serif';
  g.fillText("THE LANTERN KEEPER'S", x + w / 2, y + 128);
  g.fillText('STUDY', x + w / 2, y + 184);
  g.fillStyle = '#e8d5ae'; g.font = 'italic 20px Georgia, serif';
  g.fillText('One room. Three locks. A lantern that will not burn forever.', x + w / 2, y + 228);
  g.font = '18px Georgia, serif'; g.fillStyle = '#cbb083';
  const lines = [
    'Click objects to search them — the painting, the clock,',
    'the bookshelf, the rug. Turn the symbol dials, crack the',
    'keypad safe, and open all 3 locks before the oil runs out.',
    'Keys: H hint · R restart · Tab + Enter to inspect · Esc step back',
  ];
  lines.forEach((l, i) => g.fillText(l, x + w / 2, y + 268 + i * 27));
  const b = startButton();
  const hov = mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
  g.fillStyle = hov ? '#a8741e' : '#8a6220';
  g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 14); g.fill();
  g.strokeStyle = '#ffd97a'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 14); g.stroke();
  g.fillStyle = '#fff6d8'; g.font = 'bold 28px Georgia, serif';
  g.fillText('▶  START — LIGHT THE LANTERN', b.x + b.w / 2, b.y + b.h / 2 + 1);
}
function startButton() { return { x: 440, y: 468, w: 400, h: 62 }; }

function drawEnd(t, won) {
  drawRoom(g, st, t);
  drawInventory(g, st, null);
  g.fillStyle = won ? 'rgba(40,24,4,0.45)' : 'rgba(4,2,6,0.72)';
  g.fillRect(0, 54, 1280, 564);
  const x = 340, y = 128, w = 600, h = 404;
  const grad = g.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, 'rgba(48,32,16,0.97)'); grad.addColorStop(1, 'rgba(28,17,8,0.97)');
  g.fillStyle = grad; g.beginPath(); g.roundRect(x, y, w, h, 22); g.fill();
  g.strokeStyle = won ? '#2fd08c' : '#8a5a4a'; g.lineWidth = 3.5;
  g.beginPath(); g.roundRect(x, y, w, h, 22); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = won ? '#7ee2ae' : '#ff9a8a'; g.font = 'bold 54px Georgia, serif';
  g.fillText(won ? 'YOU ESCAPED!' : 'THE LIGHT DIED', x + w / 2, y + 66);
  g.fillStyle = '#e8d5ae'; g.font = 'italic 20px Georgia, serif';
  g.fillText(won ? 'Dawn over the rooftops. The study keeps its secrets — you keep yours.'
                 : 'Darkness, and the locks keep their counsel. The keeper will find you at dawn.',
             x + w / 2, y + 112);
  g.font = '21px Georgia, serif'; g.fillStyle = '#f3e6c8';
  const rows = [
    `Time in the study      ${fmtTime(st.elapsed)}`,
    `Locks opened           ${locksOpen(st)} / 3`,
    `Hints used             ${st.hintsUsed}`,
    `Lantern oil left       ${Math.round(st.oil)}%`,
  ];
  rows.forEach((r, i) => g.fillText(r, x + w / 2, y + 162 + i * 34));
  g.fillStyle = '#ffd97a'; g.font = 'bold 34px Georgia, serif';
  g.fillText('SCORE  ' + st.score, x + w / 2, y + 312);
  if (won) { g.font = 'bold 22px Georgia, serif'; g.fillStyle = '#7ee2ae'; g.fillText(rating(st), x + w / 2, y + 348); }
  const b = againButton();
  const hov = mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
  g.fillStyle = hov ? '#a8741e' : '#8a6220';
  g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 14); g.fill();
  g.strokeStyle = '#ffd97a'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 14); g.stroke();
  g.fillStyle = '#fff6d8'; g.font = 'bold 25px Georgia, serif';
  g.fillText('↻  PLAY AGAIN  (R)', b.x + b.w / 2, b.y + b.h / 2 + 1);
}
function againButton() { return { x: 480, y: 452, w: 320, h: 56 }; }

function drawHover() {
  if (st.screen !== 'play' || st.overlay) return;
  const hot = hoverHot || (st.focus >= 0 ? HOTSPOTS[st.focus] : null);
  if (!hot) return;
  if (hot.id === 'safe' && !st.paintingSlid) return;
  g.strokeStyle = 'rgba(255,217,122,0.95)'; g.lineWidth = 3;
  g.setLineDash([9, 6]);
  g.beginPath(); g.roundRect(hot.x - 4, hot.y - 4, hot.w + 8, hot.h + 8, 12); g.stroke();
  g.setLineDash([]);
  g.font = 'bold 17px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(hot.name).width + 26;
  const lx = Math.min(1280 - w / 2 - 6, Math.max(w / 2 + 6, hot.x + hot.w / 2));
  const ly = hot.y > 150 ? hot.y - 24 : hot.y + hot.h + 26;
  g.fillStyle = 'rgba(16,9,4,0.88)'; g.beginPath(); g.roundRect(lx - w / 2, ly - 15, w, 30, 15); g.fill();
  g.strokeStyle = '#c9973f'; g.lineWidth = 1.6; g.beginPath(); g.roundRect(lx - w / 2, ly - 15, w, 30, 15); g.stroke();
  g.fillStyle = '#ffe9bd'; g.fillText(hot.name, lx, ly + 1);
}

function hotspotAt(x, y) {
  // safe wins over painting when revealed; locks win over door area
  const order = ['lock1', 'lock2', 'lock3', 'safe', 'desk', 'painting', 'clock', 'bookshelf', 'fireplace', 'window', 'rug'];
  for (const id of order) {
    const h = HOTSPOTS.find(hh => hh.id === id);
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      if (id === 'safe' && !st.paintingSlid) continue;
      return h;
    }
  }
  return null;
}

// ---------- interaction ----------
function onDown(p) {
  sfx.unlockAudio();
  mouse = p;
  if (st.screen === 'title') {
    const b = startButton();
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      st.screen = 'play'; sfx.open();
      st.message = 'The door clicked shut behind you. Three locks. One lantern. Search the room.';
    }
    return;
  }
  if (st.screen === 'win' || st.screen === 'lose') {
    const b = againButton();
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) restart();
    return;
  }
  const hb = hintButton();
  if (p.x >= hb.x && p.x <= hb.x + hb.w && p.y >= hb.y && p.y <= hb.y + hb.h) { useHint(st); return; }

  if (st.overlay === 'dial') {
    for (let i = 0; i < 3; i++) {
      const cx = 340 + 130 + i * 170, cy = 150 + 196;
      if (Math.hypot(p.x - cx, p.y - cy) <= 76) { turnDial(st, i); return; }
    }
    if (p.x < 340 || p.x > 940 || p.y < 150 || p.y > 510) st.overlay = null;
    return;
  }
  if (st.overlay === 'keypad') {
    for (const b of keypadButtons()) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { pressKey(st, b.d); return; }
    }
    if (p.x < 390 || p.x > 890 || p.y < 104 || p.y > 608) st.overlay = null;
    return;
  }
  const inv = inventoryHit(p.x, p.y);
  if (inv) { useItem(st, inv); return; }
  const hot = hotspotAt(p.x, p.y);
  if (hot) activate(st, hot.id);
  else { sfx.click(); st.message = 'Stone, wood, and lamplight. Try the painting, clock, bookshelf, rug, desk — or the door itself.'; }
}

function onKey(key) {
  sfx.unlockAudio();
  if (key === 'r' || key === 'R') { if (st.screen !== 'title') restart(); return; }
  if (st.screen === 'title' && (key === 'Enter' || key === ' ')) { st.screen = 'play'; sfx.open(); return; }
  if ((st.screen === 'win' || st.screen === 'lose') && key === 'Enter') { restart(); return; }
  if (st.screen !== 'play') return;
  if (key === 'Escape') { st.overlay = null; return; }
  if (st.overlay === 'keypad') {
    if (/^[0-9]$/.test(key)) pressKey(st, key);
    else if (key === 'Backspace') pressKey(st, '⌫');
    else if (key === 'c' || key === 'C') pressKey(st, 'C');
    return;
  }
  if (st.overlay === 'dial') {
    if (key === '1' || key === '2' || key === '3') turnDial(st, Number(key) - 1);
    return;
  }
  if (key === 'h' || key === 'H') { useHint(st); return; }
  if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowDown') {
    st.focus = (st.focus + 1) % HOTSPOTS.length;
    if (HOTSPOTS[st.focus].id === 'safe' && !st.paintingSlid) st.focus = (st.focus + 1) % HOTSPOTS.length;
    sfx.click(); return;
  }
  if (key === 'ArrowLeft' || key === 'ArrowUp') {
    st.focus = (st.focus - 1 + HOTSPOTS.length) % HOTSPOTS.length; sfx.click(); return;
  }
  if ((key === 'Enter' || key === ' ') && st.focus >= 0) activate(st, HOTSPOTS[st.focus].id);
}

bindInput(canvas, {
  move(p) {
    mouse = p;
    hoverHot = st.screen === 'play' && !st.overlay ? hotspotAt(p.x, p.y) : null;
    hoverInv = inventoryHit(p.x, p.y);
    canvas.style.cursor = (hoverHot || hoverInv || st.overlay || st.screen !== 'play') ? 'pointer' : 'default';
  },
  down: onDown,
  key: onKey,
  resize() { view = fitCanvas(canvas); },
});

// ---------- loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = shot ? 2.35 : now / 1000; // deterministic animation phase for screenshots
  if (st.screen === 'play' && !shot) {
    st.elapsed += dt;
    st.oil = Math.max(0, st.oil - dt * (100 / 360)); // six minutes of oil
    if (st.oil <= 0) { st.screen = 'lose'; sfx.lose(); }
  }
  if (st.keypadShake > 0) st.keypadShake = Math.max(0, st.keypadShake - dt * 2.2);

  g.setTransform(view.scale, 0, 0, view.scale, 0, 0);
  g.fillStyle = '#14100c'; g.fillRect(0, 0, 1280, 720);
  if (st.screen === 'title') drawTitle(t);
  else if (st.screen === 'win') drawEnd(t, true);
  else if (st.screen === 'lose') drawEnd(t, false);
  else {
    drawRoom(g, st, t);
    drawHover();
    drawInventory(g, st, hoverInv);
    if (st.overlay === 'dial') drawDialOverlay(g, st);
    if (st.overlay === 'keypad') drawKeypadOverlay(g, st, t);
  }
  drawHud();
  statusEl.textContent = st.message;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
