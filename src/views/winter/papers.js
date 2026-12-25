// The practice papers of one track (midterm or final) for a winter-term course.
import { html, render, fmtMarks, pct, fmtDate } from '../../lib/dom.js';
import * as store from '../../lib/store.js';
import { courseOf } from '../../lib/course.js';
import { modeLabel } from '../../lib/exam.js';
import { scopeMid, scopeFinal, NOT_OFFICIAL } from '../../components/winter-bits.js';

export default async function winterPapers({ el, route }) {
  const C = courseOf();
  const fin = route.track === 'final';
  el.className = `view ${fin ? 'track-final' : 'track-t2'}`;
  el.style.maxWidth = 'calc(58rem + 2 * var(--gutter))';
  const list = fin ? `${C.final}/finals` : `${C.mid}/midterms`;
  const papers = C.exams.filter((e) => e.track === (fin ? 'final' : 'mid'));
  const row = (e) => {
    const atts = store.attemptsFor(e.id);
    const live = atts.find((x) => x.status === 'in-progress');
    const done = atts.filter((x) => x.status === 'submitted' && x.summary);
    const last = done[0];
    let result = '';
    if (live) result = html`<p class="result"><strong>In progress:</strong> ${modeLabel(live.mode).toLowerCase()} started ${fmtDate(live.startedAt)}.</p>`;
    else if (last) result = html`<p class="result">Last: <span class="mono">${fmtMarks(last.summary.got)}/${last.summary.max}</span> (${pct(last.summary.got, last.summary.max)}%)</p>`;
    return html`<div class="exam-row">
      <div><h3><a href="${list}/${e.slug}">${e.title}</a></h3>
        <div class="meta"><span>${e.questions} questions</span><span>${e.marks} marks</span><span>${e.minutes} minutes suggested</span></div>
        <p class="result">${e.lede}</p>${result}</div>
      <div class="btn-row">${live ? html`<a class="btn" href="${list}/${e.slug}/attempt/${live.id}">Continue</a>` : html`<a class="btn ${last ? 'secondary' : ''}" href="${list}/${e.slug}">${last ? 'Open' : 'Start'}</a>`}
        <a class="btn quiet" href="${list}/${e.slug}/solutions">Solution key</a></div>
    </div>`;
  };
  render(el, html`
    ${fin ? scopeFinal() : scopeMid()}
    <header class="page-head">
      <span class="eyebrow">${C.code} · ${fin ? 'Practice final' : 'Practice midterm'}</span>
      <h1 class="page-title">${fin ? 'A cumulative practice final' : 'A practice midterm on the first half'}</h1>
      <p class="page-lede">${fin ? 'An original paper that draws on every topic in the course description.' : `An original paper on the first-half topics: ${C.midScope.toLowerCase()}.`} Write it timed, untimed or on paper; every final answer is checked, and each question has a worked solution. The length and the mix of question types are this site's own choice, not a copy of the real test.</p>
    </header>
    <section class="section"><div class="exam-list">${papers.map(row)}</div></section>
    <p class="w-source">${NOT_OFFICIAL}</p>`);
  return { title: fin ? `${C.code} practice final` : `${C.code} practice midterm` };
}
