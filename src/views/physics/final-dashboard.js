// Physics final exam dashboard: the diagnostic and five practice finals with progress,
// where the long-answer marks go, the plan, topic meters and the exam-date field.
import { $, html, raw, render, ICON } from '../../lib/dom.js';
import * as store from '../../lib/store.js';
import { FINALS, TEMPLATE, PLAN, TOPICS, FINAL_TOPIC_ORDER } from '../../data/physics-catalog.js';
import { scopeFinal, finalTabs, examProgress, physicsTopicTotals, physicsMeters, dateField, examDateInfo } from '../../components/physics-bits.js';

function paperItem(p, pr, isNext) {
  let status;
  if (pr.written) {
    status = html`<div class="mid-score"><span class="mono">${pr.got}/${pr.max}</span><span class="pct">${pr.p}%</span></div><div class="mid-bar" aria-hidden="true"><span style="width:${pr.p}%"></span></div><div class="mid-note">Marked${pr.live ? ' · another attempt open' : ''}</div>`;
  } else if (pr.live) {
    status = html`<div class="mid-state live">In progress</div><div class="mid-note"><a href="${p.path}/attempt/${pr.live.id}">Continue</a></div>`;
  } else status = html`<div class="mid-state">Not started</div>`;
  const hrs = p.minutes >= 60 ? `${p.minutes / 60} hour${p.minutes > 60 ? 's' : ''}` : `${p.minutes} minutes`;
  return html`<li class="mid-item${isNext ? ' next' : ''}">
    <div class="mid-main">
      <div class="mid-title-row"><a class="mid-title" href="${p.path}">${p.title}</a>${isNext ? html`<span class="tag next">${p.kind === 'diag' ? 'Do this first' : 'Next up'}</span>` : ''}${p.level === 'challenge' ? html`<span class="tag challenge">Harder</span>` : ''}</div>
      <div class="mid-meta"><span>${p.basis.split(' · ')[0]}</span><span>${p.questions} questions</span><span>${p.marks} marks</span><span>${hrs}</span></div>
      <div class="mid-links">${p.key ? html`<a href="${p.key}">Solution key</a>` : html`<a href="${p.path}/solutions">Solutions</a>`}${pr.attempt ? html`<a href="${p.path}/results/${pr.attempt.id}">Last results</a>` : ''}</div>
    </div>
    <div class="mid-status">${status}</div>
    <div class="mid-action">${pr.written ? html`<a class="btn small secondary" href="${p.path}">Retake</a>` : pr.live ? html`<a class="btn small" href="${p.path}/attempt/${pr.live.id}">Continue</a>` : html`<a class="btn small ${isNext ? '' : 'secondary'}" href="${p.path}">Start</a>`}</div>
  </li>`;
}

export default async function finalDashboard({ el, navigate }) {
  el.className = 'view track-final';
  el.style.maxWidth = 'calc(68rem + 2 * var(--gutter))';
  const prog = Object.fromEntries(FINALS.map((p) => [p.id, examProgress(p.id)]));
  const next = FINALS.find((p) => !prog[p.id].written);
  const done = FINALS.filter((p) => p.kind === 'final' && prog[p.id].written).length;
  const date = examDateInfo();
  const today = new Date(); const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const totalLA = TEMPLATE.reduce((a, r) => a + r[1], 0);

  const planItems = PLAN.map((p) => {
    const now = iso >= p.from && iso <= p.to;
    let label = p.label;
    if (p.from === '2026-12-07' && date) label = `Dec 7 → ${date.when.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })}`;
    return html`<li class="${now ? 'now' : ''}"><span class="when">${label}${now ? html`<br><span class="small">now</span>` : ''}</span><div><span class="phase">${p.phase}</span>${raw(p.text)}<div class="links">${p.links.map((l) => html`<a href="${l[0]}">${l[1]}</a>`)}</div></div></li>`;
  });

  render(el, html`
    ${scopeFinal()}
    <header class="page-head page-head-split" style="margin-bottom:22px">
      <div><h1 class="page-title">Final exam preparation</h1></div>
      <button class="btn small secondary" type="button" data-share data-share-path="/physics/final" data-share-title="APSC 111 final exam practice" data-share-text="Free practice finals, a diagnostic, study guide and physics labs for the APSC 111 final.">${raw(ICON.share)}Share with your study group</button>
    </header>
    <div class="test-banner" id="date">
      <span class="when">${date ? `Final exam · ${date.label}` : 'Final exam'}</span>
      <span class="left">${date ? (date.days > 0 ? `${date.days} day${date.days === 1 ? '' : 's'} to go` : date.days === 0 ? 'today' : 'done') : 'starts after Midterm 2'}</span>
      <span class="where">3 hours · 10 multiple choice + 6 long answers · formula sheet provided · Casio FX-991 only · built from the F21, F22 and most recent finals</span>
      <div id="dateField" style="flex-basis:100%"></div>
    </div>
    ${finalTabs('/physics/final')}
    <div class="dash-grid">
      <div>
        <section class="section">
          <div class="section-head"><h2 class="section-title">Diagnostic and practice finals</h2><span class="muted small">${done} of 5 written · A–C at exam level, D–E harder</span></div>
          <ul class="mid-list">${FINALS.map((p) => paperItem(p, prog[p.id], next && next.id === p.id))}</ul>
          <p class="small muted" style="margin-top:12px">Write each one timed, with the formula sheet open and your Casio 991, on paper. Final answers are checked automatically; mark the working of each long-answer part against the scheme in the solutions, then the topic meters and the review list update themselves.</p>
        </section>
        <section class="section">
          <div class="section-head"><h2 class="section-title">Where the long-answer marks went</h2><a class="small" href="/physics/final/anatomy">Full exam anatomy</a></div>
          <div class="table-wrap"><table class="data-table anat"><thead><tr><th>Topic</th><th class="num">Long answers</th><th class="num">Share</th></tr></thead>
          <tbody>${TEMPLATE.map((r) => html`<tr title="${r[2]}"><td>${r[0]}${/Rotational|equilibrium/.test(r[0]) ? html`<span class="scope final mini">final only</span>` : html`<span class="scope t2 mini">Midterm 2</span>`}</td><td class="num">${r[1]}</td><td class="num">${Math.round((100 * r[1]) / totalLA)}%</td></tr>`)}</tbody></table></div>
          <p class="small muted" style="margin-top:8px">Twenty long answers across the F21, F22 and most recent finals. Rows tagged <span class="scope final mini" style="margin:0">final only</span> never appear on Midterm 2.</p>
        </section>
      </div>
      <div>
        <section class="section">
          <div class="section-head"><h2 class="section-title">Plan</h2></div>
          <ol class="plan-list">${planItems}</ol>
        </section>
        <section class="section">
          <div class="section-head"><h2 class="section-title">Topic strength</h2><span class="muted small">Finals + diagnostic + Midterm 2 papers</span></div>
          <div id="metersHost"></div>
          <div id="focus" class="notice" style="display:none;margin-top:12px"></div>
          <p class="small muted" style="margin-top:10px">Midterm 2 topics carry over from those papers; rotation and equilibrium fill in as you mark the diagnostic and finals.</p>
        </section>
        <section class="section">
          <div class="section-head"><h2 class="section-title">Study</h2></div>
          <table class="data-table"><tbody>
            <tr><td><a class="row-title" href="/physics/final/practice">Practice problems</a><span class="sub">88 problems, 20 sections, checked as you type: every AT 1–6 topic from a warm-up to test level, rotation and equilibrium included</span></td></tr>
            <tr><td><a class="row-title" href="/physics/final/guide">Study guide</a><span class="sub">Recipes, traps and past-paper walkthroughs, with rotation and equilibrium in full</span></td></tr>
            <tr><td><a class="row-title" href="/physics/final/formulas">Formula sheet, annotated</a><span class="sub">Every line of the F26 sheet with when it applies</span></td></tr>
            <tr><td><a class="row-title" href="/physics/final/top20">Top 20 concepts &amp; mistakes</a><span class="sub">Cue, trap and self-test for each</span></td></tr>
            <tr><td><a class="row-title" href="/physics/final/labs">Labs</a><span class="sub">Pivoted rod, rolling race, wheel velocities, beam and cable + the Midterm 2 sims</span></td></tr>
            <tr><td><a class="row-title" href="/physics/final/anatomy">Exam anatomy</a><span class="sub">Format, mark shares and the questions that come back</span></td></tr>
          </tbody></table>
        </section>
      </div>
    </div>`);

  const drawMeters = () => {
    const agg = physicsTopicTotals(FINAL_TOPIC_ORDER);
    $('#metersHost', el).innerHTML = physicsMeters(agg).s;
    const weak = Object.keys(agg).filter((k) => agg[k].max && agg[k].got / agg[k].max < 0.75).sort((a, b) => agg[a].got / agg[a].max - agg[b].got / agg[b].max).slice(0, 3);
    const f = $('#focus', el);
    if (weak.length) {
      f.style.display = 'block';
      f.innerHTML = `<b>Focus next:</b> ${weak.map((k) => `${TOPICS[k].name}${TOPICS[k].lab ? ` (<a href="${TOPICS[k].lab}">open the lab</a>)` : ' (redo those questions from a blank page)'}`).join('; ')}.`;
    } else f.style.display = 'none';
  };
  dateField($('#dateField', el));
  drawMeters();
  const unsub = store.subscribe(drawMeters);
  el.addEventListener('date-changed', () => navigate('/physics/final', { replace: true, scroll: false }));
  return { title: 'Final exam', cleanup: unsub };
}
