// Inventory model + the bottom inventory bar drawing.
// Items are found in the room and used automatically on the right lock,
// but clicking an item also explains it (and the oil flask refills the lamp).
export const ITEMS = {
  key:  { label: 'BRASS KEY',   sub: 'for Lock 1',  color: '#e8b64c' },
  seal: { label: 'EMERALD SEAL', sub: 'for Lock 2', color: '#2fd08c' },
  oil:  { label: 'OIL FLASK',   sub: 'click: refill', color: '#f08c3a' },
  note: { label: 'TORN NOTE',   sub: 'a clue',      color: '#e8dcc0' },
};
export const SLOT_ORDER = ['key', 'seal', 'oil', 'note'];

export function drawItemIcon(g, id, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (id === 'key') {
    g.strokeStyle = '#e8b64c'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.arc(-12, 0, 9, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(-4, 0); g.lineTo(20, 0); g.stroke();
    g.beginPath(); g.moveTo(13, 0); g.lineTo(13, 9); g.moveTo(20, 0); g.lineTo(20, 11); g.stroke();
    g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(-15, -4, 2.4, 0, Math.PI * 2); g.fill();
  } else if (id === 'seal') {
    g.fillStyle = '#123f2c'; g.beginPath(); g.arc(0, 0, 17, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2fd08c'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 15, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#2fd08c';
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, r = i % 2 ? 5 : 11;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath(); g.fill();
    g.fillStyle = '#d9ffe9'; g.beginPath(); g.arc(0, 0, 3, 0, Math.PI * 2); g.fill();
  } else if (id === 'oil') {
    g.fillStyle = '#7a4a1e'; g.beginPath(); g.roundRect(-9, -4, 18, 22, 5); g.fill();
    g.fillStyle = '#f08c3a'; g.beginPath(); g.roundRect(-7, 4, 14, 12, 4); g.fill();
    g.fillStyle = '#c98a3a'; g.fillRect(-4, -14, 8, 10);
    g.fillStyle = '#5a3410'; g.fillRect(-5, -17, 10, 4);
    g.fillStyle = '#ffd9a0'; g.beginPath(); g.ellipse(0, -20, 4, 6, 0, 0, Math.PI * 2); g.fill();
  } else { // note
    g.fillStyle = '#e8dcc0'; g.beginPath();
    g.moveTo(-13, -16); g.lineTo(8, -16); g.lineTo(14, -9); g.lineTo(12, 16); g.lineTo(-13, 14);
    g.closePath(); g.fill();
    g.strokeStyle = '#8a7a55'; g.lineWidth = 2;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-8, -7 + i * 6); g.lineTo(7 - (i % 2) * 4, -7 + i * 6); g.stroke(); }
  }
  g.restore();
}

export function drawInventory(g, state, hoverId) {
  // bar background
  const grad = g.createLinearGradient(0, 618, 0, 720);
  grad.addColorStop(0, '#2b1d12'); grad.addColorStop(1, '#17100a');
  g.fillStyle = grad; g.fillRect(0, 618, 1280, 102);
  g.fillStyle = '#c98a3a'; g.fillRect(0, 618, 1280, 3);
  g.fillStyle = '#f3d9a4'; g.font = 'bold 17px Georgia, serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText('INVENTORY', 22, 640);
  g.fillStyle = '#b89a6a'; g.font = '13px Georgia, serif';
  g.fillText('what you have found', 22, 662);

  SLOT_ORDER.forEach((id, i) => {
    const x = 168 + i * 168, y = 630, w = 152, h = 78;
    const has = state.inv.includes(id);
    const used = (id === 'key' && state.locks[0]) || (id === 'seal' && state.locks[1]);
    g.fillStyle = has ? (hoverId === id ? '#4a341c' : '#3a2817') : '#211710';
    g.strokeStyle = has ? ITEMS[id].color : '#4a3a26'; g.lineWidth = has ? 2.5 : 1.5;
    g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill(); g.stroke();
    if (has) {
      drawItemIcon(g, id, x + 34, y + 36, 1);
      g.fillStyle = '#fff2d8'; g.font = 'bold 15px Georgia, serif'; g.textAlign = 'left';
      g.fillText(ITEMS[id].label, x + 60, y + 28);
      g.fillStyle = used ? '#7ee2ae' : '#cbb083'; g.font = '13px Georgia, serif';
      g.fillText(used ? '✓ in the door' : ITEMS[id].sub, x + 60, y + 50);
    } else {
      g.fillStyle = '#5d4c34'; g.font = '26px Georgia, serif'; g.textAlign = 'center';
      g.fillText('?', x + w / 2, y + 30);
      g.font = '12px Georgia, serif'; g.fillText('not found yet', x + w / 2, y + 56);
    }
  });

  // message / narration line on the right of the bar
  g.textAlign = 'left';
  g.fillStyle = '#ffe9bd'; g.font = 'italic 17px Georgia, serif';
  wrapText(g, state.message, 862, 644, 396, 22, 3);
}

export function wrapText(g, text, x, y, maxW, lineH, maxLines) {
  const words = String(text).split(' '); let line = '', lines = 0;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (g.measureText(test).width > maxW && line) {
      g.fillText(line, x, y + lines * lineH); lines++; line = w;
      if (lines >= maxLines) return;
    } else line = test;
  }
  if (line && lines < maxLines) g.fillText(line, x, y + lines * lineH);
}

export function inventoryHit(x, y) {
  if (y < 630 || y > 708) return null;
  for (let i = 0; i < SLOT_ORDER.length; i++) {
    const sx = 168 + i * 168;
    if (x >= sx && x <= sx + 152) return SLOT_ORDER[i];
  }
  return null;
}
