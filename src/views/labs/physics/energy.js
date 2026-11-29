// Energy chain: compressed spring → frictionless platform → ramp → rough zone, with live bars.
import { palette, readout, watch } from '../canvas.js';
import { g, board, loop as animate, reduceMotion } from './common.js';

export default function mount(root) {
  const m = 2.5, k = 1000, h = 0.61, ang = (30 * Math.PI) / 180, Lramp = h / Math.sin(ang), platform = 0.6;
  let x0 = 0.1, mu = 0.54, p = 0, v = 0, running = !reduceMotion(), finished = false, idle = 0;
  root.innerHTML = `
    <p class="page-lede">The F24 L4 set-up with live energy accounting: m = 2.50 kg, k = 1000 N/m, ramp drop h = 0.610 m. The bars show where the energy is at each instant; their total never changes. Predict: how does doubling \\(\\mu_k\\) change the stopping distance d? (It halves it, because \\(\\tfrac12 m v_B^2 = \\mu_k m g\\, d\\).)</p>
    <div class="lab-controls mt-m">
      <label>Spring compression x₀ = <span class="mono" id="xVal">0.100</span> m <input id="xIn" type="range" min="0.04" max="0.16" step="0.005" value="0.10" aria-label="Spring compression"></label>
      <label><span>μ<sub>k</sub> in the rough zone = <span class="mono" id="muVal">0.54</span></span> <input id="muIn" type="range" min="0.1" max="1" step="0.02" value="0.54" aria-label="Coefficient of kinetic friction"></label>
      <button class="btn small" type="button" id="play">${running ? 'Pause' : 'Play'}</button>
      <button class="btn small secondary" type="button" id="reset">Restart</button>
    </div>
    <canvas class="lab-canvas" id="cv" role="img" aria-label="Block launched by a spring down a ramp into a rough zone, with energy bars"></canvas>
    <div class="readouts" id="out"></div>
    <div class="notice warn lab-note"><p><strong>Exam habit:</strong> write \\(W_{nc} = \\Delta K + \\Delta U\\) once from the compressed spring to the stopping point: \\(-\\mu_k m g d = 0 - \\tfrac12 k x_0^2 - m g h\\). Gravity and the spring are inside ΔU; only friction is in \\(W_{nc}\\).</p></div>`;
  const $ = (s) => root.querySelector(s);
  const xIn = $('#xIn'), muIn = $('#muIn'), cv = $('#cv'), out = $('#out');
  const pB = () => x0 + platform + Lramp;
  const yOf = (pp) => (pp <= x0 + platform ? h : pp <= pB() ? h - (pp - (x0 + platform)) * Math.sin(ang) : 0);
  const force = (pp) => (pp < x0 ? k * (x0 - pp) : pp <= x0 + platform ? 0 : pp <= pB() ? m * g * Math.sin(ang) : -mu * m * g);
  function reset() { x0 = +xIn.value; mu = +muIn.value; $('#xVal').textContent = x0.toFixed(3); $('#muVal').textContent = mu.toFixed(2); p = 0; v = 0; finished = false; idle = 0; }
  xIn.addEventListener('input', () => { reset(); draw(); }); muIn.addEventListener('input', () => { reset(); draw(); });
  $('#reset').onclick = () => { reset(); draw(); };
  $('#play').onclick = (e) => { running = !running; e.currentTarget.textContent = running ? 'Pause' : 'Play'; };
  function energies() {
    const K = 0.5 * m * v * v, Us = p < x0 ? 0.5 * k * (x0 - p) ** 2 : 0, Ug = m * g * yOf(p), Eth = p > pB() ? mu * m * g * (p - pB()) : 0;
    return { K, Us, Ug, Eth, E: 0.5 * k * x0 * x0 + m * g * h };
  }
  function step(dt) {
    if (finished) { idle += dt; if (idle > 2.5) reset(); return; }
    const n = 20; dt /= n;
    for (let i = 0; i < n; i++) { v += (force(p) / m) * dt; if (p > pB() && v <= 0) { v = 0; finished = true; return; } p += v * dt; }
  }
  function draw() {
    const P = palette();
    const { ctx, W, H, done } = board(cv, 400);
    const S = 120, ox = 40, groundY = 205;
    const topY = groundY - h * S, xA = ox + x0 * S, xPlatEnd = xA + platform * S, xB = xPlatEnd + Lramp * Math.cos(ang) * S;
    ctx.strokeStyle = P.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox - 30, topY); ctx.lineTo(xPlatEnd, topY); ctx.lineTo(xB, groundY); ctx.lineTo(W - 20, groundY); ctx.stroke();
    ctx.strokeStyle = P.bad; ctx.lineWidth = 1; for (let x = xB; x < W - 20; x += 10) { ctx.beginPath(); ctx.moveTo(x, groundY); ctx.lineTo(x - 6, groundY + 8); ctx.stroke(); }
    ctx.fillStyle = P.muted; ctx.fillText('A', xA - 4, topY - 26); ctx.fillText('B', xB - 4, groundY + 24); ctx.fillText(`rough, μk = ${mu.toFixed(2)}`, xB + 40, groundY + 24); ctx.fillText('frictionless', xA + 30, topY - 10);
    ctx.fillText('h = 0.61 m', xB + 8, (topY + groundY) / 2);
    const blockX = ox + Math.min(p, x0 + platform) * S;
    const sx0 = ox - 30, sx1 = Math.min(blockX, ox + x0 * S) - 12;
    ctx.strokeStyle = P.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx0, topY - 12);
    for (let i = 1; i <= 10; i++) ctx.lineTo(sx0 + ((sx1 - sx0) * i) / 10, topY - 12 + (i % 2 ? -8 : 8));
    ctx.lineTo(sx1, topY - 12); ctx.stroke();
    ctx.fillStyle = P.muted; ctx.fillRect(sx0 - 6, topY - 30, 6, 30);
    let bx, by, rot = 0;
    if (p <= x0 + platform) { bx = ox + p * S; by = topY; } else if (p <= pB()) { const s = p - (x0 + platform); bx = xPlatEnd + s * Math.cos(ang) * S; by = topY + s * Math.sin(ang) * S; rot = ang; } else { bx = xB + (p - pB()) * S; by = groundY; }
    ctx.save(); ctx.translate(bx, by); ctx.rotate(rot); ctx.fillStyle = P.ink; ctx.fillRect(-12, -24, 24, 24); ctx.restore();
    const e = energies();
    const bars = [['K', e.K, P.good], ['U spring', e.Us, P.accent], ['U grav', e.Ug, P.warn], ['E thermal', e.Eth, P.bad]];
    const bx0 = 60, bw = 120, bh = 70, by0 = H - 24;
    bars.forEach((b, i) => { const x = bx0 + i * (bw + 40); const hh = (b[1] / e.E) * bh * 1.4; ctx.fillStyle = b[2]; ctx.fillRect(x, by0 - hh, bw, hh); ctx.fillStyle = P.muted; ctx.fillText(b[0], x, by0 + 14); ctx.fillStyle = P.ink; ctx.fillText(`${b[1].toFixed(2)} J`, x, by0 - hh - 6); });
    ctx.fillStyle = P.muted; ctx.fillText(`Total E = ${e.E.toFixed(2)} J (constant)`, bx0, by0 - bh * 1.4 - 30);
    done();
    const vA = Math.sqrt((k * x0 * x0) / m), vB = Math.sqrt(vA * vA + 2 * g * h), d = (vB * vB) / (2 * mu * g);
    out.innerHTML = readout('v at A (spring only)', `${vA.toFixed(2)} m/s`) + readout('v at B (bottom of ramp)', `${vB.toFixed(2)} m/s`) + readout('Predicted stop d = v_B²/(2μ_k g)', `${d.toFixed(2)} m`, 'pos')
      + readout('Now', `v = ${v.toFixed(2)} m/s${p > pB() ? `, ${(p - pB()).toFixed(2)} m into the rough zone` : ''}`);
  }
  reset(); draw();
  const stop = animate((dt) => { if (running) { step(dt * 0.5); draw(); } });
  const unwatch = watch(cv, draw);
  return () => { stop(); unwatch(); };
}
