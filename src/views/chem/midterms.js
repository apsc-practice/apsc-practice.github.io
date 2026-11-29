// Chemistry practice midterms: four free-response papers in the real format, an answer key
// per paper with worked diagrams, and the mechanism drills.
import { html, raw, render, $$ } from '../../lib/dom.js';
import { tex } from '../../lib/katex.js';
import { kitTabs, tile } from '../../components/kit.js';
import { BASE, TABS, EYEBROW } from './shared.js';

const typeset = (el) => $$('.ktex', el).forEach((n) => { n.innerHTML = tex(n.dataset.tex, true); });
const short = (q) => q.replace(/^Question \d\.\s*/, '').replace(/\s*\(\d+ pts\)$/, '');

export default async function view({ el, params, route }) {
  el.className = 'view wide kit kit-chem';
  const { OVERVIEW, KEYS_INTRO, PAPERS, DRILLS } = await import('../../data/chem-midterms.js');

  if (route.page === 'mechanisms') {
    render(el, html`
      <header class="page-head"><span class="eyebrow">${EYEBROW}</span><h1 class="page-title">Mechanism drills</h1>
        <p class="page-lede">Five electron-pushing problems in the style of a mechanism question. Every intermediate is drawn with its lone pairs and charges; your job is the arrows.</p></header>
      ${raw(kitTabs(TABS, 'mechanisms'))}
      <div class="kit-body paper">${raw(DRILLS.intro)}${raw(DRILLS.problems)}
        <details class="paper-key"><summary>Show the key</summary><div class="kit-body paper">${raw(DRILLS.key.replace(/^<h2>Key<\/h2>/, ''))}</div></details>
      </div>`);
    typeset(el);
    return { title: 'Mechanism drills · Chemistry' };
  }

  if (!params.n) {
    render(el, html`
      <header class="page-head"><span class="eyebrow">${EYEBROW}</span><h1 class="page-title">Practice midterms</h1>
        <p class="page-lede">Four full-length papers in the format of the real midterm: 3 hours, five free-response questions, 100 points, with a Casio FX-991, a straight edge and the equation sheet. Each has a worked answer key with marks and diagrams.</p></header>
      ${raw(kitTabs(TABS, 'midterms'))}
      <div class="paper-grid">${PAPERS.map((p) => html`<article class="paper-card">
        <div class="paper-card-head">${raw(tile(String(p.n), `M${p.n}`, { u: p.n % 2 ? 1 : 2 }))}<div><h2><a href="${BASE}/midterms/${p.n}">${p.title}</a></h2><span class="kkeys">3 hours · 5 questions · 100 points</span></div></div>
        <ol>${p.questions.map((q) => html`<li>${short(q)}</li>`)}</ol>
        <div class="btn-row"><a class="btn small" href="${BASE}/midterms/${p.n}">Open the paper</a><a class="btn small secondary" href="${BASE}/midterms/${p.n}/key">Answer key</a></div>
      </article>`)}
        <article class="paper-card">
          <div class="paper-card-head">${raw(tile('+', 'Md', { u: 3 }))}<div><h2><a href="${BASE}/mechanisms">Mechanism drills</a></h2><span class="kkeys">5 drills · key at the end</span></div></div>
          <p>Extra electron-pushing practice: saponification, an amide from an acid chloride, a borohydride reduction, acid-catalysed hydration and an ether in two steps.</p>
          <div class="btn-row"><a class="btn small" href="${BASE}/mechanisms">Open the drills</a></div>
        </article>
      </div>
      <div class="kit-body" style="margin-top:44px">
        <h2>How to use these papers</h2>${raw(OVERVIEW.how)}
        <h2>Answer keys</h2>${raw(OVERVIEW.keys)}
        <h2>Blueprint</h2>${raw(OVERVIEW.blueprint)}
        <h2>Left out on purpose</h2>${raw(OVERVIEW.leftout)}
        <h2>Data used in every paper</h2>${raw(OVERVIEW.data)}
      </div>`);
    return { title: 'Practice midterms · Chemistry' };
  }

  const p = PAPERS[Number(params.n) - 1];
  const isKey = route.page === 'key';
  const others = PAPERS.map((x) => html`<a href="${BASE}/midterms/${x.n}${isKey ? '/key' : ''}" ${x.n === p.n ? raw('aria-current="page"') : ''}>${isKey ? 'Key' : 'Midterm'} ${x.n}</a>`);
  render(el, html`
    <header class="page-head page-head-split"><div><span class="eyebrow">${EYEBROW}</span><h1 class="page-title">${isKey ? `Answer key: ${p.title}` : p.title}</h1></div>
      <div class="btn-row">${isKey ? html`<a class="btn small secondary" href="${BASE}/midterms/${p.n}">Back to the paper</a>` : html`<a class="btn small secondary" href="${BASE}/midterms/${p.n}/key">Answer key</a>`}<button class="btn small secondary" type="button" data-print>Print</button></div></header>
    ${raw(kitTabs(TABS, 'midterms'))}
    <nav class="pm-tests" aria-label="Papers">${others}<a href="${BASE}/midterms">All papers</a></nav>
    <div class="kit-body paper">
      ${isKey ? raw(KEYS_INTRO) : raw(`<div class="paper-rules">${p.intro}</div>`)}
      ${raw(isKey ? p.key : p.html)}
    </div>
    <div class="btn-row" style="margin-top:32px">${isKey
    ? html`<a class="btn secondary" href="${BASE}/midterms/${p.n}">Back to the paper</a>${p.n < PAPERS.length ? html`<a class="btn" href="${BASE}/midterms/${p.n + 1}">Practice Midterm ${p.n + 1} →</a>` : ''}`
    : html`<a class="btn" href="${BASE}/midterms/${p.n}/key">Mark it with the answer key →</a>`}</div>`);
  typeset(el);
  el.querySelector('[data-print]').addEventListener('click', () => window.print());
  return { title: `${isKey ? 'Answer key · ' : ''}${p.title} · Chemistry` };
}
