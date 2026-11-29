// Final exam dashboard: papers with progress, the question template, the plan, topic
// meters, the score tracker and the exam-date field.
import { $, html, raw, render, fmtMarks, pct, ICON } from '../../lib/dom.js';
import { PAPERS, TEMPLATE, TEMPLATE_YEARS, PLAN, FINAL_TOPICS } from '../../data/final.js';
import { scopeFinal, finalTabs, finalTopicTotals, finalMeters, paperProgress, tracker, dateField, examDateInfo } from '../../components/final-bits.js';

function paperItem(p, pr, isNext) {
  let status;
  if (pr.complete) {
    const percent = pct(pr.got, pr.total);
    status = html`<div class="mid-score"><span class="mono">${fmtMarks(pr.got)}/${pr.total}</span><span class="pct">${percent}%</span></div><div class="mid-bar" aria-hidden="true"><span style="width:${percent}%"></span></div><div class="mid-note">Marked</div>`;
  } else if (pr.started) {
    status = html`<div class="mid-state live">${pr.n} of ${p.qs.length} marked</div><div class="mid-note"><a href="#tracker">Finish entering marks</a></div>`;
  } else status = html`<div class="mid-state">Not started</div>`;
  return html`<li class="mid-item${isNext ? ' next' : ''}">
    <div class="mid-main">
      <div class="mid-title-row"><a class="mid-title" href="${p.path}">${p.title}</a>${isNext ? html`<span class="tag next">${p.id === 'diag' ? 'Do this first' : 'Next up'}</span>` : ''}${p.level === 'challenge' ? html`<span class="tag challenge">Harder</span>` : ''}</div>
      <div class="mid-meta"><span>${p.basis.split(' · ')[0]}</span><span>${p.questions} questions</span><span>${p.marks} marks</span><span>${p.minutes >= 60 ? `${p.minutes / 60} hour${p.minutes > 60 ? 's' : ''}` : `${p.minutes} minutes`}</span></div>
      <div class="mid-links">${p.key ? html`<a href="${p.key}">Solution key</a>` : html`<a href="${p.path}">Key &amp; weakness map</a>`}<a href="${p.pdf}">PDF</a></div>
    </div>
    <div class="mid-status">${status}</div>
    <div class="mid-action">${pr.complete ? html`<a class="btn small secondary" href="${p.path}">Retake</a>` : html`<a class="btn small ${isNext ? '' : 'secondary'}" href="${p.path}">${pr.started ? 'Open' : 'Start'}</a>`}</div>
  </li>`;
}

export default async function finalDashboard({ el, query, navigate }) {
  el.className = 'view track-final';
  el.style.maxWidth = 'calc(68rem + 2 * var(--gutter))';
  const prog = Object.fromEntries(PAPERS.map((p) => [p.id, paperProgress(p)]));
  const next = PAPERS.find((p) => !prog[p.id].complete);
  const done = PAPERS.filter((p) => p.kind === 'final' && prog[p.id].complete).length;
  const date = examDateInfo();
  const today = new Date(); const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const planItems = PLAN.map((p) => {
    const now = iso >= p.from && iso <= p.to;
    let label = p.label;
    if (p.from === '2026-12-01' && date) label = `Dec 1 → ${date.when.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })}`;
    return html`<li class="${now ? 'now' : ''}"><span class="when">${label}${now ? html`<br><span class="small">now</span>` : ''}</span><div><span class="phase">${p.phase}</span>${raw(p.text)}<div class="links">${p.links.map((l) => html`<a href="${l[0]}">${l[1]}</a>`)}</div></div></li>`;
  });

  render(el, html`
    ${scopeFinal()}
    <header class="page-head page-head-split" style="margin-bottom:22px">
      <div><h1 class="page-title">Final exam preparation</h1></div>
      <button class="btn small secondary" type="button" data-share data-share-path="/calculus/final" data-share-title="APSC 171 final exam practice" data-share-text="Free practice finals, a diagnostic, study guide and labs for the APSC 171 final.">${raw(ICON.share)}Share with your study group</button>
    </header>
    <div class="test-banner" id="date">
      <span class="when">${date ? `Final exam · ${date.label}` : 'Final exam'}</span>
      <span class="left">${date ? (date.days > 0 ? `${date.days} day${date.days === 1 ? '' : 's'} to go` : date.days === 0 ? 'today' : 'done') : 'starts after Midterm 2'}</span>
      <span class="where">3 hours · 11 questions · 74–80 marks · Casio FX-991 only · built from the 2013–2024 ExamBank finals</span>
      <div id="dateField" style="flex-basis:100%"></div>
    </div>
    ${finalTabs('/calculus/final')}
    <div class="dash-grid">
      <div>
        <section class="section">
          <div class="section-head"><h2 class="section-title">Practice finals</h2><span class="muted small">${done} of 3 written · same 11-question order as every final since 2022</span></div>
          <ul class="mid-list">${PAPERS.map((p) => paperItem(p, prog[p.id], next && next.id === p.id))}</ul>
          <p class="small muted" style="margin-top:12px">Write each one on paper with your Casio 991 and the key closed. Mark it strictly with its solution key (on the real final, “correct final answers with incorrect support may be given no credit”), then type the marks into the tracker below.</p>
        </section>
        <section class="section">
          <div class="section-head"><h2 class="section-title">What the final looks like</h2><a class="small" href="/calculus/final/anatomy">Full exam anatomy</a></div>
          <div class="table-wrap"><table class="data-table anat"><thead><tr><th>Q</th><th>Topic</th>${TEMPLATE_YEARS.map((y) => html`<th class="num">${y}</th>`)}</tr></thead>
          <tbody>${TEMPLATE.map((r) => html`<tr title="${r[2]}"><td class="mono">${r[0].slice(1)}</td><td>${r[1]}${r[4] ? html`<span class="scope t2 mini">Midterm 2</span>` : ''}${(r[0] === 'Q1' || r[0] === 'Q2') ? html`<span class="sub">${r[2].split(' (')[0]}</span>` : ''}</td>${r[3].map((m) => html`<td class="num">${m}</td>`)}</tr>`)}</tbody></table></div>
          <p class="small muted" style="margin-top:8px">Marks per question slot. Slots tagged <span class="scope t2 mini" style="margin:0">Midterm 2</span> are Weeks 5–8 material you have already been training.</p>
        </section>
        <section class="section" id="tracker">
          <div class="section-head"><h2 class="section-title">Score tracker</h2><span class="muted small">Saved in this browser</span></div>
          <div id="trackerHost"></div>
        </section>
      </div>
      <div>
        <section class="section">
          <div class="section-head"><h2 class="section-title">Plan</h2></div>
          <ol class="plan-list">${planItems}</ol>
        </section>
        <section class="section">
          <div class="section-head"><h2 class="section-title">Topic strength</h2><span class="muted small">Final papers + Midterm 2 papers</span></div>
          <div id="metersHost"></div>
          <div id="focus" class="notice" style="display:none;margin-top:12px"></div>
          <p class="small muted" style="margin-top:10px">Midterm 2 topics carry over from your midterm marks; the rest fill in as you mark the diagnostic and finals.</p>
        </section>
        <section class="section">
          <div class="section-head"><h2 class="section-title">Study</h2></div>
          <table class="data-table"><tbody>
            <tr><td><a class="row-title" href="/calculus/final/practice">Practice problems</a><span class="sub">112 problems, 14 sections, checked as you type: a warm-up, three standard and four test-level problems per topic</span></td></tr>
            <tr><td><a class="row-title" href="/calculus/final/guide">Study guide</a><span class="sub">11 sections, one per week, with past-final examples</span></td></tr>
            <tr><td><a class="row-title" href="/calculus/final/formulas">Formula sheet</a><span class="sub">Two dense pages to rewrite from memory</span></td></tr>
            <tr><td><a class="row-title" href="/calculus/final/top20">Top 20 concepts &amp; mistakes</a><span class="sub">Cue, mistake and self-test for each</span></td></tr>
            <tr><td><a class="row-title" href="/calculus/final/labs">Labs</a><span class="sub">Motion, conics, volumes, complex plane, spring–mass + the four Midterm 2 labs</span></td></tr>
            <tr><td><a class="row-title" href="/calculus/final/anatomy">Exam anatomy</a><span class="sub">Ten years of finals: the template, recycled questions, dropped topics</span></td></tr>
          </tbody></table>
        </section>
      </div>
    </div>`);

  const drawMeters = () => {
    const agg = finalTopicTotals();
    $('#metersHost', el).innerHTML = finalMeters(agg).s;
    const weak = Object.keys(agg).filter((k) => agg[k].max && agg[k].got / agg[k].max < 0.75).sort((a, b) => agg[a].got / agg[a].max - agg[b].got / agg[b].max).slice(0, 3);
    const f = $('#focus', el);
    if (weak.length) {
      f.style.display = 'block';
      f.innerHTML = `<b>Focus next:</b> ${weak.map((k) => `${FINAL_TOPICS[k].name} (guide ${FINAL_TOPICS[k].guide}${FINAL_TOPICS[k].lab ? `, <a href="${FINAL_TOPICS[k].lab}">open the lab</a>` : ', redo those questions from a blank page'})`).join('; ')}.`;
    } else f.style.display = 'none';
  };
  const t = tracker($('#trackerHost', el), { initial: query.get('paper') || (next ? next.id : 'diag') });
  dateField($('#dateField', el));
  drawMeters();
  el.addEventListener('scores-changed', drawMeters);
  el.addEventListener('date-changed', () => navigate('/calculus/final', { replace: true, scroll: false }));
  return { title: 'Final exam' };
}
