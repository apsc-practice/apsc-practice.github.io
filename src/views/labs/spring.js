// Spring–mass lab (final exam Q11): m x'' + c x' + k x = 0 with sliders.
import { prep, frame, curve, readout, palette, watch } from './canvas.js';
import { renderMath } from '../../lib/katex.js';

const SP = [
  { label: 'Final A Q11 · m = 1, c = 0, k = 16 (undamped)', m: 1, c: 0, k: 16 },
  { label: 'Final B Q11 · m = 2, c = 8, k = 26', m: 2, c: 8, k: 26 },
  { label: 'Final C Q11 · m = 1, c = 4, k = 13', m: 1, c: 4, k: 13 },
  { label: '2024 final · m = 2, c = 4, k = 10', m: 2, c: 4, k: 10 },
  { label: '2022 final · m = 1, c = 6, k = 13', m: 1, c: 6, k: 13 },
  { label: '2021 final · m = 1, c = 2, k = 5', m: 1, c: 2, k: 5 },
  { label: 'Overdamped · m = 1, c = 6, k = 5', m: 1, c: 6, k: 5 },
  { label: 'Critically damped · m = 1, c = 8, k = 16', m: 1, c: 8, k: 16 },
];
const nice = (v) => { const s = Number(v).toFixed(3).replace(/\.?0+$/, ''); return s === '-0' ? '0' : s; };
function sqrtTex(n) {
  const r = Math.sqrt(n);
  if (Math.abs(r - Math.round(r)) < 1e-9) return String(Math.round(r));
  let k = 1, inner = n;
  for (let q = 2; q * q <= n; q++) { const rest = n / (q * q); if (Math.abs(rest - Math.round(rest)) < 1e-9) { k = q; inner = Math.round(rest); } }
  return k === 1 ? `\\sqrt{${nice(n)}}` : `${k}\\sqrt{${inner}}`;
}

export default function mount(root) {
  root.innerHTML = `
    <p class="page-lede">Change \\(m\\), \\(c\\) and \\(k\\). Assuming \\(x=e^{\\lambda t}\\) gives \\(m\\lambda^2+c\\lambda+k=0\\), and the sign of \\(c^2-4mk\\) decides everything: negative gives oscillation that decays (<i>underdamped</i>), positive gives two real exponentials (<i>overdamped</i>), zero is <i>critical damping</i>. The all-real solutions the exam asks for are read off below.</p>
    <div class="lab-controls mt-m">
      <label>Preset <select class="select" id="sPreset"><option value="">Choose a preset…</option>${SP.map((p, i) => `<option value="${i}">${p.label}</option>`).join('')}</select></label>
      <label>m = <span class="mono" id="sMval">1</span> kg <input id="sM" type="range" min="0.5" max="5" step="0.5" value="1" aria-label="Mass m"></label>
      <label>c = <span class="mono" id="sCval">0</span> N·s/m <input id="sC" type="range" min="0" max="20" step="0.25" value="0" aria-label="Damping c"></label>
      <label>k = <span class="mono" id="sKval">16</span> N/m <input id="sK" type="range" min="1" max="50" step="1" value="16" aria-label="Spring constant k"></label>
      <label>x(0) = <span class="mono" id="sX0val">2</span> <input id="sX0" type="range" min="-3" max="3" step="0.5" value="2" aria-label="Initial position"></label>
      <label>x′(0) = <span class="mono" id="sV0val">0</span> <input id="sV0" type="range" min="-10" max="10" step="0.5" value="0" aria-label="Initial velocity"></label>
    </div>
    <canvas class="lab-canvas" id="sCanvas" role="img" aria-label="Displacement versus time"></canvas>
    <div class="readouts" id="sReadouts"></div>
    <div class="notice lab-note" id="sSolution"></div>`;
  const $ = (s) => root.querySelector(s);
  const vals = () => ({ m: Number($('#sM').value), c: Number($('#sC').value), k: Number($('#sK').value), x0: Number($('#sX0').value), v0: Number($('#sV0').value) });
  function draw() {
    const C = palette();
    const s = vals();
    $('#sMval').textContent = s.m; $('#sCval').textContent = s.c; $('#sKval').textContent = s.k; $('#sX0val').textContent = s.x0; $('#sV0val').textContent = s.v0;
    const { m, c, k } = s, disc = c * c - 4 * m * k, alpha = c / (2 * m), ccrit = 2 * Math.sqrt(m * k);
    const kind = Math.abs(disc) < 1e-9 ? 'critical' : disc < 0 ? (c === 0 ? 'undamped' : 'under') : 'over';
    let xf, T, A, B, beta, l1, l2, env = null, formula = '', gen = '', period = null;
    if (kind === 'under' || kind === 'undamped') {
      beta = Math.sqrt(-disc) / (2 * m); A = s.x0; B = (s.v0 + alpha * s.x0) / beta; period = (2 * Math.PI) / beta;
      xf = (t) => Math.exp(-alpha * t) * (A * Math.cos(beta * t) + B * Math.sin(beta * t));
      env = (t) => Math.exp(-alpha * t) * Math.hypot(A, B);
      T = Math.min(14, Math.max(4, 4 * period, alpha > 0 ? Math.min(14, 5 / alpha) : 0));
      const at = alpha === 0 ? '' : `e^{-${nice(alpha)}t}`, bt = nice(beta);
      formula = `\\lambda=\\dfrac{-${c}\\pm\\sqrt{${c}^2-4(${m})(${k})}}{2(${m})}=${alpha === 0 ? '\\pm' : `-${nice(alpha)}\\pm`}\\,${bt}\\,i\\quad\\Rightarrow\\quad x_1=${at}\\cos(${bt}t),\\;\\; x_2=${at}\\sin(${bt}t)`;
      gen = `x(t)=${at}\\big(A\\cos(${bt}t)+B\\sin(${bt}t)\\big),\\quad x(0)=${nice(s.x0)}\\Rightarrow A=${nice(A)},\\quad x'(0)=${nice(s.v0)}\\Rightarrow B=${nice(B)}`;
      void sqrtTex;
    } else if (kind === 'over') {
      const sq = Math.sqrt(disc); l1 = (-c + sq) / (2 * m); l2 = (-c - sq) / (2 * m);
      B = (s.v0 - l1 * s.x0) / (l2 - l1); A = s.x0 - B;
      xf = (t) => A * Math.exp(l1 * t) + B * Math.exp(l2 * t);
      T = Math.min(14, Math.max(4, 6 / Math.min(Math.abs(l1), Math.abs(l2))));
      formula = `\\lambda=\\dfrac{-${c}\\pm\\sqrt{${c}^2-4(${m})(${k})}}{2(${m})}=${nice(l1)},\\;${nice(l2)}\\quad\\Rightarrow\\quad x_1=e^{${nice(l1)}t},\\;\\; x_2=e^{${nice(l2)}t}`;
      gen = `x(t)=Ae^{${nice(l1)}t}+Be^{${nice(l2)}t},\\quad A+B=${nice(s.x0)},\\;${nice(l1)}A${l2 < 0 ? '' : '+'}${nice(l2)}B=${nice(s.v0)}\\Rightarrow A=${nice(A)},\\;B=${nice(B)}`;
    } else {
      l1 = -alpha; A = s.x0; B = s.v0 + alpha * s.x0;
      xf = (t) => (A + B * t) * Math.exp(l1 * t);
      T = Math.min(14, Math.max(4, 7 / alpha));
      formula = `\\lambda=\\dfrac{-${c}\\pm\\sqrt{0}}{2(${m})}=${nice(l1)}\\ \\text{(repeated)}\\quad\\Rightarrow\\quad x_1=e^{${nice(l1)}t}`;
      gen = `\\text{The second solution } t\\,e^{${nice(l1)}t}\\text{ is beyond Weeks 1–11; the exam asks only for } c_{\\text{crit}}=2\\sqrt{mk}=${nice(ccrit)}.`;
    }
    const cc = prep($('#sCanvas'), 0.42, 360), ctx = cc.ctx;
    const N = 600; let ymax = 0; for (let i = 0; i <= N; i++) ymax = Math.max(ymax, Math.abs(xf((T * i) / N)));
    ymax = Math.max(ymax, 0.5) * 1.15;
    const G = frame(cc, [0, T], [-ymax, ymax], { xlabel: 't (s)', ylabel: 'x (m)', nx: 7, ny: 4 });
    if (env) { ctx.setLineDash([4, 4]); curve(ctx, G, env, 0, T, C.muted, 1.2, 300); curve(ctx, G, (t) => -env(t), 0, T, C.muted, 1.2, 300); ctx.setLineDash([]); }
    curve(ctx, G, xf, 0, T, kind === 'over' ? C.warn : kind === 'critical' ? C.good : C.accent, 2.6, 800);
    if (period && period < T) {
      const zs = [];
      for (let j = 1; j <= N && zs.length < 2; j++) { const ta = (T * (j - 1)) / N, tb = (T * j) / N; if (xf(ta) < 0 && xf(tb) >= 0) zs.push(ta + ((tb - ta) * -xf(ta)) / (xf(tb) - xf(ta))); }
      if (zs.length === 2) { ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(G.X(zs[0]), G.Y(-ymax * 0.82)); ctx.lineTo(G.X(zs[1]), G.Y(-ymax * 0.82)); ctx.stroke(); ctx.fillStyle = C.ink; ctx.font = `11px ${C.mono}`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(`period ${nice(period)} s`, G.X((zs[0] + zs[1]) / 2), G.Y(-ymax * 0.82) - 3); }
    }
    const kindTxt = { undamped: 'Undamped: c = 0, pure oscillation', under: 'Underdamped: c² < 4mk, decaying oscillation', over: 'Overdamped: c² > 4mk, no oscillation', critical: 'Critically damped: c² = 4mk' }[kind];
    let h = readout('c² − 4mk', nice(disc), disc < 0 ? 'pos' : disc > 0 ? 'neg' : 'ok') + readout('Case', kindTxt) + readout('c for critical damping, 2√(mk)', `${nice(ccrit)} N·s/m`, 'ok');
    if (kind === 'under' || kind === 'undamped') h += readout('decay rate α = c/2m', `${nice(alpha)} s⁻¹`) + readout('angular frequency β = √(4mk − c²)/2m', `${nice(beta)} rad/s`, 'pos') + readout('period 2π/β', `${nice(period)} s`, 'pos') + readout('passes equilibrium every', `${nice(period / 2)} s`);
    else if (kind === 'over') h += readout('λ₁', nice(l1)) + readout('λ₂', nice(l2));
    else h += readout('λ (repeated)', nice(l1));
    $('#sReadouts').innerHTML = h;
    $('#sSolution').innerHTML = `<p>Equation: \\(${nice(m)}x''${c ? `+${nice(c)}x'` : ''}+${nice(k)}x=0\\). Try \\(x=e^{\\lambda t}\\): \\(${nice(m)}\\lambda^2${c ? `+${nice(c)}\\lambda` : ''}+${nice(k)}=0\\).</p><p>\\[${formula}\\]</p><p class="small">\\[${gen}\\]</p>${kind === 'under' || kind === 'undamped' ? `<p class="small muted">Lab check, exam style: a mass that “passes equilibrium every ${nice(period / 2)} s” or completes ${nice(10 / period)} cycles in 10 s agrees with this model.</p>` : ''}`;
    renderMath($('#sSolution'));
  }
  ['sM', 'sC', 'sK', 'sX0', 'sV0'].forEach((id) => $(`#${id}`).addEventListener('input', () => { $('#sPreset').value = ''; draw(); }));
  $('#sPreset').addEventListener('change', () => { const v = $('#sPreset').value; if (v === '') return; const P = SP[Number(v)]; $('#sM').value = P.m; $('#sC').value = P.c; $('#sK').value = P.k; $('#sX0').value = 2; $('#sV0').value = 0; draw(); });
  draw();
  const unwatch = watch($('#sCanvas'), draw);
  return () => unwatch();
}
