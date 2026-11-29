// Related rates: the sliding ladder (ported from the original Study Lab).
import { prep, frame, curve, dot, fmt, readout, palette, watch } from './canvas.js';

const L = 5;

export default function mount(root) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.innerHTML = `
    <p class="page-lede">This is the 5 m ladder from the Week 5 notes. The top slides down the wall at a constant speed. The relation \\(x^2+y^2=25\\) gives \\(x\\,\\frac{dx}{dt}+y\\,\\frac{dy}{dt}=0\\), so \\(\\frac{dx}{dt}=-\\frac{y}{x}\\,\\frac{dy}{dt}\\). Watch how unevenly the bottom moves even though the top falls steadily.</p>
    <div class="lab-controls mt-m">
      <label>Top falls at <span class="mono" id="lSval">1.0</span> m/s <input id="lS" type="range" min="0.2" max="2" step="0.1" value="1" aria-label="Speed of the top"></label>
      <label>Height of top y = <span class="mono" id="lYval">4.80</span> m <input id="lY" type="range" min="0.2" max="4.95" step="0.01" value="4.8" aria-label="Height of the top"></label>
      <button class="btn small" type="button" id="lPlay">${reduce ? 'Step down 0.5 m' : 'Play'}</button>
      <button class="btn small secondary" type="button" id="lReset">Reset</button>
    </div>
    <div class="lab-pair"><canvas class="lab-canvas" id="lPic" role="img" aria-label="Ladder against a wall"></canvas><canvas class="lab-canvas" id="lGraph" role="img" aria-label="Speed of the bottom against its distance from the wall"></canvas></div>
    <div class="readouts" id="lReadouts"></div>
    <div class="notice warn lab-note"><p><strong>Exam habit:</strong> write \\(x^2+y^2=25\\), differentiate it, and only <em>then</em> substitute the instant's values. Substituting \\(y=4\\) first turns it into a constant, and its derivative wrongly becomes 0.</p></div>`;
  const $ = (s) => root.querySelector(s);
  let playing = false;
  let last = 0;
  let raf = 0;

  function draw() {
    const C = palette();
    const y = Number($('#lY').value);
    const s = Number($('#lS').value);
    const x = Math.sqrt(L * L - y * y);
    const dxdt = (y / x) * s;
    $('#lYval').textContent = y.toFixed(2);
    $('#lSval').textContent = s.toFixed(1);
    const c = prep($('#lPic'), 0.8, 340);
    const { ctx, w, h } = c;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = C.sheet; ctx.fillRect(0, 0, w, h);
    const sc = Math.min((w - 70) / 5.6, (h - 50) / 5.4);
    const ox = 40;
    const oy = h - 26;
    ctx.fillStyle = C.rule; ctx.fillRect(ox - 14, oy - 5.3 * sc, 14, 5.3 * sc);
    ctx.strokeStyle = C.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, oy - 5.3 * sc); ctx.lineTo(ox, oy); ctx.lineTo(ox + 5.5 * sc, oy); ctx.stroke();
    ctx.strokeStyle = C.warn; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ox, oy - y * sc); ctx.lineTo(ox + x * sc, oy); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.font = `12px ${C.mono}`; ctx.fillStyle = C.ink; ctx.textAlign = 'left';
    ctx.fillText(`y = ${y.toFixed(2)} m`, ox + 8, oy - y * sc - 6);
    ctx.textAlign = 'center'; ctx.fillText(`x = ${x.toFixed(2)} m`, ox + (x * sc) / 2, oy + 16);
    ctx.strokeStyle = C.accent; ctx.lineWidth = 2;
    const ay = Math.min(60, 22 * s);
    const ax = Math.min(w - ox - x * sc - 10, 22 * dxdt);
    ctx.beginPath(); ctx.moveTo(ox + 4, oy - y * sc); ctx.lineTo(ox + 4, oy - y * sc + ay); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ox + x * sc, oy - 6); ctx.lineTo(ox + x * sc + ax, oy - 6); ctx.stroke();
    const g = prep($('#lGraph'), 0.8, 340);
    const G = frame(g, [0, 5], [0, 8 * s], { xlabel: 'x (m)', ylabel: 'dx/dt (m/s)', l: 46 });
    curve(g.ctx, G, (xx) => { const yy = Math.sqrt(Math.max(L * L - xx * xx, 0)); return Math.min(8 * s, (yy / Math.max(xx, 1e-6)) * s); }, 0.62, 5, C.ink, 2.2, 300);
    dot(g.ctx, G.X(x), G.Y(Math.min(dxdt, 8 * s)), 6, C.accent);
    $('#lReadouts').innerHTML = readout('Height of top, y', `${fmt(y, 2)} m`) + readout('Distance of bottom, x', `${fmt(x, 2)} m`)
      + readout('dy/dt (given)', `−${fmt(s, 2)} m/s`, 'neg') + readout(`dx/dt = (y/x)·${s.toFixed(1)}`, `+${fmt(dxdt, 3)} m/s`, 'pos');
  }
  function step(ts) {
    if (!playing) return;
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
    last = ts;
    let y = Number($('#lY').value) - Number($('#lS').value) * dt * 0.6;
    if (y <= 0.2) { y = 0.2; playing = false; $('#lPlay').textContent = 'Play'; }
    $('#lY').value = y;
    draw();
    if (playing) raf = requestAnimationFrame(step);
  }
  $('#lPlay').addEventListener('click', () => {
    if (reduce) { $('#lY').value = Math.max(0.2, Number($('#lY').value) - 0.5); draw(); return; }
    playing = !playing;
    $('#lPlay').textContent = playing ? 'Pause' : 'Play';
    last = 0;
    if (playing) { if (Number($('#lY').value) <= 0.21) $('#lY').value = 4.8; raf = requestAnimationFrame(step); } else cancelAnimationFrame(raf);
  });
  $('#lReset').addEventListener('click', () => { playing = false; cancelAnimationFrame(raf); $('#lPlay').textContent = reduce ? 'Step down 0.5 m' : 'Play'; $('#lY').value = 4.8; draw(); });
  $('#lY').addEventListener('input', draw);
  $('#lS').addEventListener('input', draw);
  const unwatch = watch($('#lGraph'), draw);
  draw();
  return () => { playing = false; cancelAnimationFrame(raf); unwatch(); };
}
