// Practice problems hub: the technique drill and the problem set by topic.
import { $, $$, html, render, fetchJSON, loadingState, errorState, ICON, raw } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { courseOf, practiceBank, bankTopics } from '../lib/course.js';
import * as calcFinal from '../components/final-bits.js';
import * as physBits from '../components/physics-bits.js';
import * as winterBits from '../components/winter-bits.js';
import { renderMath } from '../lib/katex.js';

// The Midterm 2 bank of the current course (dashboards and review count against it).
export const problemsUrl = () => courseOf().problemsUrl;
const LEVEL = { 1: 'Warm-up', 2: 'Standard', 3: 'Test level' };

export default async function practice({ el, query, navigate }) {
  el.className = 'view';
  el.style.maxWidth = 'calc(56rem + 2 * var(--gutter))';
  const C = courseOf();
  const B = practiceBank();
  const isFinal = B.scope === 'final';
  const { scopeFinal, finalTabs } = C.winter ? winterBits : C.id === 'physics' ? physBits : calcFinal;
  if (isFinal) el.className = 'view track-final';
  render(el, loadingState('Loading problems'));
  let bank;
  try {
    bank = await fetchJSON(B.url);
  } catch (err) {
    render(el, errorState(err));
    $('[data-action="retry"]', el)?.addEventListener('click', () => navigate(location.pathname, { replace: true }));
    return { title: B.title };
  }
  const { order: TOPIC_ORDER, name: topicName, weeks } = bankTopics(bank);
  let topic = query.get('topic') && TOPIC_ORDER.includes(query.get('topic')) ? query.get('topic') : 'all';
  let show = query.get('show') || 'all';

  const st = store.get();
  const solvedCount = bank.problems.filter((p) => st.problems[p.id]?.solved).length;
  const drill = st.drill;

  const listHTML = () => {
    const groups = TOPIC_ORDER.filter((t) => topic === 'all' || t === topic).map((t) => {
      const items = bank.problems.filter((p) => p.topic === t).filter((p) => {
        const s = store.get().problems[p.id];
        if (show === 'unsolved') return !s?.solved;
        if (show === 'solved') return !!s?.solved;
        return true;
      });
      if (!items.length) return '';
      const done = bank.problems.filter((p) => p.topic === t && store.get().problems[p.id]?.solved).length;
      return html`<div class="problem-group">
        <div class="section-head"><h2 class="section-title">${topicName(t)}</h2><span class="muted small">${weeks[t] ? `${weeks[t]} · ` : ''}${done} of ${bank.problems.filter((p) => p.topic === t).length} solved</span></div>
        <ul class="problem-list">${items.map((p) => {
          const s = store.get().problems[p.id];
          const state = s?.solved ? 'solved' : s?.tries ? 'tried' : 'new';
          const icon = state === 'solved' ? ICON.check : state === 'tried' ? ICON.alert : ICON.circle;
          const label = state === 'solved' ? 'Solved' : state === 'tried' ? 'Attempted, not solved yet' : 'Not attempted';
          return html`<li><a href="${B.base}/${p.id}"><span class="pstate ${state}" title="${label}">${raw(icon)}<span class="visually-hidden">${label}</span></span>
            <span>${p.title}</span><span class="level">${LEVEL[p.difficulty] || ''}</span></a></li>`;
        })}</ul></div>`.s;
    }).join('');
    return groups || '<p class="empty"><strong>Nothing matches these filters.</strong>Try "All problems".</p>';
  };

  render(el, html`
    ${isFinal ? scopeFinal() : C.winter ? winterBits.scopeMid() : ''}
    <header class="page-head">
      <span class="eyebrow">${isFinal ? 'Final exam · practice problems' : 'Practice problems'}</span>
      <h1 class="page-title">${B.heading || (isFinal ? 'Every final topic, checked as you go' : 'Short problems, checked as you go')}</h1>
      <p class="page-lede">${B.lede(bank.problems.length, TOPIC_ORDER.length)}</p>
    </header>
    ${isFinal ? finalTabs(B.base) : ''}

    ${B.drill ? html`<section class="section">
      <div class="panel panel-pad" style="display:flex;flex-wrap:wrap;gap:14px 28px;align-items:center;justify-content:space-between">
        <div><h2 class="sub-title" style="font:600 18px/1.3 var(--font-read)">Which technique? drill</h2>
          <p class="muted small" style="margin:0">24 integrals. Pick the first move for each one: simplify, table form, substitution, parts, or a combination.${drill.best !== null ? ` Best full round: ${drill.best}/24.` : ''}</p></div>
        <a class="btn" href="${C.mid}/practice/drill">Start the drill</a>
      </div>
    </section>` : ''}

    <section class="section">
      <div class="section-head"><h2 class="section-title">Problem set</h2><span class="muted small">${solvedCount} of ${bank.problems.length} solved</span></div>
      <div class="cluster" style="justify-content:space-between;margin-bottom:22px">
        <div class="chip-filter" role="group" aria-label="Topic" id="topic-filter">
          <button type="button" data-topic="all" aria-pressed="${topic === 'all'}">All topics</button>
          ${TOPIC_ORDER.map((t) => html`<button type="button" data-topic="${t}" aria-pressed="${topic === t}">${topicName(t)}</button>`)}
        </div>
        <label class="cluster small">Show <select class="select" id="show-filter">
          <option value="all" ${show === 'all' ? raw('selected') : ''}>All problems</option>
          <option value="unsolved" ${show === 'unsolved' ? raw('selected') : ''}>Not solved yet</option>
          <option value="solved" ${show === 'solved' ? raw('selected') : ''}>Solved</option></select></label>
      </div>
      <div id="list"></div>
    </section>`);

  const sync = () => {
    const qs = new URLSearchParams();
    if (topic !== 'all') qs.set('topic', topic);
    if (show !== 'all') qs.set('show', show);
    history.replaceState({}, '', `${B.base}${qs.toString() ? `?${qs}` : ''}`);
    $('#list', el).innerHTML = listHTML();
    $$('#topic-filter button', el).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.topic === topic)));
    renderMath($('#list', el));
  };
  $$('#topic-filter button', el).forEach((b) => b.addEventListener('click', () => { topic = b.dataset.topic; sync(); }));
  $('#show-filter', el).addEventListener('change', (e) => { show = e.target.value; sync(); });
  sync();
  return { title: B.title };
}
