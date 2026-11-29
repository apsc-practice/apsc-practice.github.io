// Optimization explorer (ported from the original Study Lab): open-top box and closed can.
import { prep, frame, curve, dot, fmt, readout, palette, watch } from './canvas.js';
import { renderMath } from '../../lib/katex.js';

const OP = {
  box: {
    xl: 'x (cm)', lo: 0, hi: 10, start: 2, f: (x) => x * (30 - 2 * x) * (20 - 2 * x), df: (x) => 12 * x * x - 200 * x + 600,
    best: (200 - Math.sqrt(11200)) / 24, yl: 'V (cm³)', yr: [0, 1200], fname: 'V', unit: 'cm³', slider: 'cut size x', flat: 15,
    calc: '<p>\\(V(x)=x(30-2x)(20-2x)=4x^3-100x^2+600x\\), with domain \\(0\\le x\\le10\\) (each cut must leave a positive width).</p><p>\\(V\'(x)=12x^2-200x+600=0\\Rightarrow x=\\dfrac{200\\pm\\sqrt{11200}}{24}\\approx 3.924\\) or \\(12.74\\). Only \\(3.924\\) is in the domain.</p><p>Closed-interval check: \\(V(0)=V(10)=0\\) and \\(V(3.924)\\approx1056.3\\text{ cm}^3\\), so the maximum is about \\(1056\\text{ cm}^3\\) at \\(x\\approx3.92\\) cm.</p>',
  },
  can: {
    xl: 'r (cm)', lo: 1.5, hi: 9, start: 2.5, f: (r) => 2 * Math.PI * r * r + 1000 / r, df: (r) => 4 * Math.PI * r - 1000 / (r * r),
    best: Math.cbrt(250 / Math.PI), yl: 'A (cm²)', yr: [250, 700], fname: 'A', unit: 'cm²', slider: 'radius r', flat: 4,
    calc: '<p>Constraint \\(\\pi r^2h=500\\Rightarrow h=\\dfrac{500}{\\pi r^2}\\). Surface area \\(A=2\\pi r^2+2\\pi rh=2\\pi r^2+\\dfrac{1000}{r}\\), for \\(r>0\\) (an open domain).</p><p>\\(A\'(r)=4\\pi r-\\dfrac{1000}{r^2}=0\\Rightarrow r^3=\\dfrac{250}{\\pi}\\Rightarrow r\\approx4.301\\) cm, so \\(h\\approx8.603\\) cm \\(=2r\\).</p><p>\\(A\'\'(r)=4\\pi+\\dfrac{2000}{r^3}>0\\) everywhere, so this single critical point is the global minimum: \\(A\\approx348.7\\text{ cm}^2\\). The best can is as tall as it is wide.</p>',
  },
};

export default function mount(root) {
  root.innerHTML = `
    <p class="page-lede">Move the slider and watch the tangent line. Where the objective is increasing its slope is positive; where it is decreasing the slope is negative. The optimum is where the tangent turns horizontal, or at an endpoint. Predict the answer before you open the calculus.</p>
    <div class="lab-controls mt-m">
      <label>Problem <select class="select" id="oPreset"><option value="box">Open-top box from a 30 cm × 20 cm sheet</option><option value="can">Closed can holding 500 cm³</option></select></label>
      <label><span id="oXlab">cut size x</span> = <span class="mono" id="oXval"></span> <input id="oX" type="range" min="0" max="10" step="0.01" value="2" aria-label="Design variable"></label>
    </div>
    <div class="lab-pair"><canvas class="lab-canvas" id="oPic" role="img" aria-label="Picture of the design"></canvas><canvas class="lab-canvas" id="oGraph" role="img" aria-label="Objective function graph"></canvas></div>
    <div class="readouts" id="oReadouts"></div>
    <details class="disclosure mt-m"><summary>Show the calculus</summary><div class="reading" id="oCalc" style="font-size:16px"></div></details>`;
  const $ = (s) => root.querySelector(s);
  let key = 'box';

  function set(k) {
    key = k;
    const P = OP[k];
    const s = $('#oX');
    s.min = P.lo; s.max = P.hi; s.value = P.start;
    $('#oXlab').textContent = P.slider;
    $('#oCalc').innerHTML = P.calc;
    renderMath($('#oCalc'));
    draw();
  }

  function draw() {
    const C = palette();
    const P = OP[key];
    const x = Number($('#oX').value);
    $('#oXval').textContent = `${x.toFixed(2)} cm`;
    const c = prep($('#oPic'), 0.62, 330);
    const { ctx, w, h } = c;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = C.sheet; ctx.fillRect(0, 0, w, h);
    ctx.font = `12px ${C.mono}`;
    if (key === 'box') {
      const sc = Math.min((w - 40) / 30, (h - 50) / 20);
      const ox = (w - 30 * sc) / 2;
      const oy = 18;
      ctx.fillStyle = C.accentSoft; ctx.fillRect(ox, oy, 30 * sc, 20 * sc);
      ctx.strokeStyle = C.accent; ctx.lineWidth = 1.5; ctx.strokeRect(ox, oy, 30 * sc, 20 * sc);
      ctx.fillStyle = C.badSoft; ctx.strokeStyle = C.bad;
      [[0, 0], [30 - x, 0], [0, 20 - x], [30 - x, 20 - x]].forEach((p) => { ctx.fillRect(ox + p[0] * sc, oy + p[1] * sc, x * sc, x * sc); ctx.strokeRect(ox + p[0] * sc, oy + p[1] * sc, x * sc, x * sc); });
      ctx.setLineDash([5, 4]); ctx.strokeStyle = C.accent; ctx.strokeRect(ox + x * sc, oy + x * sc, (30 - 2 * x) * sc, (20 - 2 * x) * sc); ctx.setLineDash([]);
      ctx.fillStyle = C.ink; ctx.textAlign = 'center';
      ctx.fillText(`base ${(30 - 2 * x).toFixed(1)} × ${(20 - 2 * x).toFixed(1)} cm`, w / 2, oy + 10 * sc);
      ctx.fillStyle = C.muted; ctx.fillText('cut x × x squares from each corner, fold up (height x)', w / 2, oy + 20 * sc + 18);
    } else {
      const r = x;
      const hh = 500 / (Math.PI * r * r);
      let sc2 = Math.min((w - 60) / (2 * 9), (h - 60) / Math.max(hh, 2 * 9 * 0.62));
      sc2 = Math.min(sc2, (h - 60) / Math.max(hh, 1));
      const cx = w / 2;
      const top = (h - hh * sc2) / 2;
      const rx = r * sc2;
      const ry = Math.max(4, rx * 0.22);
      ctx.fillStyle = C.accentSoft; ctx.strokeStyle = C.accent; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(cx - rx, top); ctx.lineTo(cx - rx, top + hh * sc2); ctx.ellipse(cx, top + hh * sc2, rx, ry, 0, Math.PI, 0, true); ctx.lineTo(cx + rx, top); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, top, rx, ry, 0, 0, 2 * Math.PI); ctx.fillStyle = C.sheet; ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.ink; ctx.textAlign = 'center';
      ctx.fillText(`r = ${r.toFixed(2)} cm,  h = ${hh.toFixed(2)} cm`, cx, Math.min(h - 8, top + hh * sc2 + ry + 18));
    }
    const g = prep($('#oGraph'), 0.62, 330);
    const gx = g.ctx;
    const G = frame(g, [P.lo, P.hi], P.yr, { xlabel: P.xl, ylabel: P.yl, l: 52 });
    curve(gx, G, P.f, P.lo, P.hi, C.ink, 2.4);
    const fx = P.f(x);
    const m = P.df(x);
    const dxs = (P.hi - P.lo) * 0.12;
    const flat = Math.abs(m) < P.flat;
    const col = flat ? C.good : m > 0 ? C.accent : C.bad;
    gx.strokeStyle = col; gx.lineWidth = 2; gx.beginPath(); gx.moveTo(G.X(x - dxs), G.Y(fx - m * dxs)); gx.lineTo(G.X(x + dxs), G.Y(fx + m * dxs)); gx.stroke();
    dot(gx, G.X(x), G.Y(fx), 5.5, col);
    const slope = flat ? 'about 0: tangent is horizontal' : m > 0 ? `positive: ${P.fname} increasing` : `negative: ${P.fname} decreasing`;
    $('#oReadouts').innerHTML = readout(`${P.fname}(${x.toFixed(2)})`, `${fmt(fx, 1)} ${P.unit}`) + readout(`${P.fname}′(${x.toFixed(2)})`, fmt(m, 1), m >= 0 ? 'pos' : 'neg')
      + readout('Slope sign', slope) + readout('Distance to the optimum', `${fmt(Math.abs(x - P.best), 2)} cm`, Math.abs(x - P.best) < 0.05 ? 'ok' : '');
  }
  $('#oPreset').addEventListener('change', () => set($('#oPreset').value));
  $('#oX').addEventListener('input', draw);
  const unwatch = watch($('#oGraph'), draw);
  set('box');
  return unwatch;
}
