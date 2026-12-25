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
  const poly = (pts, cls) => `<polygon class="${cls}" points="${pts.map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join(' ')}"/>`;
  // An arrow from (x1, y1) to (x2, y2) with a small open head.
  const arrow = (x1, y1, x2, y2, cls) => {
    const ax = X(x1), ay = Y(y1), bx = X(x2), by = Y(y2);
    const len = Math.hypot(bx - ax, by - ay);
    if (len < 2) return '';
    const ux = (bx - ax) / len, uy = (by - ay) / len;
    const hx = bx - 10 * ux, hy = by - 10 * uy;
    return `<path class="${cls}" d="M${ax} ${ay}L${bx} ${by}M${(hx - 4.5 * uy).toFixed(1)} ${(hy + 4.5 * ux).toFixed(1)}L${bx} ${by}L${(hx + 4.5 * uy).toFixed(1)} ${(hy - 4.5 * ux).toFixed(1)}"/>`;
  };
  return { X, Y, grid, curve, line, dot, text, poly, arrow, w, h };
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
  // APSC 174: what a 2 x 2 matrix does to the plane, and which directions it leaves alone.
  matrix: {
    title: 'What a 2 × 2 matrix does to the plane',
    intro: 'The columns of A are where (1, 0) and (0, 1) land. The shaded shape is the image of the unit square, and its area is |det A|. Dashed lines mark the eigenvector directions: vectors on them are stretched but not turned.',
    h: 420,
    controls: [{ k: 'a', label: 'a₁₁', min: -2, max: 2, step: 0.25, v: 1.5 }, { k: 'b', label: 'a₁₂', min: -2, max: 2, step: 0.25, v: 0.5 }, { k: 'c', label: 'a₂₁', min: -2, max: 2, step: 0.25, v: 0.5 }, { k: 'd', label: 'a₂₂', min: -2, max: 2, step: 0.25, v: 1.5 }],
    draw(p) {
      const F = frame({ x: [-4.2, 4.2], y: [-2.74, 2.74], h: 420 });
      const det = p.a * p.d - p.b * p.c;
      const tr = p.a + p.d;
      const disc = tr * tr - 4 * det;
      let svg = F.grid({ xl: 'x', yl: 'y' }) + F.poly([[0, 0], [1, 0], [1, 1], [0, 1]], 'dash') + F.poly([[0, 0], [p.a, p.c], [p.a + p.b, p.c + p.d], [p.b, p.d]], 'area');
      let eig = 'not real (the matrix rotates)';
      if (disc >= 0) {
        const l1 = (tr + Math.sqrt(disc)) / 2, l2 = (tr - Math.sqrt(disc)) / 2;
        eig = Math.abs(l1 - l2) < 1e-9 ? fmt(l1) : `${fmt(l2)} and ${fmt(l1)}`;
        for (const l of Math.abs(l1 - l2) < 1e-9 ? [l1] : [l1, l2]) {
          // (A - l I) v = 0: use whichever row is not zero
          let vx = p.b, vy = l - p.a;
          if (Math.hypot(vx, vy) < 1e-9) { vx = l - p.d; vy = p.c; }
          if (Math.hypot(vx, vy) < 1e-9) continue; // a multiple of the identity: every direction
          const s = 6 / Math.hypot(vx, vy);
          svg += F.line(-vx * s, -vy * s, vx * s, vy * s, 'dash');
        }
      }
      svg += F.arrow(0, 0, p.a, p.c, 'c2') + F.arrow(0, 0, p.b, p.d, 'c3') + F.text(p.a, p.c, 'A(1, 0)') + F.text(p.b, p.d, 'A(0, 1)');
      return { svg, legend: [['c2', 'image of (1, 0): first column'], ['c3', 'image of (0, 1): second column']],
        readouts: [['A', `[ ${fmt(p.a)}  ${fmt(p.b)} ;  ${fmt(p.c)}  ${fmt(p.d)} ]`], ['det A (area factor)', fmt(det), Math.abs(det) < 1e-9 ? 'neg' : ''], ['eigenvalues', eig]] };
    },
  },
  // APSC 112: the exponential approach of a capacitor, and what the time constant means.
  rc: {
    title: 'Charging and discharging through a resistor',
    intro: 'The time constant τ = RC sets the pace. After one τ a charging capacitor has reached 63% of the supply voltage, and a discharging one has fallen to 37%. The time axis is fixed, so a larger R or C visibly slows the curve.',
    selects: [{ k: 'mode', label: 'Mode', options: [['up', 'Charging'], ['down', 'Discharging']], v: 'up' }],
    controls: [{ k: 'R', label: 'R (kΩ)', min: 1, max: 100, step: 1, v: 20 }, { k: 'C', label: 'C (μF)', min: 10, max: 500, step: 10, v: 100 }, { k: 'E', label: 'ε (V)', min: 1, max: 24, step: 0.5, v: 12 }],
    draw(p) {
      const tau = p.R * 1e3 * p.C * 1e-6;
      const F = frame({ x: [0, 20], y: [0, 25] });
      const V = (t) => (p.mode === 'up' ? p.E * (1 - Math.exp(-t / tau)) : p.E * Math.exp(-t / tau));
      let svg = F.grid({ xl: 't (s)', yl: 'V across C (V)' }) + F.line(0, p.E, 20, p.E, 'dash') + F.text(20, p.E, `ε = ${fmt(p.E)} V`, 'end', -6, -6) + F.curve(V, 'c2');
      if (tau <= 20) svg += F.line(tau, 0, tau, V(tau), 'probe') + F.dot(tau, V(tau), 'd2') + F.text(tau, V(tau), 'τ', 'start', 8, p.mode === 'up' ? 14 : -8);
      return { svg, legend: [['c2', 'voltage across the capacitor']],
        readouts: [['τ = RC', `${fmt(tau)} s`], ['V at t = τ', `${fmt(V(tau))} V`], [p.mode === 'up' ? 'time to reach 99%' : 'time to fall to 1%', `${fmt(tau * Math.log(100))} s`], ['current at t = 0', `${fmt(p.E / p.R)} mA`]] };
    },
  },
  // APSC 132: first-order decay with an Arrhenius rate constant.
  kinetics: {
    title: 'A first-order reaction and its temperature',
    intro: 'The curve is [A]/[A]₀ = e^(−kt), with k = A·e^(−Ea/RT) and A fixed at 10¹³ s⁻¹. A few kelvin, or a few kJ/mol of activation energy, change the half-life by a large factor.',
    controls: [{ k: 'T', label: 'Temperature (K)', min: 280, max: 360, step: 1, v: 300 }, { k: 'Ea', label: 'Eₐ (kJ/mol)', min: 60, max: 100, step: 1, v: 80 }],
    draw(p) {
      const k = 1e13 * Math.exp((-p.Ea * 1000) / (8.314 * p.T));
      const half = Math.log(2) / k;
      const F = frame({ x: [0, 60], y: [0, 1.05] });
      let svg = F.grid({ xl: 't (s)', yl: '[A] / [A]₀' }) + F.line(0, 0.5, 60, 0.5, 'dash') + F.curve((t) => Math.exp(-k * t), 'c2');
      if (half <= 60) svg += F.line(half, 0, half, 0.5, 'probe') + F.dot(half, 0.5, 'd2') + F.text(half, 0.5, 'half-life', 'start', 8, -8);
      return { svg, legend: [['c2', 'fraction of reactant remaining']],
        readouts: [['rate constant k', `${fmt(k, 4)} s⁻¹`], ['half-life', `${fmt(half, 2)} s`], ['left after 60 s', `${fmt(100 * Math.exp(-k * 60), 1)} %`]] };
    },
  },
  // APSC 182: reactions, shear and bending moment for a point load that can be moved.
  beam: {
    title: 'A point load on a simply supported beam',
    intro: 'Slide the load along the 6 m span. The reactions follow from moments about each support, the shear diagram steps down by P at the load, and the bending moment peaks under it, where the shear changes sign.',
    h: 440,
    controls: [{ k: 'a', label: 'Load position a (m)', min: 0.5, max: 5.5, step: 0.25, v: 2 }, { k: 'P', label: 'Load P (kN)', min: 2, max: 20, step: 1, v: 12 }],
    draw(p) {
      const L = 6;
      const A = (p.P * (L - p.a)) / L;
      const B = (p.P * p.a) / L;
      const M = A * p.a;
      const S = frame({ x: [0, L], y: [0, 1], pad: [8, 16, 8, 44], h: 116 });
      const V = frame({ x: [0, L], y: [-21, 21], pad: [8, 16, 20, 44], h: 150 });
      const Mo = frame({ x: [0, L], y: [0, 32], pad: [8, 16, 26, 44], h: 170 });
      const sketch = `<rect class="body" x="${S.X(0)}" y="${S.Y(0.58)}" width="${S.X(L) - S.X(0)}" height="${S.Y(0.5) - S.Y(0.58)}"/>
        <path class="c1" d="M${S.X(0)} ${S.Y(0.5)}l-9 15h18Z"/><circle class="body" cx="${S.X(L)}" cy="${S.Y(0.5) + 8}" r="7.5"/>
        ${S.arrow(p.a, 1, p.a, 0.6, 'c2')}${S.arrow(0, 0.02, 0, 0.3, 'c3')}${S.arrow(L, 0.02, L, 0.3, 'c3')}
        ${S.text(p.a, 0.92, `P = ${fmt(p.P)} kN`, p.a > 4 ? 'end' : 'start', p.a > 4 ? -8 : 8, 4)}${S.text(0, 0.1, `A = ${fmt(A)} kN`, 'start', 8, 0)}${S.text(L, 0.1, `B = ${fmt(B)} kN`, 'end', -8, 0)}`;
      const shear = V.grid({ yl: 'V (kN)' }) + V.poly([[0, 0], [0, A], [p.a, A], [p.a, 0]], 'area') + V.poly([[p.a, 0], [p.a, -B], [L, -B], [L, 0]], 'area2')
        + `<polyline class="c2" points="${[[0, 0], [0, A], [p.a, A], [p.a, -B], [L, -B], [L, 0]].map(([x, y]) => `${V.X(x).toFixed(1)},${V.Y(y).toFixed(1)}`).join(' ')}"/>`;
      const moment = Mo.grid({ xl: 'x (m)', yl: 'M (kN·m)' }) + Mo.poly([[0, 0], [p.a, M], [L, 0]], 'area') + `<polyline class="c2" points="${[[0, 0], [p.a, M], [L, 0]].map(([x, y]) => `${Mo.X(x).toFixed(1)},${Mo.Y(y).toFixed(1)}`).join(' ')}"/>` + Mo.dot(p.a, M, 'd2');
      return { svg: `<g>${sketch}</g><g transform="translate(0 116)">${shear}</g><g transform="translate(0 266)">${moment}</g>`,
        legend: [['c2', 'load, shear force and bending moment'], ['c3', 'support reactions']],
        readouts: [['reaction at A', `${fmt(A)} kN`], ['reaction at B', `${fmt(B)} kN`], ['maximum moment, under the load', `${fmt(M)} kN·m`]] };
    },
  },
  // APSC 142: bubble sort one comparison at a time.
  sort: {
    title: 'Bubble sort, one comparison at a time',
    intro: 'Drag the slider to step through the sort. The two highlighted bars have just been compared, and swapped if they were out of order. After each pass the largest remaining value has settled at the right-hand end.',
    controls: [{ k: 'k', label: 'Comparisons done', min: 0, max: 21, step: 1, v: 0 }],
    draw(p) {
      const a = [7, 3, 8, 1, 4, 6, 2];
      const n = a.length;
      let done = 0, swaps = 0, pair = -1, pass = 0, settled = 0;
      outer: for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - 1 - i; j++) {
          if (done === p.k) break outer;
          pass = i + 1;
          pair = j;
          if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swaps++; }
          done++;
          if (j === n - 2 - i) settled = i + 1;
        }
      }
      if (done === 21) settled = n;
      const F = frame({ x: [0, n], y: [0, 9], pad: [14, 16, 28, 16] });
      let svg = '';
      a.forEach((v, i) => {
        const cls = i >= n - settled ? 'area2' : pair >= 0 && (i === pair || i === pair + 1) ? 'area' : 'body';
        svg += F.poly([[i + 0.12, 0], [i + 0.12, v], [i + 0.88, v], [i + 0.88, 0]], cls) + F.text(i + 0.5, v, String(v), 'middle', 0, -6) + `<text class="t" x="${F.X(i + 0.5)}" y="${F.Y(0) + 17}" text-anchor="middle">a[${i}]</text>`;
      });
      return { svg, legend: [],
        readouts: [['pass', p.k === 0 ? 'not started' : String(pass)], ['swaps so far', String(swaps)], ['array', a.join(' ')], ['settled at the end', `${settled} of ${n}`]] };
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
    <svg class="nb-plot" viewBox="0 0 ${W} ${wd.h || H}" role="img" aria-label="${esc(wd.title)}"></svg>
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
