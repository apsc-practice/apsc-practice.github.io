// Step drill engine: a periodic table of problems beside a bench that reveals one step at a time.
// Used by the APSC 131 drill pages on the Study Lab and by the standalone drill artifacts.
// mountDrill(root, opts) draws everything inside root and returns a cleanup function.
//   opts.problems  [{id,u,L,y,t,h,s,eq?,fig?,k,st:[{q,all?,cross?,terms?,o:[[text,correct,feedback]],why}]}]
//   opts.units     {1:{name,short}, ...} for the units present
//   opts.sheet     [[unit, title, [[formula, note], ...]], ...]
//   opts.load()    -> saved state or null;  opts.save(state)
//   opts.url       'hash' (#p12) | 'query' (?p=12) | null
//   opts.seed      string mixed into the option shuffle (keeps orders stable per drill)

const SD_ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const sdEsc = (s) => String(s).replace(/[&<>"]/g, (c) => SD_ESC[c]);

function sdRng(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}

/* ---------------- figures: drawn from the problem numbers, to scale ---------------- */
const SDF = {};
const sdAx = (x0, y0, x1, y1) => `<path class="ax" d="M${x0} ${y1}V${y0}H${x1}"/>`;
SDF.well = () => {
  const W = 380, H = 230, x0 = 50, x1 = 360, y0 = 200, y1 = 16;
  const rx = (r) => x0 + ((r - 0.6) / (3.2 - 0.6)) * (x1 - x0);
  const ey = (e) => y1 + ((0.7 - e) / (0.7 + 1.12)) * (y0 - y1);
  const curve = (D, a, r0) => { let d = '', pen = false; for (let r = 0.62; r <= 3.2; r += 0.01) { const e = D * ((1 - Math.exp(-a * (r - r0))) ** 2 - 1); if (e > 0.7) { pen = false; continue; } d += (pen ? 'L' : 'M') + rx(r).toFixed(1) + ' ' + ey(e).toFixed(1); pen = true; } return d; };
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bond energy versus separation for a deep narrow well A and a shallow wide well B">
 <line class="gl" x1="${x0}" x2="${x1}" y1="${ey(0)}" y2="${ey(0)}" stroke-dasharray="4 4"/>${sdAx(x0, y0, x1, y1)}
 <path d="${curve(1, 3.2, 1.0)}" fill="none" stroke="var(--sd-u3)" stroke-width="2.6"/>
 <path d="${curve(0.42, 1.5, 1.25)}" fill="none" stroke="var(--sd-u2)" stroke-width="2.6" stroke-dasharray="7 4"/>
 <line x1="${rx(1)}" x2="${rx(1)}" y1="${ey(0)}" y2="${ey(-1)}" stroke="var(--sd-muted)" stroke-width="1" stroke-dasharray="2 3"/>
 <text class="lab mono" x="${rx(1) - 6}" y="${ey(0) - 6}" text-anchor="middle">r₀(A)</text>
 <path d="M${rx(0.78)} ${ey(0)}V${ey(-1) - 4}" stroke="var(--sd-u3)" stroke-width="1.2"/><path d="M${rx(0.78) - 4} ${ey(-1) - 8}L${rx(0.78)} ${ey(-1)}L${rx(0.78) + 4} ${ey(-1) - 8}" fill="none" stroke="var(--sd-u3)" stroke-width="1.2"/>
 <text class="lab2" x="${rx(0.76) - 4}" y="${ey(-0.55)}" text-anchor="end" style="fill:var(--sd-u3)">E₀</text>
 <text class="lab2" x="${rx(1.45)}" y="${ey(-0.9)}" style="fill:var(--sd-u3)">A: deep, narrow</text>
 <text class="lab2" x="${rx(1.9)}" y="${ey(0.07)}" style="fill:var(--sd-u2)">B: shallow, wide</text>
 <text class="lab" x="${x1}" y="${y0 + 18}" text-anchor="end">interatomic separation r →</text>
 <text class="lab" x="${x0 - 8}" y="${ey(0) + 4}" text-anchor="end">0</text>
 <text class="lab" transform="translate(16 ${(y0 + y1) / 2}) rotate(-90)" text-anchor="middle">bond energy</text></svg>`;
};
SDF.ss = () => {
  const W = 400, H = 250, x0 = 58, x1 = 380, y0 = 210, y1 = 18;
  const sx = (e) => x0 + (e / 0.04) * (x1 - x0), sy = (s) => y0 - (s / 1000) * (y0 - y1);
  const E = 115000, eL = 700 / E, tau = 0.002984;
  const sig = (e) => (e <= eL ? E * e : 700 + 200 * (1 - Math.exp(-(e - eL) / tau)));
  let d = 'M' + sx(0) + ' ' + sy(0); for (let e = 0.0002; e <= 0.04; e += 0.0002) d += 'L' + sx(e).toFixed(1) + ' ' + sy(sig(e)).toFixed(1);
  const ey = 0.002 + 830 / E; let g = '';
  [0, 250, 500, 750, 1000].forEach((s) => { g += `<line class="gl" x1="${x0}" x2="${x1}" y1="${sy(s)}" y2="${sy(s)}"/><text class="lab mono" x="${x0 - 6}" y="${sy(s) + 4}" text-anchor="end">${s}</text>`; });
  [0, 0.01, 0.02, 0.03, 0.04].forEach((e) => { g += `<text class="lab mono" x="${sx(e)}" y="${y0 + 15}" text-anchor="middle">${e}</text>`; });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Stress-strain curve with the 0.002 offset line meeting the curve at 830 MPa">${g}${sdAx(x0, y0, x1, y1)}
 <path d="${d}" fill="none" stroke="var(--sd-u3)" stroke-width="2.6"/>
 <path d="M${sx(0.002)} ${sy(0)}L${sx(0.002 + 950 / E)} ${sy(950)}" stroke="var(--sd-accent)" stroke-width="1.6" stroke-dasharray="6 4" fill="none"/>
 <circle cx="${sx(0.003)}" cy="${sy(345)}" r="4" fill="var(--sd-card)" stroke="var(--sd-ink)" stroke-width="1.6"/>
 <line x1="${sx(0.003) + 5}" y1="${sy(345)}" x2="${sx(0.0125) - 4}" y2="${sy(345)}" stroke="var(--sd-muted)" stroke-width="1" stroke-dasharray="2 2"/><text class="lab" x="${sx(0.0125)}" y="${sy(345) + 4}">(0.003, 345 MPa)</text>
 <circle cx="${sx(ey)}" cy="${sy(830)}" r="4.5" fill="var(--sd-accent)"/>
 <text class="lab2" x="${sx(ey) + 10}" y="${sy(830) + 18}" style="fill:var(--sd-accent)">σy = 830 MPa</text>
 <text class="lab" x="${sx(0.002) + 4}" y="${sy(0) - 6}">0.002 offset</text>
 <text class="lab" x="${x1}" y="${sy(sig(0.04)) - 8}" text-anchor="end">curve keeps rising toward UTS ≈ 900 MPa</text>
 <text class="lab" x="${x1}" y="${y0 + 32}" text-anchor="end">engineering strain ε</text>
 <text class="lab" transform="translate(16 ${(y0 + y1) / 2}) rotate(-90)" text-anchor="middle">stress σ (MPa)</text></svg>`;
};
SDF.bands = () => {
  const box = (x, y, h, fill) => `<rect x="${x}" y="${y}" width="100" height="${h}" rx="4" fill="${fill ? 'color-mix(in srgb,var(--sd-u3) 45%,transparent)' : 'none'}" stroke="var(--sd-ink)" stroke-width="1.5"/>`;
  const col = (x, t, gapTop, gapBot, sub, extra = '') => `<text class="lab2" x="${x + 50}" y="20" text-anchor="middle">${t}</text>${box(x, 32, gapTop - 32, false)}${box(x, gapBot, 210 - gapBot, true)}
 <text class="lab" x="${x + 50}" y="${(32 + gapTop) / 2 + 4}" text-anchor="middle">conduction</text>
 <text class="lab" x="${x + 50}" y="${(gapBot + 210) / 2 + 4}" text-anchor="middle">valence (full)</text>
 <text class="lab mono" x="${x + 50}" y="236" text-anchor="middle">${sub}</text>${extra}`;
  return `<svg viewBox="0 0 400 248" role="img" aria-label="Band diagrams for a metal, a semiconductor and an insulator">
 <text class="lab2" x="55" y="20" text-anchor="middle">Metal</text>${box(5, 32, 100, false)}${box(5, 104, 106, true)}
 <text class="lab" x="55" y="122" text-anchor="middle">bands overlap</text><text class="lab mono" x="55" y="236" text-anchor="middle">no gap</text>
 ${col(150, 'Semiconductor', 104, 140, 'Eg ≈ 1 eV (Si 1.12)', `<line x1="150" x2="250" y1="112" y2="112" stroke="var(--sd-u1)" stroke-dasharray="4 3" stroke-width="1.6"/><text class="mono" x="254" y="115" style="font-size:9.5px;fill:var(--sd-u1)">Ed</text><line x1="150" x2="250" y1="132" y2="132" stroke="var(--sd-u2)" stroke-dasharray="4 3" stroke-width="1.6"/><text class="mono" x="254" y="135" style="font-size:9.5px;fill:var(--sd-u2)">Ea</text>`)}
 ${col(295, 'Insulator', 70, 176, 'Eg > 5 eV')}</svg>`;
};
SDF.mo = () => {
  const L = [['σ*2s', 196, 1, 2], ['σ2s', 218, 1, 2], ['σ2p', 150, 1, 2], ['π2p', 124, 2, 4], ['π*2p', 84, 2, 2], ['σ*2p', 44, 1, 0]];
  let g = '';
  L.forEach(([n, y, c, e]) => {
    const w = 34, gap = 10, tot = c * w + (c - 1) * gap, x = 210 - tot / 2;
    for (let i = 0; i < c; i++) {
      const bx = x + i * (w + gap); g += `<line x1="${bx}" x2="${bx + w}" y1="${y}" y2="${y}" stroke="var(--sd-ink)" stroke-width="2"/>`;
      const ne = c === 2 ? (n === 'π*2p' ? 1 : 2) : e;
      if (ne >= 1) g += `<text x="${bx + (ne >= 2 ? 11 : 17)}" y="${y - 4}" text-anchor="middle" style="font-size:15px;fill:var(--sd-u1)">↑</text>`;
      if (ne >= 2) g += `<text x="${bx + 23}" y="${y - 4}" text-anchor="middle" style="font-size:15px;fill:var(--sd-u1)">↓</text>`;
    }
    g += `<text class="mono" x="${x - 12}" y="${y + 4}" text-anchor="end">${n}</text>`;
  });
  g += `<text class="lab2" x="290" y="88" style="fill:var(--sd-accent)">← HOMO (½ filled)</text><text class="lab2" x="290" y="48" style="fill:var(--sd-accent)">← LUMO</text>`;
  return `<svg viewBox="0 0 400 236" role="img" aria-label="Molecular orbital diagram of O2 with two unpaired electrons in pi star">
 <path class="ax" d="M30 226V22"/><path d="M26 28L30 18L34 28" fill="none" stroke="var(--sd-muted)" stroke-width="1.2"/><text class="lab" transform="translate(20 122) rotate(-90)" text-anchor="middle">energy</text>${g}
 <text class="lab" x="120" y="232">12 valence e⁻ · bond order ½(8 − 4) = 2</text></svg>`;
};
SDF.rxn = () => {
  const x0 = 50, x1 = 370, y = (G) => 34 + (100 - G) * 1.0;
  const c = (a, b, pk, px) => `M70 ${y(a)}C130 ${y(a)} ${px - 45} ${y(pk)} ${px} ${y(pk)}C${px + 45} ${y(pk)} ${330 - 55} ${y(b)} 340 ${y(b)}`;
  return `<svg viewBox="0 0 400 236" role="img" aria-label="Reaction coordinate: solid path barrier 80 to products at minus 30; dashed path barrier 95 to products at minus 60">
 ${sdAx(x0, 214, x1, 22)}<line class="gl" x1="${x0}" x2="${x1}" y1="${y(0)}" y2="${y(0)}" stroke-dasharray="3 4"/>
 <path d="${c(0, -30, 80, 190)}" fill="none" stroke="var(--sd-u1)" stroke-width="2.6"/>
 <path d="${c(0, -60, 95, 210)}" fill="none" stroke="var(--sd-u2)" stroke-width="2.2" stroke-dasharray="7 4"/>
 <path d="M156 18L188 ${y(80) - 3}" stroke="var(--sd-u1)" stroke-width="1"/><text class="lab2" x="154" y="18" text-anchor="end" style="fill:var(--sd-u1)">TS +80</text>
 <path d="M246 14L212 ${y(95) - 3}" stroke="var(--sd-u2)" stroke-width="1"/><text class="lab2" x="249" y="16" style="fill:var(--sd-u2)">TS +95</text>
 <text class="lab2" x="72" y="${y(0) - 8}">R 0</text>
 <text class="lab2" x="344" y="${y(-30) + 4}" style="fill:var(--sd-u1)">−30</text>
 <text class="lab2" x="344" y="${y(-60) + 4}" style="fill:var(--sd-u2)">−60</text>
 <text class="lab" x="${x1}" y="230" text-anchor="end">reaction coordinate →</text>
 <text class="lab" transform="translate(18 120) rotate(-90)" text-anchor="middle">G (kJ/mol)</text></svg>`;
};
SDF.gT = () => {
  const x0 = 54, x1 = 372, y0 = 208, y1 = 16, T0 = -60, T1 = 160, G0 = -300, G1 = 80;
  const sx = (T) => x0 + ((T - T0) / (T1 - T0)) * (x1 - x0), sy = (G) => y0 - ((G - G0) / (G1 - G0)) * (y0 - y1);
  const seg = (f, a, b, st) => { let d = '', pen = false; for (let T = a; T <= b + 0.01; T += 1) { const G = f(T); if (G > G1 || G < G0) { pen = false; continue; } d += (pen ? 'L' : 'M') + sx(T).toFixed(1) + ' ' + sy(G).toFixed(1); pen = true; } return `<path d="${d}" fill="none" ${st}/>`; };
  const ice = (T) => -0.4 * T, liq = (T) => -1.0 * T, vap = (T) => -3.0 * T + 200;
  const real = (f, a, b, c) => seg(f, a, b, `stroke="${c}" stroke-width="3"`), hyp = (f, a, b, c) => seg(f, a, b, `stroke="${c}" stroke-width="1.4" stroke-dasharray="5 4"`);
  return `<svg viewBox="0 0 400 236" role="img" aria-label="Gibbs energy versus temperature for ice, liquid water and vapour at 1 atm">${sdAx(x0, y0, x1, y1)}
 <line class="gl" x1="${sx(0)}" x2="${sx(0)}" y1="${y1}" y2="${y0}"/><line class="gl" x1="${sx(100)}" x2="${sx(100)}" y1="${y1}" y2="${y0}"/>
 ${hyp(ice, 0, 160, 'var(--sd-accent)')}${hyp(liq, -60, 0, 'var(--sd-u3)')}${hyp(liq, 100, 160, 'var(--sd-u3)')}${hyp(vap, -60, 100, 'var(--sd-u1)')}
 ${real(ice, -60, 0, 'var(--sd-accent)')}${real(liq, 0, 100, 'var(--sd-u3)')}${real(vap, 100, 160, 'var(--sd-u1)')}
 <text class="lab2" x="${sx(-55)}" y="${sy(ice(-55)) - 8}" style="fill:var(--sd-accent)">ice</text>
 <text class="lab2" x="${sx(40)}" y="${sy(liq(40)) + 18}" style="fill:var(--sd-u3)">liquid</text>
 <text class="lab2" x="${sx(60)}" y="${sy(vap(60)) - 6}" style="fill:var(--sd-u1)">vapour</text>
 <text class="lab mono" x="${sx(0)}" y="${y0 + 15}" text-anchor="middle">0 °C</text><text class="lab mono" x="${sx(100)}" y="${y0 + 15}" text-anchor="middle">100 °C</text>
 <text class="lab" x="${x1}" y="${y0 + 30}" text-anchor="end">temperature → (solid: stable phase; dashed: hypothetical)</text>
 <text class="lab" transform="translate(18 ${(y0 + y1) / 2}) rotate(-90)" text-anchor="middle">G</text></svg>`;
};
SDF.ashby = () => {
  const x0 = 58, x1 = 380, y0 = 206, y1 = 16;
  const lx = (r) => x0 + ((Math.log10(r) + 1) / (Math.log10(20) + 1)) * (x1 - x0), ly = (E) => y0 - ((Math.log10(E) + 1) / 4) * (y0 - y1);
  const pts = [['wood', 0.8, 12], ['PE', 1.0, 0.3], ['steel', 7.8, 200], ['Al', 2.7, 69], ['SiC', 3.2, 417], ['CFRP', 1.5, 200]];
  let g = '';
  [0.1, 1, 10].forEach((r) => { g += `<line class="gl" x1="${lx(r)}" x2="${lx(r)}" y1="${y1}" y2="${y0}"/><text class="lab mono" x="${lx(r)}" y="${y0 + 15}" text-anchor="middle">${r}</text>`; });
  [0.1, 1, 10, 100, 1000].forEach((E) => { g += `<line class="gl" x1="${x0}" x2="${x1}" y1="${ly(E)}" y2="${ly(E)}"/><text class="lab mono" x="${x0 - 6}" y="${ly(E) + 4}" text-anchor="end">${E}</text>`; });
  const guide = (k) => `<line x1="${lx(0.1)}" y1="${ly(Math.max(k * 0.1, 0.1))}" x2="${lx(Math.min(20, 1000 / k))}" y2="${ly(Math.min(k * 20, 1000))}" stroke="var(--sd-accent)" stroke-width="1.3" stroke-dasharray="6 4"/>`;
  pts.forEach(([n, r, E]) => { g += `<circle cx="${lx(r)}" cy="${ly(E)}" r="5" fill="var(--sd-u3)" stroke="var(--sd-card)" stroke-width="1.5"/><text class="lab2" x="${lx(r) + (n === 'CFRP' ? -8 : 8)}" y="${ly(E) + (n === 'CFRP' ? -8 : 4)}" text-anchor="${n === 'CFRP' ? 'end' : 'start'}">${n}</text>`; });
  return `<svg viewBox="0 0 400 238" role="img" aria-label="Ashby chart of Young's modulus versus density on log scales, with lines of constant E over rho">${g}${sdAx(x0, y0, x1, y1)}${guide(25)}${guide(133)}
 <text class="lab halo" x="${lx(0.12)}" y="${ly(2.5) + 16}" style="fill:var(--sd-accent)">E/ρ = 25</text><text class="lab halo" x="${lx(0.12)}" y="${ly(13.3) - 10}" style="fill:var(--sd-accent)">E/ρ = 133</text>
 <text class="lab" x="${x1}" y="${y0 + 30}" text-anchor="end">density ρ (g/cm³, log)</text>
 <text class="lab" transform="translate(16 ${(y0 + y1) / 2}) rotate(-90)" text-anchor="middle">E (GPa, log)</text></svg>`;
};
SDF.heat = () => {
  const x0 = 54, x1 = 372, y0 = 200, y1 = 20;
  const sx = (q) => x0 + (q / 6400) * (x1 - x0), sy = (T) => y0 - ((T + 20) / 150) * (y0 - y1);
  const pts = [[0, -10], [42, 0], [710, 0], [1547, 100], [6059, 100], [6140, 120]];
  const d = pts.map((p, i) => (i ? 'L' : 'M') + sx(p[0]).toFixed(1) + ' ' + sy(p[1]).toFixed(1)).join('');
  let g = '';
  [0, 50, 100].forEach((T) => { g += `<line class="gl" x1="${x0}" x2="${x1}" y1="${sy(T)}" y2="${sy(T)}"/><text class="lab mono" x="${x0 - 6}" y="${sy(T) + 4}" text-anchor="end">${T}</text>`; });
  [0, 2000, 4000, 6000].forEach((q) => { g += `<text class="lab mono" x="${sx(q)}" y="${y0 + 15}" text-anchor="middle">${q}</text>`; });
  return `<svg viewBox="0 0 400 234" role="img" aria-label="Heating curve for 2 kg of ice to steam">${g}${sdAx(x0, y0, x1, y1)}<path d="${d}" fill="none" stroke="var(--sd-u2)" stroke-width="2.6"/>
 <text class="lab2" x="${sx(376)}" y="${sy(0) + 16}" text-anchor="middle">melt 668 kJ</text>
 <text class="lab2" x="${sx(3803)}" y="${sy(100) - 8}" text-anchor="middle">boil 4512 kJ</text>
 <text class="lab" x="${x1}" y="${y0 + 30}" text-anchor="end">energy added (kJ)</text>
 <text class="lab" transform="translate(16 ${(y0 + y1) / 2}) rotate(-90)" text-anchor="middle">T (°C)</text></svg>`;
};
SDF.pv = () => {
  const x0 = 54, x1 = 372, y0 = 200, y1 = 20;
  const sx = (V) => x0 + (V / 35) * (x1 - x0), sy = (P) => y0 - (P / 350) * (y0 - y1);
  const A = [10, 100], B = [30, 100], C = [10, 300], pt = (p) => sx(p[0]) + ' ' + sy(p[1]);
  let g = '';
  [0, 100, 200, 300].forEach((P) => { g += `<line class="gl" x1="${x0}" x2="${x1}" y1="${sy(P)}" y2="${sy(P)}"/><text class="lab mono" x="${x0 - 6}" y="${sy(P) + 4}" text-anchor="end">${P}</text>`; });
  [0, 10, 20, 30].forEach((V) => { g += `<text class="lab mono" x="${sx(V)}" y="${y0 + 15}" text-anchor="middle">${V}</text>`; });
  const arr = (p, q) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], a = (Math.atan2(sy(q[1]) - sy(p[1]), sx(q[0]) - sx(p[0])) * 180) / Math.PI; return `<path d="M-6 -5L6 0L-6 5z" fill="var(--sd-u2)" transform="translate(${sx(m[0])} ${sy(m[1])}) rotate(${a})"/>`; };
  return `<svg viewBox="0 0 400 234" role="img" aria-label="P-V cycle A to B to C, counterclockwise triangle">${g}${sdAx(x0, y0, x1, y1)}
 <path d="M${pt(A)}L${pt(B)}L${pt(C)}Z" fill="color-mix(in srgb,var(--sd-u2) 18%,transparent)" stroke="var(--sd-u2)" stroke-width="2.4"/>${arr(A, B)}${arr(B, C)}${arr(C, A)}
 <text class="lab2" x="${sx(10) - 8}" y="${sy(100) + 16}" text-anchor="end">A</text><text class="lab2" x="${sx(30) + 6}" y="${sy(100) + 16}">B</text><text class="lab2" x="${sx(10) - 8}" y="${sy(300)}" text-anchor="end">C</text>
 <text class="lab" x="${sx(11.5)}" y="${sy(165)}">net W = +2000 J</text>
 <text class="lab" x="${x1}" y="${y0 + 30}" text-anchor="end">V (L)</text>
 <text class="lab" transform="translate(16 ${(y0 + y1) / 2}) rotate(-90)" text-anchor="middle">P (kPa)</text></svg>`;
};
const SD_CAP = {
  well: 'Same axes, two solids. Depth is bond energy; width and asymmetry set expansion.',
  ss: 'Drawn to scale from the numbers given: E = 115 GPa, σy = 830 MPa.',
  bands: 'Filled band shaded. Dashed: donor (Ed) and acceptor (Ea) levels from doping.',
  mo: 'Valence MOs of O₂, filled in order.',
  rxn: 'Solid and dashed paths from the same reactants.',
  gT: 'Schematic G–T lines for water at 1 atm (after L23).',
  ashby: 'L33 data. Dashed lines: constant E/ρ. Up and left is stiffer per unit mass.',
  heat: '2.0 kg, drawn to scale from the stage energies.',
  pv: 'Counterclockwise: net work is done on the gas.',
};

/* ---------------- engine ---------------- */
function mountDrill(root, opts) {
  const P = opts.problems, UNITS = opts.units, unitIds = Object.keys(UNITS).map(Number);
  const seed = opts.seed || '';
  const byId = {}; P.forEach((p) => { byId[p.id] = p; });
  let ST = { cur: P[0].id, s: {} };
  try { const o = opts.load && opts.load(); if (o && o.s) ST = o; } catch (e) { /* storage unavailable */ }
  if (!byId[ST.cur]) ST.cur = P[0].id;
  const save = () => { try { opts.save && opts.save(ST); } catch (e) { /* storage unavailable */ } };
  const ps = (id) => ST.s[id] || (ST.s[id] = { step: 0, sel: {}, wrong: {} });
  let filter = 'all';
  const uc = (u) => `var(--sd-u${u})`;

  function order(p, k) {
    const s = p.st[k], idx = s.o.map((_, i) => i);
    if (s.terms) { const eq = p.eq || ''; return idx.sort((a, b) => { const pa = eq.indexOf(s.o[a][0]), pb = eq.indexOf(s.o[b][0]); return (pa < 0 ? 999 : pa) - (pb < 0 ? 999 : pb); }); }
    const r = sdRng(seed + p.y + '·' + k);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx;
  }
  const isDone = (p) => { const s = ST.s[p.id]; return !!s && s.step >= p.st.length; };
  const slips = (p) => { const s = ST.s[p.id]; return s ? Object.values(s.wrong).reduce((a, b) => a + b, 0) : 0; };
  function status(p) { const s = ST.s[p.id]; if (!s) return ''; if (s.step >= p.st.length) return slips(p) ? 'slip' : 'done'; if (s.step > 0 || Object.keys(s.sel).length) return 'prog'; return ''; }
  function visible(p) {
    if (filter === 'all') return true;
    if (filter[0] === 'u') return p.u === +filter.slice(1);
    if (filter === 'todo') return !isDone(p);
    if (filter === 'slip') return isDone(p) && slips(p) > 0;
    return true;
  }

  root.classList.add('sd');
  root.innerHTML = `
  <div class="sd-top">
    <div class="sd-stats" aria-live="polite">
      <div class="sd-stat"><b data-r="done">0</b><span>of ${P.length} cleared</span></div>
      <div class="sd-stat"><b data-r="acc">–</b><span>right first try</span></div>
      <div class="sd-stat"><b data-r="steps">0</b><span>steps answered</span></div>
    </div>
    <div class="sd-tools" role="toolbar" aria-label="Filters and tools">
      <button class="sd-btn on" data-f="all" type="button">All</button>
      ${unitIds.length > 1 ? unitIds.map((u) => `<button class="sd-btn" data-f="u${u}" type="button">Unit ${u}</button>`).join('') : ''}
      <button class="sd-btn" data-f="todo" type="button">Not cleared</button>
      <button class="sd-btn" data-f="slip" type="button">Had a slip</button>
      <span class="sd-spacer"></span>
      <button class="sd-btn" data-r="rand" type="button">Random problem</button>
      <button class="sd-btn prime" data-r="sheetBtn" type="button">Formula sheet</button>
    </div>
  </div>
  <div class="sd-main">
    <aside class="sd-table" aria-label="Problem map" data-r="table"></aside>
    <section class="sd-bench" data-r="bench" aria-live="polite"></section>
  </div>
  <div class="sd-scrim" data-r="scrim" hidden></div>
  <aside class="sd-sheet" data-r="sheet" hidden aria-label="Formula sheet">
    <div class="sd-sheethead"><h2>Formula sheet</h2><button class="sd-btn" data-r="close" type="button">Close</button></div>
    <p class="sd-note">The relationships these problems use, in the course's notation. Check the official APSC 131 equation sheet for what you'll actually get.</p>
    <div data-r="sheetBody"></div>
    <div class="sd-reset"><button class="sd-btn" data-r="reset" type="button">Reset all progress</button> <span data-r="resetMsg"></span></div>
  </aside>`;
  const R = (n) => root.querySelector(`[data-r="${n}"]`);
  const tableEl = R('table'), bench = R('bench'), sheet = R('sheet'), scrim = R('scrim');

  function renderTable() {
    let h = '';
    unitIds.forEach((u) => {
      const list = P.filter((p) => p.u === u), done = list.filter(isDone).length;
      h += `<div class="sd-unit" style="--uc:${uc(u)}"><div class="sd-uhead"><h3><i></i>${sdEsc(UNITS[u].name)}</h3><small>${done}/${list.length}</small></div><div class="sd-tiles">`;
      list.forEach((p) => {
        const st = status(p);
        const lab = st === 'done' ? ', cleared' : st === 'slip' ? ', cleared with slips' : st === 'prog' ? ', in progress' : '';
        h += `<button type="button" class="sd-tile ${st} ${p.id === ST.cur ? 'cur' : ''} ${visible(p) ? '' : 'dim'}" data-id="${p.id}" title="${sdEsc(p.h)} · ${sdEsc(p.L)}" aria-label="${p.id}. ${sdEsc(p.h)}, ${sdEsc(p.L)}${lab}"><span class="tn">${p.id}</span><span class="ts">${p.y}</span><span class="tl">${sdEsc(p.L.split(' · ')[0])}</span></button>`;
      });
      h += '</div></div>';
    });
    h += '<div class="sd-legend"><span><i></i>not started</span><span><i class="d"></i>cleared clean</span><span><i class="s"></i>cleared, with slips</span></div>';
    tableEl.innerHTML = h;
    tableEl.querySelectorAll('.sd-tile').forEach((b) => { b.onclick = () => go(+b.dataset.id, true); });
  }
  function renderStats() {
    const done = P.filter(isDone).length; let ans = 0, first = 0;
    P.forEach((p) => { const s = ST.s[p.id]; if (!s) return; const n = Math.min(s.step, p.st.length); for (let k = 0; k < n; k++) { ans++; if (!(s.wrong[k] > 0)) first++; } });
    R('done').textContent = done;
    R('acc').innerHTML = ans ? Math.round((100 * first) / ans) + '<small>%</small>' : '–';
    R('steps').textContent = ans;
  }
  function eqHTML(p) {
    if (!p.eq) return '';
    const s = ps(p.id); let out = sdEsc(p.eq);
    p.st.forEach((st, k) => {
      if (!st.terms) return;
      const sel = s.sel[k] || [], fin = s.step > k;
      const terms = st.o.map((o, i) => ({ t: o[0], i, c: o[1] })).sort((a, b) => b.t.length - a.t.length);
      const re = new RegExp(terms.map((t) => t.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
      out = sdEsc(p.eq).replace(re, (m) => { const t = terms.find((x) => x.t === m); if (!t) return m; if (t.c && sel.includes(t.i)) return `<s>${m}</s>`; if (fin && !t.c) return `<span class="kept">${m}</span>`; return m; });
    });
    return `<div class="sd-eq" aria-label="Governing equation">${out}</div>`;
  }
  function stepHTML(p, k) {
    const s = ps(p.id), st = p.st[k], sel = s.sel[k] || [], fin = s.step > k, ord = order(p, k);
    const need = st.o.filter((o) => o[1]).length, found = new Set(sel.filter((i) => st.o[i][1])).size;
    let h = `<li class="sd-step ${fin ? 'fin' : ''}"><div class="snum">${k + 1}</div><div class="sd-sbody"><div class="q">${sdEsc(st.q)}${st.all ? `<span class="sd-tag">${st.cross ? 'cross out all' : 'select all'} · ${need}</span>` : ''}</div>`;
    if (st.terms) {
      h += '<div class="sd-terms">';
      ord.forEach((i) => { const o = st.o[i], picked = sel.includes(i); let cls = ''; if (picked) cls = o[1] ? 'is-ok' : 'is-no'; if (fin && !o[1]) cls = 'keep';
        h += `<button type="button" class="sd-term ${cls}" data-k="${k}" data-i="${i}" ${fin || (picked && o[1]) ? 'disabled' : ''} aria-pressed="${picked}">${sdEsc(o[0])}</button>`; });
      h += '</div>';
    } else {
      h += '<div class="sd-opts">';
      ord.forEach((i, n) => { const o = st.o[i], picked = sel.includes(i); let cls = ''; if (picked) cls = o[1] ? 'is-ok' : 'is-no'; else if (fin) cls = o[1] ? 'is-ok' : 'fade';
        h += `<button type="button" class="sd-opt ${cls}" data-k="${k}" data-i="${i}" ${fin || (picked && o[1]) ? 'disabled' : ''}><span class="k">${n + 1}</span><span>${sdEsc(o[0])}</span></button>`; });
      h += '</div>';
    }
    const last = sel[sel.length - 1];
    if (fin) h += `<div class="sd-fb good"><b>Why:</b> ${sdEsc(st.why)}</div>`;
    else if (last !== undefined && !st.o[last][1]) h += `<div class="sd-fb bad"><b>Not that one.</b> ${sdEsc(st.o[last][2] || 'Try again.')}</div>`;
    else if (st.all && found > 0) h += `<div class="sd-fb prog">Right. ${need - found} more to find.</div>`;
    return h + '</div></li>';
  }
  function renderBench(scrollStep) {
    const p = byId[ST.cur], s = ps(p.id), U = UNITS[p.u];
    let h = `<article class="sd-card" style="--uc:${uc(p.u)}">
    <div class="sd-meta"><span class="sd-chip fill">${sdEsc(U.short)}</span><span class="sd-chip">${sdEsc(p.L)}</span><span class="sd-chip">${P.indexOf(p) + 1} / ${P.length}</span></div>
    <div class="sd-ptitle"><div class="sd-bigsym" aria-hidden="true">${p.y}<small>${p.id}</small></div><div class="sd-ph"><h2>${sdEsc(p.h)}</h2><div class="sd-topic">${sdEsc(p.t)}</div></div></div>
    <div class="sd-given"><span class="lab">Given</span>${sdEsc(p.s)}</div>${eqHTML(p)}`;
    if (p.fig && SDF[p.fig]) h += `<figure class="sd-fig">${SDF[p.fig]()}<figcaption>${sdEsc(SD_CAP[p.fig] || '')}</figcaption></figure>`;
    h += '<ol class="sd-steps">';
    const upto = Math.min(s.step, p.st.length - 1);
    for (let k = 0; k <= upto; k++) h += stepHTML(p, k);
    h += '</ol>';
    if (isDone(p)) { const w = slips(p); h += `<div class="sd-move"><span class="lab">Exam move</span><p>${sdEsc(p.k || '')}</p><span class="score">${w ? `Cleared with ${w} wrong pick${w > 1 ? 's' : ''}. Run it again later.` : 'Cleared clean: every step right the first time.'}</span></div>`; }
    h += `<div class="sd-nav"><button class="sd-btn" type="button" data-r="prev">← Previous</button><button class="sd-btn ${isDone(p) ? 'prime' : ''}" type="button" data-r="next">Next problem →</button>${s.step > 0 || Object.keys(s.sel).length ? '<button class="sd-btn ghost" type="button" data-r="redo">Redo this one</button>' : ''}<span class="sd-keys"><kbd>1</kbd>–<kbd>9</kbd> answer · <kbd>←</kbd> <kbd>→</kbd> move</span></div></article>`;
    bench.innerHTML = h;
    bench.querySelectorAll('.sd-opt,.sd-term').forEach((b) => { b.onclick = () => pick(p, +b.dataset.k, +b.dataset.i); });
    R('prev').onclick = () => step(-1); R('next').onclick = () => step(1);
    const r = R('redo'); if (r) r.onclick = () => { delete ST.s[p.id]; save(); renderAll(); };
    if (scrollStep) {
      const li = bench.querySelectorAll('.sd-step'); const tgt = isDone(p) ? bench.querySelector('.sd-move') : li[li.length - 1];
      if (tgt) { const rc = tgt.getBoundingClientRect(); if (rc.bottom > innerHeight - 20) tgt.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' }); }
    }
  }
  function pick(p, k, i) {
    const s = ps(p.id), st = p.st[k]; if (s.step !== k) return;
    const sel = s.sel[k] || (s.sel[k] = []);
    if (sel.includes(i) && st.o[i][1]) return;
    sel.push(i);
    let advanced = false;
    if (st.o[i][1]) { const need = st.o.filter((o) => o[1]).length, found = new Set(sel.filter((j) => st.o[j][1])).size; if (!st.all || found >= need) { s.step = k + 1; advanced = true; } }
    else s.wrong[k] = (s.wrong[k] || 0) + 1;
    save(); renderBench(advanced); renderTable(); renderStats();
    if (!st.o[i][1]) { const b = bench.querySelector(`[data-k="${k}"][data-i="${i}"]`); if (b) { b.classList.add('shake'); b.focus(); } }
    else if (!advanced) { const b = bench.querySelector(`[data-k="${k}"]:not(:disabled)`); if (b) b.focus(); }
  }
  function setUrl(id) {
    try {
      if (opts.url === 'hash') history.replaceState(history.state, '', '#p' + id);
      else if (opts.url === 'query') { const u = new URL(location.href); u.searchParams.set('p', id); history.replaceState(history.state, '', u.pathname + u.search); }
    } catch (e) { /* history unavailable */ }
  }
  function go(id, scrollTop) {
    ST.cur = id; save(); renderAll(); setUrl(id);
    if (scrollTop) { const r = bench.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * 0.6) bench.scrollIntoView({ block: 'start' }); }
  }
  function step(d) {
    const vis = P.filter(visible), list = vis.length ? vis : P;
    let i = list.findIndex((p) => p.id === ST.cur); if (i < 0) i = d > 0 ? -1 : list.length;
    go(list[(i + d + list.length) % list.length].id, true);
  }
  function renderAll() { renderTable(); renderBench(false); renderStats(); }

  root.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => {
    filter = b.dataset.f; root.querySelectorAll('[data-f]').forEach((x) => x.classList.toggle('on', x === b));
    if (!visible(byId[ST.cur])) { const v = P.filter(visible); if (v.length) { ST.cur = v[0].id; save(); } }
    renderAll();
  }; });
  R('rand').onclick = () => {
    let pool = P.filter((p) => visible(p) && !isDone(p) && p.id !== ST.cur);
    if (!pool.length) pool = P.filter((p) => visible(p) && p.id !== ST.cur);
    if (!pool.length) pool = P;
    go(pool[Math.floor(Math.random() * pool.length)].id, true);
  };
  const openSheet = (o) => { sheet.hidden = !o; scrim.hidden = !o; (o ? R('close') : R('sheetBtn')).focus(); };
  R('sheetBtn').onclick = () => openSheet(true); R('close').onclick = () => openSheet(false); scrim.onclick = () => openSheet(false);
  R('sheetBody').innerHTML = (opts.sheet || []).filter(([u]) => UNITS[u]).map(([u, t, rows]) => `<div style="--uc:${uc(u)}"><h4><i></i>${sdEsc(t)}</h4><ul>${rows.map(([f, n]) => `<li>${sdEsc(f)}${n ? `<em>${sdEsc(n)}</em>` : ''}</li>`).join('')}</ul></div>`).join('');
  let resetArm = false;
  R('reset').onclick = (e) => {
    if (!resetArm) { resetArm = true; e.target.textContent = 'Tap again to erase everything'; R('resetMsg').textContent = ''; return; }
    ST = { cur: P[0].id, s: {} }; save(); resetArm = false; e.target.textContent = 'Reset all progress'; R('resetMsg').textContent = 'Progress cleared.'; renderAll();
  };
  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
    if (e.key === 'Escape' && !sheet.hidden) { openSheet(false); return; }
    if (!sheet.hidden || !root.isConnected) return;
    if (e.key === 'ArrowRight') { step(1); e.preventDefault(); return; }
    if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); return; }
    if (/^[1-9]$/.test(e.key)) {
      const p = byId[ST.cur], s = ps(p.id); if (s.step >= p.st.length) return;
      const ord = order(p, s.step), n = +e.key - 1;
      if (n < ord.length) { const i = ord[n], b = bench.querySelector(`[data-k="${s.step}"][data-i="${i}"]`); if (b && !b.disabled) pick(p, s.step, i); }
    }
  }
  document.addEventListener('keydown', onKey);
  function fromUrl() {
    let m = null;
    if (opts.url === 'hash') m = /^#p(\d+)$/.exec(location.hash || '');
    else if (opts.url === 'query') { const v = new URLSearchParams(location.search).get('p'); if (v && /^\d+$/.test(v)) m = [0, v]; }
    if (m && byId[+m[1]]) ST.cur = +m[1];
  }
  const onHash = () => { fromUrl(); renderAll(); };
  fromUrl();
  if (opts.url === 'hash') addEventListener('hashchange', onHash);
  renderAll();
  return () => { document.removeEventListener('keydown', onKey); removeEventListener('hashchange', onHash); };
}

export { mountDrill };
