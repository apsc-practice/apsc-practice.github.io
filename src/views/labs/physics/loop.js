// Vertical loop: a block on the inside of a frictionless loop. Energy sets v(θ), ΣF sets N.
import { palette, readout, watch } from '../canvas.js';
import { g, board, arrow, loop as animate, reduceMotion } from './common.js';

export default function mount(root) {
  const R = 1.0, m = 1.0;
  let v0 = 6, th = 0, dir = 1, running = !reduceMotion(), state = 'on', leftAt = null, idle = 0;
  root.innerHTML = `
    <p class="page-lede">A block slides on the <em>inside</em> of a frictionless loop (R = 1.00 m, m = 1.00 kg). Energy conservation sets the speed at every angle; \\(\\sum F_{\\text{toward centre}} = mv^2/R\\) sets the normal force. Arrows: N toward the centre (blue), mg (grey), velocity (green). The graph is N against the angle from the bottom. Predict first: at what launch speed does the block just make it over the top?</p>
    <div class="lab-controls mt-m">
      <label>Speed at the bottom, v₀ = <span class="mono" id="vVal">6.0</span> m/s <input id="vIn" type="range" min="2" max="8.5" step="0.1" value="6" aria-label="Speed at the bottom"></label>
      <button class="btn small" type="button" id="play">${running ? 'Pause' : 'Play'}</button>
      <button class="btn small secondary" type="button" id="reset">Restart</button>
    </div>
    <canvas class="lab-canvas" id="cv" role="img" aria-label="Block moving around a vertical loop with the normal force plotted against angle"></canvas>
    <div class="readouts" id="out"></div>
    <div class="notice warn lab-note"><p><strong>Exam habit:</strong> at the top, gravity and N both point toward the centre: \\(N + mg = mv^2/R\\). The block stays on while \\(N \\ge 0\\), so \\(v_{\\text{top}} \\ge \\sqrt{gR}\\) and, by energy, \\(v_{\\text{bottom}} \\ge \\sqrt{5gR}\\). Below \\(\\sqrt{2gR}\\) it never reaches the side and oscillates.</p></div>`;
  const $ = (s) => root.querySelector(s);
  const vIn = $('#vIn'), cv = $('#cv'), out = $('#out');
  const v2At = (t) => v0 * v0 - 2 * g * R * (1 - Math.cos(t));
  const Nat = (t) => (m * v2At(t)) / R + m * g * Math.cos(t);
  function reset() { v0 = +vIn.value; $('#vVal').textContent = v0.toFixed(1); th = 0; dir = 1; state = 'on'; leftAt = null; idle = 0; }
  vIn.addEventListener('input', () => { reset(); draw(); });
  $('#reset').onclick = () => { reset(); draw(); };
  $('#play').onclick = (e) => { running = !running; e.currentTarget.textContent = running ? 'Pause' : 'Play'; };

  function step(dt) {
    if (state !== 'on') { idle += dt; if (idle > 2.5) reset(); return; }
    const n = 8; dt /= n;
    for (let i = 0; i < n; i++) {
      const v2 = v2At(th);
      if (v2 <= 0) { const tTurn = Math.acos(Math.max(-1, 1 - (v0 * v0) / (2 * g * R))); th = Math.sign(th || 1) * tTurn; dir = -dir; continue; }
      th += (dir * Math.sqrt(v2) * dt) / R;
      if (Nat(th) < 0) { state = 'left'; leftAt = th; return; }
      if (Math.abs(th) >= 2 * Math.PI) th = 0;
    }
  }
  function draw() {
    const P = palette();
    const { ctx, done } = board(cv, 360);
    const cx = 190, cy = 185, rp = 135;
    ctx.strokeStyle = P.rule; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, cy, rp + 6, 0, 2 * Math.PI); ctx.stroke();
    ctx.strokeStyle = P.muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, rp, 0, 2 * Math.PI); ctx.stroke();
    const ang = Math.PI / 2 + th;
    const bx = cx + rp * Math.cos(ang), by = cy + rp * Math.sin(ang);
    const v2 = Math.max(0, v2At(th)), v = Math.sqrt(v2), N = Nat(th);
    const sc = 2.5;
    arrow(ctx, bx, by, bx + ((cx - bx) / rp) * N * sc, by + ((cy - by) / rp) * N * sc, P.accent, 3);
    arrow(ctx, bx, by, bx, by + m * g * sc, P.muted, 2.5);
    const tx = -Math.sin(ang) * dir, ty = Math.cos(ang) * dir;
    arrow(ctx, bx, by, bx + tx * v * 12, by + ty * v * 12, P.good, 2.5);
    ctx.fillStyle = state === 'left' ? P.bad : P.ink; ctx.beginPath(); ctx.arc(bx, by, 8, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = P.accent; ctx.fillText('N', bx + ((cx - bx) / rp) * N * sc * 0.6 + 10, by + ((cy - by) / rp) * N * sc * 0.6);
    ctx.fillStyle = P.muted; ctx.fillText('mg', bx + 10, by + m * g * sc + 4);
    ctx.fillStyle = P.good; ctx.fillText('v', bx + tx * v * 12 + 8, by + ty * v * 12);
    ctx.fillStyle = P.muted; ctx.fillText('R = 1.00 m', cx - 38, cy + 5);
    // N vs θ
    const gx = 420, gy = 40, gw = 310, gh = 270;
    ctx.strokeStyle = P.rule; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
    const Nmax = m * ((v0 * v0) / R + g), Nmin = Math.min(0, m * ((v0 * v0) / R - 5 * g)), span = Nmax - Nmin;
    const yOf = (NN) => gy + gh - ((NN - Nmin) / span) * gh;
    const y0 = yOf(0); ctx.strokeStyle = P.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(gx, y0); ctx.lineTo(gx + gw, y0); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = P.muted; ctx.fillText('N = 0', gx + gw - 48, y0 - 4);
    ctx.fillText('bottom', gx - 2, gy + gh + 16); ctx.fillText('top', gx + gw / 2 - 10, gy + gh + 16); ctx.fillText('bottom', gx + gw - 48, gy + gh + 16);
    ctx.fillText('N (N)', gx + 4, gy + 14);
    ctx.strokeStyle = P.accent; ctx.lineWidth = 2; ctx.beginPath();
    let pen = false;
    for (let i = 0; i <= 200; i++) { const t = (i / 200) * 2 * Math.PI; if (v2At(t) < 0) { pen = false; continue; } const X = gx + (i / 200) * gw, Y = yOf(Nat(t)); if (!pen) { ctx.moveTo(X, Y); pen = true; } else ctx.lineTo(X, Y); }
    ctx.stroke();
    const tn = ((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    ctx.fillStyle = state === 'left' ? P.bad : P.ink; ctx.beginPath(); ctx.arc(gx + (tn / (2 * Math.PI)) * gw, yOf(N), 5, 0, 2 * Math.PI); ctx.fill();
    done();
    const need = Math.sqrt(5 * g * R);
    out.innerHTML = readout('θ from the bottom', `${((tn * 180) / Math.PI).toFixed(0)}°`) + readout('Speed v', `${v.toFixed(2)} m/s`) + readout('Normal force N', `${N.toFixed(1)} N`, N < 0 ? 'neg' : '')
      + readout('v at the top needed', `√(gR) = ${Math.sqrt(g * R).toFixed(2)} m/s`)
      + (state === 'left' ? readout('Result', `left the track at θ = ${((leftAt * 180) / Math.PI).toFixed(0)}°; need v₀ ≥ ${need.toFixed(2)} m/s`, 'neg')
        : v0 * v0 < 2 * g * R ? readout('Result', `v₀ < √(2gR) = ${Math.sqrt(2 * g * R).toFixed(2)} m/s: oscillates`, '')
          : readout('Result', `completes the loop (v₀ ≥ ${need.toFixed(2)} m/s)`, 'ok'));
  }
  reset(); draw();
  const stop = animate((dt) => { if (running) { step(dt * 0.6); draw(); } });
  const unwatch = watch(cv, draw);
  return () => { stop(); unwatch(); };
}
