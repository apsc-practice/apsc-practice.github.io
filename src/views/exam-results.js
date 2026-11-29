// Results and marking for a submitted attempt (timed, untimed or paper).
import { $, $$, html, raw, render, fetchJSON, loadingState, errorState, fmtMarks, pct, fmtDuration, fmtDate, statusBadge, debounce, ICON } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { examUrl, isAuto, answersFor, suggestion, summarize, modeLabel, gradeAll } from '../lib/exam.js';
import { typedAnswerHTML, answerTexHTML } from '../components/answers.js';
import { meters } from '../components/meters.js';
import { solutionHTML } from './exam-session.js';
import { renderMath } from '../lib/katex.js';
import { topicName, examPaths, COURSES } from '../lib/course.js';

export default async function examResults({ el, params }) {
  el.className = 'view';
  el.style.maxWidth = 'calc(60rem + 2 * var(--gutter))';
  const a = store.attempt(params.attempt);
  const P = examPaths(params.exam);
  const C = COURSES[P.course];
  if (!a || a.exam !== params.exam) {
    render(el, html`<h1 class="page-title">Results not found</h1><p class="page-lede">This attempt is not saved in this browser.</p>
      <p class="mt-m"><a class="btn" href="${P.base}">Go to the ${P.noun}</a></p>`);
    return { title: 'Results not found' };
  }
  render(el, loadingState('Loading results'));
  let data;
  try {
    data = await fetchJSON(examUrl(a.exam));
  } catch (err) {
    render(el, errorState(err));
    $('[data-action="retry"]', el)?.addEventListener('click', () => location.reload());
    return { title: 'Results' };
  }
  if (a.status !== 'submitted') {
    render(el, html`<h1 class="page-title">${data.title}</h1><div class="notice"><p>This attempt is still in progress.</p>
      <p><a class="btn small" href="${P.base}/attempt/${a.id}">Continue the attempt</a></p></div>`);
    return { title: data.title };
  }
  if (!a.checks || !Object.keys(a.checks).length) {
    store.update(() => { a.checks = gradeAll(data, a); });
  }

  const paper = a.mode === 'paper';
  const refreshSummary = () => {
    const s = summarize(data, a);
    store.saveSummary(a, s);
    return s;
  };
  let summary = refreshSummary();

  const headHTML = () => {
    const p = pct(summary.got, summary.max);
    const facts = [
      ['Mode', modeLabel(a.mode)],
      a.mode === 'timed' ? ['Time used', fmtDuration(a.timeUsedMs || 0) + (a.timeUp ? ' (time ran out)' : '')] : ['Submitted', fmtDate(a.submittedAt)],
      paper ? ['Parts to mark', String(summary.unmarked)] : ['Final answers correct', `${summary.autoCorrect} of ${summary.autoTotal}`],
    ];
    if (!paper) facts.push(['Parts still to mark', String(summary.unmarked)]);
    return html`<div class="score-big" aria-label="Score">${fmtMarks(summary.got)}<small>/ ${summary.max}</small></div>
      <div class="score-facts">${facts.map(([k, v]) => html`<div>${k}<b>${v}</b></div>`)}${p !== null ? html`<div>Percentage<b>${p}%</b></div>` : ''}</div>`;
  };

  render(el, html`
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="${P.list}">${P.listLabel}</a><span aria-hidden="true">/</span><a href="${P.base}">${data.title}</a><span aria-hidden="true">/</span><span>Results</span></nav>
    <header class="page-head">
      <span class="eyebrow">${modeLabel(a.mode)} · ${fmtDate(a.startedAt)}</span>
      <h1 class="page-title">${data.title}: results</h1>
    </header>
    <div class="score-head" id="score-head">${headHTML()}</div>
    <div class="share-row">
      <span>Studying with friends? Send them this ${P.noun}.</span>
      <button class="btn small secondary" type="button" data-share data-share-path="${P.base}" data-share-title="${data.title} · ${C.code} Study Lab" data-share-text="Try ${data.title} for the ${C.code} ${P.kind === 'midterm' ? C.midLabel : 'final'}. It's free, and the answers are checked automatically.">${raw(ICON.share)}Share</button>
    </div>
    <div class="notice">
      ${paper
        ? html`<p>Mark your paper attempt question by question. Each question shows the worked solution and the marking scheme. Enter the marks you would get for each part.</p>`
        : html`<p>Parts with a final answer that could be checked automatically have a suggested mark. Adjust every mark using the marking scheme: method marks still count when the final answer is wrong, and a correct answer without supporting work can earn nothing on the real test.</p>`}
    </div>

    <section class="section">
      <div class="section-head"><h2 class="section-title">Questions</h2><span class="muted small">Select a question to jump to its marking</span></div>
      <div class="table-wrap"><table class="data-table" id="q-table"></table></div>
    </section>

    <section class="section" id="topics-section">
      <div class="section-head"><h2 class="section-title">By topic</h2><span class="muted small">From the parts you have marked</span></div>
      <div id="topic-meters"></div>
    </section>

    <div id="questions"></div>

    <section class="section">
      <div class="btn-row">
        <a class="btn" href="${P.review}">Review your mistakes</a>
        <a class="btn secondary" href="${P.base}">Try ${data.title} again</a>
        <a class="btn quiet" href="${P.list}">${P.kind === 'midterm' ? 'All midterms' : P.kind === 'final' ? 'All practice finals' : 'Final exam dashboard'}</a>
      </div>
    </section>`);

  const qTable = () => {
    $('#q-table', el).innerHTML = html`<thead><tr><th>Question</th><th>Topics</th><th class="num">Marks</th></tr></thead>
      <tbody>${data.questions.map((q) => {
        const pq = summary.perQ[q.n];
        return html`<tr><td><a class="row-title" href="#q${q.n}">Question ${q.n}</a><span class="sub">${q.title}</span></td>
          <td class="small">${q.topics.map(topicName).join(', ')}</td>
          <td class="num score-cell">${fmtMarks(pq.got)} / ${pq.max}${pq.unmarked ? html`<span class="sub">${pq.unmarked} to mark</span>` : ''}</td></tr>`;
      })}</tbody>`.s;
  };
  const topicMeters = () => {
    const rows = Object.entries(summary.topics).map(([k, [got, max]]) => ({ key: k, label: topicName(k), got, max }));
    $('#topic-meters', el).innerHTML = rows.length ? meters(rows) : '<p class="empty">Enter some marks to see your topic breakdown.</p>';
  };

  const qWrap = $('#questions', el);
  qWrap.innerHTML = data.questions.map((q) => questionBlock(q)).join('');

  function questionBlock(q) {
    const rows = q.parts.map((p) => {
      const sug = paper ? null : suggestion(a, q, p);
      const mark = store.partMark(a, q.n, p.id, sug);
      const st = a.checks?.[q.n]?.[p.id] || 'self';
      const vals = answersFor(a, q.n, p.id);
      const note = a.notes?.[q.n]?.[p.id];
      let yours;
      if (paper) yours = '<span class="muted">On paper</span>';
      else if (isAuto(p)) yours = p.fields.map((f, i) => `${f.label ? `<span class="muted small">${f.label}</span> ` : ''}${typedAnswerHTML(f, vals[i])}`).join('<br>');
      else yours = note ? `<span style="white-space:pre-wrap">${note.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span>` : '<span class="muted">On paper</span>';
      const check = paper ? '' : statusBadge(isAuto(p) ? st : 'self', isAuto(p) ? undefined : 'Mark yourself').s;
      return `<tr>
        <td class="nowrap"><strong>${p.id === 'whole' ? 'All' : p.label}</strong></td>
        <td class="yours">${yours}</td>
        ${paper ? '' : `<td>${check}</td>`}
        <td>${p.answerTex ? answerTexHTML(p) : '<span class="muted small">See solution</span>'}</td>
        <td class="mark-cell"><input class="mark-input" type="number" inputmode="decimal" min="0" max="${p.marks}" step="0.5" value="${mark === null ? '' : mark}"
            data-q="${q.n}" data-p="${p.id}" aria-label="Marks for question ${q.n} ${p.label}"><span class="of">/ ${p.marks}</span>
          ${sug !== null ? `<span class="mark-suggest">suggested ${fmtMarks(sug)}</span>` : ''}</td>
      </tr>`;
    }).join('');
    const lostAny = q.parts.some((p) => {
      const m = store.partMark(a, q.n, p.id, paper ? null : suggestion(a, q, p));
      return m === null || m < p.marks;
    });
    return `<section class="result-q" id="q${q.n}">
      <div class="question-head"><h2>Question ${q.n} <span class="muted" style="font-weight:400">· ${q.title}</span></h2><span class="qmeta" data-qscore="${q.n}"></span></div>
      <details class="disclosure"><summary>Read the question again</summary><div class="reading">${q.statement}</div></details>
      <div class="table-wrap"><table class="mark-table"><thead><tr><th>Part</th><th>${paper ? 'Your work' : 'Your answer'}</th>${paper ? '' : '<th>Check</th>'}<th>Answer</th><th>Mark</th></tr></thead><tbody>${rows}</tbody></table></div>
      <details class="disclosure" ${lostAny ? 'open' : ''}><summary>Worked solution and marking scheme</summary>${solutionHTML(q)}</details>
    </section>`;
  }

  const updateQScores = () => {
    for (const q of data.questions) {
      const pq = summary.perQ[q.n];
      const elq = $(`[data-qscore="${q.n}"]`, el);
      if (elq) elq.textContent = `${fmtMarks(pq.got)} / ${pq.max}${pq.unmarked ? ` · ${pq.unmarked} to mark` : ''}`;
    }
  };

  const recompute = debounce(() => {
    summary = refreshSummary();
    $('#score-head', el).innerHTML = headHTML().s;
    qTable();
    topicMeters();
    updateQScores();
  }, 150);

  $$('.mark-input', el).forEach((inp) => {
    inp.addEventListener('change', () => {
      const q = Number(inp.dataset.q);
      const p = inp.dataset.p;
      const max = Number(inp.max);
      let v = inp.value === '' ? null : Math.round(Number(inp.value) * 2) / 2;
      if (v !== null) v = Math.max(0, Math.min(max, v));
      if (v !== null && String(v) !== inp.value) inp.value = String(v);
      store.update(() => {
        a.marks[q] = a.marks[q] || {};
        if (v === null) delete a.marks[q][p];
        else a.marks[q][p] = v;
      });
      recompute();
    });
  });

  qTable();
  topicMeters();
  updateQScores();
  renderMath(el);
  return { title: `${data.title} results` };
}
