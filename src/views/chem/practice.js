// Chemistry final practice questions: 60 problems in 12 topics, each with a full worked
// solution behind a disclosure. Topic and level filters live in the URL; "solved" marks live
// in the shared store under kits.chem.solved so backups include them.
import { html, raw, render, $$ } from '../../lib/dom.js';
import { tex } from '../../lib/katex.js';
import * as store from '../../lib/store.js';
import { kitTabs } from '../../components/kit.js';
import { FINAL, FINAL_TABS, FINAL_EYEBROW } from './shared.js';

const typeset = (el) => $$('.ktex', el).forEach((n) => { n.innerHTML = tex(n.dataset.tex, true); });
// short symbol and unit colour for each topic chip (Unit 1 accent, Unit 2 u2, Unit 3 px)
const META = {
  atoms: ['At', 1], quant: ['Qn', 1], rxn: ['Rx', 1], mech: ['Ms', 1],
  heat: ['Ht', 2], work: ['Wk', 2], bal: ['Eb', 2], ent: ['S', 2], gibbs: ['G', 2],
  solid: ['Sd', 3], elec: ['El', 3], mat: ['Mt', 3],
};
const LEVELS = ['Warm-up', 'Standard', 'Exam level'];
const LV = { 'Warm-up': 'w', Standard: 's', 'Exam level': 'e' };
const uc = (u) => (u === 2 ? ' u2' : u === 3 ? ' ux' : '');

export default async function view({ el }) {
  el.className = 'view wide kit kit-chem';
  const { PRACTICE } = await import('../../data/chem-finals.js');
  const total = PRACTICE.reduce((n, t) => n + t.problems.length, 0);
  const qs = new URLSearchParams(location.search);
  let topic = PRACTICE.some((t) => t.key === qs.get('t')) ? qs.get('t') : 'all';
  let level = LEVELS.includes(qs.get('l')) ? qs.get('l') : 'all';
  let hideSolved = false;
  const solved = () => (store.kit('chem') && store.kit('chem').solved) || {};

  render(el, html`
    <header class="page-head"><span class="eyebrow">${FINAL_EYEBROW}</span><h1 class="page-title">Practice questions</h1>
      <p class="page-lede">${total} problems across all three units, each with a full worked solution: the principle, the setup, every number with units, and a check. Try the problem on paper first, then open the solution.</p></header>
    ${raw(kitTabs(FINAL_TABS, 'practice'))}
    <div class="pq-controls">
      <div class="kchips" role="group" aria-label="Topic">
        <button class="kchip all" type="button" data-topic="all">All topics <span class="n">${total}</span></button>
        ${PRACTICE.map((t) => html`<button class="kchip${uc(META[t.key][1])}" type="button" data-topic="${t.key}"><span class="sw">${META[t.key][0]}</span>${t.name} <span class="n">${t.problems.length}</span></button>`)}
      </div>
      <div class="pq-row">
        <div class="seg" role="group" aria-label="Level"><button type="button" data-level="all">All levels</button>${LEVELS.map((l) => html`<button type="button" data-level="${l}">${l}</button>`)}</div>
        <label class="pq-hide"><input type="checkbox" data-hide> Hide solved</label>
        <span class="pq-count" aria-live="polite"></span>
      </div>
    </div>
    <div class="pq-list"></div>`);

  const list = el.querySelector('.pq-list');
  const count = el.querySelector('.pq-count');

  const card = (t, p, done) => `<article class="pq${done ? ' done' : ''}" id="${p.id}">
    <div class="pq-top"><span class="pq-num">Q${p.n}</span><span class="lvl ${LV[p.lvl]}">${p.lvl}</span><span class="pq-topic">${t.name}</span>
      <button class="btn small secondary pq-mark" type="button" data-solve="${p.id}" aria-pressed="${done}">${done ? 'Solved ✓' : 'Mark solved'}</button></div>
    <h3>${p.title}</h3>
    <div class="pq-q">${p.q}</div>
    <details class="pq-sol"><summary>Show full solution</summary>
      <ol class="pq-steps">${p.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
      <div class="pq-ans"><b>Answer.</b> ${p.ans}</div>
    </details>
  </article>`;

  const draw = () => {
    const S = solved();
    const u = new URL(location.href);
    topic === 'all' ? u.searchParams.delete('t') : u.searchParams.set('t', topic);
    level === 'all' ? u.searchParams.delete('l') : u.searchParams.set('l', level);
    history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    $$('[data-topic]', el).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.topic === topic)));
    $$('[data-level]', el).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.level === level)));
    let shown = 0;
    let done = 0;
    const out = PRACTICE.filter((t) => topic === 'all' || t.key === topic).map((t) => {
      const ps = t.problems.filter((p) => (level === 'all' || p.lvl === level));
      done += ps.filter((p) => S[p.id]).length;
      const vis = ps.filter((p) => !(hideSolved && S[p.id]));
      shown += vis.length;
      if (!vis.length) return '';
      return `<section class="pq-group"><h2><span class="tile sm${uc(META[t.key][1])}"><span class="z">${t.problems[0].n}</span><span class="s">${META[t.key][0]}</span></span>${t.name}</h2>${vis.map((p) => card(t, p, !!S[p.id])).join('')}</section>`;
    }).join('');
    list.innerHTML = out || '<p class="pq-empty">Nothing left to show. Untick “Hide solved” to see the ones you have done.</p>';
    count.textContent = `${shown} shown · ${done} solved`;
    typeset(list);
  };

  const onClick = (e) => {
    const b = e.target.closest('button');
    if (!b || !el.contains(b)) return;
    if (b.dataset.topic) { topic = b.dataset.topic; draw(); }
    else if (b.dataset.level) { level = b.dataset.level; draw(); }
    else if (b.dataset.solve) {
      const id = b.dataset.solve;
      const now = !solved()[id];
      store.update((st) => { const m = { ...(st.kits.chem.solved || {}) }; if (now) m[id] = 1; else delete m[id]; st.kits.chem.solved = m; });
      const art = b.closest('.pq');
      art.classList.toggle('done', now);
      b.setAttribute('aria-pressed', String(now));
      b.textContent = now ? 'Solved ✓' : 'Mark solved';
      count.textContent = count.textContent.replace(/\d+ solved$/, `${$$('.pq.done', list).length} solved`);
    }
  };
  el.addEventListener('click', onClick);
  el.querySelector('[data-hide]').addEventListener('change', (e) => { hideSolved = e.target.checked; draw(); });
  draw();
  if (location.hash) {
    const t = el.querySelector(location.hash.replace(/[^#\w-]/g, ''));
    if (t) { t.querySelector('details').open = true; t.scrollIntoView(); }
  }
  return { title: 'Practice questions · Chemistry', cleanup: () => el.removeEventListener('click', onClick) };
}
