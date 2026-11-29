// Centre of mass of three point masses on a line.
import { palette, readout, watch } from '../canvas.js';
import { board } from './common.js';

export default function mount(root) {
  root.innerHTML = `
    <p class="page-lede">Three masses on a line: \\(x_{cm} = \\dfrac{\\sum m_i x_i}{\\sum m_i}\\). Move them and watch the centre of mass follow the heavy end. Set a mass to zero to see it drop out of the average; make two masses equal to see the CM sit halfway between them.</p>
    <div class="lab-controls mt-m">
      <label>m₁ at x = 0: <span class="mono" id="m1V">1.0</span> kg <input id="m1" type="range" min="0" max="6" step="0.5" value="1" aria-label="Mass 1"></label>
      <label>m₂ at x = 1.00 m: <span class="mono" id="m2V">2.0</span> kg <input id="m2" type="range" min="0" max="6" step="0.5" value="2" aria-label="Mass 2"></label>
      <label>m₃ = <span class="mono" id="m3V">3.0</span> kg <input id="m3" type="range" min="0" max="6" step="0.5" value="3" aria-label="Mass 3"></label>
      <label>x₃ = <span class="mono" id="x3V">2.00</span> m <input id="x3" type="range" min="1" max="4" step="0.1" value="2" aria-label="Position of mass 3"></label>
    </div>
    <canvas class="lab-canvas" id="cv" role="img" aria-label="Three masses on a line with the centre of mass marked"></canvas>
    <div class="readouts" id="out"></div>
    <div class="notice warn lab-note"><p><strong>Exam habit:</strong> pick the origin on one of the masses so one term vanishes, and compute x and y separately. A hole is a mass with a negative sign; a uniform body is a point mass at its own centre.</p></div>`;
  const $ = (s) => root.querySelector(s);
  const cv = $('#cv'), out = $('#out');
  const ins = ['m1', 'm2', 'm3', 'x3'].map((i) => $(`#${i}`));
  function draw() {
    const P = palette();
    const m = ins.slice(0, 3).map((i) => +i.value), x = [0, 1, +ins[3].value];
    $('#m1V').textContent = m[0].toFixed(1); $('#m2V').textContent = m[1].toFixed(1); $('#m3V').textContent = m[2].toFixed(1); $('#x3V').textContent = x[2].toFixed(2);
    const M = m[0] + m[1] + m[2]; const xcm = M > 0 ? (m[0] * x[0] + m[1] * x[1] + m[2] * x[2]) / M : NaN;
    const { ctx, done } = board(cv, 170);
    const S = 150, ox = 60, y = 95;
    ctx.strokeStyle = P.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox - 20, y); ctx.lineTo(ox + 4.3 * S, y); ctx.stroke();
    ctx.fillStyle = P.muted; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(ox + i * S, y - 6); ctx.lineTo(ox + i * S, y + 6); ctx.stroke(); ctx.fillText(`${i} m`, ox + i * S - 8, y + 26); }
    const col = [P.accent, P.warn, P.good];
    for (let i = 0; i < 3; i++) { const r = 6 + m[i] * 3.2; ctx.globalAlpha = 0.9; ctx.fillStyle = col[i]; ctx.beginPath(); ctx.arc(ox + x[i] * S, y - r, r, 0, 2 * Math.PI); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = P.ink; ctx.fillText(`m${i + 1}`, ox + x[i] * S - 10, y - 2 * r - 6); }
    if (M > 0) { const X = ox + xcm * S; ctx.fillStyle = P.bad; ctx.beginPath(); ctx.moveTo(X, y + 2); ctx.lineTo(X - 8, y + 16); ctx.lineTo(X + 8, y + 16); ctx.closePath(); ctx.fill(); ctx.fillText(`CM ${xcm.toFixed(2)} m`, X - 22, y + 48); }
    done();
    out.innerHTML = M > 0 ? readout('x_cm', `(${m[0]}·0 + ${m[1]}·1 + ${m[2]}·${x[2].toFixed(1)}) / ${M} = ${xcm.toFixed(3)} m`, 'pos') : readout('x_cm', 'total mass is zero', 'neg');
  }
  ins.forEach((i) => i.addEventListener('input', draw));
  draw();
  return watch(cv, draw);
}
