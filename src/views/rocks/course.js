// Rocks (APSC 151) overview: countdown, the five tools and deck progress.
import { html, raw, render, ICON } from '../../lib/dom.js';
import * as store from '../../lib/store.js';
import { kitCountdown, dateControl, wireDate, deckStats, deckProgressHTML } from '../../components/kit.js';
import { KIT, BASE, MIDTERM_AT, decks, cards, probs, seqs, sets, PAIRS } from './shared.js';

const core = (n) => `<span class="core" aria-hidden="true"><b>${n}</b></span>`;

export default async function course({ el }) {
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
        <a class="tool-card" href="${BASE}/midterms">${raw(core('MC'))}<b>Practice midterms</b><span class="d">Five 30-question multiple-choice tests with instant feedback and an explanation for every answer.<span class="m">150 questions · ${store.kit(KIT).tests && Object.keys(store.kit(KIT).tests).length ? `${Object.values(store.kit(KIT).tests).reduce((n, t) => n + Object.keys(t.ans || {}).length, 0)} answered` : 'not started'}</span></span></a>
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
