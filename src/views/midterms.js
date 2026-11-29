// List of the five practice midterms with progress.
import { html, render, fmtMarks, pct, fmtDate } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { cat, courseOf } from '../lib/course.js';
import { modeLabel } from '../lib/exam.js';

export default async function midterms({ el }) {
  el.className = 'view';
  el.style.maxWidth = 'calc(58rem + 2 * var(--gutter))';
  const C = courseOf();
  const { EXAMS } = cat();
  const row = (e) => {
    const atts = store.attemptsFor(e.id);
    const live = atts.find((x) => x.status === 'in-progress');
    const done = atts.filter((x) => x.status === 'submitted' && x.summary);
    const best = done.reduce((b, x) => (!b || x.summary.got > b.summary.got ? x : b), null);
    const last = done[0];
    let result = '';
    if (live) result = html`<p class="result"><strong>In progress:</strong> ${modeLabel(live.mode).toLowerCase()} started ${fmtDate(live.startedAt)}.</p>`;
    else if (last) result = html`<p class="result">Last: <span class="mono">${fmtMarks(last.summary.got)}/${last.summary.max}</span> (${pct(last.summary.got, last.summary.max)}%)${done.length > 1 ? html` · best <span class="mono">${fmtMarks(best.summary.got)}/${best.summary.max}</span>` : ''}${last.summary.unmarked ? html` · <span class="muted">${last.summary.unmarked} parts unmarked</span>` : ''}</p>`;
    return html`<div class="exam-row">
      <div>
        <h3><a href="${C.mid}/midterms/${e.id}">${e.title}</a></h3>
        <div class="meta"><span>${e.basis}</span><span>${e.questions} questions</span><span>${e.marks} marks</span><span>${(e.minutes || 120) / 60} hours</span>${e.level === 'challenge' ? html`<span class="tag challenge">Challenge</span>` : ''}</div>
        ${result}
      </div>
      <div class="btn-row">${live
        ? html`<a class="btn" href="${C.mid}/midterms/${e.id}/attempt/${live.id}">Continue</a>`
        : html`<a class="btn ${last ? 'secondary' : ''}" href="${C.mid}/midterms/${e.id}">${last ? 'Open' : 'Start'}</a>`}</div>
    </div>`;
  };
  render(el, html`
    <header class="page-head">
      <span class="eyebrow">Practice midterms</span>
      <h1 class="page-title">${C.midtermsTitle}</h1>
      <p class="page-lede">${C.midtermsLede}</p>
    </header>
    <section class="section">
      <div class="section-head"><h2 class="section-title">Real-test difficulty</h2></div>
      <div class="exam-list">${EXAMS.filter((e) => e.level === 'standard').map(row)}</div>
    </section>
    <section class="section">
      <div class="section-head"><h2 class="section-title">Challenge</h2><span class="muted small">60–70% on these is a strong result</span></div>
      <div class="exam-list">${EXAMS.filter((e) => e.level === 'challenge').map(row)}</div>
    </section>`);
  return { title: 'Practice midterms' };
}
