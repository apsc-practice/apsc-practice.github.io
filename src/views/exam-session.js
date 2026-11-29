// Taking a practice midterm: timer, question navigation, answer entry,
// optional per-question checking (untimed mode) and submission.
import { $, $$, html, raw, render, fetchJSON, loadingState, errorState, fmtClock, toast, ICON, statusBadge } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { examUrl, isAuto, answersFor, questionState, countAnswered, gradeAll, summarize, modeLabel } from '../lib/exam.js';
import { partBlock, wireAnswers, readPart, showResults, SYNTAX_HELP } from '../components/answers.js';
import { renderMath } from '../lib/katex.js';
import { checkPart } from '../math/check.js';
import { examPaths } from '../lib/course.js';

export default async function examSession({ el, params, navigate }) {
  el.className = 'view wide';
  const a = store.attempt(params.attempt);
  if (!a || a.exam !== params.exam) {
    render(el, html`<h1 class="page-title">Attempt not found</h1>
      <p class="page-lede">This attempt is not saved in this browser. Attempts are stored per browser and device.</p>
      <p class="mt-m"><a class="btn" href="${examPaths(params.exam).base}">Go to the ${examPaths(params.exam).noun}</a></p>`);
    return { title: 'Attempt not found' };
  }
  if (a.status === 'submitted') {
    navigate(`${examPaths(a.exam).base}/results/${a.id}`, { replace: true });
    return {};
  }

  render(el, loadingState('Loading the midterm'));
  let data;
  const load = async () => {
    try {
      data = await fetchJSON(examUrl(a.exam));
    } catch (err) {
      render(el, errorState(err));
      $('[data-action="retry"]', el)?.addEventListener('click', () => load().then((ok) => ok && start()));
      return false;
    }
    return true;
  };
  if (!(await load())) return { title: 'Practice midterm' };

  const timed = a.mode === 'timed';
  let tick = null;
  let warned = false;
  let disposed = false;

  function start() {
    const total = data.questions.length;
    if (!a.current || a.current > total) a.current = 1;
    render(el, html`
      <div class="exam-bar">
        <div class="title">${data.title}<small>${modeLabel(a.mode)}${timed ? ' · checked when you submit' : ' · check each question as you go'} · saved automatically</small></div>
        <span class="spacer"></span>
        ${timed ? html`<span class="clock" id="clock" role="timer" aria-label="Time remaining">--:--:--</span>
          <button class="btn small secondary" type="button" id="pause">${raw(ICON.pause)}<span>Pause</span></button>` : ''}
        <button class="btn small" type="button" id="finish">${timed ? 'Submit exam' : 'Finish and see results'}</button>
      </div>
      <div class="visually-hidden" aria-live="assertive" id="announce"></div>
      <nav class="qnav" aria-label="Questions" id="qnav"></nav>
      <div class="qnav-legend" aria-hidden="true"><span class="l-answered">answered</span><span class="l-flagged">flagged for review</span></div>
      <div id="paused" class="notice" hidden><p><strong>Paused.</strong> The questions are hidden while the clock is stopped.</p><p><button class="btn small" type="button" id="resume">Resume</button></p></div>
      <div class="exam-layout" id="layout">
        <article class="question-sheet" id="sheet" aria-live="polite"></article>
        <aside class="answer-col panel" aria-label="Answers"><div class="panel-pad" id="answers"></div></aside>
      </div>
      <section class="submit-panel" id="submit-panel" hidden></section>`);

    $('#finish', el).addEventListener('click', showSubmitPanel);
    if (timed) {
      $('#pause', el).addEventListener('click', togglePause);
      $('#resume', el).addEventListener('click', togglePause);
      updatePausedUI();
      tick = setInterval(updateClock, 250);
      updateClock();
    }
    drawNav();
    showQuestion(a.current);
  }

  // ------------------------------------------------------------ timer
  function updateClock() {
    if (disposed) return;
    const left = store.remainingMs(a);
    const clock = $('#clock', el);
    if (!clock) return;
    clock.textContent = fmtClock(left);
    clock.classList.toggle('warn', left <= 10 * 60 * 1000 && left > 0);
    if (left <= 10 * 60 * 1000 && !warned && left > 0) {
      warned = true;
      $('#announce', el).textContent = 'Ten minutes left.';
      toast('10 minutes left. Check units, + C and your final sentences.');
    }
    if (left <= 0) {
      clearInterval(tick);
      submit(true);
    }
  }
  function togglePause() {
    if (a.runningSince) store.pauseTimer(a);
    else store.resumeTimer(a);
    updatePausedUI();
    updateClock();
  }
  function updatePausedUI() {
    const paused = !a.runningSince;
    $('#paused', el).hidden = !paused;
    $('#layout', el).hidden = paused;
    $('#qnav', el).hidden = paused;
    const pb = $('#pause', el);
    pb.innerHTML = paused ? `${ICON.play}<span>Resume</span>` : `${ICON.pause}<span>Pause</span>`;
  }

  // ------------------------------------------------------------ navigation
  function drawNav() {
    const nav = $('#qnav', el);
    nav.innerHTML = data.questions.map((q) => {
      const st = questionState(q, a);
      const cls = [st === 'answered' ? 'answered' : st === 'partial' ? 'partial' : '', a.flags?.[q.n] ? 'flagged' : ''].join(' ');
      return `<button type="button" class="${cls}" data-q="${q.n}" ${q.n === a.current ? 'aria-current="step"' : ''} aria-label="Question ${q.n}${st === 'answered' ? ', answered' : st === 'partial' ? ', partly answered' : ''}${a.flags?.[q.n] ? ', flagged' : ''}">${q.n}</button>`;
    }).join('');
    $$('button', nav).forEach((b) => b.addEventListener('click', () => showQuestion(Number(b.dataset.q), true)));
  }

  function showQuestion(n, focus = false) {
    const q = data.questions.find((x) => x.n === n) || data.questions[0];
    store.update(() => { a.current = q.n; });
    const total = data.questions.length;
    render($('#sheet', el), html`
      <div class="question-head"><h2 id="qh" tabindex="-1">Question ${q.n}</h2><span class="qmeta">${q.marks} marks · ${q.n} of ${total}</span></div>
      <div class="reading">${raw(q.statement)}</div>
      <div id="inline-solution"></div>`);
    const notes = a.notes?.[q.n] || {};
    render($('#answers', el), html`
      <div class="answer-col-head"><h3>Your answers</h3>
        <button class="btn quiet small" type="button" id="flag" aria-pressed="${a.flags?.[q.n] ? 'true' : 'false'}">${raw(ICON.flag)}<span>${a.flags?.[q.n] ? 'Flagged' : 'Flag for review'}</span></button></div>
      <div class="answer-sheet">${q.parts.map((p) => partBlock(p, { values: answersFor(a, q.n, p.id), note: notes[p.id] || '', key: `q${q.n}` }))}</div>
      ${!timed && q.parts.some(isAuto) ? html`<div class="btn-row mt-s"><button class="btn secondary small" type="button" id="check">Check this question</button></div>` : ''}
      ${!timed ? html`<div class="btn-row mt-s"><button class="btn quiet small" type="button" id="show-sol">Show the worked solution</button></div>` : ''}
      <div class="q-footer">
        <button class="btn secondary small" type="button" id="prev" ${q.n === 1 ? raw('disabled') : ''}>${raw(ICON.arrowLeft)}<span>Previous</span></button>
        <button class="btn small" type="button" id="next">${q.n === total ? 'Review and submit' : 'Next question'}${raw(ICON.arrowRight)}</button>
      </div>
      <div class="mt-m">${SYNTAX_HELP}</div>`);

    const answersEl = $('#answers', el);
    wireAnswers(answersEl, {
      onChange(pid, idx, value) {
        store.update(() => {
          a.answers[q.n] = a.answers[q.n] || {};
          const arr = a.answers[q.n][pid] ? [...a.answers[q.n][pid]] : [];
          arr[idx] = value;
          a.answers[q.n][pid] = arr;
          if (a.checks?.[q.n]) delete a.checks[q.n][pid];
        });
        drawNav();
      },
      onNote(pid, text) {
        store.update(() => {
          a.notes = a.notes || {};
          a.notes[q.n] = a.notes[q.n] || {};
          a.notes[q.n][pid] = text;
        });
        drawNav();
      },
    });
    // in untimed mode, re-show earlier check results for this question
    if (!timed && a.checks?.[q.n]) {
      for (const p of q.parts.filter(isAuto)) {
        if (!a.checks[q.n][p.id]) continue;
        const partEl = $(`.answer-part[data-part="${p.id}"]`, answersEl);
        showResults(partEl, p, checkPart(p, answersFor(a, q.n, p.id)));
      }
    }

    $('#flag', answersEl).addEventListener('click', () => {
      store.update(() => { a.flags[q.n] = !a.flags[q.n]; });
      showQuestion(q.n);
      drawNav();
    });
    $('#prev', answersEl).addEventListener('click', () => showQuestion(q.n - 1, true));
    $('#next', answersEl).addEventListener('click', () => (q.n === total ? showSubmitPanel() : showQuestion(q.n + 1, true)));
    $('#check', answersEl)?.addEventListener('click', () => {
      store.update(() => {
        a.checks[q.n] = a.checks[q.n] || {};
        for (const p of q.parts.filter(isAuto)) {
          const partEl = $(`.answer-part[data-part="${p.id}"]`, answersEl);
          const r = checkPart(p, readPart(partEl));
          a.checks[q.n][p.id] = r.status;
          showResults(partEl, p, r);
        }
      }, { now: true });
      renderMath(answersEl);
    });
    $('#show-sol', answersEl)?.addEventListener('click', (e) => {
      const box = $('#inline-solution', el);
      if (box.innerHTML) { box.innerHTML = ''; e.currentTarget.textContent = 'Show the worked solution'; return; }
      box.innerHTML = solutionHTML(q);
      renderMath(box);
      e.currentTarget.textContent = 'Hide the worked solution';
      store.update(() => { a.sawSolution = a.sawSolution || {}; a.sawSolution[q.n] = true; });
    });

    drawNav();
    renderMath($('#sheet', el));
    renderMath(answersEl);
    $('#submit-panel', el).hidden = true;
    if (focus) {
      $('#qh', el)?.focus({ preventScroll: true });
      const top = $('#qnav', el).getBoundingClientRect().top + window.scrollY - 90;
      if (window.scrollY > top) window.scrollTo({ top, behavior: 'auto' });
    }
  }

  // ------------------------------------------------------------ submit
  function showSubmitPanel() {
    const c = countAnswered(data, a);
    const flagged = Object.entries(a.flags || {}).filter(([, v]) => v).map(([k]) => k);
    const panel = $('#submit-panel', el);
    render(panel, html`<div class="panel panel-pad">
      <h2 class="section-title">${timed ? 'Submit this exam?' : 'Finish this practice attempt?'}</h2>
      <p>You have answered <strong>${c.answered} of ${c.auto}</strong> parts that are checked automatically. ${c.self} part${c.self === 1 ? ' is' : 's are'} marked by you with the marking scheme on the results page.</p>
      ${flagged.length ? html`<p>Flagged for review: ${flagged.map((n) => `Question ${n}`).join(', ')}.</p>` : ''}
      ${c.answered < c.auto ? html`<p class="muted">Unanswered parts count as zero unless you award method marks yourself.</p>` : ''}
      <div class="btn-row mt-s"><button class="btn" type="button" id="confirm-submit">${timed ? 'Submit now' : 'See results'}</button>
      <button class="btn secondary" type="button" id="keep">Keep working</button></div></div>`);
    panel.hidden = false;
    $('#confirm-submit', panel).addEventListener('click', () => submit(false));
    $('#keep', panel).addEventListener('click', () => { panel.hidden = true; });
    panel.scrollIntoView({ block: 'center', behavior: 'smooth' });
    $('#confirm-submit', panel).focus({ preventScroll: true });
  }

  function submit(timeUp) {
    if (a.status === 'submitted') return;
    clearInterval(tick);
    if (timed && a.runningSince) store.pauseTimer(a);
    store.update((s) => {
      const checks = gradeAll(data, a);
      // keep checks the student already ran in untimed mode; grade the rest now
      a.checks = checks;
      a.status = 'submitted';
      a.submittedAt = Date.now();
      if (timed) a.timeUsedMs = Math.min(a.durationMs, a.elapsedMs);
      if (timeUp) a.timeUp = true;
      a.summary = summarize(data, a);
      void s;
    }, { now: true });
    toast(timeUp ? 'Time is up. Your answers were submitted.' : 'Submitted. Now mark the parts that need your judgement.');
    navigate(`${examPaths(a.exam).base}/results/${a.id}`, { replace: true });
  }

  start();
  return {
    title: `${data.title} · in progress`,
    cleanup() {
      disposed = true;
      clearInterval(tick);
      store.flush();
    },
  };
}

export function solutionHTML(q) {
  const block = (cls, title, body) => (body ? `<div class="callout ${cls}"><span class="callout-title">${title}</span><div class="reading">${body}</div></div>` : '');
  return block('solution', 'Worked solution', q.solution)
    + block('marking', 'Marking scheme', q.marking)
    + block('verify', 'Verification', q.verify)
    + block('insight', 'Key insight and common traps', q.insight);
}

export { statusBadge };
