// Volumes about a shifted axis (final exam Q8b): washers with the axis you choose.
import { prep, frame, curve, fmt, readout, palette, watch } from './canvas.js';
import { renderMath } from '../../lib/katex.js';

const VP = [
  { label: 'Final B Q8(b): y = 1/x and y = 0 on [1, 3]  (exam axis y = −2)', a: 1, b: 3, top: (x) => 1 / x, bot: () => 0, ts: '\\tfrac{1}{x}', bs: '0', k: -2 },
  { label: 'Final A Q8(b): y = 5 − x² and y = 1 on [−2, 2]  (exam axis y = 0)', a: -2, b: 2, top: (x) => 5 - x * x, bot: () => 1, ts: '5-x^2', bs: '1', k: 0 },
  { label: '2024 final: y = e^(−x) − 1 and y = 0 on [0, 3]  (exam axis y = 2)', a: 0, b: 3, top: () => 0, bot: (x) => Math.exp(-x) - 1, ts: '0', bs: 'e^{-x}-1', k: 2 },
  { label: '2023 final: y = 4·(1/2)^x and y = 0 on [0, 3]  (exam axis y = −1)', a: 0, b: 3, top: (x) => 4 * Math.pow(0.5, x), bot: () => 0, ts: '4\\cdot(1/2)^{x}', bs: '0', k: -1 },
];
const isNum = (s) => /^-?[\d.]+$/.test(s);
function shift(expr, k, mode) {
  if (mode === 'below') { if (isNum(expr)) return String(Number(expr) - k); return k === 0 ? expr : `${expr}${k > 0 ? `-${k}` : `+${-k}`}`; }
  if (isNum(expr)) return String(k - Number(expr));
  return `${k === 0 ? '-' : `${k}-`}\\big(${expr}\\big)`;
}
function simpson(f, a, b, n) { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; }

export default function mount(root) {
  root.innerHTML = `
    <p class="page-lede">The final never rotates about the x-axis itself: it is \\(y=2\\), \\(y=-1\\), \\(x=4\\). Slide the axis and watch the two radii of the washer at the sample slice. The rule is the same every time: <b>outer radius R = distance from the axis to the far curve, inner radius r = distance from the axis to the near curve</b>, and both are distances, so they are written to come out positive.</p>
    <div class="lab-controls mt-m">
      <label>Region <select class="select" id="vPreset">${VP.map((p, i) => `<option value="${i}">${p.label}</option>`).join('')}</select></label>
      <label>axis y = k, k = <span class="mono" id="vKval">0</span> <input id="vK" type="range" min="-3" max="6" step="0.5" value="0" aria-label="Axis of rotation"></label>
      <label>slice at x = <span class="mono" id="vXval"></span> <input id="vX" type="range" min="0" max="1" step="0.01" value="0.4" aria-label="Sample slice position"></label>
    </div>
    <div class="lab-pair">
      <canvas class="lab-canvas" id="vPic" role="img" aria-label="Region, axis of rotation and one washer slice"></canvas>
      <div><div class="readouts" id="vReadouts" style="margin-top:0"></div><div class="notice lab-note" id="vFormula"></div></div>
    </div>`;
  const $ = (s) => root.querySelector(s);
  let cur = 0;
  function setPreset(i) { cur = i; const P = VP[i]; $('#vK').value = P.k; $('#vX').min = P.a; $('#vX').max = P.b; $('#vX').step = (P.b - P.a) / 100; $('#vX').value = P.a + 0.4 * (P.b - P.a); draw(); }
  function draw() {
    const C = palette();
    const P = VP[cur], k = Number($('#vK').value), x0 = Number($('#vX').value);
    $('#vKval').textContent = k; $('#vXval').textContent = x0.toFixed(2);
    const N = 200; let tmax = -Infinity, bmin = Infinity;
    for (let i = 0; i <= N; i++) { const x = P.a + ((P.b - P.a) * i) / N; tmax = Math.max(tmax, P.top(x)); bmin = Math.min(bmin, P.bot(x)); }
    const mode = k <= bmin + 1e-9 ? 'below' : k >= tmax - 1e-9 ? 'above' : 'inside';
    const ylo = Math.min(bmin, k, 2 * k - tmax), yhi = Math.max(tmax, k, 2 * k - bmin), pad = (yhi - ylo) * 0.12 || 1;
    const c = prep($('#vPic'), 0.85, 440), ctx = c.ctx, xr = [P.a - (P.b - P.a) * 0.25, P.b + (P.b - P.a) * 0.25];
    const G = frame(c, xr, [ylo - pad, yhi + pad], { xlabel: 'x', ylabel: 'y', nx: 6, ny: 6 });
    // mirror image of the region across the axis (a hint of the solid)
    ctx.beginPath();
    for (let j = 0; j <= N; j++) { const xj = P.a + ((P.b - P.a) * j) / N; const yy = 2 * k - P.top(xj); if (j === 0) ctx.moveTo(G.X(xj), G.Y(yy)); else ctx.lineTo(G.X(xj), G.Y(yy)); }
    for (let j = N; j >= 0; j--) { const xj = P.a + ((P.b - P.a) * j) / N; ctx.lineTo(G.X(xj), G.Y(2 * k - P.bot(xj))); }
    ctx.closePath(); ctx.fillStyle = C.rule; ctx.globalAlpha = 0.7; ctx.fill(); ctx.globalAlpha = 1;
    ctx.beginPath();
    for (let m = 0; m <= N; m++) { const xm = P.a + ((P.b - P.a) * m) / N; if (m === 0) ctx.moveTo(G.X(xm), G.Y(P.top(xm))); else ctx.lineTo(G.X(xm), G.Y(P.top(xm))); }
    for (let m = N; m >= 0; m--) { const xm = P.a + ((P.b - P.a) * m) / N; ctx.lineTo(G.X(xm), G.Y(P.bot(xm))); }
    ctx.closePath(); ctx.fillStyle = C.accentSoft; ctx.fill();
    curve(ctx, G, P.top, P.a, P.b, C.ink, 2.2); curve(ctx, G, P.bot, P.a, P.b, C.ink, 2.2);
    ctx.setLineDash([7, 5]); ctx.strokeStyle = mode === 'inside' ? C.bad : C.warn; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G.X(xr[0]), G.Y(k)); ctx.lineTo(G.X(xr[1]), G.Y(k)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = mode === 'inside' ? C.bad : C.warn; ctx.font = `12px ${C.mono}`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(`axis y = ${k}`, G.X(xr[1]) - 4, G.Y(k) - 3);
    const T = P.top(x0), B = P.bot(x0);
    ctx.strokeStyle = C.accent; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(G.X(x0), G.Y(T)); ctx.lineTo(G.X(x0), G.Y(B)); ctx.stroke();
    if (mode === 'inside') {
      $('#vReadouts').innerHTML = readout('Axis position', `y = ${k} cuts through the region`, 'neg');
      $('#vFormula').className = 'notice warn lab-note';
      $('#vFormula').innerHTML = `<p><strong>The axis passes through the region.</strong> Rotating would make the two sides overlap, and the washer formula does not apply. On the final the axis is always outside the region: move k above ${fmt(tmax, 2)} or below ${fmt(bmin, 2)}.</p>`;
      return;
    }
    const far = mode === 'below' ? T : B, near = mode === 'below' ? B : T;
    const R = Math.abs(far - k), r = Math.abs(near - k);
    const Rs = mode === 'below' ? shift(P.ts, k, 'below') : shift(P.bs, k, 'above');
    const rs = mode === 'below' ? shift(P.bs, k, 'below') : shift(P.ts, k, 'above');
    const ox = 14;
    ctx.lineWidth = 2; ctx.strokeStyle = C.good; ctx.beginPath(); ctx.moveTo(G.X(x0) - ox, G.Y(k)); ctx.lineTo(G.X(x0) - ox, G.Y(far)); ctx.stroke();
    ctx.strokeStyle = C.warn; ctx.beginPath(); ctx.moveTo(G.X(x0) + ox, G.Y(k)); ctx.lineTo(G.X(x0) + ox, G.Y(near)); ctx.stroke();
    ctx.textBaseline = 'middle'; ctx.textAlign = 'right'; ctx.fillStyle = C.good; ctx.fillText(`R = ${fmt(R, 2)}`, G.X(x0) - ox - 4, (G.Y(k) + G.Y(far)) / 2);
    ctx.textAlign = 'left'; ctx.fillStyle = C.warn; ctx.fillText(`r = ${fmt(r, 2)}`, G.X(x0) + ox + 4, (G.Y(k) + G.Y(near)) / 2);
    ctx.setLineDash([3, 3]); ctx.strokeStyle = C.muted; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(G.X(x0), G.Y(k), 6, Math.abs(G.Y(far) - G.Y(k)), 0, 0, 2 * Math.PI); ctx.stroke();
    if (r > 1e-9) { ctx.beginPath(); ctx.ellipse(G.X(x0), G.Y(k), 4, Math.abs(G.Y(near) - G.Y(k)), 0, 0, 2 * Math.PI); ctx.stroke(); }
    ctx.setLineDash([]);
    const V = Math.PI * simpson((x) => { const fa = mode === 'below' ? P.top(x) - k : k - P.bot(x), ne = mode === 'below' ? P.bot(x) - k : k - P.top(x); return fa * fa - ne * ne; }, P.a, P.b, 400);
    $('#vReadouts').innerHTML = readout(`Axis is ${mode} the region`, `far curve = ${mode === 'below' ? 'top' : 'bottom'}`) + readout(`Outer radius R at x = ${x0.toFixed(2)}`, fmt(R, 3), 'ok') + readout(`Inner radius r at x = ${x0.toFixed(2)}`, fmt(r, 3), 'neg') + readout('Washer area π(R² − r²)', fmt(Math.PI * (R * R - r * r), 3), 'pos') + readout('Volume (numerical)', fmt(V, 3), 'pos');
    $('#vFormula').className = 'notice lab-note';
    $('#vFormula').innerHTML = `<p>With the axis ${mode} the region: <b>R = ${mode === 'below' ? '(top) − k' : 'k − (bottom)'}</b>, <b>r = ${mode === 'below' ? '(bottom) − k' : 'k − (top)'}</b>.</p>
      <p>\\[ V=\\pi\\int_{${P.a}}^{${P.b}}\\Big[\\big(${Rs}\\big)^2-\\big(${rs}\\big)^2\\Big]\\,dx \\]</p>
      <p class="small muted">Check the radii at the sample slice against the picture: both are distances measured from the dashed axis, so both must come out positive for every x in [${P.a}, ${P.b}].</p>`;
    renderMath($('#vFormula'));
  }
  $('#vPreset').addEventListener('change', () => setPreset(Number($('#vPreset').value)));
  $('#vK').addEventListener('input', draw); $('#vX').addEventListener('input', draw);
  setPreset(0);
  const unwatch = watch($('#vPic'), draw);
  return () => unwatch();
}
