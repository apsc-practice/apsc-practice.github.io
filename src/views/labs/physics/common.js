// Shared helpers for the physics labs: a logical 760-px-wide drawing space scaled to the
// canvas, arrows, and an animation loop that stops when the lab is unmounted.
import { prep, palette } from '../canvas.js';

export const g = 9.8;

// Prepare a canvas with a 760 × H logical coordinate system scaled to its CSS width.
export function board(cv, H) {
  const c = prep(cv, H / 760, 9999);
  const s = c.w / 760;
  c.ctx.save();
  c.ctx.scale(s, s);
  c.ctx.clearRect(0, 0, 760, H);
  c.ctx.fillStyle = palette().sheet;
  c.ctx.fillRect(0, 0, 760, H);
  c.ctx.font = `13px ${palette().mono}`;
  c.ctx.textAlign = 'left';
  c.ctx.textBaseline = 'alphabetic';
  return { ctx: c.ctx, W: 760, H, done: () => c.ctx.restore() };
}

export function arrow(ctx, x1, y1, x2, y2, color, w) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
  if (L < 2) return;
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w || 2.5;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  const ux = dx / L, uy = dy / L, h = 9;
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - h * ux + 5 * uy, y2 - h * uy - 5 * ux); ctx.lineTo(x2 - h * ux - 5 * uy, y2 - h * uy + 5 * ux); ctx.closePath(); ctx.fill();
}

// requestAnimationFrame loop with dt in seconds; returns a stop function.
export function loop(fn) {
  let raf = 0, last = null, alive = true;
  const tick = (ts) => {
    if (!alive) return;
    if (last === null) last = ts;
    const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    fn(dt);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => { alive = false; cancelAnimationFrame(raf); };
}

export const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const sub = (s) => s; // placeholder for markup helpers
