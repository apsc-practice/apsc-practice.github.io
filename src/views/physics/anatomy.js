// Physics exam anatomy: the format, where the long-answer marks went across the
// F21, F22 and most recent finals, and the questions that come back.
import { html, render } from '../../lib/dom.js';
import { TEMPLATE, TEMPLATE_PAPERS } from '../../data/physics-catalog.js';
import { scopeFinal, finalTabs } from '../../components/physics-bits.js';

const FORMAT = [
  ['Length', '3 hours'],
  ['Multiple choice', '10 questions, 1 mark each, no penalty for guessing'],
  ['Long answers', '6 questions, 4 marks each (some parts 1.5 / 2.5)'],
  ['Total', '34 marks on the recent paper; 36–38 on F21 and F22'],
  ['Aids', 'Course formula sheet provided; Casio FX-991 only; closed book'],
  ['Marking', 'Method marks: diagram and principle stated, equations, numbers with units, direction. Correct numbers with no support earn little'],
];
const RECUR = [
  'A yo-yo or spool pulled by a string (F21, F22): torques about the contact point give the direction; friction found afterwards.',
  'A block on a table tied over a massive pulley to a hanging block, with a spring or friction (F22): two tensions, a = αR, then energy for the speed.',
  'Pellet → block → block → table edge (F21): momentum through each impact, energy or projectile between them.',
  'Spring + friction + elastic collision chain (F22, recent): stage 1 energy, stage 2 momentum with u₁ − u₂ = v₂ − v₁, stage 3 energy.',
  'Beam pinned to a wall and held by a cable, with friction at the wall (F22, recent): torques about the pin.',
  'Two welded disks or a two-radius pulley with a belt (recent): same α, different rim speeds; torque balance to hold it.',
  'Cart with hanging blocks accelerating together (F22): the block with no vertical acceleration gives T at once.',
  'Rocket with a powered phase then free flight (recent): two-phase kinematics, hand over position and velocity.',
];

export default async function anatomy({ el }) {
  el.className = 'view track-final';
  el.style.maxWidth = 'calc(68rem + 2 * var(--gutter))';
  const total = TEMPLATE.reduce((a, r) => a + r[1], 0);
  const mx = Math.max(...TEMPLATE.map((r) => r[1]));
  render(el, html`
    ${scopeFinal()}
    <header class="page-head" style="margin-bottom:18px"><h1 class="page-title">What the final looks like</h1>
      <p class="page-lede">Read from the three APSC 111 finals in the project (F21, F22 and the most recent paper with solutions). The format has settled at 10 multiple choice plus 6 long answers in 3 hours, with the formula sheet handed out. Every practice final here follows that format and the same mark weights.</p></header>
    ${finalTabs('/physics/final/anatomy')}
    <div class="dash-grid">
      <section class="section">
        <div class="section-head"><h2 class="section-title">Format</h2></div>
        <table class="data-table"><tbody>${FORMAT.map((r) => html`<tr><td style="width:36%"><b>${r[0]}</b></td><td>${r[1]}</td></tr>`)}</tbody></table>
      </section>
      <section class="section">
        <div class="section-head"><h2 class="section-title">Where the long-answer marks went</h2><span class="muted small">${total} long answers · ${TEMPLATE_PAPERS.join(', ')}</span></div>
        <div class="meter-list sharebars">${TEMPLATE.map((r) => html`<div class="meter"><span>${r[0]}</span><div class="meter-track"><div class="meter-fill" style="width:${((100 * r[1]) / mx).toFixed(1)}%"></div></div><span class="pct">${Math.round((100 * r[1]) / total)}%</span></div>`)}</div>
        <p class="small muted" style="margin-top:10px">Rotation and equilibrium, which never appear on Midterm 2, are about 45% of the long-answer marks between them. Energy–momentum chains are the single most common long answer.</p>
      </section>
    </div>
    <section class="section">
      <div class="section-head"><h2 class="section-title">The long-answer slots and their recurring questions</h2></div>
      <div class="table-wrap"><table class="data-table anat"><thead><tr><th>Topic</th><th class="num">LAs</th><th>Recurring question types (paper)</th></tr></thead>
      <tbody>${TEMPLATE.map((r) => html`<tr><td><b>${r[0]}</b>${/Rotational|equilibrium/.test(r[0]) ? html`<span class="scope final mini">final only</span>` : html`<span class="scope t2 mini">Midterm 2</span>`}</td><td class="num">${r[1]}</td><td class="small">${r[2]}</td></tr>`)}</tbody></table></div>
    </section>
    <div class="dash-grid">
      <section class="section">
        <div class="section-head"><h2 class="section-title">Questions that come back</h2></div>
        <ul class="steps">${RECUR.map((t) => html`<li>${t}</li>`)}</ul>
      </section>
      <section class="section">
        <div class="section-head"><h2 class="section-title">Multiple choice: what it tests</h2></div>
        <ul class="steps">
          <li>Rotational kinematics in radians (ω² = 2αΔθ with Δθ in rad).</li>
          <li>Energy independence of launch direction; rolling-sphere KE split 5/7 and 2/7.</li>
          <li>Contact forces between pushed blocks: a for the system, then F = m a for the last block.</li>
          <li>Impulse with a rebound: Δv is the sum of the speeds.</li>
          <li>Power up and down a slope at constant speed; drag by adding the two equations.</li>
          <li>Centre of mass of a rope or an L-shape; hole as negative mass.</li>
          <li>Parallel-axis theorem: a sphere on a rod, a rod about its end.</li>
          <li>Equilibrium quick checks: a mobile, a sagging rope (2T sinφ = W), tipping.</li>
        </ul>
        <p class="small muted" style="margin-top:10px">The full bank with one-line reasons is on the <a href="/physics/final/top20#mcbank">Top 20 page</a>.</p>
      </section>
    </div>`);
  return { title: 'Exam anatomy' };
}
