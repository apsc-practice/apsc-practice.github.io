// Chem (APSC 131) overview: the lab-timer countdown, the five tools and deck progress.
import { html, raw, render, ICON } from '../../lib/dom.js';
import { tile, kitCountdown, dateControl, wireDate, deckStats, deckProgressHTML } from '../../components/kit.js';
import { KIT, BASE, MIDTERM_AT, decks, cards, seqs, PAIRS, tileOf } from './shared.js';

const UNITS = [
  [1, 'Unit 1 · Principles of chemical reactivity · L1–12'],
  [2, 'Unit 2 · Thermodynamics: engineering with the First Law · L13–19'],
  [3, 'Practice · exam-style problems and past exam questions'],
];

export default async function course({ el }) {
  el.className = 'view wide kit kit-chem';
  const stats = deckStats(KIT, decks, cards);
  const known = stats.reduce((n, d) => n + d.known, 0);
  render(el, html`
    <header class="kit-hero">
      <div><span class="eyebrow">APSC 131 · Chemistry of Engineering Materials and Processes</span>
        <h1 class="page-title">Chemistry</h1>
        <p class="page-lede">A study kit for the midterm material, Lectures 1–19: chemical reactivity (atoms, bonding, acids and bases, nucleophiles and electrophiles, mechanisms) and First Law thermodynamics (systems, energy, heat, work, energy balances).</p>
        <div class="kit-facts"><span>Midterm: <b>Thu Nov 5, 2026</b>, 6:00 PM</span><span><b>26%</b> of the grade · closed book</span><span>Calculator: <b>Casio 991</b></span><span>Equation sheet provided</span></div>
      </div>
      <div class="lcd-timer" role="timer" aria-label="Exam countdown">
        <div class="lcd-label" id="cd-label">Time until the midterm</div>
        <div class="lcd-readout">
          <div class="cell"><span class="num" id="cd-d">--</span><small>days</small></div><span class="sep">:</span>
          <div class="cell"><span class="num" id="cd-h">--</span><small>hrs</small></div><span class="sep">:</span>
          <div class="cell"><span class="num" id="cd-m">--</span><small>min</small></div><span class="sep">:</span>
          <div class="cell"><span class="num" id="cd-s">--</span><small>sec</small></div>
        </div>
        <div class="lcd-foot" id="cd-foot">Thu Nov 5 · 18:00 Kingston time (EST)</div>
        ${raw(dateControl(KIT))}
      </div>
    </header>

    <section class="section">
      <div class="section-head"><h2 class="section-title">Study tools</h2><button class="btn small secondary" type="button" data-share>${raw(ICON.share)}Share with your study group</button></div>
      <div class="tool-grid">
        <a class="tool-card" href="/chem/final/finals">${raw(tile('5', 'Pf', { u: 3 }))}<b>Practice finals</b><span class="d">Five full-length papers in the final format covering all three units, three at exam level and two hard, each with a worked answer key.<span class="m">5 papers · 6 questions · 100 points</span></span></a>
        <a class="tool-card" href="/chem/final/practice">${raw(tile('60', 'Pq', { u: 3 }))}<b>Practice questions</b><span class="d">Sixty problems in twelve topics, from warm-ups to exam level, each with a full worked solution. Filter by topic and mark the ones you have solved.<span class="m">60 questions · 12 topics · Units 1–3</span></span></a>
        <a class="tool-card" href="/chem/final/drill">${raw(tile('56', 'Fd', { u: 3 }))}<b>Final drill</b><span class="d">Every lecture from L2 to L33 as step-by-step problems with instant feedback, worked figures and a formula sheet. Built for the final.<span class="m">56 problems · 255 steps · Units 1–3</span></span></a>
        <a class="tool-card" href="${BASE}/drill">${raw(tile('28', 'Sd', { u: 2 }))}<b>Midterm step drill</b><span class="d">The Units 1 and 2 problems on their own: reactivity, mechanisms and First Law energy balances, one step at a time.<span class="m">28 problems · L2–L19</span></span></a>
        <a class="tool-card" href="${BASE}/midterms">${raw(tile('×4', 'Pm'))}<b>Practice midterms</b><span class="d">Four full-length free-response papers in the real format, each with a worked answer key and diagrams, plus five mechanism drills.<span class="m">4 papers · 100 points each · 3 hours</span></span></a>
        <a class="tool-card" href="${BASE}/plan">${raw(tile('1', 'Pl'))}<b>Scope and plan</b><span class="d">The confirmed topic list, a nine-day plan, the exam format and what past papers still tell you.<span class="m">14 topics · 3 past papers</span></span></a>
        <a class="tool-card" href="${BASE}/topics">${raw(tile('2', 'Tp'))}<b>Topics</b><span class="d">Thirteen topics in lecture order: what to be able to do and the wording that signals each one.<span class="m">Units 1 and 2</span></span></a>
        <a class="tool-card" href="${BASE}/memorize">${raw(tile('3', 'Me', { u: 2 }))}<b>Memorize</b><span class="d">What is not on the equation sheet, how each process simplifies the First Law, definitions and notation traps.<span class="m">Rules · definitions · data</span></span></a>
        <a class="tool-card" href="${BASE}/flashcards">${raw(tile('4', 'Fc', { u: 2 }))}<b>Flashcards</b><span class="d">Every lecture plus worked past-exam questions and practice problems. Mark cards and review the ones you miss.<span class="m">${cards.length} cards · ${decks.length} decks · ${known} known</span></span></a>
        <a class="tool-card" href="${BASE}/match">${raw(tile('5', 'Mm', { u: 3 }))}<b>Mix and Match</b><span class="d">Two games: match terms to their partners, and put steps, rankings and scales in order.<span class="m">${PAIRS} pairs · ${seqs.length} sequences</span></span></a>
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h2 class="section-title">Flashcard decks</h2><span class="muted small">Known cards per deck · saved in this browser</span></div>
      ${UNITS.map(([u, label]) => html`<div class="unit-label">${label}</div>${raw(deckProgressHTML(stats.filter((d) => d.u === u), (d) => `${BASE}/flashcards?deck=${d.id}`, (d) => tileOf(d, true)))}`)}
    </section>

    <section class="section measure">
      <div class="notice"><p>This kit was built for the Fall 2026 midterm and follows that paper's topic list. Reaction thermodynamics (L5) and kinetics (L6) were not on the list, so those decks are marked “not listed”. The Study Lab is unofficial: check dates, scope and rules with your course.</p></div>
    </section>`);

  const $id = (id) => el.querySelector(`#${id}`);
  const stop = kitCountdown(KIT, MIDTERM_AT, (t) => {
    $id('cd-d').textContent = t.d; $id('cd-h').textContent = t.h; $id('cd-m').textContent = t.m; $id('cd-s').textContent = t.s;
    el.querySelector('.lcd-timer').classList.toggle('idle', t.phase === 'none' || t.phase === 'done');
    $id('cd-label').textContent = t.phase === 'midterm' ? 'Time until the midterm' : t.phase === 'final' ? 'Time until the final' : t.phase === 'done' ? 'Final exam done' : 'Midterm done';
    $id('cd-foot').textContent = t.phase === 'midterm' ? 'Thu Nov 5 · 18:00 Kingston time (EST)'
      : t.phase === 'final' || t.phase === 'done' ? `Final · ${t.date.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' })} · counting to 9:00 AM`
        : 'Set your final exam date to restart the timer';
  });
  wireDate(el);
  return { title: 'Chemistry', fullTitle: 'First Year Engineering Study Lab: APSC 131 Chemistry Midterm Kit', cleanup: stop };
}
