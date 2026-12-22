// Mouse + keyboard input. The canvas is scaled to fit the window while the
// game thinks in a fixed 1280x720 space; this module converts coordinates.
export function fitCanvas(canvas) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  canvas.width = Math.round(1280 * scale * dpr);
  canvas.height = Math.round(720 * scale * dpr);
  return { scale: scale * dpr, cssScale: scale };
}

export function toGame(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) / r.width * 1280,
    y: (ev.clientY - r.top) / r.height * 720,
  };
}

export function bindInput(canvas, handlers) {
  canvas.addEventListener('pointermove', ev => handlers.move(toGame(canvas, ev)));
  canvas.addEventListener('pointerdown', ev => handlers.down(toGame(canvas, ev)));
  window.addEventListener('keydown', ev => {
    if (['Tab', ' ', 'ArrowUp', 'ArrowDown'].includes(ev.key)) ev.preventDefault();
    handlers.key(ev.key);
  });
  window.addEventListener('resize', () => handlers.resize());
}
