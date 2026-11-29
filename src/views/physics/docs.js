// Physics final documents rendered as HTML: the study guide (nine sections, cumulative)
// and the Top 20 concepts with the multiple-choice bank and the exam-day checklist.
import { $, $$, html, raw, render, esc } from '../../lib/dom.js';
import { GUIDE, MC_BANK, CHECK_FINAL, CARRYOVER, TOP20 } from '../../data/physics-docs.js';
import { TOPICS } from '../../data/physics-catalog.js';
import { scopeFinal, finalTabs } from '../../components/physics-bits.js';

const SCOPE_LABEL = { midterm1: 'Midterm 1 material', midterm2: 'Midterm 2 material', final: 'Final only' };

function guide({ el }) {
  render(el, html`
    ${scopeFinal()}
    <header class="page-head" style="margin-bottom:18px"><h1 class="page-title">Study guide</h1>
      <p class="page-lede">Nine sections in course order. Each has the recipe the course teaches, the traps the markers see, and walkthroughs of real past-paper questions with the solution folded away: try the question first, then open it. Sections 1–6 are Midterm 1 and 2 material as the final asks it; 7–9 are the chains, rotation and equilibrium that only the final tests. Read a section after a paper flags it, not before.</p></header>
    ${finalTabs('/physics/final/guide')}
    <nav class="toc pdoc-toc" aria-label="Sections"><ol>${GUIDE.map((g) => html`<li><a href="#${g.id}">${g.title}</a><span class="scope ${g.scope === 'final' ? 'final' : 't2'} mini">${SCOPE_LABEL[g.scope]}</span></li>`)}</ol></nav>
    <div class="pdoc">
      ${GUIDE.map((g) => html`<section class="pdoc-section" id="${g.id}"><h2><span class="num">${g.num}</span>${g.title}<span class="scope ${g.scope === 'final' ? 'final' : 't2'} mini">${SCOPE_LABEL[g.scope]}</span></h2>${raw(g.html)}</section>`)}
      <section class="pdoc-section" id="carryover"><h2><span class="num">+</span>What carries over from Midterm 1</h2>${raw(CARRYOVER)}</section>
    </div>`);
  return { title: 'Study guide' };
}

function top20({ el }) {
  const key = 'apsc111-top20-ticks';
  let ticks = {};
  try { ticks = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { ticks = {}; }
  const done = Object.values(ticks).filter(Boolean).length;
  render(el, html`
    ${scopeFinal()}
    <header class="page-head" style="margin-bottom:18px"><h1 class="page-title">The 20 concepts that carry the paper</h1>
      <p class="page-lede">Each entry has the idea, the cue that tells you it is being tested, the mistake the markers see, and a one-line self-test. Tick an entry only when you can do its self-test from a blank page. Below the list: every multiple-choice question from the three past finals with its one-line reason, and the exam-day checklist.</p></header>
    ${finalTabs('/physics/final/top20')}
    <p class="small muted" id="t20count">${done} of 20 ticked · saved in this browser</p>
    <ol class="top20">${TOP20.map((t) => html`<li class="${ticks[t.n] ? 'done' : ''}" id="t20-${t.n}">
      <label class="tick"><input type="checkbox" data-n="${t.n}" ${ticks[t.n] ? 'checked' : ''} aria-label="Mark concept ${t.n} as known"><span class="num">${t.n}</span></label>
      <div class="body">
        <h3>${t.title}<a class="topic-link" href="${TOPICS[t.topic]?.lab || '/physics/final/guide'}">${TOPICS[t.topic]?.name || t.topic}</a></h3>
        <dl><dt>Cue</dt><dd>${t.cue}</dd><dt>Trap</dt><dd>${t.trap}</dd><dt>Self-test</dt><dd>${t.test}</dd></dl>
      </div></li>`)}</ol>
    <section class="section pdoc" id="mcbank"><h2 class="section-title" style="margin-bottom:12px">Multiple-choice bank from the three finals</h2>${raw(MC_BANK)}</section>
    <section class="section pdoc" id="examday"><h2 class="section-title" style="margin-bottom:12px">Exam day</h2>${raw(CHECK_FINAL)}</section>`);
  $$('.top20 input', el).forEach((inp) => inp.addEventListener('change', () => {
    ticks[inp.dataset.n] = inp.checked;
    inp.closest('li').classList.toggle('done', inp.checked);
    try { localStorage.setItem(key, JSON.stringify(ticks)); } catch (e) { /* private mode */ }
    $('#t20count', el).textContent = `${Object.values(ticks).filter(Boolean).length} of 20 ticked · saved in this browser`;
  }));
  return { title: 'Top 20 concepts and mistakes' };
}

export default async function physicsDocs(ctx) {
  const { el, route } = ctx;
  el.className = 'view track-final';
  el.style.maxWidth = 'calc(68rem + 2 * var(--gutter))';
  return route.doc === 'top20' ? top20(ctx) : guide(ctx);
}
