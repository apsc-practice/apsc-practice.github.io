// Retry a single midterm question untimed (used from Review mistakes).
import { $, html, raw, render, fetchJSON, loadingState, errorState, toast } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { examUrl, isAuto } from '../lib/exam.js';
import { partBlock, wireAnswers, readPart, showResults, SYNTAX_HELP } from '../components/answers.js';
import { solutionHTML } from './exam-session.js';
import { renderMath } from '../lib/katex.js';
import { reportLink } from '../lib/feedback.js';
import { checkPart } from '../math/check.js';
import { topicName, examPaths } from '../lib/course.js';

export default async function questionPractice({ el, params, navigate }) {
  el.className = 'view';
  el.style.maxWidth = 'calc(60rem + 2 * var(--gutter))';
  const P = examPaths(params.exam);
  render(el, loadingState('Loading the question'));
  let data;
  try {
    data = await fetchJSON(examUrl(params.exam));
  } catch (err) {
    render(el, errorState(err));
    $('[data-action="retry"]', el)?.addEventListener('click', () => navigate(location.pathname, { replace: true }));
    return { title: 'Question' };
  }
  const n = Number(params.q);
  const q = data.questions.find((x) => x.n === n);
  if (!q) {
    render(el, html`<h1 class="page-title">No question ${n}</h1><p><a href="${P.base}">Back to ${data.title}</a></p>`);
    return { title: 'Question not found' };
  }
  const prev = data.questions.find((x) => x.n === n - 1);
  const next = data.questions.find((x) => x.n === n + 1);
  render(el, html`
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="${P.list}">${P.listLabel}</a><span aria-hidden="true">/</span><a href="${P.base}">${data.title}</a><span aria-hidden="true">/</span><span>Question ${n}</span></nav>
    <header class="page-head"><span class="eyebrow">Retry${q.topics.length ? ` · ${q.topics.map(topicName).join(', ')}` : ''}</span><h1 class="page-title">${data.title}, question ${n}</h1>
      <p class="page-lede">Work it from a blank page, then check. Correct answers clear the matching entries in Review mistakes.</p></header>
    <div class="exam-layout">
      <article class="question-sheet"><div class="question-head"><h2>Question ${n}</h2><span class="qmeta">${q.marks} marks</span></div>
        <div class="reading">${raw(q.statement)}</div><div id="sol"></div></article>
      <aside class="answer-col panel" aria-label="Answers"><div class="panel-pad">
        <div class="answer-col-head"><h3>Your answers</h3></div>
        <div class="answer-sheet" id="sheet">${q.parts.map((p) => partBlock(p, { key: `r${n}` }))}</div>
        <div class="btn-row mt-s">${q.parts.some(isAuto) ? html`<button class="btn" type="button" id="check">Check answers</button>` : ''}
          <button class="btn quiet" type="button" id="show">Show the worked solution</button></div>
        <div class="q-footer">${prev ? html`<a class="btn secondary small" href="${P.base}/question/${prev.n}">Question ${prev.n}</a>` : html`<span></span>`}
          ${next ? html`<a class="btn secondary small" href="${P.base}/question/${next.n}">Question ${next.n}</a>` : ''}</div>
        <div class="mt-m">${SYNTAX_HELP}</div>
        <p class="report-line">${reportLink(`${data.title}, question ${n}`, 'Report a mistake in this question')}</p>
      </div></aside>
    </div>`);
  const sheet = $('#sheet', el);
  wireAnswers(sheet, {});
  $('#check', el)?.addEventListener('click', () => {
    let fixed = 0;
    for (const p of q.parts.filter(isAuto)) {
      const partEl = $(`.answer-part[data-part="${p.id}"]`, sheet);
      const r = checkPart(p, readPart(partEl));
      showResults(partEl, p, r);
      const key = `${data.id}:${n}:${p.id}`;
      if (r.status === 'correct' && store.get().resolved[key] === undefined) {
        const open = store.mistakes().some((m) => m.key === key && !m.resolved);
        if (open) { store.resolve(key); fixed++; }
      }
    }
    renderMath(sheet);
    if (fixed) toast(`${fixed} mistake${fixed === 1 ? '' : 's'} cleared from your review list.`);
  });
  $('#show', el).addEventListener('click', (e) => {
    const box = $('#sol', el);
    if (box.innerHTML) { box.innerHTML = ''; e.currentTarget.textContent = 'Show the worked solution'; return; }
    box.innerHTML = solutionHTML(q);
    renderMath(box);
    e.currentTarget.textContent = 'Hide the worked solution';
  });
  renderMath(el);
  return { title: `${data.title} Q${n}` };
}
