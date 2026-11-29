// Pivoted rod: where the axis sits changes both I (parallel axis) and the gravity torque.
import { palette, readout, watch } from '../canvas.js';
import { g, board, arrow } from './common.js';

export default function mount(root) {
  const M = 2.0, L = 1.2;
  root.innerHTML = `
    <p class="page-lede">A uniform rod (M = 2.00 kg, L = 1.20 m) is released from rest horizontally, pivoted at distance h from its centre. \\(I = \\tfrac{1}{12}ML^2 + Mh^2\\) by the parallel-axis theorem, the gravity torque is \\(Mgh\\), so \\(\\alpha = Mgh/I\\). Near the centre the torque is small; near the end I is large. The angular acceleration peaks in between, at \\(h = L/\\sqrt{12} = 0.346\\) m. Energy gives the speed at the bottom: \\(\\tfrac12 I\\omega^2 = Mgh\\).</p>
    <div class="lab-controls mt-m">
      <label>Pivot distance from the centre, h = <span class="mono" id="hV">0.60</span> m <input id="h" type="range" min="0" max="0.6" step="0.01" value="0.6" aria-label="Pivot distance from the centre"></label>
    </div>
    <canvas class="lab-canvas" id="cv" role="img" aria-label="Horizontal rod with a movable pivot and a graph of angular acceleration against pivot position"></canvas>
    <div class="readouts" id="out"></div>
    <div class="notice warn lab-note"><p><strong>Exam habit:</strong> α here is the value <em>at release</em>. As the rod swings the lever arm of the weight shrinks, so α is not constant and constant-α kinematics is wrong: use \\(\\sum\\tau = I\\alpha\\) for the instant and energy for the speed. Pivoted at the end (h = L/2): \\(\\alpha = 3g/2L\\), the tip accelerates at 3g/2, and \\(\\omega_{\\text{bottom}} = \\sqrt{3g/L}\\).</p></div>`;
  const $ = (s) => root.querySelector(s);
  const inp = $('#h'), cv = $('#cv'), out = $('#out');
  const I = (h) => (M * L * L) / 12 + M * h * h;
  function draw() {
    const P = palette();
    const h = +inp.value; $('#hV').textContent = h.toFixed(2);
    const { ctx, done } = board(cv, 300);
    const S = 250, cx = 210, cy = 90;
    ctx.fillStyle = P.ink; ctx.fillRect(cx - (L / 2) * S, cy - 7, L * S, 14);
    const px = cx + h * S;
    ctx.fillStyle = P.bad; ctx.beginPath(); ctx.arc(px, cy, 7, 0, 2 * Math.PI); ctx.fill();
    ctx.beginPath(); ctx.moveTo(px, cy + 7); ctx.lineTo(px - 10, cy + 24); ctx.lineTo(px + 10, cy + 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.muted; ctx.fillText('CM', cx - 10, cy - 16); ctx.fillText('pivot', px - 16, cy + 40);
    arrow(ctx, cx, cy + 8, cx, cy + 60, P.muted, 2.5); ctx.fillStyle = P.muted; ctx.fillText('Mg', cx + 8, cy + 58);
    ctx.strokeStyle = P.accent; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(cx, cy - 30); ctx.lineTo(px, cy - 30); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = P.accent; ctx.fillText(`h = ${h.toFixed(2)} m`, (cx + px) / 2 - 30, cy - 36);
    const gx = 470, gy = 30, gw = 260, gh = 230; ctx.strokeStyle = P.rule; ctx.strokeRect(gx, gy, gw, gh);
    const amax = 14; ctx.strokeStyle = P.accent; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= 100; i++) { const hh = ((i / 100) * L) / 2; const a = (M * g * hh) / I(hh); const X = gx + (i / 100) * gw, Y = gy + gh - (a / amax) * gh; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
    ctx.stroke();
    const a = (M * g * h) / I(h); ctx.fillStyle = P.bad; ctx.beginPath(); ctx.arc(gx + (h / (L / 2)) * gw, gy + gh - (a / amax) * gh, 5, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = P.muted; ctx.fillText('α (rad/s²) vs h', gx + 6, gy + 16); ctx.fillText('0', gx - 4, gy + gh + 14); ctx.fillText('L/2', gx + gw - 20, gy + gh + 14);
    const hs = L / Math.sqrt(12); ctx.strokeStyle = P.muted; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(gx + (hs / (L / 2)) * gw, gy); ctx.lineTo(gx + (hs / (L / 2)) * gw, gy + gh); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillText('L/√12', gx + (hs / (L / 2)) * gw - 20, gy + gh - 4);
    done();
    const w = Math.sqrt((2 * M * g * h) / I(h));
    out.innerHTML = readout('I = ML²/12 + Mh²', `${I(h).toFixed(3)} kg·m²`) + readout('τ = Mgh', `${(M * g * h).toFixed(2)} N·m`) + readout('α at release = τ/I', `${a.toFixed(2)} rad/s²`, 'pos') + readout('ω at the bottom = √(2Mgh/I)', `${w.toFixed(2)} rad/s`);
  }
  inp.addEventListener('input', draw);
  draw();
  return watch(cv, draw);
}
