// Rocks (APSC 151) overview: countdown, the five tools and deck progress.
import { html, raw, render, ICON } from '../../lib/dom.js';
import * as store from '../../lib/store.js';
import { kitCountdown, dateControl, wireDate, deckStats, deckProgressHTML } from '../../components/kit.js';
import { KIT, BASE, MIDTERM_AT, decks, cards, probs, seqs, sets, PAIRS, loadKit } from './shared.js';

const core = (n) => `<span class="core" aria-hidden="true"><b>${n}</b></span>`;

export default async function course({ el, route }) {
  if (route && route.track === 'final') return finalCourse(el);
  el.className = 'view wide kit kit-rocks';
  const stats = deckStats(KIT, decks, cards);
  const known = stats.reduce((n, d) => n + d.known, 0);
  render(el, html`
    <header class="page-head page-head-split" style="margin-bottom:22px">
      <div><span class="eyebrow">APSC 151 · Earth Systems Engineering</span>
        <h1 class="page-title">Rocks</h1>
        <p class="page-lede">A field-notebook kit for the midterm material: minerals, plate tectonics, the three rock families, glaciers, geophysics, resources, hazards, engineering properties and geotechnical practice, always with “why does an engineer care?”</p>
        <div class="kit-facts"><span>Midterm: <b>Tue Nov 3, 2026</b>, 7:00–9:00 pm</span><span><b>25%</b> of the grade · closed book</span><span>Calculator: <b>Casio 991 only</b></span><span>Scope: <b>Weeks 1–7 lectures + Labs 1–3</b></span></div>
      </div>
      <button class="btn small secondary" type="button" data-share>${raw(ICON.share)}Share with your study group</button>
    </header>
    <div class="rk-countdown" aria-live="off">
      <div class="cd-when"><div class="cd-day" id="cd-day">Tuesday</div><div class="cd-date" id="cd-date">November 3, 2026 · 7:00–9:00 pm ET</div><div class="cd-sub" id="cd-sub"></div></div>
      <div class="cd-units" id="cd-units">
        <div class="cd-unit"><div class="cd-num" id="cd-d">–</div><div class="cd-lab">days</div></div>
        <div class="cd-unit"><div class="cd-num" id="cd-h">–</div><div class="cd-lab">hours</div></div>
        <div class="cd-unit"><div class="cd-num" id="cd-m">–</div><div class="cd-lab">min</div></div>
        <div class="cd-unit"><div class="cd-num" id="cd-s">–</div><div class="cd-lab">sec</div></div>
      </div>
      ${raw(dateControl(KIT))}
    </div>

    <section class="section" style="margin-top:0">
      <div class="section-head"><h2 class="section-title">Study tools</h2></div>
      <div class="tool-grid">
        <a class="tool-card" href="${BASE}/midterms">${raw(core('MC'))}<b>Practice midterms</b><span class="d">Five 30-question multiple-choice tests with instant feedback and an explanation for every answer.<span class="m">150 questions · ${store.kit(KIT).mpractice && Object.keys(store.kit(KIT).mpractice).length ? `${Object.values(store.kit(KIT).mpractice).reduce((n, t) => n + Object.keys(t.ans || {}).length, 0)} answered` : 'not started'}</span></span></a>
        <a class="tool-card" href="${BASE}/topics">${raw(core(1))}<b>Topics to understand</b><span class="d">The thread through the course, then every lecture and lab with its engineering link.<span class="m">L1–L19 · Labs 1–3</span></span></a>
        <a class="tool-card" href="${BASE}/memorize">${raw(core(2))}<b>Memorization guide</b><span class="d">Bowen's series, the rock cycle, geologic time and more as diagrams, with a self-test mode that covers the answers.<span class="m">6 diagrams · 16 reference sections</span></span></a>
        <a class="tool-card" href="${BASE}/drills">${raw(core(3))}<b>Drills</b><span class="d">Put sequences in order by tapping the next item, and match pairs until you get a clean sweep.<span class="m">${seqs.length} sequences · ${sets.length} match sets</span></span></a>
        <a class="tool-card" href="${BASE}/calculations">${raw(core(4))}<b>Calculations</b><span class="d">The calculation types the slides and labs used: factor of safety, porosity, UCS, aggregate supply, locating a source.<span class="m">${probs.length} worked problems</span></span></a>
        <a class="tool-card" href="${BASE}/flashcards">${raw(core(5))}<b>Flashcards</b><span class="d">One deck per lecture and lab. Mark cards and review the ones you miss.<span class="m">${cards.length} cards · ${decks.length} decks · ${known} known</span></span></a>
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h2 class="section-title">Flashcard decks</h2><span class="muted small">Known cards per deck · saved in this browser</span></div>
      ${raw(deckProgressHTML(stats, (d) => `${BASE}/flashcards?deck=${d.id}`))}
    </section>

    <section class="section measure">
      <div class="notice"><p>This kit was built for the Fall 2026 midterm. It covers every midterm lecture; the <b>L11 Structural Geology</b> cards are standard textbook content rather than lecture slides and are marked <span class="flag">not in slides</span>. The Study Lab is unofficial: check dates, scope and rules with your course.</p></div>
    </section>`);

  const $id = (id) => el.querySelector(`#${id}`);
  const stop = kitCountdown(KIT, MIDTERM_AT, (t) => {
    $id('cd-d').textContent = t.d === '--' ? '–' : String(Number(t.d)); $id('cd-h').textContent = t.h === '--' ? '–' : t.h; $id('cd-m').textContent = t.m === '--' ? '–' : t.m; $id('cd-s').textContent = t.s === '--' ? '–' : t.s;
    $id('cd-units').hidden = t.phase === 'none' || t.phase === 'done';
    if (t.phase === 'midterm') { $id('cd-day').textContent = 'Tuesday'; $id('cd-date').textContent = 'November 3, 2026 · 7:00–9:00 pm ET'; $id('cd-sub').textContent = 'Arrive by 6:45 pm.'; return; }
    if (t.phase === 'final') {
      $id('cd-day').textContent = 'Final exam';
      $id('cd-date').textContent = t.date.toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
      $id('cd-sub').textContent = 'Midterm done. The final covers the whole course, so keep the flashcards going.';
      return;
    }
    $id('cd-day').textContent = t.phase === 'done' ? 'Final exam done' : 'Midterm done';
    $id('cd-date').textContent = t.phase === 'done' ? 'Nice work.' : 'Next up: the final exam (45%)';
    $id('cd-sub').textContent = t.phase === 'done' ? '' : 'The final covers the whole course, so keep the flashcards going. Set your final date to start the countdown.';
  });
  wireDate(el);
  return { title: 'Rocks', fullTitle: 'First Year Engineering Study Lab: APSC 151 Earth Systems Engineering Midterm Kit', cleanup: stop };
}

// Final exam kit overview (/rocks and /rocks/final): countdown to the student's final date,
// the five tools, deck progress, and a link back to the midterm kit.
async function finalCourse(el) {
  const K = await loadKit('final');
  el.className = 'view wide kit kit-rocks';
  const stats = deckStats(KIT, K.decks, K.cards);
  const known = stats.reduce((n, d) => n + d.known, 0);
  render(el, html`
    <header class="page-head page-head-split" style="margin-bottom:22px">
      <div><span class="eyebrow">APSC 151 · Earth Systems Engineering</span>
        <h1 class="page-title">Rocks</h1>
        <p class="page-lede">A field-notebook kit for the final exam: the whole course, from minerals and plate tectonics through structural geology, tunnelling, petroleum, groundwater, energy, mining, risk and intercultural competence, always with “why does an engineer care?”</p>
        <div class="kit-facts"><span>Final: <b>December exam period</b> · 2 hours</span><span><b>45%</b> of the grade · closed book · Scantron</span><span>Calculator: <b>Casio 991 only</b></span><span>Scope: <b>the whole course, L1–L34 + labs</b></span></div>
      </div>
      <button class="btn small secondary" type="button" data-share>${raw(ICON.share)}Share with your study group</button>
    </header>
    <div class="rk-countdown" aria-live="off">
      <div class="cd-when"><div class="cd-day" id="cd-day">Final exam</div><div class="cd-date" id="cd-date">Set your date from the Exams Office schedule</div><div class="cd-sub" id="cd-sub"></div></div>
      <div class="cd-units" id="cd-units">
        <div class="cd-unit"><div class="cd-num" id="cd-d">–</div><div class="cd-lab">days</div></div>
        <div class="cd-unit"><div class="cd-num" id="cd-h">–</div><div class="cd-lab">hours</div></div>
        <div class="cd-unit"><div class="cd-num" id="cd-m">–</div><div class="cd-lab">min</div></div>
        <div class="cd-unit"><div class="cd-num" id="cd-s">–</div><div class="cd-lab">sec</div></div>
      </div>
      ${raw(dateControl(KIT))}
    </div>

    <section class="section" style="margin-top:0">
      <div class="section-head"><h2 class="section-title">Final exam kit</h2></div>
      <div class="tool-grid">
        <a class="tool-card" href="${K.BASE}/mock">${raw(core('MC'))}<b>Mock finals</b><span class="d">Seven 100-question papers in the real exam's format: 93 conceptual questions, then 7 calculations using the formula sheet, marked out of 107.<span class="m">700 questions · ${store.kit(KIT).mock && Object.keys(store.kit(KIT).mock).length ? `${Object.values(store.kit(KIT).mock).reduce((n, t) => n + Object.keys(t.ans || {}).length, 0)} answered` : 'not started'}</span></span></a>
        <a class="tool-card" href="${K.BASE}/practice">${raw(core('MC'))}<b>Practice finals</b><span class="d">Three 30-question tests and a full-length 100-question paper across the whole course, with instant feedback and an explanation for every answer.<span class="m">190 questions · ${store.kit(KIT).fpractice && Object.keys(store.kit(KIT).fpractice).length ? `${Object.values(store.kit(KIT).fpractice).reduce((n, t) => n + Object.keys(t.ans || {}).length, 0)} answered` : 'not started'}</span></span></a>
        <a class="tool-card" href="${K.BASE}/topics">${raw(core(1))}<b>Topics to understand</b><span class="d">The thread through the course, then every lecture and lab with its engineering link.<span class="m">L1–L32 · Labs 1–3</span></span></a>
        <a class="tool-card" href="${K.BASE}/memorize">${raw(core(2))}<b>Memorization guide</b><span class="d">Diagrams with a self-test mode, reference notes for every lecture, and the topics both past finals asked about.<span class="m">6 diagrams · 27 reference sections</span></span></a>
        <a class="tool-card" href="${K.BASE}/drills">${raw(core(3))}<b>Drills</b><span class="d">Put sequences in order by tapping the next item, and match pairs until you get a clean sweep.<span class="m">${K.seqs.length} sequences · ${K.sets.length} match sets</span></span></a>
        <a class="tool-card" href="${K.BASE}/calculations">${raw(core(4))}<b>Calculations</b><span class="d">Factor of safety, Q-system, hydraulic head, travel time, turbines, ore grade, runout thickness and more, worked the way the exam asks.<span class="m">${K.probs.length} worked problems</span></span></a>
        <a class="tool-card" href="${K.BASE}/flashcards">${raw(core(5))}<b>Flashcards</b><span class="d">One deck per lecture and lab, plus a deck of past-final repeats. Mark cards and review the ones you miss.<span class="m">${K.cards.length} cards · ${K.decks.length} decks · ${known} known</span></span></a>
        <a class="tool-card" href="${BASE}">${raw(core('M'))}<b>Midterm kit</b><span class="d">The Weeks 1–7 kit with five practice midterms (150 questions with explanations), still useful for the first half of the course.<span class="m">${cards.length} cards · 150 questions</span></span></a>
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h2 class="section-title">Flashcard decks</h2><span class="muted small">Known cards per deck · saved in this browser</span></div>
      ${raw(deckProgressHTML(stats, (d) => `${K.BASE}/flashcards?deck=${d.id}`))}
    </section>

    <section class="section measure">
      <div class="notice"><p>This kit is built from the Fall 2026 lecture slides for L1–L32 and Labs 1–3. L33 (SDGs and Mining), L34 (Circular Economy) and Labs 4–6 are covered for now by the <a href="${K.BASE}/memorize#m-repeats">past-final repeats</a>, which list what both past finals asked. Lecture numbers follow the onQ decks (L11 Metamorphism, L12 Structural Geology). Cards marked <span class="flag">not in slides</span> are standard textbook content that the past finals tested.</p>
      <p><b>Check the L12 stress slide:</b> 10 kN on 1000 cm² is 100 kPa, and on 100 cm² it is 1 MPa (the slide is off by a factor of 10). The Study Lab is unofficial: check dates, scope and rules with your course.</p></div>
    </section>`);

  const $id = (id) => el.querySelector(`#${id}`);
  const stop = kitCountdown(KIT, 0, (t) => {
    $id('cd-d').textContent = t.d === '--' ? '–' : String(Number(t.d)); $id('cd-h').textContent = t.h === '--' ? '–' : t.h; $id('cd-m').textContent = t.m === '--' ? '–' : t.m; $id('cd-s').textContent = t.s === '--' ? '–' : t.s;
    $id('cd-units').hidden = t.phase === 'none' || t.phase === 'done';
    if (t.phase === 'final') {
      $id('cd-day').textContent = 'Final exam';
      $id('cd-date').textContent = t.date.toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
      $id('cd-sub').textContent = 'You need a 50% average across the midterm and final combined to pass. Wrong answers cost nothing, so answer every question.';
      return;
    }
    $id('cd-day').textContent = t.phase === 'done' ? 'Final exam done' : 'Final exam';
    $id('cd-date').textContent = t.phase === 'done' ? 'Nice work.' : 'Set your date from the Exams Office schedule';
    $id('cd-sub').textContent = t.phase === 'done' ? '' : 'Both past finals were 115 marks: 1-mark knowledge questions, then 2-mark calculation and diagram questions.';
  });
  wireDate(el);
  return { title: 'Rocks', fullTitle: 'First Year Engineering Study Lab: APSC 151 Earth Systems Engineering Final Exam Kit', cleanup: stop };
}
