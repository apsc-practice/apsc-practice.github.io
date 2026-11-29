// Riemann sum lab (ported from the original Study Lab; same functions and rules).
import { prep, frame, curve, dot, fmt, readout, palette, watch } from './canvas.js';

const RF = [
  { label: 'x² + 1 on [0, 4]', f: (x) => x * x + 1, a: 0, b: 4, exact: 76 / 3, ex: '76/3', mono: 'inc', conc: 'up' },
  { label: '√x on [0, 4]', f: Math.sqrt, a: 0, b: 4, exact: 16 / 3, ex: '16/3', mono: 'inc', conc: 'down' },
  { label: 'e^(−x) on [0, 2]', f: (x) => Math.exp(-x), a: 0, b: 2, exact: 1 - Math.exp(-2), ex: '1 − e⁻²', mono: 'dec', conc: 'up' },
  { label: 'sin x on [0, π]', f: Math.sin, a: 0, b: Math.PI, exact: 2, ex: '2', mono: 'none', conc: 'down' },
  { label: 'x cos x on [0, 4] (changes sign)', f: (x) => x * Math.cos(x), a: 0, b: 4, exact: 4 * Math.sin(4) + Math.cos(4) - 1, ex: '4 sin 4 + cos 4 − 1', mono: 'none', conc: 'none' },
];

export function rsum(F, n, m) {
  const dx = (F.b - F.a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const xl = F.a + i * dx;
    const xr = xl + dx;
    s += m === 'LEFT' ? F.f(xl) : m === 'RIGHT' ? F.f(xr) : m === 'MID' ? F.f((xl + xr) / 2) : (F.f(xl) + F.f(xr)) / 2;
  }
  return s * dx;
}
export function guarantee(F, m) {
  if (m === 'LEFT' || m === 'RIGHT') {
    if (F.mono === 'none') return 'no guarantee (f is not monotonic here)';
    const under = (F.mono === 'inc') === (m === 'LEFT');
    return `${under ? 'underestimate' : 'overestimate'} (f is ${F.mono === 'inc' ? 'increasing' : 'decreasing'})`;
  }
  if (F.conc === 'none') return 'no guarantee (concavity changes)';
  const under = (F.conc === 'up') === (m === 'MID');
  return `${under ? 'underestimate' : 'overestimate'} (f is concave ${F.conc})`;
}

export default function mount(root) {
  root.innerHTML = `
    <p class="page-lede">Pick a function and a method, then change <span class="mono">n</span>. Shaded boxes above the axis add area; boxes below subtract it. The table compares all four estimates at the same <span class="mono">n</span> and says which ones are guaranteed to be over or under.</p>
    <div class="lab-controls mt-m">
      <label>Function <select class="select" id="rFunc">${RF.map((f, i) => `<option value="${i}">${f.label}</option>`).join('')}</select></label>
      <div class="seg" role="group" aria-label="Method" id="rMethod">${['LEFT', 'RIGHT', 'MID', 'TRAP'].map((m, i) => `<button type="button" data-m="${m}" aria-pressed="${i === 0}">${m}</button>`).join('')}</div>
      <label>n = <span class="mono" id="rNval">4</span> <input id="rN" type="range" min="1" max="40" value="4" aria-label="Number of intervals n"></label>
    </div>
    <canvas class="lab-canvas" id="rCanvas" role="img" aria-label="Riemann sum plot"></canvas>
    <div class="readouts" id="rReadouts"></div>
    <div class="table-wrap mt-m"><table class="data-table" id="rTable"></table></div>
    <div class="notice lab-note" id="rNote"></div>`;
  const $ = (s) => root.querySelector(s);
  let method = 'LEFT';

  function draw() {
    const P = palette();
    const F = RF[Number($('#rFunc').value)];
    const n = Number($('#rN').value);
    const c = prep($('#rCanvas'), 0.48, 420);
    const { ctx } = c;
    let lo = 0;
    let hi = 0;
    for (let i = 0; i <= 200; i++) { const y = F.f(F.a + ((F.b - F.a) * i) / 200); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const padY = (hi - lo) * 0.12 || 1;
    const G = frame(c, [F.a - (F.b - F.a) * 0.03, F.b + (F.b - F.a) * 0.03], [lo - (lo < 0 ? padY : 0), hi + padY], { xlabel: 'x', nx: 8 });
    const dx = (F.b - F.a) / n;
    for (let k = 0; k < n; k++) {
      const xl = F.a + k * dx;
      const xr = xl + dx;
      ctx.beginPath();
      if (method === 'TRAP') {
        const yl = F.f(xl);
        const yr = F.f(xr);
        ctx.moveTo(G.X(xl), G.Y(0)); ctx.lineTo(G.X(xl), G.Y(yl)); ctx.lineTo(G.X(xr), G.Y(yr)); ctx.lineTo(G.X(xr), G.Y(0)); ctx.closePath();
        const avg = (yl + yr) / 2;
        ctx.fillStyle = avg >= 0 ? P.accentSoft : P.badSoft; ctx.fill();
        ctx.strokeStyle = avg >= 0 ? P.accent : P.bad; ctx.lineWidth = 1.2; ctx.stroke();
      } else {
        const sx = method === 'LEFT' ? xl : method === 'RIGHT' ? xr : (xl + xr) / 2;
        const hgt = F.f(sx);
        ctx.rect(G.X(xl), Math.min(G.Y(0), G.Y(hgt)), G.X(xr) - G.X(xl), Math.abs(G.Y(hgt) - G.Y(0)));
        ctx.fillStyle = hgt >= 0 ? P.accentSoft : P.badSoft; ctx.fill();
        ctx.strokeStyle = hgt >= 0 ? P.accent : P.bad; ctx.lineWidth = 1.2; ctx.stroke();
        if (n <= 24) dot(ctx, G.X(sx), G.Y(hgt), 3.2, P.ink);
      }
    }
    curve(ctx, G, F.f, F.a, F.b, P.ink, 2.4);
    const est = rsum(F, n, method);
    const err = est - F.exact;
    $('#rNval').textContent = String(n);
    $('#rReadouts').innerHTML = readout(`${method}(${n})`, fmt(est, 4), 'pos') + readout(`Exact (${F.ex})`, fmt(F.exact, 4), 'ok')
      + readout('Error = estimate − exact', (err >= 0 ? '+' : '') + fmt(err, 4), err >= 0 ? 'pos' : 'neg') + readout('Δx = (b − a)/n', fmt(dx, 4));
    $('#rTable').innerHTML = `<thead><tr><th>Method</th><th class="num">Estimate</th><th class="num">Error</th><th>Guaranteed?</th></tr></thead><tbody>${['LEFT', 'RIGHT', 'MID', 'TRAP'].map((m) => {
      const e = rsum(F, n, m);
      return `<tr${m === method ? ' style="background:var(--accent-tint)"' : ''}><td><strong>${m}</strong></td><td class="num mono">${fmt(e, 4)}</td><td class="num mono">${e - F.exact >= 0 ? '+' : ''}${fmt(e - F.exact, 4)}</td><td>${guarantee(F, m)}</td></tr>`;
    }).join('')}</tbody>`;
    $('#rNote').innerHTML = F.mono === 'none' && F.conc === 'none'
      ? '<p>This function changes sign, so the integral is a <strong>signed</strong> area: boxes below the axis subtract. Neither monotonicity nor concavity holds on the whole interval, so no method is guaranteed to be over or under.</p>'
      : `<p>Rule of thumb: <strong>monotonicity</strong> decides LEFT vs RIGHT; <strong>concavity</strong> decides MID vs TRAP. Here RIGHT − LEFT = Δx[f(b) − f(a)] = ${fmt(rsum(F, n, 'RIGHT') - rsum(F, n, 'LEFT'), 4)}, which shrinks like 1/n. MID and TRAP errors shrink like 1/n², which is why they win.</p>`;
  }
  root.querySelectorAll('#rMethod button').forEach((b) => b.addEventListener('click', () => {
    method = b.dataset.m;
    root.querySelectorAll('#rMethod button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    draw();
  }));
  $('#rFunc').addEventListener('change', draw);
  $('#rN').addEventListener('input', draw);
  const unwatch = watch($('#rCanvas'), draw);
  draw();
  return unwatch;
}
