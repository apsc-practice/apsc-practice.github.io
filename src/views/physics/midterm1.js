// APSC 111 Midterm 1 prep: recipes, traps and past-paper walkthroughs for projectiles,
// rotating wheels and forces, a seven-problem practice set and the exam-room checklist.
// Midterm 1 is written; the page stays as a refresher because its material rides inside
// Midterm 2 and the final.
import { $, $$, html, raw, render } from '../../lib/dom.js';
import { LEDE, PLAN, SECTIONS, CHECKLIST } from '../../data/physics-midterm1.js';

const KEY = 'apsc111-mt1-ticks';

export default async function midterm1({ el }) {
  el.className = 'view track-m1';
  el.style.maxWidth = 'calc(56rem + 2 * var(--gutter))';
  let ticks = {};
  try { ticks = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { ticks = {}; }
  const count = () => `${CHECKLIST.filter(([id]) => ticks[id]).length} of ${CHECKLIST.length} ticked · saved in this browser`;
  render(el, html`
    <header class="page-head" style="margin-bottom:18px">
      <span class="eyebrow">APSC 111 · Midterm 1 · written Thu Oct 22, 2026</span>
      <h1 class="page-title">Midterm 1 prep: projectiles, rotation and forces</h1>
      <p class="page-lede">${LEDE}</p>
    </header>
    <div class="notice m1-note"><p><b>Midterm 1 is done.</b> Its kinematics and Newton’s-law steps come back inside Midterm 2 (Tue Nov 17) and the final, so use this page as a refresher. <a href="/physics/midterm2">Midterm 2 dashboard</a> · <a href="/physics/final/guide">Final study guide</a></p></div>
    <nav class="toc pdoc-toc" aria-label="Sections"><ol>
      <li><a href="#plan">A two-hour session</a></li>
      ${SECTIONS.map((s) => html`<li><a href="#${s.id}">${s.num} · ${s.title}</a></li>`)}
      <li><a href="#check">5 · In the exam room</a></li>
    </ol></nav>
    <div class="pdoc">
      <section class="pdoc-section" id="plan"><h2><span class="num">0</span>A two-hour session</h2>${raw(PLAN)}</section>
      ${SECTIONS.map((s) => html`<section class="pdoc-section" id="${s.id}"><h2><span class="num">${s.num}</span>${s.title}</h2>${raw(s.html)}</section>`)}
      <section class="pdoc-section" id="check"><h2><span class="num">5</span>In the exam room</h2>
        <p class="small muted" id="mt1-count">${count()}</p>
        <div class="card"><ul class="checklist">${CHECKLIST.map(([id, label]) => html`<li><input type="checkbox" id="mt1-${id}" data-id="${id}" ${ticks[id] ? 'checked' : ''}><label for="mt1-${id}">${raw(label)}</label></li>`)}</ul></div>
      </section>
    </div>`);
  $$('.checklist input', el).forEach((inp) => inp.addEventListener('change', () => {
    ticks[inp.dataset.id] = inp.checked;
    try { localStorage.setItem(KEY, JSON.stringify(ticks)); } catch (e) { /* private mode */ }
    $('#mt1-count', el).textContent = count();
  }));
  return { title: 'Midterm 1 prep', fullTitle: 'First Year Engineering Study Lab: APSC 111 Midterm 1 Prep (projectiles, rotation, forces)' };
}
