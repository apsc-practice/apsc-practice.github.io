// The full worked solutions for one midterm, readable without an attempt.
import { $, html, raw, render, fetchJSON, loadingState, errorState, ICON } from '../lib/dom.js';
import { examUrl } from '../lib/exam.js';
import { solutionHTML } from './exam-session.js';
import { reportLink } from '../lib/feedback.js';
import { renderMath, tex } from '../lib/katex.js';
import { topicName, examPaths } from '../lib/course.js';

export default async function examSolutions({ el, params, navigate }) {
  el.className = 'view read';
  const P = examPaths(params.exam);
  render(el, loadingState('Loading the solutions'));
  let data;
  try {
    data = await fetchJSON(examUrl(params.exam));
  } catch (err) {
    render(el, errorState(err));
    $('[data-action="retry"]', el)?.addEventListener('click', () => navigate(location.pathname, { replace: true }));
    return { title: 'Solutions' };
  }
  const glance = data.questions.map((q) => {
    const bits = q.parts.filter((p) => p.answerTex).map((p) => `<div class="glance-line"><span class="glance-label">${p.id === 'whole' ? '' : p.label}</span><span class="glance-math">${tex(p.answerTex)}</span></div>`);
    return `<tr><td class="nowrap"><a href="#q${q.n}">Q${q.n}</a></td><td>${bits.join('') || '<span class="muted small">See the worked solution</span>'}</td></tr>`;
  }).join('');
  render(el, html`
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="${P.list}">${P.listLabel}</a><span aria-hidden="true">/</span><a href="${P.base}">${data.title}</a><span aria-hidden="true">/</span><span>Solutions</span></nav>
    <header class="page-head">
      <span class="eyebrow">Solution key</span>
      <h1 class="page-title">${data.title}: worked solutions</h1>
      <p class="page-lede">Full solutions with the marking scheme, a verification step and the common traps for every question. Try the test first: reading solutions feels like understanding, but only an attempt from a blank page shows what you can do.</p>
      <div class="btn-row mt-m">${data.keyPdf ? html`<a class="btn secondary" href="${data.keyPdf}" download>${raw(ICON.download)}<span>Solution key (PDF)</span></a>` : ''}
        <a class="btn ${data.keyPdf ? 'quiet' : 'secondary'}" href="${P.base}">Take the ${P.kind === 'midterm' ? 'test' : 'paper'} instead</a></div>
    </header>
    <section class="section">
      <div class="section-head"><h2 class="section-title">Answers at a glance</h2></div>
      <div class="table-wrap"><table class="data-table">${raw(glance)}</table></div>
    </section>
    ${data.questions.map((q) => html`<section class="result-q section" id="q${q.n}">
      <div class="question-head"><h2>Question ${q.n} <span class="muted" style="font-weight:400">· ${q.title}</span></h2><span class="qmeta">${q.marks} marks${q.topics.length ? ` · ${q.topics.map(topicName).join(', ')}` : ''}</span></div>
      <div class="reading">${raw(q.statement)}</div>
      ${raw(solutionHTML(q))}
      <p class="report-line">${reportLink(`${data.title}, question ${q.n}`, 'Report a mistake in this question')}</p>
    </section>`)}`);
  renderMath(el);
  return { title: `${data.title} solutions` };
}
