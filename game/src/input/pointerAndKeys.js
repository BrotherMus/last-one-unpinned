// Mouse and keyboard, turned into the game's own coordinates and handed on. The
// canvas is always 1280 by 800 inside; this file maps the window to it.

import { VIEW } from '../render/inkStyle.js';

function toGamePoint(canvas, event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * VIEW.width,
    y: ((event.clientY - box.top) / box.height) * VIEW.height,
  };
}

// handlers: { onMove(x, y), onClick(x, y), onWheel(x, y, direction), onKey(key) }
export function listenForPointerAndKeys(canvas, handlers) {
  canvas.addEventListener('mousemove', (event) => {
    const p = toGamePoint(canvas, event);
    handlers.onMove(p.x, p.y);
  });
  canvas.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;
    const p = toGamePoint(canvas, event);
    handlers.onMove(p.x, p.y);
    handlers.onClick(p.x, p.y);
  });
  canvas.addEventListener('wheel', (event) => {
    const p = toGamePoint(canvas, event);
    handlers.onWheel(p.x, p.y, event.deltaY > 0 ? 1 : -1);
    event.preventDefault();
  }, { passive: false });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const handled = handlers.onKey(event.key);
    if (handled) event.preventDefault();
  });
}
