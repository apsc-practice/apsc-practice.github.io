// Final exam documents: the diagnostic, the three practice finals, their solution keys,
// the study guide, the formula sheet and the Top 20 list, shown as page images.
import { $, html, raw, render } from '../../lib/dom.js';
import { PAPERS, paper } from '../../data/final.js';
import { scopeFinal, finalTabs, docViewer, examTimer } from '../../components/final-bits.js';

const SETS = {
  diag: { tab: '/calculus/final/diagnostic', title: 'Diagnostic assessment', lede: 'Do this first, after Midterm 2. Sixteen short questions, one per skill cluster, each tagged with the week it comes from and the final-exam question it feeds. 60 minutes, 44 marks, no notes. The key and the weakness map are on pages 2–3: score it, then enter the marks in the tracker and the meters will tell you which lab and study-guide section to open.', doc: () => 'diag', timer: { id: 'diag', seconds: 3600, label: 'Diagnostic timer' } },
  finals: { tab: '/calculus/final/finals', title: 'Practice finals A, B and C', lede: 'Each is a full 3-hour, 80-mark paper in the real 11-question order, with answer boxes and “set up only” integrals exactly where the real paper has them. A (Diagnostic) is at real-exam level and spreads the marks to expose weaknesses. B (Application) uses less familiar scenarios and more combined steps. C (Readiness) matches the 2024 paper as closely as the evidence allows. Write on paper, Casio 991 only, key closed until the timer ends.', which: true, doc: (w) => `f${w}-exam`, timer: { id: 'fin', seconds: 10800, label: 'Practice final timer' } },
  keys: { tab: '/calculus/final/keys', title: 'Answer keys', lede: 'Full working for every part, a mark-by-mark scheme, a verification step and the trap each question sets. Every numerical answer was recomputed with a computer algebra system and every part was re-solved independently before release. Mark your paper strictly, then enter the marks in the tracker. The answers-at-a-glance list is at the end of each key.', which: true, doc: (w) => `f${w}-key` },
  guide: { tab: '/calculus/final/guide', title: 'Study guide', lede: 'Seven pages, one section per week of the course, each with the idea, the course’s procedure, a worked example lifted from a past final and the trap the markers see most. Section 11 is exam technique for this specific paper. Read a section after the tracker flags it, not before: the point is repair, not rereading.', doc: () => 'guide' },
  sheet: { tab: '/calculus/final/formulas', title: 'Formula sheet', lede: 'Two dense pages: every derivative and antiderivative the course uses, the four Riemann estimates and their over/under rules, the area, volume and work set-ups, partial-fraction forms, complex-number conversions, the spring–mass solution cases, and a which-method box for each. No aids are allowed in the exam apart from your calculator, so the goal is to be able to rewrite this sheet from memory by Week 12.', doc: () => 'sheet' },
  top20: { tab: '/calculus/final/top20', title: 'The 20 concepts that carry the paper', lede: 'Each entry has the idea, the cue that tells you it is being tested, the mistake markers see, and a one-line self-test. The last page lists the procedural slips (units, +C, unlabelled axes, undefined variables) that lose marks on otherwise correct work.', doc: () => 'top20' },
};

export default async function finalDocs({ el, params, route, navigate }) {
  el.className = 'view track-final';
  el.style.maxWidth = 'calc(68rem + 2 * var(--gutter))';
  const set = SETS[route.doc];
  const which = set.which ? (['a', 'b', 'c'].includes(params.which) ? params.which : 'a') : null;
  const docId = set.doc(which);
  const pp = which ? paper(which) : paper('diag');
  const isKeys = route.doc === 'keys';
  const paperPath = (w) => (isKeys ? `/calculus/final/keys/${w}` : `/calculus/final/finals/${w}`);

  render(el, html`
    ${scopeFinal()}
    <header class="page-head" style="margin-bottom:18px"><h1 class="page-title">${set.title}</h1><p class="page-lede">${set.lede}</p></header>
    ${finalTabs(set.tab)}
    ${which ? html`<div class="seg" role="group" aria-label="Choose a paper" style="margin-bottom:16px">${['a', 'b', 'c'].map((w) => html`<a class="btn small ${w === which ? '' : 'secondary'}" href="${paperPath(w)}" aria-current="${w === which ? 'page' : 'false'}" style="border-radius:0;border:0;${w !== which ? 'background:transparent' : ''}">${paper(w).short}</a>`)}</div>` : ''}
    ${set.timer ? html`<div id="timer"></div>` : ''}
    <div id="doc"></div>`);

  const extras = [];
  if (route.doc === 'finals') extras.push(`<a class="btn small secondary" href="/calculus/final/keys/${which}">Open the key</a>`);
  if (route.doc === 'keys') extras.push(`<a class="btn small secondary" href="/calculus/final/finals/${which}">Back to the paper</a>`);
  extras.push(`<a class="btn small secondary" href="/calculus/final?paper=${pp.id}#tracker">Enter my marks</a>`);
  docViewer($('#doc', el), docId, { extraButtons: extras.join('') });
  let stop = null;
  if (set.timer) stop = examTimer($('#timer', el), { id: set.timer.id, totalSeconds: set.timer.seconds, label: set.timer.label });
  const title = which ? `${pp.title}${isKeys ? ' key' : ''}` : set.title;
  return { title, cleanup: () => { if (stop) stop(); } };
}
