// Velocity of points on a rolling wheel: translation plus rotation.
import { palette, readout, watch } from '../canvas.js';
import { board, arrow, loop as animate, reduceMotion } from './common.js';

export default function mount(root) {
  let phase = 0;
  const spin = !reduceMotion();
  root.innerHTML = `
    <p class="page-lede">The wheel rolls to the right at \\(v_{cm}\\). Every point's velocity is the translation \\(v_{cm}\\) (grey) plus the rotation \\(\\omega r\\) about the centre (blue), giving the total (green). Slide the marked point up and down the vertical through the centre: at the top it moves at \\(2v_{cm}\\), at the contact point it is at rest, and at a radius r <em>below</em> the centre (a yo-yo string coming off the bottom of the inner spool) it moves at \\(v_{cm}(1 - r/R)\\), still forward.</p>
    <div class="lab-controls mt-m">
      <label>Point position, signed distance from the centre as a fraction of R (+ is up): <span class="mono" id="pV">+1.00</span> <input id="p" type="range" min="-1" max="1" step="0.05" value="1" aria-label="Point position"></label>
    </div>
    <canvas class="lab-canvas" id="cv" role="img" aria-label="Rolling wheel with velocity arrows at a chosen point"></canvas>
    <div class="readouts" id="out"></div>
    <div class="notice warn lab-note"><p><strong>Exam habit:</strong> rolling without slipping means \\(v_{cm} = \\omega R\\) and the contact point is instantaneously at rest, which is why static friction does no work. A string pulled off the top of a rolling cylinder moves at \\(2v_{cm}\\); one unwinding from an inner spool of radius r at the bottom moves at \\(v_{cm}(1 - r/R)\\).</p></div>`;
  const $ = (s) => root.querySelector(s);
  const inp = $('#p'), cv = $('#cv'), out = $('#out');
  function draw() {
    const P = palette();
    const p = +inp.value; $('#pV').textContent = (p >= 0 ? '+' : '') + p.toFixed(2);
    const { ctx, W, done } = board(cv, 320);
    const R = 90, cx = 230, cy = 170, vc = 60;
    ctx.strokeStyle = P.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(20, cy + R); ctx.lineTo(W - 20, cy + R); ctx.stroke();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.stroke();
    for (let i = 0; i < 4; i++) { const a = phase + (i * Math.PI) / 2; ctx.strokeStyle = P.rule; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); ctx.stroke(); }
    ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 2 * Math.PI); ctx.fill();
    const vecs = (py) => ({ X: cx, Y: cy - py * R, vt: vc, vr: vc * py });
    [[1, 'top: 2v'], [0, 'centre: v'], [-1, 'contact: 0']].forEach(([py, lab]) => { const q = vecs(py); ctx.fillStyle = P.muted; ctx.fillText(lab, q.X - R - 110, q.Y - 6); ctx.beginPath(); ctx.arc(q.X, q.Y, 3, 0, 2 * Math.PI); ctx.fill(); });
    const q = vecs(p);
    ctx.fillStyle = P.bad; ctx.beginPath(); ctx.arc(q.X, q.Y, 6, 0, 2 * Math.PI); ctx.fill();
    arrow(ctx, q.X, q.Y, q.X + q.vt, q.Y, P.muted, 3);
    arrow(ctx, q.X + q.vt, q.Y, q.X + q.vt + q.vr, q.Y, P.accent, 3);
    arrow(ctx, q.X, q.Y - 14, q.X + q.vt + q.vr, q.Y - 14, P.good, 3.5);
    ctx.fillStyle = P.muted; ctx.fillText('v_cm', q.X + 8, q.Y + 16); ctx.fillStyle = P.accent; ctx.fillText('ωr', q.X + q.vt + 8, q.Y + 16);
    ctx.fillStyle = P.good; ctx.fillText(`total = ${(1 + p).toFixed(2)} v_cm`, q.X + q.vt + q.vr + 10, q.Y - 10);
    arrow(ctx, 430, cy + R + 30, 490, cy + R + 30, P.ink, 3); ctx.fillStyle = P.ink; ctx.fillText('rolling right, ω clockwise', 500, cy + R + 34);
    done();
    out.innerHTML = readout('v_point = v_cm + ω·(pR)', `${(1 + p).toFixed(2)} v_cm`, 'pos')
      + readout('Why', p > 0 ? 'above the centre: rotation adds to translation' : p < 0 ? 'below the centre: rotation opposes translation, but the point still moves forward until the contact point' : 'at the centre: pure translation');
  }
  inp.addEventListener('input', draw);
  draw();
  const stop = spin ? animate((dt) => { phase += dt * 0.8; draw(); }) : () => {};
  const unwatch = watch(cv, draw);
  return () => { stop(); unwatch(); };
}
