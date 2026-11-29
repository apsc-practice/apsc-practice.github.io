// Complex plane lab (final exam Q10): drag z₁ and z₂; polar form, product, conjugate.
import { prep, frame, dot, palette, watch } from './canvas.js';

const CP = [
  { label: 'Final A Q10 · z₁ = 1 + √3 i, z₂ = −2i', z1: [1, Math.sqrt(3)], z2: [0, -2] },
  { label: 'Final B Q10 · z₁ = −√3 + i, z₂ = 1 + i', z1: [-Math.sqrt(3), 1], z2: [1, 1] },
  { label: 'Final C Q10 · z₁ = 2 + 2i, z₂ = −1 + √3 i', z1: [2, 2], z2: [-1, Math.sqrt(3)] },
  { label: '2024 final · z₁ = √3 − i, z₂ = −2 + 2i', z1: [Math.sqrt(3), -1], z2: [-2, 2] },
  { label: '2023 final · z₁ = −1 + i, z₂ = −1 + √3 i', z1: [-1, 1], z2: [-1, Math.sqrt(3)] },
  { label: 'Third quadrant · z₁ = −2 − 2i, z₂ = −1 − √3 i', z1: [-2, -2], z2: [-1, -Math.sqrt(3)] },
];
function piFrac(th) {
  const r = th / Math.PI;
  for (let q = 1; q <= 12; q++) { const p = Math.round(r * q); if (Math.abs(r * q - p) < 1e-6) { if (p === 0) return '0'; const num = Math.abs(p) === 1 ? '' : Math.abs(p); return `${p < 0 ? '−' : ''}${num}π${q === 1 ? '' : `/${q}`}`; } }
  return null;
}
const cf = (v) => { const s = Math.abs(v) < 5e-4 ? 0 : v; const t = s.toFixed(3).replace(/\.?0+$/, ''); return t === '-0' ? '0' : t; };
function cart(z) { const [a, b] = z; if (Math.abs(b) < 5e-4) return cf(a); const bi = `${Math.abs(Math.abs(b) - 1) < 5e-4 ? '' : cf(Math.abs(b))}i`; if (Math.abs(a) < 5e-4) return `${b < 0 ? '−' : ''}${bi}`; return `${cf(a)} ${b < 0 ? '−' : '+'} ${bi}`; }
const polar = (z) => ({ r: Math.hypot(z[0], z[1]), th: Math.atan2(z[1], z[0]) });
const expo = (z) => { const p = polar(z), f = piFrac(p.th); return `${cf(p.r)} e^{i${f ? `(${f})` : cf(p.th)}}`; };
function arrow(ctx, x0, y0, x1, y1, color) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 2) return;
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  const ux = dx / L, uy = dy / L, hs = 9; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - hs * ux + hs * 0.5 * uy, y1 - hs * uy - hs * 0.5 * ux); ctx.lineTo(x1 - hs * ux - hs * 0.5 * uy, y1 - hs * uy + hs * 0.5 * ux); ctx.closePath(); ctx.fill();
}

export default function mount(root) {
  root.innerHTML = `
    <p class="page-lede"><b>Drag</b> \\(z_1\\) and \\(z_2\\). The table converts each to polar form, multiplies them both ways (Cartesian FOIL and “multiply the moduli, add the angles”) and shows the conjugate. The angle is measured from the positive real axis and reported in \\((-\\pi,\\pi]\\); the most common lost mark is an angle in the wrong quadrant because \\(\\arctan(b/a)\\) was used without looking at the signs of \\(a\\) and \\(b\\).</p>
    <div class="lab-controls mt-m">
      <label>Preset <select class="select" id="cPreset">${CP.map((p, i) => `<option value="${i}">${p.label}</option>`).join('')}</select></label>
      <span class="small muted">Points snap to the half-unit grid.</span>
    </div>
    <div class="lab-pair">
      <canvas class="lab-canvas" id="cCanvas" role="img" aria-label="Argand diagram with draggable complex numbers"></canvas>
      <div class="table-wrap"><table class="ctable" id="cTable"></table></div>
    </div>
    <div class="notice lab-note" id="cNote"></div>`;
  const $ = (s) => root.querySelector(s);
  const cz = { z1: CP[0].z1.slice(), z2: CP[0].z2.slice() };
  let G = null, drag = null;
  function draw() {
    const C = palette(), L = 4.5;
    const c = prep($('#cCanvas'), 1, 440), ctx = c.ctx;
    G = frame(c, [-L, L], [-L, L], { xlabel: 'Re', ylabel: 'Im', nx: 9, ny: 9, l: 36 });
    const prod = [cz.z1[0] * cz.z2[0] - cz.z1[1] * cz.z2[1], cz.z1[0] * cz.z2[1] + cz.z1[1] * cz.z2[0]];
    const conj = [cz.z1[0], -cz.z1[1]];
    const vec = (z, color, label, dash) => { if (dash) ctx.setLineDash([5, 4]); arrow(ctx, G.X(0), G.Y(0), G.X(z[0]), G.Y(z[1]), color); ctx.setLineDash([]); ctx.fillStyle = color; ctx.font = `600 12px ${C.mono}`; ctx.textAlign = z[0] >= 0 ? 'left' : 'right'; ctx.textBaseline = z[1] >= 0 ? 'bottom' : 'top'; ctx.fillText(label, G.X(z[0]) + (z[0] >= 0 ? 8 : -8), G.Y(z[1]) + (z[1] >= 0 ? -6 : 6)); };
    [cz.z1, cz.z2].forEach((z, i) => { const p = polar(z); ctx.strokeStyle = i ? C.warn : C.accent; ctx.lineWidth = 1.2; ctx.beginPath(); const rad = 26 + 10 * i; ctx.arc(G.X(0), G.Y(0), rad, 0, -p.th, p.th >= 0); ctx.stroke(); });
    const inRange = Math.abs(prod[0]) <= L && Math.abs(prod[1]) <= L;
    if (inRange) vec(prod, C.good, 'z₁z₂');
    vec(conj, C.accent, 'z̄₁', true);
    vec(cz.z1, C.accent, 'z₁'); vec(cz.z2, C.warn, 'z₂');
    dot(ctx, G.X(cz.z1[0]), G.Y(cz.z1[1]), 8, C.sheet, C.accent);
    dot(ctx, G.X(cz.z2[0]), G.Y(cz.z2[1]), 8, C.sheet, C.warn);
    const p1 = polar(cz.z1), p2 = polar(cz.z2), pp = polar(prod);
    const sum = p1.th + p2.th; let wrapped = sum; while (wrapped > Math.PI) wrapped -= 2 * Math.PI; while (wrapped <= -Math.PI) wrapped += 2 * Math.PI;
    const ang = (th) => { const f = piFrac(th); return `${f ? `${f} = ` : ''}${cf(th)} rad = ${cf((th * 180) / Math.PI)}°`; };
    const rows = [
      ['<b>z₁</b>', cart(cz.z1), cf(p1.r), ang(p1.th), expo(cz.z1)],
      ['<b>z₂</b>', cart(cz.z2), cf(p2.r), ang(p2.th), expo(cz.z2)],
      ['<b>z₁·z₂</b> (FOIL)', cart(prod), cf(pp.r), ang(pp.th), expo(prod)],
      ['<b>z₁·z₂</b> (polar)', `r₁r₂ = ${cf(p1.r * p2.r)}, θ₁ + θ₂ = ${cf(sum)}${Math.abs(sum - wrapped) > 1e-9 ? ` → ${cf(wrapped)} after subtracting 2π` : ''}`, cf(p1.r * p2.r), ang(wrapped), `${cf(p1.r * p2.r)} e^{i${piFrac(wrapped) ? `(${piFrac(wrapped)})` : cf(wrapped)}}`],
      ['<b>z̄₁</b>', cart(conj), cf(p1.r), ang(-p1.th), expo(conj)],
      ['<b>z₁·z̄₁ = |z₁|²</b>', cf(p1.r * p1.r), '', '', ''],
    ];
    $('#cTable').innerHTML = `<thead><tr><th></th><th>a + bi</th><th class="num">r = |z|</th><th>θ in (−π, π]</th><th>r e^{iθ}</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${r[0]}</td><td class="mono">${r[1]}</td><td class="num mono">${r[2]}</td><td class="mono small">${r[3]}</td><td class="mono">${r[4]}</td></tr>`).join('')}</tbody>`;
    const quad = (z) => (z[0] >= 0 && z[1] >= 0 ? 'first' : z[0] < 0 && z[1] >= 0 ? 'second' : z[0] < 0 ? 'third' : 'fourth');
    const q1 = quad(cz.z1), rawA = Math.abs(cz.z1[0]) < 1e-9 ? null : Math.atan(cz.z1[1] / cz.z1[0]);
    $('#cNote').innerHTML = `<p><b>z₁ is in the ${q1} quadrant.</b> ${rawA === null ? 'It lies on the imaginary axis, so θ is ±π/2 directly; arctan(b/a) is undefined here.' : (q1 === 'second' || q1 === 'third') ? `arctan(b/a) alone gives ${cf(rawA)} rad, which points the wrong way: add π (second quadrant) or subtract π (third quadrant) to get ${cf(p1.th)} rad. Drawing the point first makes this automatic.` : `Here arctan(b/a) = ${cf(rawA)} rad is already the correct angle, because a > 0.`}${inRange ? '' : ` The product is off the chart (|z₁z₂| = ${cf(pp.r)}).`} Multiplying by z̄₁ reflects across the real axis and gives the real number |z₁|² = a² + b².</p>`;
  }
  const cv = $('#cCanvas');
  const pt = (e) => { const r = cv.getBoundingClientRect(); return { px: e.clientX - r.left, py: e.clientY - r.top }; };
  cv.addEventListener('pointerdown', (e) => {
    if (!G) return; const p = pt(e); let best = null, bd = 24;
    [['z1', cz.z1], ['z2', cz.z2]].forEach(([k, z]) => { const d = Math.hypot(G.X(z[0]) - p.px, G.Y(z[1]) - p.py); if (d < bd) { bd = d; best = k; } });
    if (best) { drag = best; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } e.preventDefault(); }
  });
  cv.addEventListener('pointermove', (e) => {
    if (!drag || !G) return; const p = pt(e);
    const x = Math.max(-4, Math.min(4, Math.round(G.iX(p.px) * 2) / 2)), y = Math.max(-4, Math.min(4, Math.round(G.iY(p.py) * 2) / 2));
    if (x === 0 && y === 0) return;
    cz[drag] = [x, y]; draw();
  });
  ['pointerup', 'pointercancel'].forEach((ev) => cv.addEventListener(ev, () => { drag = null; }));
  $('#cPreset').addEventListener('change', () => { const P = CP[Number($('#cPreset').value)]; cz.z1 = P.z1.slice(); cz.z2 = P.z2.slice(); draw(); });
  draw();
  const unwatch = watch(cv, draw);
  return () => unwatch();
}
