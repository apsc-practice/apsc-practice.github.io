// 1-D collision lab: elastic, inelastic (e = 0.5) and totally inelastic collisions.
import { palette, readout, watch } from '../canvas.js';
import { board, arrow, loop as animate, reduceMotion } from './common.js';

export default function mount(root) {
  let e = 1, m1 = 1, m2 = 3, v1 = 4, v2 = 0, u1 = 0, u2 = 0, x1 = -1.5, x2 = 1.5, hit = false, noHit = false, tEnd = 0;
  const running = !reduceMotion();
  root.innerHTML = `
    <p class="page-lede">Set the masses and incoming velocities, choose the collision type, and watch the before and after. The bars compare total momentum and total kinetic energy before and after. Try: equal masses, elastic, target at rest (the velocities swap); a light ball into a heavy one, elastic (it bounces back at almost the same speed); and the same with totally inelastic (almost all the kinetic energy is lost).</p>
    <div class="lab-controls mt-m">
      <label>m₁ = <span class="mono" id="m1V">1.0</span> kg <input id="m1" type="range" min="0.5" max="5" step="0.1" value="1" aria-label="Mass 1"></label>
      <label>m₂ = <span class="mono" id="m2V">3.0</span> kg <input id="m2" type="range" min="0.5" max="5" step="0.1" value="3" aria-label="Mass 2"></label>
      <label>v₁ = <span class="mono" id="v1V">4.0</span> m/s <input id="v1" type="range" min="-5" max="5" step="0.1" value="4" aria-label="Velocity of mass 1 before"></label>
      <label>v₂ = <span class="mono" id="v2V">0.0</span> m/s <input id="v2" type="range" min="-5" max="5" step="0.1" value="0" aria-label="Velocity of mass 2 before"></label>
    </div>
    <div class="lab-controls">
      <div class="seg" role="group" aria-label="Collision type"><button type="button" data-e="1" aria-pressed="true">Elastic</button><button type="button" data-e="0.5" aria-pressed="false">Inelastic (e = 0.5)</button><button type="button" data-e="0" aria-pressed="false">Totally inelastic</button></div>
      <button class="btn small secondary" type="button" id="reset">Replay</button>
    </div>
    <canvas class="lab-canvas" id="cv" role="img" aria-label="Two blocks colliding on a line, with momentum and kinetic energy bars"></canvas>
    <div class="readouts" id="out"></div>
    <div class="notice warn lab-note"><p><strong>Exam habit:</strong> for an elastic collision pair \\(m_1v_1 + m_2v_2 = m_1u_1 + m_2u_2\\) with \\(v_1 - v_2 = u_2 - u_1\\) (the relative velocity reverses). Two linear equations, no quadratic. For totally inelastic there is one unknown and momentum alone fixes it.</p></div>`;
  const $ = (s) => root.querySelector(s);
  const cv = $('#cv'), out = $('#out');
  const ins = ['m1', 'm2', 'v1', 'v2'].map((i) => $(`#${i}`));
  function reset() {
    [m1, m2, v1, v2] = ins.map((i) => +i.value);
    $('#m1V').textContent = m1.toFixed(1); $('#m2V').textContent = m2.toFixed(1); $('#v1V').textContent = v1.toFixed(1); $('#v2V').textContent = v2.toFixed(1);
    const Pt = m1 * v1 + m2 * v2;
    u1 = (Pt - m2 * e * (v1 - v2)) / (m1 + m2); u2 = (Pt + m1 * e * (v1 - v2)) / (m1 + m2);
    x1 = -1.5; x2 = 1.5; hit = false; noHit = v1 - v2 <= 0; tEnd = 0;
  }
  ins.forEach((i) => i.addEventListener('input', () => { reset(); draw(); }));
  root.querySelectorAll('.seg button').forEach((b) => { b.onclick = () => { root.querySelectorAll('.seg button').forEach((q) => q.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); e = +b.dataset.e; reset(); draw(); }; });
  $('#reset').onclick = () => { reset(); draw(); };
  function step(dt) {
    if (noHit) { x1 += v1 * dt; x2 += v2 * dt; if (Math.abs(x1) > 3.2 && Math.abs(x2) > 3.2) reset(); return; }
    const gap = ((20 + m1 * 8 + (20 + m2 * 8)) / 2) / 100;
    if (!hit) { x1 += v1 * dt; x2 += v2 * dt; if (x2 - x1 <= gap) { hit = true; const o = gap - (x2 - x1); x1 -= o / 2; x2 += o / 2; tEnd = 0; } } else { x1 += u1 * dt; x2 += u2 * dt; tEnd += dt; if (tEnd > 1.5) reset(); }
  }
  function draw() {
    const P = palette();
    const { ctx, W, H, done } = board(cv, 330);
    const S = 100, cx = W / 2, ty = 150;
    ctx.strokeStyle = P.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(20, ty); ctx.lineTo(W - 20, ty); ctx.stroke();
    const w1 = 20 + m1 * 8, w2 = 20 + m2 * 8, px1 = cx + x1 * S, px2 = cx + x2 * S;
    ctx.fillStyle = P.accent; ctx.fillRect(px1 - w1 / 2, ty - w1, w1, w1);
    ctx.fillStyle = P.warn; ctx.fillRect(px2 - w2 / 2, ty - w2, w2, w2);
    const c1 = hit ? u1 : v1, c2 = hit ? u2 : v2;
    arrow(ctx, px1, ty - w1 - 14, px1 + c1 * 18, ty - w1 - 14, P.accent, 3);
    arrow(ctx, px2, ty - w2 - 14, px2 + c2 * 18, ty - w2 - 14, P.warn, 3);
    ctx.fillStyle = P.ink;
    ctx.fillText(`m₁ = ${m1.toFixed(1)} kg  v = ${c1.toFixed(2)} m/s`, px1 - 70, ty + 20);
    ctx.fillText(`m₂ = ${m2.toFixed(1)} kg  v = ${c2.toFixed(2)} m/s`, px2 - 70, ty + 38);
    ctx.fillStyle = P.muted; ctx.fillText(hit ? 'AFTER' : noHit ? 'they never meet (v₁ ≤ v₂)' : 'BEFORE', 30, 30);
    const Pi = m1 * v1 + m2 * v2, Pf = m1 * u1 + m2 * u2, Ki = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2, Kf = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2;
    const by = H - 18, bh = 70, bx = 60, Pm = Math.max(Math.abs(Pi), 1e-6), Km = Math.max(Ki, 1e-6);
    const bar = (x, val, max, color, label) => { const hh = (Math.abs(val) / max) * bh; ctx.fillStyle = color; ctx.fillRect(x, by - hh, 50, hh); ctx.fillStyle = P.muted; ctx.fillText(label, x - 4, by + 14); ctx.fillStyle = P.ink; ctx.fillText(val.toFixed(2), x - 4, by - hh - 6); };
    bar(bx, Pi, Pm, P.accent, 'P before'); bar(bx + 90, Pf, Pm, P.accent, 'P after');
    bar(bx + 260, Ki, Km, P.good, 'K before'); bar(bx + 350, Kf, Km, P.good, 'K after');
    ctx.fillStyle = P.muted; ctx.fillText('kg·m/s', bx, by - bh - 26); ctx.fillText('J', bx + 260, by - bh - 26);
    done();
    const lost = Ki - Kf;
    out.innerHTML = readout('u₁ after', `${u1.toFixed(2)} m/s`) + readout('u₂ after', `${u2.toFixed(2)} m/s`) + readout('Kinetic energy lost', `${lost.toFixed(2)} J (${Ki > 0 ? ((100 * lost) / Ki).toFixed(0) : 0}%)`, lost > 1e-9 ? 'neg' : 'ok')
      + readout('Relative velocity', `u₂ − u₁ = ${(u2 - u1).toFixed(2)}; v₁ − v₂ = ${(v1 - v2).toFixed(2)}${e === 1 ? ' (equal: elastic ✓)' : ''}`);
  }
  reset(); draw();
  const stop = animate((dt) => { if (running) { step(dt * 0.5); draw(); } });
  const unwatch = watch(cv, draw);
  return () => { stop(); unwatch(); };
}
