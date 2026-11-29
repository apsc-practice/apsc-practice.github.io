// Physics course overview: the two tracks (Midterm 2, Final exam) side by side, then the
// combined topic meters.
import { html, raw, render, ICON } from '../../lib/dom.js';
import * as store from '../../lib/store.js';
import { TEST, EXAMS, FINALS, TOPICS, TOPIC_ORDER, FINAL_TOPIC_ORDER } from '../../data/physics-catalog.js';
import { examProgress, physicsTopicTotals, examDateInfo } from '../../components/physics-bits.js';
import { meters } from '../../components/meters.js';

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
  const mid = Object.fromEntries(EXAMS.map((e) => [e.id, examProgress(e.id)]));
  const written = EXAMS.filter((e) => mid[e.id].written);
  const best = written.length ? Math.max(...written.map((e) => mid[e.id].p)) : null;
  const live = store.inProgress().find((a) => EXAMS.some((e) => e.id === a.exam));
  // Practice problems per track: phys-m2-* and the earlier p-p*, p-fp7, p-fp8 are on the Midterm 2
  // list; phys-final-* and the other earlier p-fp* are on the final list.
  const MID_EARLIER = new Set(['p-fp7', 'p-fp8']);
  const onMidList = (id) => id.startsWith('phys-m2-') || /^p-p\d+$/.test(id) || MID_EARLIER.has(id);
  const onFinalList = (id) => id.startsWith('phys-final-') || (/^p-fp\d+$/.test(id) && !MID_EARLIER.has(id));
  const solved = Object.entries(s.problems).filter(([id, p]) => onMidList(id) && p.solved).length;
  const solvedFinal = Object.entries(s.problems).filter(([id, p]) => onFinalList(id) && p.solved).length;
  const nextMid = EXAMS.find((e) => !mid[e.id].written && !mid[e.id].live);

  // Final progress
  const fin = Object.fromEntries(FINALS.map((p) => [p.id, examProgress(p.id)]));
  const finalsDone = FINALS.filter((p) => p.kind === 'final' && fin[p.id].written).length;
  const diag = fin.pdiag;
  const date = examDateInfo();
  const nextFinal = FINALS.find((p) => !fin[p.id].written) || FINALS[0];

  const agg = physicsTopicTotals(FINAL_TOPIC_ORDER);
  const row = (k) => ({ key: k, label: TOPICS[k].name, got: agg[k].got, max: agg[k].max, href: TOPICS[k].lab || undefined });
  const midRows = TOPIC_ORDER.map(row);
  const finRows = FINAL_TOPIC_ORDER.filter((k) => TOPICS[k].final).map(row);

  render(el, html`
    <header class="page-head page-head-split" style="margin-bottom:26px">
      <div><span class="eyebrow">APSC 111 · Physics I</span><h1 class="page-title">Physics</h1>
        <p class="page-lede" style="margin-bottom:0">Two separate preparation tracks. <b>Midterm 2</b> is first and leans on circular motion, work–energy, momentum and centre of mass; the <b>final</b> is cumulative and adds rotation and static equilibrium. Marks from either feed the same topic meters.</p></div>
      <button class="btn small secondary" type="button" data-share>${raw(ICON.share)}Share with your study group</button>
    </header>
    <div class="split2">
      <section class="block t2 track-t2"><div class="band"></div><div class="in">
        <span class="scope t2"><i></i>Midterm 2 · 8 MC + 4 long answers</span>
        <h2>Midterm 2</h2>
        <div class="when">${TEST.short} · ${countdownText(TEST.at - Date.now())}</div>
        <p>Circular motion with forces, work and energy, springs and pre-stretch, power, impulse and momentum, collisions, centre of mass; kinematics and Newton’s laws ride inside the questions.</p>
        <ul>
          <li><span>Practice midterms</span><span class="mono">${written.length} of ${EXAMS.length} written${best !== null ? ` · best ${best}%` : ''}</span></li>
          <li><span>Practice problems</span><span class="mono">${solved ? `${solved} solved` : 'checked as you go'}</span></li>
          <li><span>Formula sheet, annotated</span><span class="mono">8 sections</span></li>
          <li><span>Simulations: loop, energy chain, collisions, CM</span><span class="mono"></span></li>
        </ul>
        <div class="btn-row"><a class="btn" href="/physics/midterm2">Midterm 2 dashboard</a>${live ? html`<a class="btn secondary" href="/physics/midterm2/midterms/${live.exam}/attempt/${live.id}">Continue your attempt</a>` : nextMid ? html`<a class="btn secondary" href="/physics/midterm2/midterms/${nextMid.id}">${nextMid.title}</a>` : html`<a class="btn secondary" href="/physics/midterm2/midterms">Practice midterms</a>`}</div>
      </div></section>
      <section class="block final track-final"><div class="band"></div><div class="in">
        <span class="scope final"><i></i>Final exam · 10 MC + 6 long answers · 3 h</span>
        <h2>Final exam</h2>
        <div class="when">${date ? `${date.short} · ${date.days > 0 ? `${date.days} day${date.days === 1 ? '' : 's'} to go` : date.days === 0 ? 'today' : 'done'}` : html`December · <a href="/physics/final#date">set your date</a>`} · cumulative</div>
        <p>Everything in Midterm 2 plus rotational kinematics, moment of inertia, torque, rolling and static equilibrium, which together carry about 40% of the long-answer marks on the F21, F22 and most recent finals.</p>
        <ul>
          <li><span>Diagnostic (do first, after Midterm 2)</span><span class="mono">${diag.written ? `${diag.got} / ${diag.max}` : diag.live ? 'in progress' : 'not started'}</span></li>
          <li><span>Practice Finals A–E</span><span class="mono">${finalsDone} of 5 written</span></li>
          <li><span>Practice problems, every topic</span><span class="mono">${solvedFinal ? `${solvedFinal} solved` : 'checked as you go'}</span></li>
          <li><span>Study guide · Formula sheet · Top 20</span><span class="mono"></span></li>
          <li><span>Labs: rod, rolling race, wheel, beam</span><span class="mono">+ Midterm 2 sims</span></li>
        </ul>
        <div class="btn-row"><a class="btn" href="/physics/final">Final dashboard</a><a class="btn secondary" href="${nextFinal.path}">${nextFinal.id === 'pdiag' ? 'Start the diagnostic' : `Open ${nextFinal.short}`}</a></div>
      </div></section>
    </div>
    <a class="m1-row" href="/physics/midterm1">
      <span class="scope m1"><i></i>Midterm 1 · written Oct 22</span>
      <span class="m1-text"><b>Midterm 1 prep</b> Projectiles, rotating wheels and forces: recipes, traps, F23–F25 walkthroughs and seven practice problems. Still useful, since that material rides inside Midterm 2 and the final.</span>
      <span class="m1-go">Open →</span>
    </a>
    <section class="section" style="margin-top:44px">
      <div class="section-head"><h2 class="section-title">Topic strength</h2><span class="muted small">From every marked paper · Midterm 2 topics on the left, final-only topics on the right</span></div>
      <div class="dash-grid" style="gap:24px 56px">
        <div class="track-t2">${raw(meters(midRows))}</div>
        <div class="track-final">${raw(meters(finRows))}</div>
      </div>
    </section>`);
  return { title: 'Physics', fullTitle: 'First Year Engineering Study Lab: APSC 111 Physics Midterm 2 and Final Practice' };
}
