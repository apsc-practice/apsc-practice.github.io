// Canvas plotting helpers shared by the labs (ported from the original Study Lab).

export function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
export function rgba(name, alpha) {
  const v = cssVar(name);
  const m = /^#([0-9a-f]{6})$/i.exec(v);
  if (!m) return v;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
export function palette() {
  return {
    ink: cssVar('--ink'), muted: cssVar('--muted'), faint: cssVar('--faint'), rule: cssVar('--rule'), sheet: cssVar('--sheet'),
    accent: cssVar('--accent'), accentSoft: rgba('--accent', 0.17), bad: cssVar('--bad'), badSoft: rgba('--bad', 0.15),
    good: cssVar('--good'), warn: cssVar('--warn'), mono: cssVar('--font-mono') || 'monospace',
  };
}

export function prep(cv, aspect, maxH) {
  const w = cv.clientWidth || 600;
  const h = Math.round(Math.min(w * aspect, maxH || 9999));
  const dpr = window.devicePixelRatio || 1;
  cv.style.height = `${h}px`;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

export function niceTicks(a, b, n) {
  const span = b - a;
  const step0 = span / n;
  const mag = 10 ** Math.floor(Math.log10(step0));
  const e = step0 / mag;
  const step = e >= 7.5 ? 10 * mag : e >= 3.5 ? 5 * mag : e >= 1.5 ? 2 * mag : mag;
  const out = [];
  for (let t = Math.ceil(a / step - 1e-9) * step; t <= b + 1e-9; t += step) out.push(+t.toFixed(10));
  return out;
}
const tl = (t) => String(Math.abs(t) < 1e-10 ? 0 : +t.toPrecision(6)).replace('-', '−');

export function frame(c, xr, yr, opt = {}) {
  const { ctx, w, h } = c;
  const P = palette();
  const pad = { l: opt.l || 46, r: 14, t: 18, b: 30 };
  const X = (x) => pad.l + ((x - xr[0]) / (xr[1] - xr[0])) * (w - pad.l - pad.r);
  const Y = (y) => h - pad.b - ((y - yr[0]) / (yr[1] - yr[0])) * (h - pad.t - pad.b);
  const iX = (px) => xr[0] + ((px - pad.l) / (w - pad.l - pad.r)) * (xr[1] - xr[0]);
  const iY = (py) => yr[0] + ((h - pad.b - py) / (h - pad.t - pad.b)) * (yr[1] - yr[0]);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = P.sheet;
  ctx.fillRect(0, 0, w, h);
  const xt = opt.xticks || niceTicks(xr[0], xr[1], opt.nx || 8);
  const yt = niceTicks(yr[0], yr[1], opt.ny || 5);
  ctx.strokeStyle = P.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  xt.forEach((t) => { ctx.moveTo(X(t), pad.t); ctx.lineTo(X(t), h - pad.b); });
  yt.forEach((t) => { ctx.moveTo(pad.l, Y(t)); ctx.lineTo(w - pad.r, Y(t)); });
  ctx.stroke();
  ctx.strokeStyle = P.muted;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  const y0 = yr[0] <= 0 && yr[1] >= 0 ? Y(0) : h - pad.b;
  ctx.moveTo(pad.l, y0); ctx.lineTo(w - pad.r, y0);
  const x0 = xr[0] <= 0 && xr[1] >= 0 ? X(0) : pad.l;
  ctx.moveTo(x0, pad.t); ctx.lineTo(x0, h - pad.b);
  ctx.stroke();
  ctx.fillStyle = P.muted;
  ctx.font = `11px ${P.mono}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  xt.forEach((t, i) => ctx.fillText(opt.xfmt ? opt.xfmt(t, i) : tl(t), X(t), h - pad.b + 6));
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  yt.forEach((t) => ctx.fillText(tl(t), pad.l - 6, Y(t)));
  if (opt.xlabel) { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(opt.xlabel, w - pad.r, y0 - 4); }
  if (opt.ylabel) { ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(opt.ylabel, x0 + 6, pad.t - 2); }
  return { X, Y, iX, iY, pad };
}

export function curve(ctx, F, f, a, b, color, width = 2.2, n = 300) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    const y = f(x);
    if (i === 0) ctx.moveTo(F.X(x), F.Y(y)); else ctx.lineTo(F.X(x), F.Y(y));
  }
  ctx.stroke();
}

export function dot(ctx, x, y, r, fill, stroke) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

export const fmt = (x, d = 3) => (Number.isFinite(x) ? Number(x).toFixed(d).replace('-', '−') : '—');
export const readout = (k, v, cls = '') => `<div class="readout ${cls}"><div class="k">${k}</div><div class="v">${v}</div></div>`;

// redraw when the element changes size or the colour scheme flips
export function watch(el, draw) {
  const ro = new ResizeObserver(() => draw());
  ro.observe(el);
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onScheme = () => draw();
  mq.addEventListener?.('change', onScheme);
  return () => { ro.disconnect(); mq.removeEventListener?.('change', onScheme); };
}
