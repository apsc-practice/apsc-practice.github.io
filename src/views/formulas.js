// Formula sheet: the study sheet as searchable HTML with KaTeX.
import { $, $$, html, raw, render, fetchJSON, loadingState, errorState, debounce, ICON } from '../lib/dom.js';
import { reportLink } from '../lib/feedback.js';
import { renderMath } from '../lib/katex.js';
import { courseOf } from '../lib/course.js';

export default async function formulas({ el, navigate }) {
  el.className = 'view';
  el.style.maxWidth = 'calc(64rem + 2 * var(--gutter))';
  const C = courseOf();
  render(el, loadingState('Loading the formula sheet'));
  let data;
  try {
    data = await fetchJSON(C.finalFormulasUrl && location.pathname.startsWith(C.final) ? C.finalFormulasUrl : C.formulasUrl);
  } catch (err) {
    render(el, errorState(err));
    $('[data-action="retry"]', el)?.addEventListener('click', () => navigate(location.pathname, { replace: true }));
    return { title: 'Formula sheet' };
  }
  render(el, html`
    <header class="page-head"><span class="eyebrow">Formula sheet</span><h1 class="page-title">${data.heading || 'Formulas, procedures and traps'}</h1>
      <p class="page-lede">${data.lede || 'Everything examinable on Midterm 2 on one page: the procedures, the antiderivative table, the over/under rules, how to choose a technique, and the traps that cost the most marks on past tests. No aids are allowed in the test, so learn it rather than bring it.'}</p>
      <div class="btn-row mt-m">${data.pdf ? html`<a class="btn secondary" href="${data.pdf}" download>${raw(ICON.download)}<span>${data.pdfLabel || 'Two-page PDF'}</span></a>` : ''}${reportLink('Formula sheet', 'Report a mistake on this sheet')}</div></header>
    <div class="formula-layout">
      <nav class="formula-toc" aria-label="Sections"><span class="eyebrow">Sections</span>
        <ol>${data.sections.map((s) => html`<li data-toc="${s.id}"><a href="#${s.id}"><span class="n">${s.num}</span><span>${raw(s.title)}</span></a></li>`)}</ol></nav>
      <div>
        <div class="formula-search" role="search">
          <label class="visually-hidden" for="fsearch">Search the formula sheet</label>
          <input class="text-input" id="fsearch" type="search" placeholder="${data.searchHint || 'Search: arctan, concave, cone, +C…'}" autocomplete="off">
          <span class="muted small" id="fcount" aria-live="polite"></span>
        </div>
        ${data.sections.map((s) => html`<section class="formula-section" id="${s.id}" data-sec>
          <h2><span class="n">${s.num}</span><span>${raw(s.title)}</span></h2>
          <div class="reading">${raw(s.html)}</div></section>`)}
        <p class="empty" id="fnone" hidden><strong>No matches.</strong>Try a shorter word, such as "parts" or "MID".</p>
      </div>
    </div>`);
  renderMath(el);

  // searchable units: list items, table rows, paragraphs, callouts, figures
  const sections = $$('[data-sec]', el).map((sec) => ({
    sec,
    title: sec.querySelector('h2').textContent.toLowerCase(),
    items: $$('.reading > p, .reading > ul > li, .reading > ol > li, .reading tbody > tr, .reading > .callout, .reading > .center, .reading > .fig, .reading > table, .reading > div > table', sec)
      .filter((n) => !n.querySelector('tbody')),
  }));
  const textOf = (n) => (n.textContent || '').toLowerCase();
  const input = $('#fsearch', el);
  const run = () => {
    const q = input.value.trim().toLowerCase();
    let shown = 0;
    for (const { sec, title, items } of sections) {
      if (!q) {
        sec.hidden = false;
        items.forEach((n) => { n.classList.remove('search-dim', 'hit'); });
        continue;
      }
      const words = q.split(/\s+/);
      const match = (t) => words.every((w) => t.includes(w));
      const titleHit = match(title);
      let any = titleHit;
      items.forEach((n) => {
        const hit = match(textOf(n));
        n.classList.toggle('hit', hit && !titleHit);
        n.classList.toggle('search-dim', !hit && !titleHit);
        if (hit) any = true;
      });
      // keep tables readable: show a table if any of its rows match
      $$('.reading table', sec).forEach((t) => {
        const rows = $$('tbody > tr', t);
        const visible = rows.some((r) => !r.classList.contains('search-dim'));
        t.closest('.center')?.classList.toggle('search-dim', !visible);
        if (visible) t.closest('.center')?.classList.remove('search-dim');
      });
      sec.hidden = !any;
      if (any) shown++;
    }
    $$('[data-toc]', el).forEach((li) => li.classList.toggle('dim', !!q && $(`#${li.dataset.toc}`, el).hidden));
    $('#fcount', el).textContent = q ? `${shown} section${shown === 1 ? '' : 's'} match` : '';
    $('#fnone', el).hidden = !q || shown > 0;
  };
  input.addEventListener('input', debounce(run, 120));
  const onKey = (e) => {
    if (e.key === '/' && document.activeElement !== input && !/input|textarea|select/i.test(document.activeElement?.tagName || '')) {
      e.preventDefault();
      input.focus();
    }
  };
  document.addEventListener('keydown', onKey);
  return { title: 'Formula sheet', cleanup: () => document.removeEventListener('keydown', onKey) };
}
