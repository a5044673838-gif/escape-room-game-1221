// Game state and puzzle logic: the clue chain, the symbol-dial drawer,
// the keypad safe, and the door's three locks. Also draws the two close-up
// overlays (drawer dials, safe keypad).
import { SYMBOLS, drawSymbol } from './room.js';
import { sfx } from './audio.js';

export const DIAL_ANSWER = [0, 1, 2]; // moon, star, wave — as painted
export const SAFE_CODE = '724';       // the clock stopped at 7:24

export function newState() {
  return {
    screen: 'title', // title | play | win | lose
    inv: [],
    message: 'The door clicked shut behind you. Three locks. One lantern. Find a way out.',
    paintingSlid: false,
    drawerOpen: false,
    safeOpen: false,
    dial: [3, 0, 1],       // flame, moon, star — not the answer
    keypad: '',
    keypadShake: 0,
    overlay: null,         // 'dial' | 'keypad' | null
    locks: [false, false, false],
    doorDial: 3,           // ring position 0..7, aligned at 0
    rugLifted: false,
    clockSeen: false,
    paintingSeen: false,
    elapsed: 0,
    oil: 100,
    score: 0,
    hintsUsed: 0,
    wrongTries: 0,
    escaped: false,
    focus: -1,             // keyboard focus hotspot index
  };
}

export const HOTSPOTS = [
  { id: 'window',    x: 58,  y: 92,  w: 186, h: 268, name: 'Arched window' },
  { id: 'painting',  x: 282, y: 100, w: 228, h: 158, name: 'Painting — moon, star, wave' },
  { id: 'safe',      x: 316, y: 116, w: 160, h: 126, name: 'Wall safe (keypad)' },
  { id: 'bookshelf', x: 548, y: 92,  w: 204, h: 352, name: 'Bookshelf' },
  { id: 'clock',     x: 786, y: 92,  w: 116, h: 368, name: 'Grandfather clock' },
  { id: 'fireplace', x: 282, y: 330, w: 228, h: 190, name: 'Fireplace' },
  { id: 'desk',      x: 574, y: 502, w: 196, h: 72,  name: 'Desk drawer — symbol dials' },
  { id: 'rug',       x: 250, y: 530, w: 370, h: 80,  name: 'Rug' },
  { id: 'lock1',     x: 1025, y: 276, w: 172, h: 80, name: 'Lock 1 — brass keyhole' },
  { id: 'lock2',     x: 1025, y: 380, w: 172, h: 80, name: 'Lock 2 — emerald socket' },
  { id: 'lock3',     x: 1025, y: 484, w: 172, h: 80, name: 'Lock 3 — dial ring' },
];

function say(st, msg) { st.message = msg; }
function give(st, id, pts) {
  if (!st.inv.includes(id)) { st.inv.push(id); st.score += pts; }
}

export function locksOpen(st) { return st.locks.filter(Boolean).length; }

function checkDoor(st) {
  if (st.locks.every(Boolean) && !st.escaped) {
    st.escaped = true;
    st.screen = 'win';
    st.score += 500 + Math.max(0, 600 - Math.floor(st.elapsed)) + Math.round(st.oil) * 2;
    sfx.creak(); sfx.win();
  }
}

export function activate(st, id) {
  if (st.screen !== 'play' || st.overlay) return;
  switch (id) {
    case 'window':
      sfx.examine();
      say(st, 'Moonlight, rooftops, and no way down. The moon in the window matches the moon in the painting…');
      break;
    case 'painting':
      if (!st.paintingSlid) {
        st.paintingSeen = true; st.paintingSlid = true; sfx.creak();
        say(st, 'The painting slides aside on hidden rails! A wall safe with a keypad. And remember its picture: MOON · STAR · WAVE.');
        st.score += 50;
      } else {
        st.paintingSlid = false; sfx.creak();
        say(st, 'You slide the painting back. Moon, star, wave — left to right, plain as day.');
      }
      break;
    case 'safe':
      if (!st.paintingSlid) { // painting covers it; treat as painting
        activate(st, 'painting'); return;
      }
      if (st.safeOpen) { sfx.examine(); say(st, 'The safe stands open and empty. The emerald seal is yours.'); }
      else { st.overlay = 'keypad'; st.keypad = ''; sfx.click(); say(st, 'A three-digit keypad. Something in this room tells the number…'); }
      break;
    case 'bookshelf':
      if (!st.inv.includes('note')) {
        give(st, 'note', 100); sfx.find();
        say(st, 'A torn note tucked in a hollow book: “The clock tells the safe. The picture turns the drawer.” (+100)');
      } else {
        sfx.examine();
        say(st, 'Sea charts, lighthouse logs, and one hollow book. The keeper read about escape, too.');
      }
      break;
    case 'clock':
      st.clockSeen = true; sfx.examine();
      say(st, 'The grandfather clock stopped at 7:24 — hands frozen, pendulum still swinging. 7… 2… 4.');
      if (!st._clockPts) { st._clockPts = true; st.score += 50; }
      break;
    case 'fireplace':
      sfx.examine();
      say(st, 'Warm bricks and ash. Scratched in the soot: “Align the red mark to the notch — last, always last.”');
      if (!st._firePts) { st._firePts = true; st.score += 50; }
      break;
    case 'desk':
      if (st.drawerOpen) { sfx.examine(); say(st, 'The drawer is open. The brass key was the only thing inside — besides dust.'); }
      else { st.overlay = 'dial'; sfx.click(); say(st, 'Three symbol wheels lock the drawer. Click a wheel to turn it. What order does the room suggest?'); }
      break;
    case 'rug':
      if (!st.rugLifted) {
        st.rugLifted = true; give(st, 'oil', 100); sfx.find();
        say(st, 'Under the rug corner: a flask of lantern oil! Click it in your inventory when the flame runs low. (+100)');
      } else { sfx.examine(); say(st, 'Only floorboards and a very old stain under the rug now.'); }
      break;
    case 'lock1':
      if (st.locks[0]) { sfx.examine(); say(st, 'Lock 1 stands open, brass key still in it.'); }
      else if (st.inv.includes('key')) {
        st.locks[0] = true; st.score += 200; sfx.lock();
        say(st, 'The brass key turns with a deep clunk. LOCK 1 OPEN. (+200)');
        checkDoor(st);
      } else { sfx.wrong(); say(st, 'A brass keyhole, empty. The key must be locked away somewhere in this room…'); }
      break;
    case 'lock2':
      if (st.locks[1]) { sfx.examine(); say(st, 'The emerald seal glows in its socket. Lock 2 is open.'); }
      else if (st.inv.includes('seal')) {
        st.locks[1] = true; st.score += 200; sfx.lock();
        say(st, 'The emerald seal seats with a click and a green glow. LOCK 2 OPEN. (+200)');
        checkDoor(st);
      } else { sfx.wrong(); say(st, 'An empty star-shaped socket. Something emerald belongs here — perhaps in a safe.'); }
      break;
    case 'lock3': {
      if (st.locks[2]) { sfx.examine(); say(st, 'The dial ring is aligned and locked open.'); break; }
      st.doorDial = (st.doorDial + 1) % 8; sfx.dial();
      if (st.doorDial === 0) {
        if (st.locks[0] && st.locks[1]) {
          st.locks[2] = true; st.score += 200; sfx.lock();
          say(st, 'Red mark to notch — the ring locks home. LOCK 3 OPEN! (+200)');
          checkDoor(st);
        } else {
          say(st, 'The red mark meets the notch… but the ring springs back. “Last, always last” — open Locks 1 and 2 first.');
          st.doorDial = 3;
        }
      } else {
        say(st, `The ring turns with a ratchet click. ${st.doorDial} of 8 — bring the red mark up to the notch.`);
      }
      break;
    }
  }
}

export function turnDial(st, i) {
  if (st.drawerOpen) return;
  st.dial[i] = (st.dial[i] + 1) % SYMBOLS.length;
  sfx.dial();
  if (st.dial.every((v, j) => v === DIAL_ANSWER[j])) {
    st.drawerOpen = true; give(st, 'key', 250); sfx.open(); sfx.find();
    say(st, 'Moon · star · wave — the drawer springs open! Inside: a BRASS KEY. (+250)');
    st.overlay = null;
  } else {
    say(st, `Wheels read: ${st.dial.map(v => SYMBOLS[v].toUpperCase()).join(' · ')}. The painting knows the order…`);
  }
}

export function pressKey(st, d) {
  if (st.safeOpen) return;
  if (d === 'C') { st.keypad = ''; sfx.click(); return; }
  if (d === '⌫') { st.keypad = st.keypad.slice(0, -1); sfx.click(); return; }
  if (st.keypad.length >= 3) return;
  st.keypad += d; sfx.keypad();
  if (st.keypad.length === 3) {
    if (st.keypad === SAFE_CODE) {
      st.safeOpen = true; give(st, 'seal', 250); sfx.open(); sfx.find();
      say(st, '7-2-4 — the safe swings open! Inside, on velvet: the EMERALD SEAL. (+250)');
      st.overlay = null;
    } else {
      st.wrongTries++; st.keypadShake = 1; st.score = Math.max(0, st.score - 25); sfx.wrong();
      say(st, `${st.keypad} — buzz. Wrong code (−25). The clock tells the safe, if you read it.`);
      st.keypad = '';
    }
  }
}

const HINTS = [
  st => !st.inv.includes('note') ? 'Search the bookshelf — one book is hollow, and its note names both clues.'
       : !st.paintingSeen ? 'Look at the painting: moon, star, wave. Then click it — paintings in locked rooms slide.'
       : null,
  st => !st.drawerOpen ? 'The desk drawer wants the painting’s order: MOON · STAR · WAVE. Click each wheel to cycle it.'
       : !st.inv.includes('oil') ? 'Lift the rug corner. Lantern oil hides in odd places.'
       : null,
  st => !st.safeOpen ? 'The clock stopped at 7:24. The safe keypad wants those three digits: 7, 2, 4.'
       : !st.locks[0] ? 'Brass key into Lock 1 on the door — just click the lock.'
       : null,
  st => !st.locks[1] ? 'Emerald seal into Lock 2 — click the socket on the door.'
       : !st.locks[2] ? 'Last, always last: click Lock 3’s ring until the red mark meets the top notch.'
       : 'All three locks are open. Walk out, keeper.',
];

export function useHint(st) {
  for (const h of HINTS) {
    const text = h(st);
    if (text) {
      st.hintsUsed++; st.score = Math.max(0, st.score - 50); sfx.examine();
      say(st, 'Hint (−50): ' + text);
      return;
    }
  }
}

export function useItem(st, id) {
  if (!st.inv.includes(id)) { sfx.click(); say(st, 'Nothing there yet. Search the room — painting, bookshelf, rug, desk.'); return; }
  if (id === 'oil') {
    if (st.oil > 92) { say(st, 'The lantern is nearly full. Save the oil for when the flame gutters.'); sfx.click(); return; }
    st.oil = Math.min(100, st.oil + 55); sfx.open();
    st.inv = st.inv.filter(i => i !== 'oil');
    say(st, 'You top up the lantern. The flame stands tall again. (+oil)');
    return;
  }
  sfx.examine();
  say(st, {
    key: 'A heavy brass key, teeth like a tiny skyline. It belongs in Lock 1 — click the door’s keyhole.',
    seal: 'An emerald star-seal, warm to the touch. It fits Lock 2’s socket — click it on the door.',
    note: '“The clock tells the safe. The picture turns the drawer. Align the red mark last.”',
  }[id]);
}

// ---------- overlays ----------
function panel(g, x, y, w, h, title) {
  g.fillStyle = 'rgba(8,4,2,0.72)'; g.fillRect(0, 54, 1280, 564);
  const grad = g.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#3d2a16'); grad.addColorStop(1, '#241608');
  g.fillStyle = grad; g.beginPath(); g.roundRect(x, y, w, h, 18); g.fill();
  g.strokeStyle = '#c9973f'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, w, h, 18); g.stroke();
  g.fillStyle = '#ffd97a'; g.font = 'bold 30px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(title, x + w / 2, y + 42);
}

export function drawDialOverlay(g, st) {
  const x = 340, y = 150, w = 600, h = 360;
  panel(g, x, y, w, h, 'DESK DRAWER — SYMBOL DIALS');
  g.fillStyle = '#e8d5ae'; g.font = '19px Georgia, serif'; g.textAlign = 'center';
  g.fillText('Click a wheel to turn it. The painting remembers the order.', x + w / 2, y + 82);
  st.dial.forEach((sym, i) => {
    const cx = x + 130 + i * 170, cy = y + 196;
    const grad = g.createRadialGradient(cx - 16, cy - 16, 8, cx, cy, 72);
    grad.addColorStop(0, '#5a4020'); grad.addColorStop(1, '#2a1a08');
    g.fillStyle = grad; g.beginPath(); g.arc(cx, cy, 70, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#e8b64c'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 70, 0, Math.PI * 2); g.stroke();
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      g.strokeStyle = 'rgba(232,182,76,0.6)'; g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58);
      g.lineTo(cx + Math.cos(a) * 67, cy + Math.sin(a) * 67);
      g.stroke();
    }
    drawSymbol(g, SYMBOLS[sym], cx, cy - 8, 2.5, '#ffd97a');
    g.fillStyle = '#fff2d8'; g.font = 'bold 21px Georgia, serif';
    g.fillText(SYMBOLS[sym].toUpperCase(), cx, cy + 44);
    g.fillStyle = '#cbb083'; g.font = '15px Georgia, serif';
    g.fillText('▲ click to turn', cx, cy + 92);
  });
  closeHint(g, x, y, w, h);
}

export function keypadButtons() {
  const btns = [];
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  labels.forEach((d, i) => {
    btns.push({ d, x: 500 + (i % 3) * 96, y: 330 + Math.floor(i / 3) * 62, w: 84, h: 52 });
  });
  return btns;
}

export function drawKeypadOverlay(g, st, t) {
  const x = 390, y = 104, w = 500, h = 504;
  const shake = st.keypadShake > 0 ? Math.sin(t * 55) * 7 * st.keypadShake : 0;
  g.save(); g.translate(shake, 0);
  panel(g, x, y, w, h, 'WALL SAFE — KEYPAD');
  g.fillStyle = '#e8d5ae'; g.font = '19px Georgia, serif'; g.textAlign = 'center';
  g.fillText('Three digits. The clock tells the safe.', x + w / 2, y + 80);
  // display
  g.fillStyle = '#0d2b1e'; g.beginPath(); g.roundRect(x + 110, y + 102, w - 220, 62, 10); g.fill();
  g.strokeStyle = '#2fd08c'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x + 110, y + 102, w - 220, 62, 10); g.stroke();
  g.font = 'bold 44px monospace'; g.fillStyle = '#7ee2ae';
  const shown = (st.keypad + '___').slice(0, 3).split('').join(' ');
  g.fillText(shown, x + w / 2, y + 134);
  for (const b of keypadButtons()) {
    const grad = g.createLinearGradient(0, b.y, 0, b.y + b.h);
    grad.addColorStop(0, '#4a525e'); grad.addColorStop(1, '#2c313a');
    g.fillStyle = grad; g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 10); g.fill();
    g.strokeStyle = '#79828e'; g.lineWidth = 2; g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 10); g.stroke();
    g.fillStyle = b.d === 'C' ? '#ff9a8a' : '#f3e6c8';
    g.font = 'bold 27px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(b.d, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  closeHint(g, x, y, w, h);
  g.restore();
}

function closeHint(g, x, y, w, h) {
  g.fillStyle = '#b89a6a'; g.font = '16px Georgia, serif'; g.textAlign = 'center';
  g.fillText('Esc or click outside to step back', x + w / 2, y + h - 24);
}
