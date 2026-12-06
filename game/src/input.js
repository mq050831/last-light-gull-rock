// Mouse and keyboard input: hover tells the cursor what a hotspot answers,
// clicks walk Wren there, keys do the same jobs without a mouse.
import { FIELD, HOTSPOTS } from './config.js';
import { hotspotById, verbFor } from './state.js';

export const ACTION_CONFIRM = 1;

export function createInput(canvas, onHover, onClick, onKey) {
  let hover = null; // { kind: 'hotspot'|'item'|'ground', id, label }
  let mouseX = 0;
  let mouseY = 0;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
  }

  function hotspotAt(x, y) {
    return HOTSPOTS.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) ?? null;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toLogical(event);
    mouseX = p.x;
    mouseY = p.y;
    const h = hotspotAt(p.x, p.y);
    hover = h ? { kind: 'hotspot', id: h.id, label: h.label } : { kind: 'ground', id: null, label: '' };
    onHover(hover, p);
  });
  canvas.addEventListener('mouseleave', () => {
    hover = null;
    onHover(null, { x: mouseX, y: mouseY });
  });
  canvas.addEventListener('click', (event) => {
    const p = toLogical(event);
    onClick(p, hotspotAt(p.x, p.y));
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') { onKey(ACTION_CONFIRM); event.preventDefault(); }
    if (event.key === 'm' || event.key === 'M') onKey('mute');
    if (event.key === 'Escape') onKey('escape');
  });

  return {
    get hover() { return hover; },
    /** The verb label the cursor shows for the hovered hotspot, if any. */
    hoverVerb(state) {
      if (!hover || hover.kind !== 'hotspot') return '';
      const h = hotspotById(hover.id);
      return h ? `${verbFor(state, h)} ${h.label}` : '';
    },
  };
}
