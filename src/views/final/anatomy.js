// Exam anatomy: what ten years of ExamBank finals say about the paper.
import { $, html, raw, render } from '../../lib/dom.js';
import { TEMPLATE, TEMPLATE_YEARS, TEMPLATE_TOTALS } from '../../data/final.js';
import { scopeFinal, finalTabs, docViewer } from '../../components/final-bits.js';

export default async function anatomy({ el }) {
  el.className = 'view track-final';
  el.style.maxWidth = 'calc(68rem + 2 * var(--gutter))';
  const rows = TEMPLATE.map((r) => { let share = 0; r[3].forEach((m, i) => { share += m / TEMPLATE_TOTALS[i]; }); return { ...{ q: r[0], topic: r[1], note: r[2], marks: r[3], t2: r[4] }, share: (100 * share) / r[3].length }; });
  const mx = Math.max(...rows.map((r) => r.share));
  render(el, html`
    ${scopeFinal()}
    <header class="page-head" style="margin-bottom:18px"><h1 class="page-title">What the final looks like</h1>
      <p class="page-lede">Read from the eleven December finals in Queen's ExamBank (2013–2024). The paper is always 3 hours, Casio FX-991 only, answers written on the paper. Since 2021 it has had 11 questions worth 74–80 marks, and since 2022 they have come in the <b>same order</b> every year. Each practice final here follows that order with the same mark weights.</p></header>
    ${finalTabs('/calculus/final/anatomy')}
    <section class="section">
      <div class="section-head"><h2 class="section-title">The 11-question template</h2><span class="muted small">Marks per slot, 2022–2024</span></div>
      <div class="table-wrap"><table class="data-table anat"><thead><tr><th>Q</th><th>Topic and recurring question types</th>${TEMPLATE_YEARS.map((y) => html`<th class="num">${y}</th>`)}<th class="num">Share</th></tr></thead>
      <tbody>${rows.map((r) => html`<tr><td class="mono">${r.q.slice(1)}</td><td><b>${r.topic}</b>${r.t2 ? html`<span class="scope t2 mini">Midterm 2</span>` : ''}<span class="sub">${r.note}</span></td>${r.marks.map((m) => html`<td class="num">${m}</td>`)}<td class="num">${r.share.toFixed(0)}%</td></tr>`)}</tbody>
      <tfoot><tr><td></td><td><b>Total marks</b></td>${TEMPLATE_TOTALS.map((t) => html`<td class="num"><b>${t}</b></td>`)}<td></td></tr></tfoot></table></div>
      <p class="small muted" style="margin-top:8px">The grey line under each topic lists the recurring question types and the years that swapped a slot. The 2021 paper (75 marks) tested the same topics in a slightly different order, with no optimization or data question and one 10-mark mixed question, so it is left out of the per-slot table.</p>
    </section>
    <div class="dash-grid">
      <section class="section">
        <div class="section-head"><h2 class="section-title">Where the marks are</h2><span class="muted small">Average share, 2022–2024</span></div>
        <div class="meter-list sharebars">${rows.map((r) => html`<div class="meter"><span>${r.q} ${r.topic}</span><div class="meter-track"><div class="meter-fill" style="width:${((100 * r.share) / mx).toFixed(1)}%"></div></div><span class="pct">${r.share.toFixed(0)}%</span></div>`)}</div>
        <p class="small muted" style="margin-top:10px">Integration questions (Q5–Q9) are about half the marks.</p>
      </section>
      <section class="section">
        <div class="section-head"><h2 class="section-title">Questions that come back</h2></div>
        <ul class="steps">
          <li>Ball rolled down a hill in tilted axes (2018, 2024) — Final B Q2.</li>
          <li>Plane on a vertical circle, weightless at the top (2019, 2024).</li>
          <li>Collision of ⟨t<sup>3/2</sup>, √t⟩ and ⟨2t, 2t²−12t+18⟩ (2018, 2024) — Final A/C Q1 are the same type.</li>
          <li>Four undamped springs compared (2018, 2019, Week 11 problem set).</li>
          <li>Match five containers to four work integrals (2017, 2021).</li>
          <li>Ideal-gas related rates PV = nRT (Week 5 notes, 2023 final).</li>
          <li>Partial fractions with a <b>repeated</b> linear factor (2022, 2023, 2024).</li>
        </ul>
        <h3 class="sub-title" style="margin-top:18px">On old finals but <u>not</u> in Weeks 1–11 this year</h3>
        <p class="small muted">l'Hôpital / limits, differentials and percent error, improper integrals, Simpson's rule, slope fields, first-order separable DEs (Newton cooling), average value. Skip these unless the Week 12 review reintroduces one.</p>
      </section>
    </div>
    <section class="section">
      <div class="section-head"><h2 class="section-title">Coverage analysis and prep plan</h2><span class="muted small">4 pages</span></div>
      <p class="small muted">Format evidence, the learning-objective checklist by week mapped to the practice finals and to past papers, mark shares, and the preparation plan.</p>
      <div id="doc"></div>
    </section>`);
  docViewer($('#doc', el), 'coverage');
  return { title: 'Exam anatomy' };
}
