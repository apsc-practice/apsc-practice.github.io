// Implicit differentiation on conics and other implicit curves. Drag a point along
// the curve; the tangent comes from dy/dx = −F_x / F_y and the differentiation is
// shown term by term. Curves are traced with marching squares on F(x, y) = 0.
import { prep, frame, dot, fmt, readout, palette, watch } from './canvas.js';
import { renderMath } from '../../lib/katex.js';

const CURVES = [
  { id: 'circle', label: 'Circle  x² + y² = 25', eq: 'x^2+y^2=25', range: [-7, 7, -7, 7],
    F: (x, y) => x * x + y * y - 25, Fx: (x, y) => 2 * x, Fy: (x, y) => 2 * y,
    steps: ['\\frac{d}{dx}\\big(x^2\\big)+\\frac{d}{dx}\\big(y^2\\big)=\\frac{d}{dx}(25)', '2x+2y\\,\\frac{dy}{dx}=0', '\\frac{dy}{dx}=-\\frac{x}{y}'],
    FxTex: '2x', FyTex: '2y', slopeTex: '-\\dfrac{x}{y}', start: [3, 4],
    nice: [[3, 4, '(3, 4)'], [-3, 4, '(−3, 4)'], [4, -3, '(4, −3)'], [5, 0, '(5, 0): vertical tangent'], [0, -5, '(0, −5): horizontal tangent']],
    why: 'The term y² needs the chain rule because y depends on x: d/dx(y²) = 2y · dy/dx. Forgetting that factor is the single most common implicit-differentiation error.' },
  { id: 'ellipse', label: 'Ellipse  4x² + 9y² = 36', eq: '4x^2+9y^2=36', range: [-4.5, 4.5, -3.5, 3.5],
    F: (x, y) => 4 * x * x + 9 * y * y - 36, Fx: (x, y) => 8 * x, Fy: (x, y) => 18 * y,
    steps: ['8x+18y\\,\\frac{dy}{dx}=0', '\\frac{dy}{dx}=-\\frac{8x}{18y}=-\\frac{4x}{9y}'],
    FxTex: '8x', FyTex: '18y', slopeTex: '-\\dfrac{4x}{9y}', start: [1.8, 1.6],
    nice: [[1.8, 1.6, '(1.8, 1.6)'], [-1.8, -1.6, '(−1.8, −1.6)'], [0, 2, '(0, 2): horizontal tangent'], [3, 0, '(3, 0): vertical tangent'], [2.4, -1.2, '(2.4, −1.2)']],
    why: 'Same pattern as the circle. Horizontal tangents sit where the numerator 8x is zero (x = 0), vertical tangents where the denominator 18y is zero (y = 0), and both are on the curve.' },
  { id: 'hyperbola', label: 'Hyperbola  xy = 4', eq: 'xy=4', range: [-7, 7, -7, 7],
    F: (x, y) => x * y - 4, Fx: (x, y) => y, Fy: (x, y) => x,
    steps: ['\\frac{d}{dx}(xy)=\\frac{d}{dx}(4)', '1\\cdot y+x\\,\\frac{dy}{dx}=0\\quad\\text{(product rule)}', '\\frac{dy}{dx}=-\\frac{y}{x}'],
    FxTex: 'y', FyTex: 'x', slopeTex: '-\\dfrac{y}{x}', start: [2, 2],
    nice: [[2, 2, '(2, 2)'], [1, 4, '(1, 4)'], [4, 1, '(4, 1)'], [-2, -2, '(−2, −2)'], [-0.5, -8, '(−0.5, −8)']],
    why: 'A product of x and y needs the product rule, and the y factor carries dy/dx. Check: y = 4/x gives y′ = −4/x² = −y/x, the same thing.' },
  { id: 'parab', label: 'Rotated parabola  (x − y)² + 6x − 10y + 29 = 0   (2015 final · 2024 Midterm 2)', eq: '(x-y)^2+6x-10y+29=0', range: [-1, 13, 1, 13],
    F: (x, y) => (x - y) * (x - y) + 6 * x - 10 * y + 29, Fx: (x, y) => 2 * (x - y) + 6, Fy: (x, y) => -2 * (x - y) - 10,
    steps: ['2(x-y)\\Big(1-\\frac{dy}{dx}\\Big)+6-10\\,\\frac{dy}{dx}=0', '2(x-y)+6=\\big(2(x-y)+10\\big)\\frac{dy}{dx}', '\\frac{dy}{dx}=\\frac{x-y+3}{x-y+5}'],
    FxTex: '2(x-y)+6', FyTex: '-2(x-y)-10', slopeTex: '\\dfrac{x-y+3}{x-y+5}', start: [5, 6],
    nice: [[5, 6, '(5, 6)'], [10, 9, '(10, 9)'], [2, 9, '(2, 9)'], [2, 5, '(2, 5): horizontal tangent'], [1, 6, '(1, 6): vertical tangent']],
    why: 'The (x − y)² term is a chain rule with inner derivative (1 − dy/dx), so dy/dx appears in two places and has to be collected on one side before you can solve for it. This exact curve has appeared on a final and on Midterm 2.' },
  { id: 'tilted', label: 'Tilted ellipse  x² + xy + y² = 7', eq: 'x^2+xy+y^2=7', range: [-4, 4, -4, 4],
    F: (x, y) => x * x + x * y + y * y - 7, Fx: (x, y) => 2 * x + y, Fy: (x, y) => x + 2 * y,
    steps: ['2x+\\Big(y+x\\,\\frac{dy}{dx}\\Big)+2y\\,\\frac{dy}{dx}=0', '(x+2y)\\frac{dy}{dx}=-(2x+y)', '\\frac{dy}{dx}=-\\frac{2x+y}{x+2y}'],
    FxTex: '2x+y', FyTex: 'x+2y', slopeTex: '-\\dfrac{2x+y}{x+2y}', start: [1, 2],
    nice: [[1, 2, '(1, 2)'], [2, 1, '(2, 1)'], [-1, 3, '(−1, 3)'], [3, -1, '(3, −1)'], [-3, 1, '(−3, 1)'], [1, -3, '(1, −3)']],
    why: 'Three different rules in one line: power rule, product rule (for xy) and chain rule (for y²). Horizontal tangents are where 2x + y = 0 on the curve; vertical ones where x + 2y = 0.' },
  { id: 'folium', label: 'Folium  x³ + y³ = 6xy   (Final B Q3a)', eq: 'x^3+y^3=6xy', range: [-4, 5, -4, 5],
    F: (x, y) => x ** 3 + y ** 3 - 6 * x * y, Fx: (x, y) => 3 * x * x - 6 * y, Fy: (x, y) => 3 * y * y - 6 * x,
    steps: ['3x^2+3y^2\\,\\frac{dy}{dx}=6y+6x\\,\\frac{dy}{dx}', '(3y^2-6x)\\frac{dy}{dx}=6y-3x^2', '\\frac{dy}{dx}=\\frac{2y-x^2}{y^2-2x}'],
    FxTex: '3x^2-6y', FyTex: '3y^2-6x', slopeTex: '\\dfrac{2y-x^2}{y^2-2x}', start: [3, 3],
    nice: [[3, 3, '(3, 3)'], [4 / 3, 8 / 3, '(4/3, 8/3)'], [8 / 3, 4 / 3, '(8/3, 4/3)']],
    why: 'dy/dx terms appear on both sides. Move them together, factor out dy/dx, then divide. At the origin both F_x and F_y are 0, so the formula gives 0/0: the curve crosses itself there and has two tangent directions, which implicit differentiation cannot resolve on its own.' },
];

// Marching squares: segments of F = 0 on the range.
function trace(C, n = 180) {
  const [x0, x1, y0, y1] = C.range, dx = (x1 - x0) / n, dy = (y1 - y0) / n;
  const v = new Float64Array((n + 1) * (n + 1));
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) v[j * (n + 1) + i] = C.F(x0 + i * dx, y0 + j * dy);
  const segs = [];
  const lerp = (ax, ay, av, bx, by, bv) => { const t = av / (av - bv); return [ax + (bx - ax) * t, ay + (by - ay) * t]; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = v[j * (n + 1) + i], b = v[j * (n + 1) + i + 1], c = v[(j + 1) * (n + 1) + i + 1], d = v[(j + 1) * (n + 1) + i];
    if (![a, b, c, d].every(Number.isFinite)) continue;
    const xa = x0 + i * dx, xb = xa + dx, ya = y0 + j * dy, yb = ya + dy;
    const pts = [];
    if ((a < 0) !== (b < 0)) pts.push(lerp(xa, ya, a, xb, ya, b));
    if ((b < 0) !== (c < 0)) pts.push(lerp(xb, ya, b, xb, yb, c));
    if ((c < 0) !== (d < 0)) pts.push(lerp(xb, yb, c, xa, yb, d));
    if ((d < 0) !== (a < 0)) pts.push(lerp(xa, yb, d, xa, ya, a));
    if (pts.length === 2) segs.push([pts[0], pts[1]]);
    else if (pts.length === 4) { segs.push([pts[0], pts[1]]); segs.push([pts[2], pts[3]]); }
  }
  return segs;
}
// Newton projection onto F = 0 from a nearby point.
function snap(C, x, y) {
  for (let k = 0; k < 8; k++) {
    const f = C.F(x, y), gx = C.Fx(x, y), gy = C.Fy(x, y), g2 = gx * gx + gy * gy;
    if (!Number.isFinite(f) || g2 < 1e-12) break;
    x -= (f * gx) / g2; y -= (f * gy) / g2;
    if (Math.abs(f) < 1e-10) break;
  }
  return [x, y];
}
const nice = (v) => { const s = Number(v).toFixed(3).replace(/\.?0+$/, ''); return s === '-0' ? '0' : s; };
const sgn = (v) => (v < 0 ? '−' : '+');

export default function mount(root) {
  root.innerHTML = `
    <p class="page-lede">A curve given by \\(F(x,y)=0\\) rarely lets you solve for \\(y\\), but you can still differentiate every term with respect to \\(x\\), treating \\(y\\) as a function of \\(x\\), then solve the resulting equation for \\(dy/dx\\) without ever writing \\(y\\) explicitly. <b>Drag the point</b> along the curve and watch the tangent follow \\(\\dfrac{dy}{dx}=-\\dfrac{F_x}{F_y}\\). Horizontal tangents are where the numerator vanishes, vertical ones where the denominator does.</p>
    <div class="lab-controls mt-m">
      <label>Curve <select class="select" id="kCurve">${CURVES.map((c, i) => `<option value="${i}">${c.label}</option>`).join('')}</select></label>
      <label>Jump to <select class="select" id="kNice"></select></label>
      <label><input type="checkbox" id="kHV" checked> mark horizontal (green) and vertical (amber) tangents</label>
      <label><input type="checkbox" id="kNormal"> show the normal line</label>
    </div>
    <div class="lab-pair">
      <canvas class="lab-canvas" id="kCanvas" role="img" aria-label="Implicit curve with a draggable point and its tangent line"></canvas>
      <div>
        <div class="notice" id="kDeriv"></div>
        <div class="readouts" id="kReadouts"></div>
      </div>
    </div>
    <div class="notice warn lab-note" id="kWhy"></div>`;
  const $ = (s) => root.querySelector(s);
  let cur = 0, segs = [], P = [0, 0], G = null, dragging = false, hv = { h: [], v: [] };

  function setCurve(i) {
    cur = i; const C = CURVES[i];
    segs = trace(C);
    // horizontal / vertical tangent points: sign changes of Fx / Fy along the traced curve
    hv = { h: [], v: [] };
    for (const [a, b] of segs) {
      const fa = C.Fx(a[0], a[1]), fb = C.Fx(b[0], b[1]), ga = C.Fy(a[0], a[1]), gb = C.Fy(b[0], b[1]);
      if ((fa < 0) !== (fb < 0) && Math.abs(ga) + Math.abs(gb) > 1e-6) { const t = fa / (fa - fb); hv.h.push(snap(C, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)); }
      if ((ga < 0) !== (gb < 0) && Math.abs(fa) + Math.abs(fb) > 1e-6) { const t = ga / (ga - gb); hv.v.push(snap(C, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)); }
    }
    // tidy: drop points at (or right next to) a singular point, where both partials vanish, and near-duplicates
    const scale = (C.range[1] - C.range[0]) / 40;
    const sing = hv.h.concat(hv.v).filter((p) => Math.hypot(C.Fx(p[0], p[1]), C.Fy(p[0], p[1])) < 0.05);
    const clean = (list) => {
      const out = [];
      for (const p of list) {
        if (sing.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < scale * 2)) continue;
        if (out.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < scale / 2)) continue;
        out.push(p);
      }
      return out;
    };
    hv.h = clean(hv.h); hv.v = clean(hv.v); hv.sing = sing.length ? [sing[0]] : [];
    $('#kNice').innerHTML = `<option value="">a nice point…</option>${C.nice.map((p, k) => `<option value="${k}">${p[2]}</option>`).join('')}`;
    P = C.start.slice();
    $('#kWhy').innerHTML = `<p><strong>Why this curve:</strong> ${C.why}</p>`;
    draw();
  }
  function draw() {
    const K = palette();
    const C = CURVES[cur], [x0, x1, y0, y1] = C.range;
    const c = prep($('#kCanvas'), (y1 - y0) / (x1 - x0), 460), ctx = c.ctx;
    G = frame(c, [x0, x1], [y0, y1], { xlabel: 'x', ylabel: 'y', nx: 7, ny: 7 });
    // curve
    ctx.strokeStyle = K.ink; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath();
    for (const [a, b] of segs) { ctx.moveTo(G.X(a[0]), G.Y(a[1])); ctx.lineTo(G.X(b[0]), G.Y(b[1])); }
    ctx.stroke();
    if ($('#kHV').checked) {
      hv.h.forEach((p) => dot(ctx, G.X(p[0]), G.Y(p[1]), 4.5, K.good));
      hv.v.forEach((p) => dot(ctx, G.X(p[0]), G.Y(p[1]), 4.5, K.warn));
      (hv.sing || []).forEach((p) => dot(ctx, G.X(p[0]), G.Y(p[1]), 4.5, K.bad));
    }
    const [px, py] = P, fx = C.Fx(px, py), fy = C.Fy(px, py);
    const vertical = Math.abs(fy) < 1e-6 * Math.max(1, Math.abs(fx)), singular = Math.abs(fx) < 1e-6 && Math.abs(fy) < 1e-6;
    const m = vertical ? null : -fx / fy;
    const span = Math.hypot(x1 - x0, y1 - y0);
    // tangent (and normal)
    const lineThrough = (ux, uy, color, dash) => {
      ctx.setLineDash(dash || []); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(G.X(px - ux * span), G.Y(py - uy * span)); ctx.lineTo(G.X(px + ux * span), G.Y(py + uy * span)); ctx.stroke(); ctx.setLineDash([]);
    };
    if (!singular) {
      const L = Math.hypot(fx, fy), tx = fy / L, ty = -fx / L; // tangent direction ⟂ gradient
      lineThrough(tx, ty, K.accent);
      if ($('#kNormal').checked) lineThrough(fx / L, fy / L, K.muted, [5, 5]);
      // slope triangle for a finite, moderate slope
      if (m !== null && Math.abs(m) < 6) {
        const run = (x1 - x0) * 0.1, rise = m * run;
        ctx.strokeStyle = K.accent; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.beginPath();
        ctx.moveTo(G.X(px), G.Y(py)); ctx.lineTo(G.X(px + run), G.Y(py)); ctx.lineTo(G.X(px + run), G.Y(py + rise)); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = K.accent; ctx.font = `11px ${K.mono}`; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText('1', G.X(px + run / 2), G.Y(py) + (rise >= 0 ? 4 : -14));
        ctx.textAlign = rise >= 0 ? 'left' : 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nice(m), G.X(px + run) + 5, G.Y(py + rise / 2));
      }
    }
    dot(ctx, G.X(px), G.Y(py), 7, K.sheet, K.accent);
    ctx.fillStyle = K.ink; ctx.font = `600 12px ${K.mono}`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillText(`P(${nice(px)}, ${nice(py)})`, G.X(px) - 10, G.Y(py) - 8);
    // derivation panel
    const stepsTex = C.steps.map((s) => `\\[${s}\\]`).join('');
    let atP;
    if (singular) atP = `<p>At P both \\(F_x\\) and \\(F_y\\) are 0, so \\(dy/dx = 0/0\\) is undefined: the curve is not smooth here.</p>`;
    else if (vertical) atP = `<p>At P: \\(F_y=${nice(fy)}=0\\) while \\(F_x=${nice(fx)}\\neq0\\), so the slope is undefined and the tangent is the <b>vertical line</b> \\(x=${nice(px)}\\).</p>`;
    else {
      const b = py - m * px;
      const mx = Math.abs(m - 1) < 1e-9 ? '' : Math.abs(m + 1) < 1e-9 ? '-' : nice(m);
      atP = `<p>At \\(P(${nice(px)},\\,${nice(py)})\\): \\(F_x=${nice(fx)}\\), \\(F_y=${nice(fy)}\\), so</p>\\[\\frac{dy}{dx}\\Big|_P=-\\frac{${nice(fx)}}{${nice(fy)}}=${nice(m)}\\]\\[\\text{tangent: } y-${nice(py)}=${nice(m)}\\,(x-${nice(px)})\\;\\;\\Rightarrow\\;\\; y=${Math.abs(m) < 1e-9 ? '' : `${mx}x`}${Math.abs(m) < 1e-9 ? nice(b) : ` ${sgn(b)} ${nice(Math.abs(b))}`}\\]${Math.abs(m) < 1e-9 ? '<p>The slope is 0: a <b>horizontal tangent</b>.</p>' : ''}`;
    }
    $('#kDeriv').innerHTML = `<p><b>Differentiate \\(${C.eq}\\) term by term</b>, remembering that every \\(y\\) is \\(y(x)\\):</p>${stepsTex}<p class="small muted">Equivalently \\(F_x=${C.FxTex}\\), \\(F_y=${C.FyTex}\\) and \\(\\dfrac{dy}{dx}=-\\dfrac{F_x}{F_y}=${C.slopeTex}\\).</p><hr style="margin:10px 0">${atP}`;
    renderMath($('#kDeriv'));
    $('#kReadouts').innerHTML = readout('Point P', `(${nice(px)}, ${nice(py)})`) + readout('F(P) (should be 0)', fmt(C.F(px, py), 6), 'ok') + readout('F_x at P (numerator)', nice(fx), Math.abs(fx) < 1e-6 ? 'ok' : '') + readout('F_y at P (denominator)', nice(fy), Math.abs(fy) < 1e-6 ? 'neg' : '') + readout('dy/dx at P', singular ? 'undefined (0/0)' : vertical ? 'undefined: vertical tangent' : nice(m), 'pos') + readout('Horizontal tangents on view', hv.h.length ? hv.h.map((p) => `(${nice(p[0])}, ${nice(p[1])})`).join('  ') : 'none', 'ok') + readout('Vertical tangents on view', hv.v.length ? hv.v.map((p) => `(${nice(p[0])}, ${nice(p[1])})`).join('  ') : 'none', 'neg') + ((hv.sing || []).length ? readout('Singular point (F_x = F_y = 0)', hv.sing.map((p) => `(${nice(p[0])}, ${nice(p[1])})`).join('  '), 'neg') : '');
  }
  // dragging: nearest traced point to the pointer, then Newton-snap onto the curve
  const cv = $('#kCanvas');
  const toPoint = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const nearest = (pxl, pyl) => {
    let best = null, bd = Infinity;
    for (const [a, b] of segs) for (const q of [a, b]) { const d = Math.hypot(G.X(q[0]) - pxl, G.Y(q[1]) - pyl); if (d < bd) { bd = d; best = q; } }
    return best;
  };
  cv.addEventListener('pointerdown', (e) => { if (!G) return; dragging = true; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } const [a, b] = toPoint(e); const q = nearest(a, b); if (q) { P = snap(CURVES[cur], q[0], q[1]); $('#kNice').value = ''; draw(); } e.preventDefault(); });
  cv.addEventListener('pointermove', (e) => { if (!dragging || !G) return; const [a, b] = toPoint(e); const q = nearest(a, b); if (q) { P = snap(CURVES[cur], q[0], q[1]); draw(); } });
  ['pointerup', 'pointercancel'].forEach((ev) => cv.addEventListener(ev, () => { dragging = false; }));
  cv.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const C = CURVES[cur], fx = C.Fx(P[0], P[1]), fy = C.Fy(P[0], P[1]), L = Math.hypot(fx, fy) || 1, s = (e.key === 'ArrowRight' ? 1 : -1) * (C.range[1] - C.range[0]) / 80;
    P = snap(C, P[0] + (fy / L) * s, P[1] - (fx / L) * s); $('#kNice').value = ''; draw();
  });
  cv.tabIndex = 0;
  $('#kCurve').addEventListener('change', () => setCurve(Number($('#kCurve').value)));
  $('#kNice').addEventListener('change', () => { const v = $('#kNice').value; if (v === '') return; const p = CURVES[cur].nice[Number(v)]; P = [p[0], p[1]]; draw(); });
  $('#kHV').addEventListener('change', draw); $('#kNormal').addEventListener('change', draw);
  setCurve(0);
  const unwatch = watch(cv, draw);
  return () => unwatch();
}
