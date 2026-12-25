// One practice midterm: how to take it, its structure, downloads and past attempts.
import { $, $$, html, raw, render, fetchJSON, loadingState, errorState, fmtMarks, pct, fmtDate, ICON } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { examUrl, modeLabel } from '../lib/exam.js';
import { examMeta, examPaths, COURSES } from '../lib/course.js';

export default async function examOverview({ el, params, navigate }) {
  el.className = 'view';
  el.style.maxWidth = 'calc(56rem + 2 * var(--gutter))';
  const meta = examMeta(params.exam);
  const P = examPaths(params.exam);
  const C = COURSES[P.course];
  const dur = (min) => (min >= 60 ? `${min / 60 === 1 ? 'One hour' : min % 60 === 0 ? `${min / 60 === 2 ? 'Two' : min / 60 === 3 ? 'Three' : min / 60} hours` : `${(min / 60).toFixed(1)} hours`}` : `${min} minutes`);
  render(el, loadingState('Loading the midterm'));
  let data;
  try {
    data = await fetchJSON(examUrl(params.exam));
  } catch (err) {
    render(el, errorState(err));
    $('[data-action="retry"]', el)?.addEventListener('click', () => navigate(location.pathname, { replace: true }));
    return { title: meta.title };
  }

  const draw = () => {
    const atts = store.attemptsFor(data.id);
    const live = atts.find((a) => a.status === 'in-progress');
    render(el, html`
      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="${P.list}">${P.listLabel}</a><span aria-hidden="true">/</span><span>${data.title}</span></nav>
      <header class="page-head">
        <span class="eyebrow">${data.level === 'challenge' ? 'Challenge' : data.levelLabel || 'Real-test difficulty'} · ${meta.basis}</span>
        <h1 class="page-title">${data.title}</h1>
        <p class="page-lede">${data.questions.length} questions · ${data.totalMarks} marks · ${dur(data.minutes || 120).toLowerCase()}. ${C.aids} Show all your work and include units.</p>
      </header>

      ${live ? html`<div class="resume"><div><span class="label">You have an attempt in progress</span><div class="meta">${modeLabel(live.mode)} · started ${fmtDate(live.startedAt)}${live.mode === 'timed' && live.runningSince ? ' · the clock is running' : ''}</div></div>
        <div class="btn-row"><a class="btn" href="${P.base}/attempt/${live.id}">Continue</a><button class="btn quiet small" type="button" data-discard="${live.id}">Discard it</button></div></div>` : ''}

      <section class="section">
        <div class="section-head"><h2 class="section-title">Choose how to take it</h2></div>
        <div class="start-options">
          <div class="start-option"><h3>Timed exam</h3><p>${dur(data.minutes || 120)} on a running clock, as on test day. Final answers are checked when you submit, then you mark your work against the scheme.</p>
            <button class="btn" type="button" data-start="timed" ${live ? raw('disabled title="Finish or discard the attempt in progress first"') : ''}>Start timed exam</button></div>
          <div class="start-option"><h3>Untimed practice</h3><p>No clock. Check each question as you go and open its worked solution when you are stuck.</p>
            <button class="btn secondary" type="button" data-start="untimed" ${live ? raw('disabled title="Finish or discard the attempt in progress first"') : ''}>Start practice</button></div>
          <div class="start-option"><h3>Written on paper</h3><p>${data.pdf ? 'Printed the PDF and wrote it by hand?' : 'Wrote it by hand from the screen?'} Mark it here, part by part, with the worked solutions and marking scheme beside you.</p>
            <button class="btn secondary" type="button" data-start="paper">Mark a paper attempt</button></div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2 class="section-title">Structure</h2><span class="muted small">Topics are shown after you submit, as on the real test</span></div>
        <ol class="q-outline">${data.questions.map((q) => html`<li><span class="qn">Q${q.n}</span><span>${q.parts.length === 1 && q.parts[0].id === 'whole' ? 'One part' : `${q.parts.length} parts`}</span><span class="qm">${q.marks} marks</span></li>`)}</ol>
      </section>

      <section class="section">
        <div class="section-head"><h2 class="section-title">Print and solutions</h2></div>
        <div class="btn-row">
          ${data.pdf ? html`<a class="btn secondary" href="${data.pdf}" download>${raw(ICON.download)}<span>Printable test (PDF)</span></a>` : ''}
          ${data.keyPdf ? html`<a class="btn secondary" href="${data.keyPdf}" download>${raw(ICON.download)}<span>Solution key (PDF)</span></a>` : ''}
          <a class="btn ${data.pdf ? 'quiet' : 'secondary'}" href="${P.base}/solutions">Read the solutions here</a>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2 class="section-title">Your attempts</h2></div>
        ${atts.length ? html`<div class="table-wrap"><table class="data-table"><thead><tr><th>Started</th><th>Mode</th><th>Status</th><th class="num">Score</th><th></th></tr></thead><tbody>
          ${atts.map((a) => html`<tr><td>${fmtDate(a.startedAt)}</td><td>${modeLabel(a.mode)}</td>
            <td>${a.status === 'submitted' ? (a.summary && a.summary.unmarked ? `${a.summary.unmarked} parts to mark` : 'Marked') : 'In progress'}</td>
            <td class="num score-cell">${a.summary ? html`${fmtMarks(a.summary.got)} / ${a.summary.max}<span class="pct">${pct(a.summary.got, a.summary.max)}%</span>` : '—'}</td>
            <td class="num"><a href="${P.base}/${a.status === 'submitted' ? 'results' : 'attempt'}/${a.id}">${a.status === 'submitted' ? 'Results' : 'Continue'}</a>
              <button class="btn quiet small" type="button" data-delete="${a.id}" aria-label="Delete this attempt">Delete</button></td></tr>`)}
          </tbody></table></div>`
        : html`<p class="empty">No attempts yet. Your attempts and marks are saved in this browser.</p>`}
      </section>`);

    $$('[data-start]', el).forEach((b) => b.addEventListener('click', () => {
      const mode = b.dataset.start;
      const a = store.newAttempt(data.id, mode, data.minutes || 120);
      navigate(`${P.base}/${mode === 'paper' ? 'results' : 'attempt'}/${a.id}`);
    }));
    $$('[data-discard], [data-delete]', el).forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.discard || b.dataset.delete;
      const sure = b.dataset.armed === '1';
      if (!sure) {
        b.dataset.armed = '1';
        b.textContent = 'Click again to delete';
        setTimeout(() => { if (b.isConnected) { b.dataset.armed = ''; b.textContent = b.dataset.discard ? 'Discard it' : 'Delete'; } }, 4000);
        return;
      }
      store.deleteAttempt(id);
      draw();
    }));
  };
  draw();
  return { title: data.title };
}
