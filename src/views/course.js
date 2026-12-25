// Calculus course overview: the two tracks (Midterm 2, Final exam) side by side, then the
// combined topic meters.
import { html, raw, render, fmtMarks, pct, ICON } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { TEST, EXAMS } from '../data/catalog.js';
import { PAPERS, FINAL_TOPICS, FINAL_TOPIC_ORDER } from '../data/final.js';
import { finalTopicTotals, paperProgress, examDateInfo } from '../components/final-bits.js';
import { meters } from '../components/meters.js';
import { isWinterId } from '../lib/winter.js';

function countdownText(ms) {
  if (ms <= 0) return 'Midterm 2 has started or finished';
  const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5);
  return d ? `${d} day${d === 1 ? '' : 's'}, ${h} hour${h === 1 ? '' : 's'} to go` : `${h} hour${h === 1 ? '' : 's'} to go`;
}

export default async function course({ el }) {
  el.className = 'view';
  el.style.maxWidth = 'calc(68rem + 2 * var(--gutter))';
  const s = store.get();

  // Midterm 2 progress
  const written = EXAMS.filter((e) => store.attemptsFor(e.id).some((a) => a.status === 'submitted' && a.summary));
  let best = null;
  for (const e of EXAMS) for (const a of store.attemptsFor(e.id)) if (a.status === 'submitted' && a.summary) { const p = pct(a.summary.got, a.summary.max); if (best === null || p > best) best = p; }
  // winter-term courses keep their own counts (ids start with w172, w174, ...)
  const live = store.inProgress().filter((a) => !isWinterId(a.exam))[0];
  const solved = Object.entries(s.problems).filter(([id, p]) => !isWinterId(id) && p.solved).length;
  const nextMid = EXAMS.find((e) => !store.attemptsFor(e.id).length);

  // Final progress
  const prog = Object.fromEntries(PAPERS.map((p) => [p.id, paperProgress(p)]));
  const finalsDone = PAPERS.filter((p) => p.kind === 'final' && prog[p.id].complete).length;
  const diag = prog.diag;
  const date = examDateInfo();
  const nextFinal = PAPERS.find((p) => !prog[p.id].started) || PAPERS[0];

  const agg = finalTopicTotals();
  const t2Rows = FINAL_TOPIC_ORDER.filter((k) => FINAL_TOPICS[k].t2).map((k) => ({ key: k, label: FINAL_TOPICS[k].name, got: agg[k].got, max: agg[k].max, href: FINAL_TOPICS[k].lab || undefined }));
  const fRows = FINAL_TOPIC_ORDER.filter((k) => !FINAL_TOPICS[k].t2).map((k) => ({ key: k, label: FINAL_TOPICS[k].name, got: agg[k].got, max: agg[k].max, href: FINAL_TOPICS[k].lab || undefined }));

  render(el, html`
    <header class="page-head page-head-split" style="margin-bottom:26px">
      <div><span class="eyebrow">APSC 171 · Calculus I</span><h1 class="page-title">Calculus</h1>
        <p class="page-lede" style="margin-bottom:0">Two separate preparation tracks. <b>Midterm 2</b> covers Weeks 5–8 and comes first; the <b>final</b> is cumulative over Weeks 1–11. Marks from either feed the same topic meters.</p></div>
      <button class="btn small secondary" type="button" data-share>${raw(ICON.share)}Share with your study group</button>
    </header>
    <div class="split2">
      <section class="block t2 track-t2"><div class="band"></div><div class="in">
        <span class="scope t2"><i></i>Midterm 2 · Weeks 5–8</span>
        <h2>Midterm 2</h2>
        <div class="when">${TEST.short} · ${countdownText(TEST.at - Date.now())}</div>
        <p>Implicit differentiation, related rates, optimization, Riemann sums, FTC, substitution, integration by parts, area.</p>
        <ul>
          <li><span>Practice midterms</span><span class="mono">${written.length} of ${EXAMS.length} written${best !== null ? ` · best ${best}%` : ''}</span></li>
          <li><span>Practice problems</span><span class="mono">${solved ? `${solved} solved` : 'checked as you go'}</span></li>
          <li><span>Which technique? drill</span><span class="mono">${s.drill.best !== null ? `best ${s.drill.best} / 24` : '24 integrals'}</span></li>
          <li><span>Formula sheet · Visualizations</span><span class="mono"></span></li>
        </ul>
        <div class="btn-row"><a class="btn" href="/calculus/midterm2">Midterm 2 dashboard</a>${live ? html`<a class="btn secondary" href="/calculus/midterm2/midterms/${live.exam}/attempt/${live.id}">Continue your attempt</a>` : nextMid ? html`<a class="btn secondary" href="/calculus/midterm2/midterms/${nextMid.id}">${nextMid.title}</a>` : html`<a class="btn secondary" href="/calculus/midterm2/midterms">Practice midterms</a>`}</div>
      </div></section>
      <section class="block final track-final"><div class="band"></div><div class="in">
        <span class="scope final"><i></i>Final exam · Weeks 1–11</span>
        <h2>Final exam</h2>
        <div class="when">${date ? `${date.short} · ${date.days > 0 ? `${date.days} day${date.days === 1 ? '' : 's'} to go` : date.days === 0 ? 'today' : 'done'}` : html`December · <a href="/calculus/final#date">set your date</a>`} · cumulative</div>
        <p>Everything in Midterm 2 plus vector functions, motion, inverse trig, volumes, work, partial fractions, complex numbers and the spring–mass equation. Built on the 2013–2024 ExamBank finals.</p>
        <ul>
          <li><span>Diagnostic (do first, after Midterm 2)</span><span class="mono">${diag.complete ? `${fmtMarks(diag.got)} / ${diag.total}` : diag.started ? 'partly marked' : 'not started'}</span></li>
          <li><span>Practice Finals A, B, C</span><span class="mono">${finalsDone} of 3 written</span></li>
          <li><span>Study guide · Formula sheet · Top 20</span><span class="mono"></span></li>
          <li><span>Labs: motion, conics, volumes, complex plane, springs</span><span class="mono">+ Midterm 2 labs</span></li>
        </ul>
        <div class="btn-row"><a class="btn" href="/calculus/final">Final dashboard</a><a class="btn secondary" href="${nextFinal.path}">${nextFinal.id === 'diag' ? 'Start the diagnostic' : `Open ${nextFinal.short}`}</a></div>
      </div></section>
    </div>
    <section class="section" style="margin-top:44px">
      <div class="section-head"><h2 class="section-title">Topic strength</h2><span class="muted small">From every marked paper · Midterm 2 topics on the left, final-only topics on the right</span></div>
      <div class="dash-grid" style="gap:24px 56px">
        <div class="track-t2">${raw(meters(t2Rows))}</div>
        <div class="track-final">${raw(meters(fRows))}</div>
      </div>
    </section>`);
  return { title: 'Calculus', fullTitle: 'First Year Engineering Study Lab: APSC 171 Calculus Midterm 2 and Final Practice' };
}
