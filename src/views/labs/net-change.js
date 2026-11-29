// Net change explorer (ported from the original Study Lab): drag the rate graph,
// watch the accumulated amount.
import { prep, frame, curve, dot, fmt, readout, palette, watch } from './canvas.js';

const PRESETS = {
  tank: { pts: [4, 6, 1, -5, -2, 3], v0: 30, rl: 'r(t) (L/min)', al: 'V(t) (L)', unit: 'L', tu: 'min', qty: 'Volume', v0l: 'Initial volume (L)' },
  motion: { pts: [3, -1, -3, 2, 4, 1], v0: 0, rl: 'v(t) (m/s)', al: 's(t) (m)', unit: 'm', tu: 's', qty: 'Position', v0l: 'Initial position (m)' },
};
const TN = [0, 2, 4, 6, 8, 10];

export default function mount(root) {
  root.innerHTML = `
    <p class="page-lede">The top graph is a rate. <strong>Drag the dots</strong> (or select one and use the arrow keys) to change it. The bottom graph is the accumulated amount, \\(A(t)=A(0)+\\int_0^t r(s)\\,ds\\). The amount peaks where the rate changes from + to −, and bottoms out where it changes from − to + or at an endpoint.</p>
    <div class="lab-controls mt-m">
      <label>Scenario <select class="select" id="aPreset"><option value="tank">Tank: net flow rate (L/min)</option><option value="motion">Motion: velocity (m/s)</option></select></label>
      <label><span id="aV0lab">Initial volume (L)</span> <input class="text-input" id="aV0" type="number" step="1" value="30" style="width:6rem"></label>
      <label>t = <span class="mono" id="aTval">5.0</span> <input id="aT" type="range" min="0" max="10" step="0.1" value="5" aria-label="Time t"></label>
    </div>
    <canvas class="lab-canvas" id="aRate" tabindex="0" role="img" aria-label="Rate graph with six draggable points"></canvas>
    <div class="lab-legend"><span><i style="background:var(--accent-tint);border:1px solid var(--accent)"></i>amount increasing (rate &gt; 0)</span><span><i style="background:var(--bad-tint);border:1px solid var(--bad)"></i>amount decreasing (rate &lt; 0)</span><span id="aSel"></span></div>
    <canvas class="lab-canvas" id="aAmt" role="img" aria-label="Accumulated amount graph" style="margin-top:10px"></canvas>
    <div class="readouts" id="aReadouts"></div>`;
  const $ = (s) => root.querySelector(s);
  const state = { key: 'tank', pts: PRESETS.tank.pts.slice(), sel: 0 };
  let G = null;
  let drag = null;

  const rAt = (t) => {
    const i = Math.min(4, Math.floor(t / 2));
    const m = (state.pts[i + 1] - state.pts[i]) / 2;
    return state.pts[i] + m * (t - TN[i]);
  };
  const accum = (t) => {
    let v = 0;
    for (let i = 0; i < 5; i++) {
      const t0 = TN[i];
      if (t <= t0) break;
      const tau = Math.min(t, TN[i + 1]) - t0;
      const m = (state.pts[i + 1] - state.pts[i]) / 2;
      v += state.pts[i] * tau + (m * tau * tau) / 2;
    }
    return v;
  };
  function stats(v0) {
    const cands = [0, 10];
    let tin = 0;
    let tout = 0;
    for (let i = 0; i < 5; i++) {
      const r0 = state.pts[i];
      const r1 = state.pts[i + 1];
      const t0 = TN[i];
      if (r0 === 0) cands.push(t0);
      if (r0 * r1 < 0) {
        const tz = t0 + (2 * r0) / (r0 - r1);
        cands.push(tz);
        [(r0 * (tz - t0)) / 2, (r1 * (t0 + 2 - tz)) / 2].forEach((a) => { if (a > 0) tin += a; else tout -= a; });
      } else {
        const a = r0 + r1;
        if (a > 0) tin += a; else tout -= a;
      }
    }
    let best = null;
    let worst = null;
    cands.forEach((t) => {
      const V = v0 + accum(t);
      if (!best || V > best.V + 1e-12) best = { t, V };
      if (!worst || V < worst.V - 1e-12) worst = { t, V };
    });
    return { max: best, min: worst, tin, tout };
  }

  function draw() {
    const P = palette();
    const pre = PRESETS[state.key];
    const v0 = Number($('#aV0').value) || 0;
    const tc = Number($('#aT').value);
    $('#aTval').textContent = tc.toFixed(1);
    const c1 = prep($('#aRate'), 0.36, 300);
    const ctx = c1.ctx;
    G = frame(c1, [0, 10.2], [-8, 8], { xlabel: `t (${pre.tu})`, ylabel: pre.rl, nx: 10, ny: 8 });
    const N = 240;
    for (let k = 0; k < N; k++) {
      const ta = (tc * k) / N;
      const tb = (tc * (k + 1)) / N;
      const ra = rAt(ta);
      const rb = rAt(tb);
      ctx.beginPath(); ctx.moveTo(G.X(ta), G.Y(0)); ctx.lineTo(G.X(ta), G.Y(ra)); ctx.lineTo(G.X(tb), G.Y(rb)); ctx.lineTo(G.X(tb), G.Y(0)); ctx.closePath();
      ctx.fillStyle = ra + rb >= 0 ? P.accentSoft : P.badSoft; ctx.fill();
    }
    ctx.strokeStyle = P.ink; ctx.lineWidth = 2.4; ctx.beginPath();
    TN.forEach((t, i) => (i === 0 ? ctx.moveTo(G.X(t), G.Y(state.pts[i])) : ctx.lineTo(G.X(t), G.Y(state.pts[i])))); ctx.stroke();
    ctx.setLineDash([4, 4]); ctx.strokeStyle = P.muted; ctx.beginPath(); ctx.moveTo(G.X(tc), G.pad.t); ctx.lineTo(G.X(tc), c1.h - G.pad.b); ctx.stroke(); ctx.setLineDash([]);
    TN.forEach((t, i) => dot(ctx, G.X(t), G.Y(state.pts[i]), i === state.sel && document.activeElement === $('#aRate') ? 8.5 : 7, P.sheet, P.accent));

    const st = stats(v0);
    const lo = Math.min(st.min.V, v0);
    const hi = Math.max(st.max.V, v0);
    const span = Math.max(hi - lo, 4);
    const c2 = prep($('#aAmt'), 0.3, 260);
    const ctx2 = c2.ctx;
    const H = frame(c2, [0, 10.2], [lo - span * 0.15, hi + span * 0.18], { xlabel: `t (${pre.tu})`, ylabel: pre.al, nx: 10, ny: 5 });
    curve(ctx2, H, (t) => v0 + accum(t), 0, 10, P.ink, 2.4, 400);
    dot(ctx2, H.X(st.max.t), H.Y(st.max.V), 5.5, P.accent);
    dot(ctx2, H.X(st.min.t), H.Y(st.min.V), 5.5, P.bad);
    dot(ctx2, H.X(tc), H.Y(v0 + accum(tc)), 5, P.sheet, P.ink);
    ctx2.font = `11px ${P.mono}`; ctx2.fillStyle = P.accent; ctx2.textAlign = 'center'; ctx2.textBaseline = 'bottom';
    ctx2.fillText('max', H.X(st.max.t), H.Y(st.max.V) - 8);
    ctx2.fillStyle = P.bad; ctx2.textBaseline = 'top'; ctx2.fillText('min', H.X(st.min.t), H.Y(st.min.V) + 8);
    const u = pre.unit;
    const nc = accum(tc);
    $('#aReadouts').innerHTML = readout(`${pre.qty} at t = ${tc.toFixed(1)}`, `${fmt(v0 + nc, 2)} ${u}`)
      + readout(`Net change on [0, ${tc.toFixed(1)}]`, `${nc >= 0 ? '+' : ''}${fmt(nc, 2)} ${u}`, nc >= 0 ? 'pos' : 'neg')
      + readout('Maximum', `${fmt(st.max.V, 2)} ${u} at t = ${fmt(st.max.t, 2)}`, 'pos')
      + readout('Minimum', `${fmt(st.min.V, 2)} ${u} at t = ${fmt(st.min.t, 2)}`, 'neg')
      + readout(state.key === 'tank' ? 'Total increase (area above)' : 'Distance forward', `${fmt(st.tin, 2)} ${u}`, 'pos')
      + readout(state.key === 'tank' ? 'Total decrease (area below)' : 'Distance backward', `${fmt(st.tout, 2)} ${u}`, 'neg');
    $('#aSel').textContent = document.activeElement === $('#aRate') ? `Selected point: t = ${TN[state.sel]}, rate ${fmt(state.pts[state.sel], 1)} (arrow keys move it)` : '';
  }

  const cv = $('#aRate');
  const pointer = (e) => { const r = cv.getBoundingClientRect(); return { px: e.clientX - r.left, py: e.clientY - r.top }; };
  cv.addEventListener('pointerdown', (e) => {
    if (!G) return;
    const p = pointer(e);
    let best = -1;
    let bd = 24;
    TN.forEach((t, i) => { const d = Math.hypot(G.X(t) - p.px, G.Y(state.pts[i]) - p.py); if (d < bd) { bd = d; best = i; } });
    if (best >= 0) { drag = best; state.sel = best; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } e.preventDefault(); }
  });
  cv.addEventListener('pointermove', (e) => {
    if (drag === null || !G) return;
    const v = Math.max(-7.5, Math.min(7.5, G.iY(pointer(e).py)));
    state.pts[drag] = Math.round(v * 2) / 2;
    draw();
  });
  ['pointerup', 'pointercancel'].forEach((ev) => cv.addEventListener(ev, () => { drag = null; }));
  cv.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { state.sel = Math.max(0, Math.min(5, state.sel + (e.key === 'ArrowRight' ? 1 : -1))); draw(); e.preventDefault(); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { state.pts[state.sel] = Math.max(-7.5, Math.min(7.5, state.pts[state.sel] + (e.key === 'ArrowUp' ? 0.5 : -0.5))); draw(); e.preventDefault(); }
  });
  cv.addEventListener('focus', draw);
  cv.addEventListener('blur', draw);
  $('#aPreset').addEventListener('change', () => {
    state.key = $('#aPreset').value;
    state.pts = PRESETS[state.key].pts.slice();
    $('#aV0').value = PRESETS[state.key].v0;
    $('#aV0lab').textContent = PRESETS[state.key].v0l;
    draw();
  });
  $('#aV0').addEventListener('input', draw);
  $('#aT').addEventListener('input', draw);
  const unwatch = watch(cv, draw);
  draw();
  return unwatch;
}
