// One practice problem: answer entry with preview, checking, hint and solution.
import { $, html, raw, render, fetchJSON, loadingState, errorState, statusBadge } from '../lib/dom.js';
import { reportLink } from '../lib/feedback.js';
import * as store from '../lib/store.js';
import { partBlock, wireAnswers, readPart, showResults, SYNTAX_HELP } from '../components/answers.js';
import { renderMath } from '../lib/katex.js';
import { checkPart } from '../math/check.js';
import { courseOf, practiceBank, bankTopics, finalBankOf } from '../lib/course.js';
import * as calcFinal from '../components/final-bits.js';
import * as physBits from '../components/physics-bits.js';
import * as winterBits from '../components/winter-bits.js';

const LEVEL = { 1: 'Warm-up', 2: 'Standard', 3: 'Test level' };
const VERDICT = {
  correct: 'Correct. Read the solution to compare your method.',
  'missing-c': 'Right antiderivative, but the + C is missing. On a test that costs half a mark.',
  incorrect: 'Not correct yet. Try the hint, or check each step.',
  invalid: 'Part of the answer could not be read. Check the preview under the box.',
  blank: 'Enter an answer first.',
};

export default async function problem({ el, params, navigate }) {
  el.className = 'view';
  el.style.maxWidth = 'calc(48rem + 2 * var(--gutter))';
  const C = courseOf();
  const B = practiceBank();
  const isFinal = B.scope === 'final';
  const { scopeFinal } = C.winter ? winterBits : C.id === 'physics' ? physBits : calcFinal;
  if (isFinal) el.className = 'view track-final';
  render(el, loadingState('Loading the problem'));
  let bank;
  try {
    bank = await fetchJSON(B.url);
  } catch (err) {
    render(el, errorState(err));
    $('[data-action="retry"]', el)?.addEventListener('click', () => navigate(location.pathname, { replace: true }));
    return { title: 'Practice problem' };
  }
  const idx = bank.problems.findIndex((p) => p.id === params.id);
  if (idx < 0) {
    // The problem may live on the course's other track: some physics problems moved from the
    // Midterm 2 list to the final-exam list, and old links still point at /midterm2/practice.
    const other = isFinal ? { url: C.problemsUrl, base: `${C.mid}/practice` } : finalBankOf(C);
    try {
      const ob = await fetchJSON(other.url);
      if (ob.problems.some((p) => p.id === params.id)) {
        navigate(`${other.base}/${params.id}`, { replace: true });
        return { title: 'Practice problem' };
      }
    } catch (e) { /* fall through to "not found" */ }
    render(el, html`<h1 class="page-title">Problem not found</h1><p><a href="${B.base}">All practice problems</a></p>`);
    return { title: 'Problem not found' };
  }
  const p = bank.problems[idx];
  const { name: topicName } = bankTopics(bank);
  const sameTopic = bank.problems.filter((x) => x.topic === p.topic);
  const k = sameTopic.indexOf(p);
  const next = sameTopic[k + 1] || bank.problems[idx + 1];
  const prev = sameTopic[k - 1];
  const rec = store.get().problems[p.id];
  const part = { id: 'whole', label: 'Answer', fields: p.fields, prompt: '', answerTex: p.answerTex, marks: 0 };

  render(el, html`
    ${isFinal ? scopeFinal() : C.winter ? winterBits.scopeMid() : ''}
    <nav class="breadcrumb" aria-label="Breadcrumb">${isFinal ? html`<a href="${C.final}">Final exam</a><span aria-hidden="true">/</span>` : ''}<a href="${B.base}">Practice problems</a><span aria-hidden="true">/</span><a href="${B.base}?topic=${p.topic}">${topicName(p.topic)}</a></nav>
    <header class="page-head"><span class="eyebrow">${topicName(p.topic)} · ${LEVEL[p.difficulty] || ''}</span><h1 class="page-title">${p.title}</h1>
      ${rec?.solved ? html`<p>${statusBadge('correct', 'You have solved this one')}</p>` : ''}</header>
    <div class="problem-view">
      <article class="question-sheet"><div class="reading">${raw(p.prompt)}</div></article>
      <div class="panel panel-pad">
        <div class="answer-sheet" id="sheet">${partBlock(part, { values: rec?.lastInputs || [], showMarks: false, key: p.id })}</div>
        <div class="btn-row mt-s"><button class="btn" type="button" id="check">Check</button>
          <button class="btn quiet" type="button" id="hint-btn" aria-expanded="false" aria-controls="hint">Hint</button>
          <button class="btn quiet" type="button" id="sol-btn" aria-expanded="false" aria-controls="solution">Show solution</button></div>
        <div class="feedback" id="feedback" aria-live="polite"></div>
        <div class="mt-m">${SYNTAX_HELP}</div>
        <p class="report-line">${reportLink(`Practice problem: ${p.title}`, 'Report a mistake in this problem')}</p>
      </div>
      <div class="callout insight mt-m" id="hint" hidden><span class="callout-title">Hint</span><div class="reading">${raw(p.hint)}</div></div>
      <div class="callout solution" id="solution" hidden><span class="callout-title">Worked solution</span><div class="reading">${raw(p.solution)}</div>
        <p class="mt-s small">Answer: ${raw(`\\(${p.answerTex}\\)`)}</p></div>
      <div class="q-footer mt-l">${prev ? html`<a class="btn secondary small" href="${B.base}/${prev.id}">Previous: ${prev.title}</a>` : html`<a class="btn secondary small" href="${B.base}">All problems</a>`}
        ${next ? html`<a class="btn small" href="${B.base}/${next.id}">Next: ${next.title}</a>` : ''}</div>
    </div>`);

  const sheet = $('#sheet', el);
  wireAnswers(sheet, {});
  $('#check', el).addEventListener('click', () => {
    const partEl = $('.answer-part', sheet);
    const inputs = readPart(partEl);
    const r = checkPart(part, inputs);
    showResults(partEl, part, r, { reveal: false });
    if (r.status !== 'blank') store.recordProblem(p.id, { status: r.status, inputs });
    $('#feedback', el).innerHTML = `<div class="notice ${r.status === 'correct' ? 'good' : r.status === 'missing-c' ? 'warn' : 'bad'}"><p>${statusBadge(r.status === 'correct' ? 'correct' : r.status === 'missing-c' ? 'missing-c' : r.status === 'blank' ? 'blank' : 'incorrect', VERDICT[r.status]).s}</p></div>`;
    if (r.status === 'correct') store.resolve(`prob:${p.id}`);
    renderMath(el);
  });
  const toggle = (btnId, boxId, onOpen) => {
    const btn = $(`#${btnId}`, el);
    btn.addEventListener('click', () => {
      const box = $(`#${boxId}`, el);
      const open = box.hidden;
      box.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      if (open && onOpen) onOpen();
    });
  };
  toggle('hint-btn', 'hint');
  toggle('sol-btn', 'solution', () => store.recordProblem(p.id, { sawSolution: true }));
  renderMath(el);
  return { title: p.title };
}
