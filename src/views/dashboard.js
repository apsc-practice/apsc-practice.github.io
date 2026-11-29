// Dashboard: test countdown, the five midterms with progress, topic strength and what to review.
import { html, raw, render, fetchJSON, fmtMarks, pct, fmtDate, ICON } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { cat, courseOf } from '../lib/course.js';
import { FEEDBACK_ON } from '../lib/feedback.js';
import { meters } from '../components/meters.js';
import { modeLabel } from '../lib/exam.js';
import { problemsUrl } from './practice.js';

const DAY_FMT = new Intl.DateTimeFormat('en-CA', { month: 'short', day: 'numeric' });
const fmtDay = (t) => (t ? DAY_FMT.format(new Date(t)) : '');

// Progress on one midterm: the attempt in progress, the best and the latest submitted attempt.
function progress(e) {
  const atts = store.attemptsFor(e.id);
  const live = atts.find((a) => a.status === 'in-progress') || null;
  const done = atts.filter((a) => a.status === 'submitted' && a.summary)
    .sort((x, y) => (y.submittedAt || 0) - (x.submittedAt || 0));
  const best = done.reduce((b, a) => (!b || a.summary.got > b.summary.got ? a : b), null);
  return { live, done, best, last: done[0] || null };
}

function midtermItem(e, p, isNext, C) {
  const { live, done, best, last } = p;
  const M = `${C.mid}/midterms`;
  let status;
  if (best) {
    const percent = pct(best.summary.got, best.summary.max);
    const note = done.length > 1 ? `Best of ${done.length} · last ${fmtDay(last.submittedAt)}` : `Written ${fmtDay(last.submittedAt)}`;
    status = html`<div class="mid-score"><span class="mono">${fmtMarks(best.summary.got)}/${best.summary.max}</span><span class="pct">${percent}%</span></div>
      <div class="mid-bar" aria-hidden="true"><span style="width:${percent}%"></span></div>
      <div class="mid-note">${note}</div>
      ${live ? html`<div class="mid-note live">Attempt in progress</div>` : ''}
      ${!live && last.summary.unmarked ? html`<a class="mid-note" href="${M}/${e.id}/results/${last.id}">${last.summary.unmarked} part${last.summary.unmarked === 1 ? '' : 's'} to mark</a>` : ''}`;
  } else if (live) {
    status = html`<div class="mid-state live">In progress</div><div class="mid-note">${modeLabel(live.mode)} · started ${fmtDate(live.startedAt)}</div>`;
  } else {
    status = html`<div class="mid-state">Not started</div>`;
  }
  const action = live
    ? html`<a class="btn small" href="${M}/${e.id}/attempt/${live.id}">Continue</a>`
    : best
      ? html`<a class="btn small secondary" href="${M}/${e.id}">Retake</a>`
      : html`<a class="btn small ${isNext ? '' : 'secondary'}" href="${M}/${e.id}">Start</a>`;
  const basis = e.level === 'challenge' ? 'Challenge set' : e.basis.replace(/^Layout of the (\d{4}) Midterm 2$/, '$1 Midterm 2 layout');
  return html`<li class="mid-item${isNext ? ' next' : ''}">
    <div class="mid-main">
      <div class="mid-title-row"><a class="mid-title" href="${M}/${e.id}">${e.title}</a>${isNext ? html`<span class="tag next">Next up</span>` : ''}</div>
      <div class="mid-meta"><span>${basis}</span><span>${e.questions} questions</span><span>${e.marks} marks</span></div>
      <div class="mid-links"><a href="${M}/${e.id}/solutions">Solutions</a>${e.pdf ? html`<a href="${e.pdf}">PDF</a>` : ''}${last ? html`<a href="${M}/${e.id}/results/${last.id}">Latest results</a>` : ''}</div>
    </div>
    <div class="mid-status">${status}</div>
    <div class="mid-action">${action}</div>
  </li>`;
}

export default async function dashboard({ el }) {
  el.className = 'view';
  el.style.maxWidth = 'calc(68rem + 2 * var(--gutter))';
  const C = courseOf();
  const { TEST, EXAMS, TOPICS, TOPIC_ORDER, topicName, examMeta } = cat();
  const M = `${C.mid}/midterms`;
  let bank = null;
  try { bank = await fetchJSON(problemsUrl()); } catch (e) { bank = null; }

  const s = store.get();
  const ms = TEST.at - Date.now();
  const left = ms > 0 ? (() => {
    const d = Math.floor(ms / 864e5);
    const h = Math.floor((ms % 864e5) / 36e5);
    return d ? `${d} day${d === 1 ? '' : 's'}, ${h} hour${h === 1 ? '' : 's'} to go` : `${h} hour${h === 1 ? '' : 's'} to go`;
  })() : `${C.midLabel} has started or finished`;
  const live = store.inProgress().filter((a) => EXAMS.some((e) => e.id === a.exam))[0];

  // midterms, grouped by difficulty; the first one not yet written or started is "next up"
  const prog = Object.fromEntries(EXAMS.map((e) => [e.id, progress(e)]));
  const written = EXAMS.filter((e) => prog[e.id].done.length).length;
  const next = EXAMS.find((e) => !prog[e.id].done.length && !prog[e.id].live);
  const group = (title, note, level, cls = '') => html`<div class="mid-group">
    <div class="mid-group-head"><h3 class="mid-group-title ${cls}">${title}</h3><span class="muted small">${note}</span></div>
    <ul class="mid-list">${EXAMS.filter((e) => e.level === level).map((e) => midtermItem(e, prog[e.id], next && next.id === e.id, C))}</ul>
  </div>`;

  // topics from marked midterm parts
  const totals = store.topicTotals();
  const topicRows = TOPIC_ORDER.map((k) => ({ key: k, label: topicName(k), got: totals[k]?.got || 0, max: totals[k]?.max || 0, href: TOPICS[k].lab || `${C.mid}/practice?topic=${k}` }));
  const anyMarks = topicRows.some((r) => r.max > 0);

  // problems
  const solved = bank ? bank.problems.filter((p) => s.problems[p.id]?.solved).length : 0;
  const mist = store.mistakes(bank ? Object.fromEntries(bank.problems.map((p) => [p.id, p])) : {}).filter((m) => !m.resolved && (m.kind === 'exam' ? EXAMS.some((e) => e.id === m.exam) : bank && bank.problems.some((p) => p.id === m.id)));

  render(el, html`
    <header class="page-head page-head-split" style="margin-bottom:22px">
      <div><span class="scope t2"><i></i>${C.midLabel} · ${C.midScope}</span><h1 class="page-title">${C.midLabel} preparation</h1></div>
      <button class="btn small secondary" type="button" data-share>${raw(ICON.share)}Share with your study group</button>
    </header>
    <div class="test-banner"><span class="when">${TEST.label}</span><span class="left">${left}</span><span class="where">${C.id === 'physics' ? `Cumulative, focused on ${TEST.scope}: ${C.topicsLine}` : `Covers ${TEST.scope}: ${C.topicsLine}`}</span></div>

    ${live ? html`<div class="resume"><div><span class="label">Continue ${examMeta(live.exam).title}</span><div class="meta">${modeLabel(live.mode)} · started ${fmtDate(live.startedAt)}${live.mode === 'timed' && live.runningSince ? ' · the clock is running' : ''}</div></div>
      <a class="btn" href="${M}/${live.exam}/attempt/${live.id}">Continue</a></div>` : ''}

    <div class="dash-grid">
      <div>
        <section class="section">
          <div class="section-head"><h2 class="section-title">Practice midterms</h2><span class="muted small">${written} of ${EXAMS.length} written · <a href="${M}">All midterms</a></span></div>
          ${group('Real-test difficulty', C.id === 'physics' ? 'Same format and marks as the real Midterm 2 · 2 hours each' : 'Same format and marks as a past Midterm 2 · 2 hours each', 'standard')}
          ${group('Challenge', 'Harder than the real test. 60–70% is a strong result', 'challenge', 'challenge')}
        </section>
      </div>
      <div>
        <section class="section">
          <div class="section-head"><h2 class="section-title">Topic strength</h2><span class="muted small">From marked midterm parts</span></div>
          ${anyMarks ? raw(meters(topicRows)) : html`<div class="empty"><strong>No marks yet.</strong>Submit and mark a practice midterm to see which topics need work. Your latest attempt at each midterm counts.</div>`}
        </section>
        <section class="section">
          <div class="section-head"><h2 class="section-title">To review</h2>${mist.length ? html`<a class="small" href="${C.review}">All ${mist.length}</a>` : ''}</div>
          ${mist.length ? html`<ul class="mistake-mini">${mist.slice(0, 5).map((m) => html`<li><a href="${m.kind === 'exam' ? `${M}/${m.exam}/question/${m.q}` : `${C.mid}/practice/${m.id}`}">${m.kind === 'exam' ? `${examMeta(m.exam).title}, Q${m.q}${m.p === 'whole' ? '' : ` ${m.label}`}` : m.title}</a><span class="muted small">${m.topic ? topicName(m.topic) : ''}</span></li>`)}</ul>`
          : html`<p class="empty">Nothing to review yet. Mistakes from midterms and practice problems collect here.</p>`}
        </section>
        <section class="section">
          <div class="section-head"><h2 class="section-title">Practice</h2></div>
          <table class="data-table"><tbody>
            <tr><td><a class="row-title" href="${C.mid}/practice">Practice problems</a><span class="sub">Checked as you go, with hints and solutions</span></td><td class="num mono">${bank ? `${solved}/${bank.problems.length}` : '—'}</td></tr>
            ${C.drill ? html`<tr><td><a class="row-title" href="${C.mid}/practice/drill">Which technique? drill</a><span class="sub">24 integrals, pick the first move</span></td><td class="num mono">${s.drill.best !== null ? `best ${s.drill.best}/24` : '—'}</td></tr>` : ''}
            <tr><td><a class="row-title" href="${C.mid}/formulas">Formula sheet</a><span class="sub">${C.id === 'physics' ? 'The F26 sheet, annotated: when each line applies and its traps' : 'Searchable, with the trap table'}</span></td><td></td></tr>${C.id === 'physics' ? html`<tr><td><a class="row-title" href="${C.mid}/visualize">Visualizations</a><span class="sub">Vertical loop, energy chain, collision lab, centre of mass</span></td><td></td></tr>` : ''}
            <tr><td><a class="row-title" href="${C.final}">Final exam preparation</a><span class="sub">${C.finalRowSub}</span></td><td class="num"><span class="scope final mini" style="margin:0">Final</span></td></tr>
          </tbody></table>
        </section>
        ${FEEDBACK_ON ? html`<section class="section">
          <div class="section-head"><h2 class="section-title">Feedback</h2></div>
          <p class="small">Spotted a mistake in a question, hit a bug, or want something added? Tell me and I'll fix it.</p>
          <a class="btn small secondary" href="/feedback">Send feedback</a>
        </section>` : ''}
      </div>
    </div>`);
  return { title: `${C.midLabel} dashboard`, fullTitle: `${C.code} ${C.midLabel} practice midterms · First Year Engineering Study Lab` };
}
