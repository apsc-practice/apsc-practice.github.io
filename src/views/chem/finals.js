// Chemistry practice finals: five free-response papers in the F23/F24 final format
// (three at exam level, two hard), each with its own worked answer key.
import { html, raw, render, $$ } from '../../lib/dom.js';
import { tex } from '../../lib/katex.js';
import { kitTabs, tile } from '../../components/kit.js';
import { FINAL, FINAL_TABS, FINAL_EYEBROW } from './shared.js';

const typeset = (el) => $$('.ktex', el).forEach((n) => { n.innerHTML = tex(n.dataset.tex, true); });
const short = (q) => q.replace(/^Question \d\.\s*/, '');
const label = (p) => p.title.replace(/\s*\(hard\)$/, '');

export default async function view({ el, params, route }) {
  el.className = 'view wide kit kit-chem';
  const { OVERVIEW, KEYS_INTRO, PAPERS } = await import('../../data/chem-finals.js');

  if (!params.n) {
    render(el, html`
      <header class="page-head"><span class="eyebrow">${FINAL_EYEBROW}</span><h1 class="page-title">Practice finals</h1>
        <p class="page-lede">Five full-length papers in the format of the real final: 3 hours, six free-response questions, 100 points, covering all three units. Papers 1 to 3 are at exam level; Papers 4 and 5 are harder on purpose. Each has its own worked answer key.</p></header>
      ${raw(kitTabs(FINAL_TABS, 'finals'))}
      <div class="paper-grid">${PAPERS.map((p) => html`<article class="paper-card${p.level === 'hard' ? ' hard' : ''}">
        <div class="paper-card-head">${raw(tile(String(p.n), p.level === 'hard' ? 'Fh' : `F${p.n}`, { u: p.level === 'hard' ? 3 : 2 }))}<div><h2><a href="${FINAL}/finals/${p.n}">${label(p)}</a></h2><span class="kkeys">${p.level === 'hard' ? raw('<span class="lvl e">Hard</span> ') : raw('<span class="lvl s">Exam level</span> ')}3 hours · 6 questions · 100 points</span></div></div>
        <ol>${p.questions.map((q) => html`<li>${short(q)}</li>`)}</ol>
        <div class="btn-row"><a class="btn small" href="${FINAL}/finals/${p.n}">Open the paper</a><a class="btn small secondary" href="${FINAL}/finals/${p.n}/key">Answer key</a></div>
      </article>`)}
        <article class="paper-card">
          <div class="paper-card-head">${raw(tile('60', 'Pq', { u: 1 }))}<div><h2><a href="${FINAL}/practice">Practice questions</a></h2><span class="kkeys">60 questions · 12 topics · full solutions</span></div></div>
          <p>Single problems sorted by topic, from warm-ups to exam-level, each with a full step-by-step solution. Use them on the topics where a paper cost you marks.</p>
          <div class="btn-row"><a class="btn small" href="${FINAL}/practice">Open the questions</a></div>
        </article>
      </div>
      <div class="kit-body" style="margin-top:44px">
        <h2>How to use these papers</h2>${raw(OVERVIEW.how)}
        <h2>Answer keys</h2>${raw(OVERVIEW.keys)}
        <h2>Blueprint</h2>${raw(OVERVIEW.blueprint)}
        <h2>Data used in every paper</h2>${raw(OVERVIEW.data)}
      </div>`);
    return { title: 'Practice finals · Chemistry' };
  }

  const p = PAPERS[Number(params.n) - 1];
  const isKey = route.page === 'key';
  const others = PAPERS.map((x) => html`<a href="${FINAL}/finals/${x.n}${isKey ? '/key' : ''}" ${x.n === p.n ? raw('aria-current="page"') : ''}>${isKey ? 'Key' : 'Final'} ${x.n}${x.level === 'hard' ? ' (hard)' : ''}</a>`);
  render(el, html`
    <header class="page-head page-head-split"><div><span class="eyebrow">${FINAL_EYEBROW}</span><h1 class="page-title">${isKey ? `Answer key: ${p.title}` : p.title}</h1></div>
      <div class="btn-row">${isKey ? html`<a class="btn small secondary" href="${FINAL}/finals/${p.n}">Back to the paper</a>` : html`<a class="btn small secondary" href="${FINAL}/finals/${p.n}/key">Answer key</a>`}<button class="btn small secondary" type="button" data-print>Print</button></div></header>
    ${raw(kitTabs(FINAL_TABS, 'finals'))}
    <nav class="pm-tests" aria-label="Papers">${others}<a href="${FINAL}/finals">All papers</a></nav>
    <div class="kit-body paper">
      ${isKey ? raw(KEYS_INTRO) : raw(`<div class="paper-rules">${p.intro}</div>`)}
      ${raw(isKey ? p.key : p.html)}
    </div>
    <div class="btn-row" style="margin-top:32px">${isKey
    ? html`<a class="btn secondary" href="${FINAL}/finals/${p.n}">Back to the paper</a>${p.n < PAPERS.length ? html`<a class="btn" href="${FINAL}/finals/${p.n + 1}">${label(PAPERS[p.n])} →</a>` : html`<a class="btn" href="${FINAL}/practice">Practice questions →</a>`}`
    : html`<a class="btn" href="${FINAL}/finals/${p.n}/key">Mark it with the answer key →</a>`}</div>`);
  typeset(el);
  el.querySelector('[data-print]').addEventListener('click', () => window.print());
  return { title: `${isKey ? 'Answer key · ' : ''}${p.title} · Chemistry` };
}
