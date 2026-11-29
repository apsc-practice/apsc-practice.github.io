// Motion and vector functions lab (final exam Q1–Q2): r(t), v(t), a(t) drawn as t runs.
import { prep, frame, dot, fmt, readout, palette, watch } from './canvas.js';

const g = 9.8;
const MP = [
  { label: 'Final A Q2 · ball from a 2 m wall, v(0) = ⟨9, 12⟩', t0: 0, T: (12 + Math.sqrt(144 + 4 * 4.9 * 2)) / g, unit: 'm',
    x: (t) => 9 * t, y: (t) => 2 + 12 * t - 4.9 * t * t, vx: () => 9, vy: (t) => 12 - g * t, ax: () => 0, ay: () => -g, kind: 'proj',
    note: 'Integrate a = ⟨0, −9.8⟩ twice and fix the constants from v(0) and r(0): r(t) = ⟨9t, 2 + 12t − 4.9t²⟩. Landing: solve y = 0 with the quadratic formula and keep the positive root. Landing speed is |v| at that time, not the vertical component alone.' },
  { label: 'Final C Q2 · projectile off a 20 m cliff, v(0) = ⟨10, 12⟩', t0: 0, T: (12 + Math.sqrt(144 + 4 * 4.9 * 20)) / g, unit: 'm',
    x: (t) => 10 * t, y: (t) => 20 + 12 * t - 4.9 * t * t, vx: () => 10, vy: (t) => 12 - g * t, ax: () => 0, ay: () => -g, kind: 'proj',
    note: 'Same recipe. A quick energy check on the landing speed: v² = v₀² + 2g·Δh = 244 + 2(9.8)(20) = 636, so |v| ≈ 25.2 m/s, which must match √(vₓ² + v_y²) at the landing time.' },
  { label: 'Final B Q2 (2018/2024 style) · ball down a hill in tilted axes', t0: 0, T: 1.5, unit: 'm',
    x: (t) => 4.5 * t + 0.95 * t * t, y: (t) => 7.2 * t - 4.8 * t * t, vx: (t) => 4.5 + 1.9 * t, vy: (t) => 7.2 - 9.6 * t, ax: () => 1.9, ay: () => -9.6, kind: 'hill',
    note: 'The x-axis runs along the hillside, so gravity has components in both directions: a = ⟨1.9, −9.6⟩. Its magnitude √(1.9² + 9.6²) ≈ 9.79 m/s² identifies the planet (Earth), and the hill angle is arctan(1.9/9.6) ≈ 11.2°. The ball lands on the hill when y = 0 again, at t = 1.5 s.' },
  { label: 'Diagnostic D15 · circle: centre (2, −1), radius 2, speed 6, counter-clockwise', t0: 0, T: (2 * Math.PI) / 3, unit: 'm', R: 2,
    x: (t) => 2 + 2 * Math.cos(3 * t), y: (t) => -1 + 2 * Math.sin(3 * t), vx: (t) => -6 * Math.sin(3 * t), vy: (t) => 6 * Math.cos(3 * t), ax: (t) => -18 * Math.cos(3 * t), ay: (t) => -18 * Math.sin(3 * t), kind: 'circ',
    note: 'Design recipe: r(t) = ⟨h + R cos(ωt), k + R sin(ωt)⟩ gives speed Rω, so ω = speed/R = 3. Swap the sign of the sine term for clockwise travel, and shift the phase (e.g. cos → −cos) to start at a given point. The acceleration points to the centre with |a| = v²/R = Rω² = 18.' },
  { label: 'Diagnostic D2 · ⟨3 cos t, 2 sin t⟩, 0 ≤ t ≤ 2π', t0: 0, T: 2 * Math.PI, unit: '',
    x: (t) => 3 * Math.cos(t), y: (t) => 2 * Math.sin(t), vx: (t) => -3 * Math.sin(t), vy: (t) => 2 * Math.cos(t), ax: (t) => -3 * Math.cos(t), ay: (t) => -2 * Math.sin(t), kind: 'ell',
    note: 'Eliminate the parameter with cos²t + sin²t = 1: (x/3)² + (y/2)² = 1, an ellipse. Direction: at t = 0 the point is (3, 0) and v = ⟨0, 2⟩ points up, so the motion is counter-clockwise. The speed is not constant on an ellipse.' },
  { label: 'Final A Q1 · ⟨ln(t − 1), √(6 − t)⟩ on its natural domain (1, 6]', t0: 1.02, T: 6, unit: '',
    x: (t) => Math.log(t - 1), y: (t) => Math.sqrt(6 - t), vx: (t) => 1 / (t - 1), vy: (t) => -1 / (2 * Math.sqrt(Math.max(6 - t, 1e-9))), ax: (t) => -1 / ((t - 1) * (t - 1)), ay: (t) => -1 / (4 * Math.pow(Math.max(6 - t, 1e-9), 1.5)), kind: 'dom',
    note: 'Domain: ln needs t > 1 (open end, empty dot) and the root needs t ≤ 6 (closed end, filled dot). Eliminate: t = eˣ + 1, so y = √(5 − eˣ). As t → 1⁺ the x-coordinate runs to −∞, so the sketch has a horizontal asymptote y = √5 on the left.' },
];

function arrow(ctx, x0, y0, x1, y1, color) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
  if (L < 2) return;
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  const ux = dx / L, uy = dy / L, hs = 9;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - hs * ux + hs * 0.5 * uy, y1 - hs * uy - hs * 0.5 * ux); ctx.lineTo(x1 - hs * ux - hs * 0.5 * uy, y1 - hs * uy + hs * 0.5 * ux); ctx.closePath(); ctx.fill();
}

export default function mount(root) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.innerHTML = `
    <p class="page-lede">Move the time slider. The dot is \\(\\mathbf r(t)\\), the blue arrow is the velocity \\(\\mathbf v(t)=\\mathbf r'(t)\\) (always tangent to the path, pointing in the direction of travel) and the orange arrow is the acceleration \\(\\mathbf a(t)=\\mathbf v'(t)\\). For a projectile \\(\\mathbf a\\) is constant and points down; for circular motion it points to the centre and \\(|\\mathbf a|=v^2/R\\). Predict the landing time and speed before you read them off.</p>
    <div class="lab-controls mt-m">
      <label>Scenario <select class="select" id="mPreset">${MP.map((p, i) => `<option value="${i}">${p.label}</option>`).join('')}</select></label>
      <label>t = <span class="mono" id="mTval">0.00</span> s <input id="mT" type="range" min="0" max="1" step="0.001" value="0" aria-label="Time t"></label>
      <button class="btn small" type="button" id="mPlay">${reduce ? 'Step forward' : 'Play'}</button>
    </div>
    <canvas class="lab-canvas" id="mCanvas" role="img" aria-label="Path of the moving particle with velocity and acceleration vectors"></canvas>
    <div class="readouts" id="mReadouts"></div>
    <div class="notice lab-note" id="mNote"></div>`;
  const $ = (s) => root.querySelector(s);
  let cur = 0, playing = false, raf = 0, last = 0;

  function setPreset(i) {
    cur = i; const P = MP[i]; playing = false; cancelAnimationFrame(raf); $('#mPlay').textContent = reduce ? 'Step forward' : 'Play';
    $('#mT').min = P.t0; $('#mT').max = P.T; $('#mT').step = (P.T - P.t0) / 600; $('#mT').value = P.t0 + (P.T - P.t0) * (P.kind === 'dom' ? 0.5 : 0.3);
    $('#mNote').innerHTML = `<p>${P.note}</p>`;
    draw();
  }
  function draw() {
    const C = palette();
    const warm = C.warn;
    const P = MP[cur], t = Number($('#mT').value); $('#mTval').textContent = t.toFixed(2);
    const N = 400, xs = [], ys = []; let vmax = 0;
    for (let i = 0; i <= N; i++) { const tt = P.t0 + ((P.T - P.t0) * i) / N; xs.push(P.x(tt)); ys.push(P.y(tt)); vmax = Math.max(vmax, Math.hypot(P.vx(tt), P.vy(tt))); }
    let xlo = Math.min(...xs, 0), xhi = Math.max(...xs, 0), ylo = Math.min(...ys, 0), yhi = Math.max(...ys, 0);
    if (P.kind === 'dom') xlo = -4;
    const padx = (xhi - xlo) * 0.15 || 1, pady = (yhi - ylo) * 0.2 || 1;
    const c = prep($('#mCanvas'), 0.5, 440), ctx = c.ctx;
    const G = frame(c, [xlo - padx, xhi + padx], [ylo - pady, yhi + pady], { xlabel: `x${P.unit ? ` (${P.unit})` : ''}`, ylabel: `y${P.unit ? ` (${P.unit})` : ''}`, nx: 8, ny: 6 });
    if (P.kind === 'proj' || P.kind === 'hill') {
      ctx.fillStyle = C.rule; ctx.globalAlpha = 0.6; ctx.fillRect(G.X(xlo - padx), G.Y(0), G.X(xhi + padx) - G.X(xlo - padx), Math.max(0, c.h - 30 - G.Y(0))); ctx.globalAlpha = 1;
      if (P.kind === 'hill') { ctx.fillStyle = C.muted; ctx.font = `11px ${C.mono}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('hillside (y = 0 in tilted axes)', G.X(xlo - padx) + 8, G.Y(0) + 6); }
    }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2; ctx.beginPath();
    for (let j = 0; j <= N; j++) { if (j === 0) ctx.moveTo(G.X(xs[j]), G.Y(ys[j])); else ctx.lineTo(G.X(xs[j]), G.Y(ys[j])); }
    ctx.stroke();
    if (P.kind === 'circ') dot(ctx, G.X(2), G.Y(-1), 3.5, C.muted);
    if (P.kind === 'dom') {
      dot(ctx, G.X(P.x(P.T)), G.Y(P.y(P.T)), 5, C.ink);
      ctx.setLineDash([4, 4]); ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G.X(xlo - padx), G.Y(Math.sqrt(5))); ctx.lineTo(G.X(xhi + padx), G.Y(Math.sqrt(5))); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.muted; ctx.font = `11px ${C.mono}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('asymptote y = √5', G.X(xlo - padx) + 6, G.Y(Math.sqrt(5)) + 5);
    }
    ctx.fillStyle = C.muted;
    for (let k = 1; k < 4; k++) {
      const ti = Math.round((N * k) / 4), ddx = xs[ti + 1] - xs[ti - 1], ddy = ys[ti + 1] - ys[ti - 1];
      const px = G.X(xs[ti]), py = G.Y(ys[ti]), L = Math.hypot(G.X(xs[ti] + ddx) - px, G.Y(ys[ti] + ddy) - py) || 1;
      const ux = (G.X(xs[ti] + ddx) - px) / L, uy = (G.Y(ys[ti] + ddy) - py) / L;
      ctx.beginPath(); ctx.moveTo(px + 7 * ux, py + 7 * uy); ctx.lineTo(px - 5 * ux + 4 * uy, py - 5 * uy - 4 * ux); ctx.lineTo(px - 5 * ux - 4 * uy, py - 5 * uy + 4 * ux); ctx.closePath(); ctx.fill();
    }
    const x = P.x(t), y = P.y(t), vx = P.vx(t), vy = P.vy(t), ax = P.ax(t), ay = P.ay(t), sp = Math.hypot(vx, vy), am = Math.hypot(ax, ay);
    const pxW = G.X(xhi + padx) - G.X(xlo - padx);
    let scaleV = (0.22 * pxW) / (vmax || 1), amax = 0;
    for (let q = 0; q <= 20; q++) { const tq = P.t0 + ((P.T - P.t0) * q) / 20; amax = Math.max(amax, Math.hypot(P.ax(tq), P.ay(tq))); }
    let scaleA = (0.14 * pxW) / (amax || 1);
    if (P.kind === 'dom') { scaleV = Math.min(scaleV, 140); scaleA = Math.min(scaleA, 90); }
    arrow(ctx, G.X(x), G.Y(y), G.X(x) + ax * scaleA, G.Y(y) - ay * scaleA, warm);
    arrow(ctx, G.X(x), G.Y(y), G.X(x) + vx * scaleV, G.Y(y) - vy * scaleV, C.accent);
    dot(ctx, G.X(x), G.Y(y), 6, C.sheet, C.ink);
    ctx.font = `11px ${C.mono}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = C.accent; ctx.fillText('v', G.X(x) + vx * scaleV + 5, G.Y(y) - vy * scaleV);
    ctx.fillStyle = warm; ctx.fillText('a', G.X(x) + ax * scaleA + 5, G.Y(y) - ay * scaleA + 4);
    const u = P.unit ? ` ${P.unit}` : '', us = P.unit ? ' m/s' : '', ua = P.unit ? ' m/s²' : '';
    let h = readout(`r(${t.toFixed(2)})`, `⟨${fmt(x, 2)}, ${fmt(y, 2)}⟩${u}`) + readout('v(t) = r′(t)', `⟨${fmt(vx, 2)}, ${fmt(vy, 2)}⟩${us}`, 'pos') + readout('speed |v|', `${fmt(sp, 2)}${us}`, 'pos') + readout('a(t) = v′(t)', `⟨${fmt(ax, 2)}, ${fmt(ay, 2)}⟩${ua}`, 'neg') + readout('|a|', `${fmt(am, 2)}${ua}`, 'neg');
    if (P.kind === 'proj' || P.kind === 'hill') h += readout('lands (y = 0) at', `${fmt(P.T, 2)} s`, 'ok') + readout('landing speed', `${fmt(Math.hypot(P.vx(P.T), P.vy(P.T)), 2)} m/s`, 'ok') + readout('max height', `${fmt(Math.max(...ys), 2)} m at t = ${fmt(P.vy(0) / -P.ay(0), 2)} s`);
    if (P.kind === 'circ') h += readout('v²/R = Rω²', `${fmt((sp * sp) / P.R, 2)} m/s²`, 'ok') + readout('period 2π/ω', `${fmt(P.T, 3)} s`);
    if (P.kind === 'dom') h += readout('eliminated', 'y = √(5 − eˣ)', 'ok');
    $('#mReadouts').innerHTML = h;
  }
  function step(ts) {
    if (!playing) return;
    const P = MP[cur], dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts;
    let t = Number($('#mT').value) + dt * ((P.T - P.t0) / 6);
    if (t >= P.T) { t = P.T; playing = false; $('#mPlay').textContent = 'Play'; }
    $('#mT').value = t; draw();
    if (playing) raf = requestAnimationFrame(step);
  }
  $('#mPlay').addEventListener('click', () => {
    const P = MP[cur];
    if (reduce) { const t = Number($('#mT').value) + (P.T - P.t0) / 10; $('#mT').value = t >= P.T ? P.t0 : t; draw(); return; }
    playing = !playing; $('#mPlay').textContent = playing ? 'Pause' : 'Play'; last = 0;
    if (playing) { if (Number($('#mT').value) >= P.T - 1e-9) $('#mT').value = P.t0; raf = requestAnimationFrame(step); } else cancelAnimationFrame(raf);
  });
  $('#mPreset').addEventListener('change', () => setPreset(Number($('#mPreset').value)));
  $('#mT').addEventListener('input', () => { playing = false; cancelAnimationFrame(raf); $('#mPlay').textContent = reduce ? 'Step forward' : 'Play'; draw(); });
  setPreset(0);
  const unwatch = watch($('#mCanvas'), draw);
  return () => { playing = false; cancelAnimationFrame(raf); unwatch(); };
}
