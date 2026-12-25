// Adjustable graphs for the winter-term study guides. Each widget is a few sliders, an SVG
// drawn on graph paper and a row of readouts; moving a slider redraws it. No animation loop.
import { esc } from '../../lib/dom.js';

const W = 640;
const H = 340;
const fmt = (v, d = 3) => (Number.isFinite(v) ? (Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-3 && v !== 0) ? v.toExponential(2) : String(Number(v.toFixed(d)))) : '—');

// Plot frame: maps (x, y) to the SVG box and builds grid, axes and curves as SVG strings.
export function frame({ x, y, pad = [14, 16, 28, 44], w = W, h = H }) {
  const [pt, pr, pb, pl] = pad;
  const X = (v) => pl + ((v - x[0]) / (x[1] - x[0])) * (w - pl - pr);
  const Y = (v) => h - pb - ((v - y[0]) / (y[1] - y[0])) * (h - pt - pb);
  const nice = (span) => { const r = span / 6; const p = 10 ** Math.floor(Math.log10(r)); const m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
  const ticks = (lo, hi) => { const s = nice(hi - lo); const out = []; for (let v = Math.ceil(lo / s - 1e-9) * s; v <= hi + 1e-9; v += s) out.push(Math.abs(v) < 1e-12 ? 0 : v); return out; };
  const grid = ({ xl = '', yl = '' } = {}) => {
    let s = '';
    for (const v of ticks(x[0], x[1])) s += `<line class="g" x1="${X(v)}" y1="${pt}" x2="${X(v)}" y2="${h - pb}"/><text class="t" x="${X(v)}" y="${h - pb + 16}" text-anchor="middle">${fmt(v)}</text>`;
    for (const v of ticks(y[0], y[1])) s += `<line class="g" x1="${pl}" y1="${Y(v)}" x2="${w - pr}" y2="${Y(v)}"/><text class="t" x="${pl - 7}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
    if (y[0] <= 0 && y[1] >= 0) s += `<line class="ax" x1="${pl}" y1="${Y(0)}" x2="${w - pr}" y2="${Y(0)}"/>`;
    if (x[0] <= 0 && x[1] >= 0) s += `<line class="ax" x1="${X(0)}" y1="${pt}" x2="${X(0)}" y2="${h - pb}"/>`;
    if (xl) s += `<text class="t lab" x="${w - pr}" y="${h - pb - 7}" text-anchor="end">${esc(xl)}</text>`;
    if (yl) s += `<text class="t lab" x="${pl + 7}" y="${pt + 11}">${esc(yl)}</text>`;
    return s;
  };
  // A curve y = f(x); points outside the frame break the path instead of streaking across it.
  const curve = (f, cls, n = 260) => {
    let d = '';
    let pen = false;
    const lo = y[0] - 0.02 * (y[1] - y[0]);
    const hi = y[1] + 0.02 * (y[1] - y[0]);
    for (let i = 0; i <= n; i++) {
      const xv = x[0] + ((x[1] - x[0]) * i) / n;
      const yv = f(xv);
      if (!Number.isFinite(yv) || yv < lo || yv > hi) { pen = false; continue; }
      d += `${pen ? 'L' : 'M'}${X(xv).toFixed(1)} ${Y(yv).toFixed(1)}`;
      pen = true;
    }
    return `<path class="${cls}" d="${d}"/>`;
  };
  const line = (x1, y1, x2, y2, cls) => `<line class="${cls}" x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}"/>`;
  const dot = (xv, yv, cls) => `<circle class="${cls}" cx="${X(xv)}" cy="${Y(yv)}" r="4.5"/>`;
  const text = (xv, yv, s, anchor = 'start', dx = 6, dy = -6) => `<text class="t lab" x="${X(xv) + dx}" y="${Y(yv) + dy}" text-anchor="${anchor}">${esc(s)}</text>`;
  return { X, Y, grid, curve, line, dot, text, w, h };
}

const fact = (n) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
const SERIES = {
  sin: { label: 'sin x', f: Math.sin, term: (k, x) => (k % 2 ? ((k % 4 === 1 ? 1 : -1) * x ** k) / fact(k) : 0), x: [-7, 7], y: [-3, 3] },
  exp: { label: 'eˣ', f: Math.exp, term: (k, x) => x ** k / fact(k), x: [-4, 3], y: [-2, 12] },
  ln: { label: 'ln(1 + x)', f: (x) => (x > -1 ? Math.log(1 + x) : NaN), term: (k, x) => (k === 0 ? 0 : ((k % 2 ? 1 : -1) * x ** k) / k), x: [-1.5, 2.5], y: [-3, 2.5], R: 1 },
  geo: { label: '1 / (1 − x)', f: (x) => (x < 1 ? 1 / (1 - x) : NaN), term: (k, x) => x ** k, x: [-2, 2], y: [-2, 6], R: 1 },
};

export const WIDGETS = {
  // APSC 172: how a Taylor polynomial hugs its function, and where it stops.
  taylor: {
    title: 'Taylor polynomials about 0',
    intro: 'Raise the degree and watch the polynomial follow the function further out. For ln(1 + x) and 1/(1 − x) it never gets past |x| = 1: that is the radius of convergence.',
    selects: [{ k: 'fn', label: 'Function', options: Object.entries(SERIES).map(([k, s]) => [k, s.label]), v: 'sin' }],
    controls: [{ k: 'n', label: 'Degree n', min: 0, max: 11, step: 1, v: 3 }, { k: 'x', label: 'Test point x', min: -3, max: 3, step: 0.05, v: 1 }],
    draw(p) {
      const S = SERIES[p.fn];
      const T = (x) => { let s = 0; for (let k = 0; k <= p.n; k++) s += S.term(k, x); return s; };
      const F = frame({ x: S.x, y: S.y });
      const xv = Math.max(S.x[0], Math.min(S.x[1], p.x));
      const fx = S.f(xv);
      const tx = T(xv);
      let svg = F.grid({ xl: 'x', yl: 'y' });
      if (S.R) svg += F.line(-S.R, S.y[0], -S.R, S.y[1], 'dash') + F.line(S.R, S.y[0], S.R, S.y[1], 'dash') + F.text(S.R, S.y[1], '|x| = 1', 'start', 6, 16);
      svg += F.curve(S.f, 'c1') + F.curve(T, 'c2') + F.line(xv, S.y[0], xv, S.y[1], 'probe');
      if (Number.isFinite(fx)) svg += F.dot(xv, fx, 'd1');
      if (tx > S.y[0] && tx < S.y[1]) svg += F.dot(xv, tx, 'd2');
      return { svg, legend: [['c1', S.label], ['c2', `Taylor polynomial, degree ${p.n}`]],
        readouts: [['f(x)', fmt(fx, 5)], [`T${p.n}(x)`, fmt(tx, 5)], ['error |f − T|', Number.isFinite(fx) ? fmt(Math.abs(fx - tx), 5) : '—', Math.abs(fx - tx) < 0.01 ? 'ok' : '']] };
    },
  },
};

// Build one widget inside host. Returns a cleanup function.
export function mountWidget(host, id) {
  const wd = WIDGETS[id];
  if (!wd) { host.remove(); return null; }
  const p = {};
  (wd.controls || []).forEach((c) => { p[c.k] = c.v; });
  (wd.selects || []).forEach((c) => { p[c.k] = c.v; });
  host.classList.add('nb-widget');
  host.innerHTML = `<div class="nb-head"><span class="nb-tag">Adjustable graph</span><h3>${esc(wd.title)}</h3><p>${esc(wd.intro)}</p></div>
    <div class="lab-controls">${(wd.selects || []).map((c) => `<label>${esc(c.label)} <select class="select" data-k="${c.k}">${c.options.map(([v, l]) => `<option value="${v}"${v === c.v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`).join('')}
      ${(wd.controls || []).map((c) => `<label class="range">${esc(c.label)} <input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.v}"> <output class="mono" data-o="${c.k}"></output></label>`).join('')}</div>
    <svg class="nb-plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(wd.title)}"></svg>
    <div class="nb-legend"></div><div class="readouts"></div>`;
  const svg = host.querySelector('svg');
  const redraw = () => {
    const r = wd.draw(p);
    svg.innerHTML = r.svg;
    host.querySelector('.nb-legend').innerHTML = (r.legend || []).map(([cls, label]) => `<span><i class="${cls}"></i>${esc(label)}</span>`).join('');
    host.querySelector('.readouts').innerHTML = r.readouts.map(([k, v, cls]) => `<div class="readout ${cls || ''}"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`).join('');
    (wd.controls || []).forEach((c) => { host.querySelector(`[data-o="${c.k}"]`).textContent = (c.fmt || fmt)(p[c.k]); });
  };
  const onInput = (e) => {
    const k = e.target.dataset.k;
    if (!k) return;
    p[k] = e.target.type === 'range' ? Number(e.target.value) : e.target.value;
    redraw();
  };
  host.addEventListener('input', onInput);
  redraw();
  return () => host.removeEventListener('input', onInput);
}
