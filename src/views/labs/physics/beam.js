// Beam pinned to a wall and held by a cable, with a person walking out (Tutorial Ex 7.5).
import { palette, readout, watch } from '../canvas.js';
import { board, arrow } from './common.js';

export default function mount(root) {
  const L = 8, Wb = 200, Wp = 600;
  root.innerHTML = `
    <p class="page-lede">An 8.00 m beam of weight 200 N is pinned to a wall and held by a cable at angle φ to the beam at its far end; a 600 N person stands x from the wall. Torques about the pin: \\(T\\sin\\varphi \\cdot L = W_b\\,\\tfrac{L}{2} + W_p\\,x\\). Then \\(R_x = T\\cos\\varphi\\) and \\(R_y = W_b + W_p - T\\sin\\varphi\\). As x increases, T increases, \\(R_x\\) increases, and \\(R_y\\) <em>decreases</em>: the cable takes over the lifting.</p>
    <div class="lab-controls mt-m">
      <label>Person’s distance from the wall, x = <span class="mono" id="xV">2.00</span> m <input id="x" type="range" min="0" max="8" step="0.1" value="2" aria-label="Distance of the person from the wall"></label>
      <label>Cable angle to the beam, φ = <span class="mono" id="phV">53</span>° <input id="ph" type="range" min="20" max="80" step="1" value="53" aria-label="Cable angle"></label>
    </div>
    <canvas class="lab-canvas" id="cv" role="img" aria-label="Beam pinned to a wall, held by a cable, with a person on it and force arrows"></canvas>
    <div class="readouts" id="out"></div>
    <div class="notice warn lab-note"><p><strong>Exam habit:</strong> take torques about the pin so both unknown reaction components vanish and T comes out in one line. The beam’s weight acts at its centre. A negative \\(R_y\\) means the pin pulls down: say so rather than redrawing.</p></div>`;
  const $ = (s) => root.querySelector(s);
  const xin = $('#x'), pin = $('#ph'), cv = $('#cv'), out = $('#out');
  function draw() {
    const P = palette();
    const x = +xin.value, phi = (+pin.value * Math.PI) / 180; $('#xV').textContent = x.toFixed(2); $('#phV').textContent = pin.value;
    const T = ((Wb * L) / 2 + Wp * x) / (L * Math.sin(phi)), Rx = T * Math.cos(phi), Ry = Wb + Wp - T * Math.sin(phi);
    const { ctx, H, done } = board(cv, 330);
    const S = 62, ox = 90, oy = 200;
    ctx.fillStyle = P.rule; ctx.fillRect(ox - 16, 20, 16, H - 40);
    ctx.fillStyle = P.ink; ctx.fillRect(ox, oy - 6, L * S, 12);
    const ex = ox + L * S, ey = oy, cl = L * S * 0.9, wx = ex - cl * Math.cos(phi), wy = ey - cl * Math.sin(phi);
    const t = (ex - ox) / (ex - wx), topy = ey - (ey - wy) * t;
    ctx.strokeStyle = P.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ox, topy); ctx.stroke();
    const px = ox + x * S; ctx.fillStyle = P.warn; ctx.fillRect(px - 7, oy - 40, 14, 34); ctx.beginPath(); ctx.arc(px, oy - 46, 7, 0, 2 * Math.PI); ctx.fill();
    const sc = 0.09;
    arrow(ctx, ex, ey, ex - T * sc * Math.cos(phi), ey - T * sc * Math.sin(phi), P.accent, 3); ctx.fillStyle = P.accent; ctx.fillText(`T = ${T.toFixed(0)} N`, ex - T * sc * Math.cos(phi) - 30, ey - T * sc * Math.sin(phi) - 10);
    arrow(ctx, ox + (L / 2) * S, oy + 6, ox + (L / 2) * S, oy + 6 + Wb * sc, P.muted, 2.5); ctx.fillStyle = P.muted; ctx.fillText('W_b 200 N', ox + (L / 2) * S + 6, oy + 6 + Wb * sc);
    arrow(ctx, px, oy + 6, px, oy + 6 + Wp * sc, P.warn, 2.5); ctx.fillStyle = P.warn; ctx.fillText('W_p 600 N', px + 6, oy + 6 + Wp * sc);
    arrow(ctx, ox, oy, ox + Rx * sc, oy, P.good, 3); ctx.fillStyle = P.good; ctx.fillText(`R_x ${Rx.toFixed(0)} N`, ox + Rx * sc + 6, oy + 22);
    const sg = Ry >= 0 ? -1 : 1; arrow(ctx, ox, oy, ox, oy + sg * Math.abs(Ry) * sc, P.good, 3); ctx.fillText(`R_y ${Ry.toFixed(0)} N`, ox + 8, oy + sg * Math.abs(Ry) * sc + (sg < 0 ? -4 : 14));
    ctx.fillStyle = P.muted; ctx.fillText('pin', ox + 4, oy - 12); ctx.fillText(`φ = ${pin.value}°`, ex - 70, ey + 24); ctx.fillText('cable continues up to the wall', ex - 230, 36);
    done();
    out.innerHTML = readout('T = (W_b L/2 + W_p x)/(L sinφ)', `${T.toFixed(0)} N`, 'pos') + readout('R_x = T cosφ', `${Rx.toFixed(0)} N`) + readout('R_y = W_b + W_p − T sinφ', `${Ry.toFixed(0)} N${Ry < 0 ? ' (pin pulls down)' : ''}`, Ry < 0 ? 'neg' : '')
      + readout('Check (x = 2.00 m, φ = 53°)', 'T = 313 N, R_x = 188 N, R_y = 550 N');
  }
  xin.addEventListener('input', draw); pin.addEventListener('input', draw);
  draw();
  return watch(cv, draw);
}
