// Rolling race: block, solid sphere, solid cylinder and hoop down the same incline.
import { palette, readout, watch } from '../canvas.js';
import { g, board, loop as animate } from './common.js';

export default function mount(root) {
  const Ltrack = 3.0;
  const bodies = [{ n: 'block (slides, no friction)', k: 0, c: 'muted' }, { n: 'solid sphere', k: 0.4, c: 'good' }, { n: 'solid cylinder', k: 0.5, c: 'accent' }, { n: 'hoop', k: 1, c: 'bad' }];
  let th = 30, t = 0, running = false;
  root.innerHTML = `
    <p class="page-lede">Four objects released together down a 3.00 m incline: a frictionless sliding block, a solid sphere, a solid cylinder and a hoop, the last three rolling without slipping. \\(a = \\dfrac{g\\sin\\theta}{1 + I_{cm}/MR^2}\\). Predict the finishing order before you press Start, then try a steeper angle: the <em>order</em> never changes, and neither mass nor radius appears.</p>
    <div class="lab-controls mt-m">
      <label>Incline angle θ = <span class="mono" id="thV">30</span>° <input id="th" type="range" min="10" max="60" step="1" value="30" aria-label="Incline angle"></label>
      <button class="btn small" type="button" id="start">Start</button>
    </div>
    <canvas class="lab-canvas" id="cv" role="img" aria-label="Four bodies racing down parallel inclines"></canvas>
    <div class="readouts" id="out"></div>
    <div class="notice warn lab-note"><p><strong>Exam habit:</strong> by energy, \\(Mgh = \\tfrac12 Mv^2(1 + I_{cm}/MR^2)\\), so \\(v^2 = \\dfrac{2gh}{1 + I_{cm}/MR^2}\\) and the sphere (⅖) beats the cylinder (½) beats the hoop (1). Static friction supplies the torque, points up the slope, and does no work. The minimum μ<sub>s</sub> for a sphere is \\(\\tfrac27\\tan\\theta\\).</p></div>`;
  const $ = (s) => root.querySelector(s);
  const inp = $('#th'), cv = $('#cv'), out = $('#out'), btn = $('#start');
  function reset() { th = +inp.value; $('#thV').textContent = th; t = 0; running = false; btn.textContent = 'Start'; }
  inp.addEventListener('input', () => { reset(); draw(); });
  btn.onclick = () => { if (!running) { t = 0; running = true; btn.textContent = 'Restart'; } else t = 0; };
  function draw() {
    const P = palette();
    const { ctx, H, done } = board(cv, 380);
    const rad = (th * Math.PI) / 180;
    const S = Math.min(130, (H - 200) / (Ltrack * Math.sin(rad)), 380 / (Ltrack * Math.cos(rad)));
    const x0 = 40, y0 = 40;
    const rows = [];
    bodies.forEach((b, i) => {
      const a = (g * Math.sin(rad)) / (1 + b.k), tf = Math.sqrt((2 * Ltrack) / a), s = Math.min(Ltrack, 0.5 * a * t * t);
      const ox = x0, oy = y0 + i * 46, ex = ox + Ltrack * Math.cos(rad) * S, ey = oy + Ltrack * Math.sin(rad) * S;
      ctx.strokeStyle = P.rule; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ex, ey); ctx.stroke();
      const px = ox + s * Math.cos(rad) * S, py = oy + s * Math.sin(rad) * S, r = 11, nx = Math.sin(rad), ny = -Math.cos(rad), cxp = px + nx * r, cyp = py + ny * r;
      const col = P[b.c];
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.5;
      if (b.k === 0) { ctx.save(); ctx.translate(px, py); ctx.rotate(rad); ctx.fillRect(-r, -2 * r, 2 * r, 2 * r); ctx.restore(); } else { ctx.beginPath(); ctx.arc(cxp, cyp, r, 0, 2 * Math.PI); if (b.k === 1) ctx.stroke(); else ctx.fill(); const ang = s / 0.11; ctx.strokeStyle = P.sheet; ctx.beginPath(); ctx.moveTo(cxp, cyp); ctx.lineTo(cxp + r * Math.cos(ang), cyp + r * Math.sin(ang)); ctx.stroke(); }
      ctx.fillStyle = col; ctx.fillText(b.n, 440, 180 + i * 38); ctx.fillText(`a = ${a.toFixed(2)} m/s²   t = ${tf.toFixed(2)} s`, 440, 196 + i * 38);
      rows.push([b.n, a, tf]);
    });
    ctx.fillStyle = P.muted; ctx.fillText(`θ = ${th}°, 3.00 m along the slope`, 440, 150);
    ctx.fillText(`t = ${t.toFixed(2)} s`, 440, 350);
    done();
    out.innerHTML = readout('a = g sinθ / (1 + I_cm/MR²)', `block ${rows[0][1].toFixed(2)} · sphere ${rows[1][1].toFixed(2)} · cylinder ${rows[2][1].toFixed(2)} · hoop ${rows[3][1].toFixed(2)} m/s²`)
      + readout('Order', 'block, sphere (⅖), cylinder (½), hoop (1)', 'pos') + readout('Hoop vs block', `√2 × the block’s time, whatever θ (${rows[3][2].toFixed(2)} s vs ${rows[0][2].toFixed(2)} s)`);
  }
  reset(); draw();
  const stop = animate((dt) => { if (running) { t += dt * 0.7; const amin = (g * Math.sin((th * Math.PI) / 180)) / 2; if (t > Math.sqrt((2 * Ltrack) / amin) + 1.5) t = 0; draw(); } });
  const unwatch = watch(cv, draw);
  return () => { stop(); unwatch(); };
}
