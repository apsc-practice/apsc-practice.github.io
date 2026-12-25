// Entry point: layout behaviour, the router and the sidebar countdown.
import { $, $$, esc, toast } from './lib/dom.js';
import * as store from './lib/store.js';
import { TEST } from './data/catalog.js';
import { TEST as PTEST } from './data/physics-catalog.js';
import { COURSES, courseOf, examCourse } from './lib/course.js';
import { SITE_URL, wireShareButtons } from './lib/share.js';
import { FEEDBACK_ON } from './lib/feedback.js';
import { WINTER_LIST, isWinterId } from './lib/winter.js';

const T2 = '/calculus/midterm2';
const ROUTES = [
  { re: /^\/$/, nav: 'course', load: () => import('./views/course.js') },
  { re: /^\/calculus$/, nav: 'course', load: () => import('./views/course.js') },
  { re: /^\/calculus\/midterm2$/, nav: 'dashboard', load: () => import('./views/dashboard.js') },
  { re: /^\/calculus\/midterm2\/midterms$/, nav: 'midterms', load: () => import('./views/midterms.js') },
  { re: /^\/calculus\/midterm2\/midterms\/(m[1-5])$/, nav: 'midterms', keys: ['exam'], load: () => import('./views/exam-overview.js') },
  { re: /^\/calculus\/midterm2\/midterms\/(m[1-5])\/attempt\/([\w-]+)$/, nav: 'midterms', keys: ['exam', 'attempt'], load: () => import('./views/exam-session.js'), wide: true },
  { re: /^\/calculus\/midterm2\/midterms\/(m[1-5])\/results\/([\w-]+)$/, nav: 'midterms', keys: ['exam', 'attempt'], load: () => import('./views/exam-results.js') },
  { re: /^\/calculus\/midterm2\/midterms\/(m[1-5])\/solutions$/, nav: 'midterms', keys: ['exam'], load: () => import('./views/exam-solutions.js') },
  { re: /^\/calculus\/midterm2\/midterms\/(m[1-5])\/question\/(\d+)$/, nav: 'midterms', keys: ['exam', 'q'], load: () => import('./views/question-practice.js') },
  { re: /^\/calculus\/midterm2\/practice$/, nav: 'practice', load: () => import('./views/practice.js') },
  { re: /^\/calculus\/midterm2\/practice\/drill$/, nav: 'practice', load: () => import('./views/drill.js') },
  { re: /^\/calculus\/midterm2\/practice\/([\w-]+)$/, nav: 'practice', keys: ['id'], load: () => import('./views/problem.js') },
  { re: /^\/calculus\/midterm2\/formulas$/, nav: 'formulas', load: () => import('./views/formulas.js') },
  { re: /^\/calculus\/midterm2\/visualize$/, nav: 'visualize', load: () => import('./views/visualize.js') },
  { re: /^\/calculus\/midterm2\/visualize\/(implicit|riemann|net-change|optimization|related-rates)$/, nav: 'visualize', keys: ['lab'], load: () => import('./views/visualize.js') },
  { re: /^\/calculus\/final$/, nav: 'final', load: () => import('./views/final/dashboard.js') },
  { re: /^\/calculus\/final\/diagnostic$/, nav: 'diagnostic', load: () => import('./views/final/docs.js'), keys: [], doc: 'diag' },
  { re: /^\/calculus\/final\/finals$/, nav: 'finals', load: () => import('./views/final/docs.js'), doc: 'finals' },
  { re: /^\/calculus\/final\/finals\/([abc])$/, nav: 'finals', keys: ['which'], load: () => import('./views/final/docs.js'), doc: 'finals' },
  { re: /^\/calculus\/final\/keys$/, nav: 'keys', load: () => import('./views/final/docs.js'), doc: 'keys' },
  { re: /^\/calculus\/final\/keys\/([abc])$/, nav: 'keys', keys: ['which'], load: () => import('./views/final/docs.js'), doc: 'keys' },
  { re: /^\/calculus\/final\/guide$/, nav: 'guide', load: () => import('./views/final/docs.js'), doc: 'guide' },
  { re: /^\/calculus\/final\/formulas$/, nav: 'final-formulas', load: () => import('./views/final/docs.js'), doc: 'sheet' },
  { re: /^\/calculus\/final\/top20$/, nav: 'top20', load: () => import('./views/final/docs.js'), doc: 'top20' },
  { re: /^\/calculus\/final\/anatomy$/, nav: 'anatomy', load: () => import('./views/final/anatomy.js') },
  { re: /^\/calculus\/final\/practice$/, nav: 'final-practice', load: () => import('./views/practice.js') },
  { re: /^\/calculus\/final\/practice\/([\w-]+)$/, nav: 'final-practice', keys: ['id'], load: () => import('./views/problem.js') },
  { re: /^\/calculus\/final\/labs$/, nav: 'labs', load: () => import('./views/final/labs.js') },
  { re: /^\/calculus\/final\/labs\/(motion|implicit|volumes|complex|spring|drill|riemann|net-change|optimization|related-rates)$/, nav: 'labs', keys: ['lab'], load: () => import('./views/final/labs.js') },
  { re: /^\/calculus\/review$/, nav: 'review', load: () => import('./views/review.js') },
  // ---- APSC 111 Physics: same structure under /physics
  { re: /^\/physics$/, nav: 'course', load: () => import('./views/physics/course.js') },
  { re: /^\/physics\/midterm1$/, nav: 'midterm1', load: () => import('./views/physics/midterm1.js') },
  { re: /^\/physics\/midterm2$/, nav: 'dashboard', load: () => import('./views/dashboard.js') },
  { re: /^\/physics\/midterm2\/midterms$/, nav: 'midterms', load: () => import('./views/midterms.js') },
  { re: /^\/physics\/midterm2\/midterms\/(pm[1-5])$/, nav: 'midterms', keys: ['exam'], load: () => import('./views/exam-overview.js') },
  { re: /^\/physics\/midterm2\/midterms\/(pm[1-5])\/attempt\/([\w-]+)$/, nav: 'midterms', keys: ['exam', 'attempt'], load: () => import('./views/exam-session.js'), wide: true },
  { re: /^\/physics\/midterm2\/midterms\/(pm[1-5])\/results\/([\w-]+)$/, nav: 'midterms', keys: ['exam', 'attempt'], load: () => import('./views/exam-results.js') },
  { re: /^\/physics\/midterm2\/midterms\/(pm[1-5])\/solutions$/, nav: 'midterms', keys: ['exam'], load: () => import('./views/exam-solutions.js') },
  { re: /^\/physics\/midterm2\/midterms\/(pm[1-5])\/question\/(\d+)$/, nav: 'midterms', keys: ['exam', 'q'], load: () => import('./views/question-practice.js') },
  { re: /^\/physics\/midterm2\/practice$/, nav: 'practice', load: () => import('./views/practice.js') },
  { re: /^\/physics\/midterm2\/practice\/([\w-]+)$/, nav: 'practice', keys: ['id'], load: () => import('./views/problem.js') },
  { re: /^\/physics\/midterm2\/formulas$/, nav: 'formulas', load: () => import('./views/formulas.js') },
  { re: /^\/physics\/midterm2\/visualize$/, nav: 'visualize', load: () => import('./views/visualize.js') },
  { re: /^\/physics\/midterm2\/visualize\/(loop|energy|collision|cm)$/, nav: 'visualize', keys: ['lab'], load: () => import('./views/visualize.js') },
  { re: /^\/physics\/final$/, nav: 'final', load: () => import('./views/physics/final-dashboard.js') },
  { re: /^\/physics\/final\/diagnostic$/, nav: 'diagnostic', fix: () => ({ exam: 'pdiag' }), load: () => import('./views/exam-overview.js') },
  { re: /^\/physics\/final\/diagnostic\/attempt\/([\w-]+)$/, nav: 'diagnostic', keys: ['attempt'], fix: (q) => ({ ...q, exam: 'pdiag' }), load: () => import('./views/exam-session.js'), wide: true },
  { re: /^\/physics\/final\/diagnostic\/results\/([\w-]+)$/, nav: 'diagnostic', keys: ['attempt'], fix: (q) => ({ ...q, exam: 'pdiag' }), load: () => import('./views/exam-results.js') },
  { re: /^\/physics\/final\/diagnostic\/solutions$/, nav: 'diagnostic', fix: () => ({ exam: 'pdiag' }), load: () => import('./views/exam-solutions.js') },
  { re: /^\/physics\/final\/diagnostic\/question\/(\d+)$/, nav: 'diagnostic', keys: ['q'], fix: (q) => ({ ...q, exam: 'pdiag' }), load: () => import('./views/question-practice.js') },
  { re: /^\/physics\/final\/practice$/, nav: 'final-practice', load: () => import('./views/practice.js') },
  { re: /^\/physics\/final\/practice\/([\w-]+)$/, nav: 'final-practice', keys: ['id'], load: () => import('./views/problem.js') },
  { re: /^\/physics\/final\/finals$/, nav: 'finals', load: () => import('./views/physics/finals.js'), doc: 'finals' },
  { re: /^\/physics\/final\/finals\/([a-e])$/, nav: 'finals', keys: ['which'], fix: (q) => ({ exam: `pf${q.which}` }), load: () => import('./views/exam-overview.js') },
  { re: /^\/physics\/final\/finals\/([a-e])\/attempt\/([\w-]+)$/, nav: 'finals', keys: ['which', 'attempt'], fix: (q) => ({ exam: `pf${q.which}`, attempt: q.attempt }), load: () => import('./views/exam-session.js'), wide: true },
  { re: /^\/physics\/final\/finals\/([a-e])\/results\/([\w-]+)$/, nav: 'finals', keys: ['which', 'attempt'], fix: (q) => ({ exam: `pf${q.which}`, attempt: q.attempt }), load: () => import('./views/exam-results.js') },
  { re: /^\/physics\/final\/finals\/([a-e])\/solutions$/, nav: 'keys', keys: ['which'], fix: (q) => ({ exam: `pf${q.which}` }), load: () => import('./views/exam-solutions.js') },
  { re: /^\/physics\/final\/finals\/([a-e])\/question\/(\d+)$/, nav: 'finals', keys: ['which', 'q'], fix: (q) => ({ exam: `pf${q.which}`, q: q.q }), load: () => import('./views/question-practice.js') },
  { re: /^\/physics\/final\/keys$/, nav: 'keys', load: () => import('./views/physics/finals.js'), doc: 'keys' },
  { re: /^\/physics\/final\/keys\/([a-e])$/, nav: 'keys', keys: ['which'], fix: (q) => ({ exam: `pf${q.which}` }), load: () => import('./views/exam-solutions.js') },
  { re: /^\/physics\/final\/guide$/, nav: 'guide', load: () => import('./views/physics/docs.js'), doc: 'guide' },
  { re: /^\/physics\/final\/formulas$/, nav: 'final-formulas', load: () => import('./views/formulas.js') },
  { re: /^\/physics\/final\/top20$/, nav: 'top20', load: () => import('./views/physics/docs.js'), doc: 'top20' },
  { re: /^\/physics\/final\/anatomy$/, nav: 'anatomy', load: () => import('./views/physics/anatomy.js') },
  { re: /^\/physics\/final\/labs$/, nav: 'labs', load: () => import('./views/physics/labs.js') },
  { re: /^\/physics\/final\/labs\/(rod|race|wheel|beam|loop|energy|collision|cm)$/, nav: 'labs', keys: ['lab'], load: () => import('./views/physics/labs.js') },
  { re: /^\/physics\/review$/, nav: 'review', load: () => import('./views/review.js') },
  // Chem (APSC 131) and Rocks (APSC 151) study kits
  { re: /^\/chem$/, nav: 'course', load: () => import('./views/chem/course.js') },
  { re: /^\/chem\/midterm$/, nav: 'course', load: () => import('./views/chem/course.js') },
  { re: /^\/chem\/midterm\/plan$/, nav: 'kit-plan', page: 'plan', load: () => import('./views/chem/pages.js') },
  { re: /^\/chem\/midterm\/topics$/, nav: 'kit-topics', page: 'topics', load: () => import('./views/chem/pages.js') },
  { re: /^\/chem\/midterm\/memorize$/, nav: 'kit-memorize', page: 'memorize', load: () => import('./views/chem/pages.js') },
  { re: /^\/chem\/midterm\/flashcards$/, nav: 'kit-flashcards', load: () => import('./views/chem/flashcards.js') },
  { re: /^\/chem\/midterm\/match$/, nav: 'kit-match', load: () => import('./views/chem/match.js') },
  { re: /^\/chem\/midterm\/midterms$/, nav: 'kit-midterms', load: () => import('./views/chem/midterms.js') },
  { re: /^\/chem\/midterm\/midterms\/([1-4])$/, nav: 'kit-midterms', keys: ['n'], load: () => import('./views/chem/midterms.js') },
  { re: /^\/chem\/midterm\/midterms\/([1-4])\/key$/, nav: 'kit-midterms', keys: ['n'], page: 'key', load: () => import('./views/chem/midterms.js') },
  { re: /^\/chem\/midterm\/mechanisms$/, nav: 'kit-mechanisms', page: 'mechanisms', load: () => import('./views/chem/midterms.js') },
  { re: /^\/chem\/midterm\/drill$/, nav: 'kit-drill', page: 'midterm', load: () => import('./views/chem/drill.js') },
  { re: /^\/chem\/final$/, nav: 'kit-finals', load: () => import('./views/chem/finals.js') },
  { re: /^\/chem\/final\/finals$/, nav: 'kit-finals', load: () => import('./views/chem/finals.js') },
  { re: /^\/chem\/final\/finals\/([1-5])$/, nav: 'kit-finals', keys: ['n'], load: () => import('./views/chem/finals.js') },
  { re: /^\/chem\/final\/finals\/([1-5])\/key$/, nav: 'kit-finals', keys: ['n'], page: 'key', load: () => import('./views/chem/finals.js') },
  { re: /^\/chem\/final\/practice$/, nav: 'kit-practice', load: () => import('./views/chem/practice.js') },
  { re: /^\/chem\/final\/drill$/, nav: 'kit-final-drill', page: 'final', load: () => import('./views/chem/drill.js') },
  { re: /^\/rocks\/midterm\/midterms$/, nav: 'kit-midterms', load: () => import('./views/rocks/midterms.js') },
  { re: /^\/rocks\/midterm\/midterms\/([1-5])$/, nav: 'kit-midterms', keys: ['n'], load: () => import('./views/rocks/midterms.js') },
  { re: /^\/rocks$/, nav: 'course', track: 'final', load: () => import('./views/rocks/course.js') },
  { re: /^\/rocks\/final$/, nav: 'course', track: 'final', load: () => import('./views/rocks/course.js') },
  { re: /^\/rocks\/final\/mock$/, nav: 'kitf-mock', track: 'mock', load: () => import('./views/rocks/midterms.js') },
  { re: /^\/rocks\/final\/mock\/([1-7])$/, nav: 'kitf-mock', track: 'mock', keys: ['n'], load: () => import('./views/rocks/midterms.js') },
  { re: /^\/rocks\/final\/practice$/, nav: 'kitf-practice', track: 'final', load: () => import('./views/rocks/midterms.js') },
  { re: /^\/rocks\/final\/practice\/([1-4])$/, nav: 'kitf-practice', track: 'final', keys: ['n'], load: () => import('./views/rocks/midterms.js') },
  { re: /^\/rocks\/final\/topics$/, nav: 'kitf-topics', track: 'final', page: 'topics', load: () => import('./views/rocks/pages.js') },
  { re: /^\/rocks\/final\/memorize$/, nav: 'kitf-memorize', track: 'final', page: 'memorize', load: () => import('./views/rocks/pages.js') },
  { re: /^\/rocks\/final\/calculations$/, nav: 'kitf-calculations', track: 'final', page: 'calculations', load: () => import('./views/rocks/pages.js') },
  { re: /^\/rocks\/final\/drills$/, nav: 'kitf-drills', track: 'final', load: () => import('./views/rocks/drills.js') },
  { re: /^\/rocks\/final\/flashcards$/, nav: 'kitf-flashcards', track: 'final', load: () => import('./views/rocks/flashcards.js') },
  { re: /^\/rocks\/midterm$/, nav: 'course', load: () => import('./views/rocks/course.js') },
  { re: /^\/rocks\/midterm\/topics$/, nav: 'kit-topics', page: 'topics', load: () => import('./views/rocks/pages.js') },
  { re: /^\/rocks\/midterm\/memorize$/, nav: 'kit-memorize', page: 'memorize', load: () => import('./views/rocks/pages.js') },
  { re: /^\/rocks\/midterm\/calculations$/, nav: 'kit-calculations', page: 'calculations', load: () => import('./views/rocks/pages.js') },
  { re: /^\/rocks\/midterm\/drills$/, nav: 'kit-drills', load: () => import('./views/rocks/drills.js') },
  { re: /^\/rocks\/midterm\/flashcards$/, nav: 'kit-flashcards', load: () => import('./views/rocks/flashcards.js') },
  ...winterRoutes(),
  { re: /^\/support$/, nav: 'support', load: () => import('./views/support.js') },
  { re: /^\/feedback$/, nav: 'feedback', load: () => import('./views/feedback.js') },
];

// Winter-term courses: one set of routes per course in the catalogue, all on the shared views.
// /apsc172, /apsc172/guide, /apsc172/formulas, /apsc172/midterm/..., /apsc172/final/..., /apsc172/review
function winterRoutes() {
  if (!WINTER_LIST.length) return [];
  const W = `/(apsc(?:${WINTER_LIST.map((c) => c.num).join('|')}))`;
  const re = (tail) => new RegExp(`^${W}${tail}$`);
  const exam = (q) => ({ ...q, exam: `w${q.w.slice(4)}${q.slug}` });
  const out = [
    { re: re(''), nav: 'course', load: () => import('./views/winter/course.js') },
    { re: re('/(?:midterm|final)'), nav: 'course', load: () => import('./views/winter/course.js') },
    { re: re('/guide'), nav: 'w-guide', load: () => import('./views/winter/guide.js') },
    { re: re('/formulas'), nav: 'w-formulas', load: () => import('./views/formulas.js') },
    { re: re('/review'), nav: 'review', load: () => import('./views/review.js') },
  ];
  for (const [seg, list, nav, pnav, slug] of [['midterm', 'midterms', 'midterms', 'practice', 'm\\d'], ['final', 'finals', 'finals', 'final-practice', 'f\\d']]) {
    const base = `/${seg}/${list}`;
    out.push(
      { re: re(base), nav, track: seg, load: () => import('./views/winter/papers.js') },
      { re: re(`${base}/(${slug})`), nav, keys: ['w', 'slug'], fix: exam, load: () => import('./views/exam-overview.js') },
      { re: re(`${base}/(${slug})/attempt/([\\w-]+)`), nav, keys: ['w', 'slug', 'attempt'], fix: exam, load: () => import('./views/exam-session.js'), wide: true },
      { re: re(`${base}/(${slug})/results/([\\w-]+)`), nav, keys: ['w', 'slug', 'attempt'], fix: exam, load: () => import('./views/exam-results.js') },
      { re: re(`${base}/(${slug})/solutions`), nav, keys: ['w', 'slug'], fix: exam, load: () => import('./views/exam-solutions.js') },
      { re: re(`${base}/(${slug})/question/(\\d+)`), nav, keys: ['w', 'slug', 'q'], fix: exam, load: () => import('./views/question-practice.js') },
      { re: re(`/${seg}/practice`), nav: pnav, load: () => import('./views/practice.js') },
      { re: re(`/${seg}/practice/([\\w-]+)`), nav: pnav, keys: ['w', 'id'], load: () => import('./views/problem.js') },
    );
  }
  return out;
}

// Links shared before the First Year Engineering update keep working.
const LEGACY = [
  [/^\/calculus\/test2(\/.*)?$/, (m) => `${T2}${m[1] || ''}`],
  [/^\/midterms(\/.*)?$/, (m) => `${T2}/midterms${m[1] || ''}`],
  [/^\/practice(\/.*)?$/, (m) => `${T2}/practice${m[1] || ''}`],
  [/^\/formulas$/, () => `${T2}/formulas`],
  [/^\/visualize(\/.*)?$/, (m) => `${T2}/visualize${m[1] || ''}`],
  [/^\/review$/, () => '/calculus/review'],
  [/^\/final(\/.*)?$/, (m) => `/calculus/final${m[1] || ''}`],
];
function legacyTarget(path) {
  for (const [re, to] of LEGACY) { const m = re.exec(path); if (m) return to(m); }
  return null;
}

const main = $('#main');
let cleanup = null;
let renderToken = 0;

function match(path) {
  const clean = path.replace(/\/+$/, '') || '/';
  for (const r of ROUTES) {
    const m = r.re.exec(clean);
    if (m) {
      const params = {};
      (r.keys || []).forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
      return { route: r, params: r.fix ? r.fix(params) : params };
    }
  }
  return null;
}

export async function navigate(path, { replace = false, scroll = true } = {}) {
  const url = new URL(path, location.origin);
  if (url.origin !== location.origin) { location.href = path; return; }
  const target = url.pathname + url.search + url.hash;
  if (replace) history.replaceState({}, '', target);
  else if (target !== location.pathname + location.search + location.hash) history.pushState({}, '', target);
  await renderRoute({ scroll });
}

async function renderRoute({ scroll = true } = {}) {
  const token = ++renderToken;
  if (typeof cleanup === 'function') {
    try { cleanup(); } catch (e) { console.error(e); }
  }
  cleanup = null;
  closeMenu();
  const legacy = legacyTarget(location.pathname.replace(/\/+$/, '') || '/');
  if (legacy) { history.replaceState({}, '', legacy + location.search + location.hash); }
  const found = match(location.pathname);
  renderChrome(courseOf(location.pathname));
  $$('.nav a, .sidebar-links a').forEach((a) => {
    if (found && a.dataset.nav === found.route.nav) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  const view = document.createElement('div');
  view.className = 'view';
  main.replaceChildren(view);

  if (!found) {
    const nf = await import('./views/not-found.js');
    const res = await nf.default({ el: view, params: {}, query: new URLSearchParams(location.search), navigate });
    finish(view, res, scroll);
    setMeta(false, res);
    return;
  }
  try {
    const mod = await found.route.load();
    if (token !== renderToken) return;
    const res = await mod.default({ el: view, params: found.params, query: new URLSearchParams(location.search), navigate, route: found.route });
    if (token !== renderToken) { if (res && typeof res.cleanup === 'function') res.cleanup(); return; }
    finish(view, res, scroll);
    setMeta(true, res);
  } catch (err) {
    console.error(err);
    view.className = 'view read';
    view.innerHTML = `<h1 class="page-title" tabindex="-1">Something went wrong</h1>
      <div class="notice bad"><p>This page failed to load: ${esc(err.message || err)}</p>
      <p><button class="btn small secondary" type="button" data-reload>Reload the page</button></p></div>`;
    view.querySelector('[data-reload]').addEventListener('click', () => location.reload());
    document.title = 'Error · First Year Engineering Study Lab';
    setMeta(false, null);
  }
}

const T2_NAV = new Set(['dashboard', 'midterms', 'practice', 'formulas', 'visualize']);
const FINAL_NAV = new Set(['final', 'diagnostic', 'finals', 'keys', 'guide', 'final-formulas', 'top20', 'anatomy', 'labs']);
function finish(view, res, scroll) {
  cleanup = res && res.cleanup;
  const found = match(location.pathname);
  if (found && T2_NAV.has(found.route.nav)) view.classList.add('track-t2');
  if (found && FINAL_NAV.has(found.route.nav)) view.classList.add('track-final');
  const title = res && res.title;
  document.title = res && res.fullTitle ? res.fullTitle : title ? `${title} · First Year Engineering Study Lab` : 'First Year Engineering Study Lab';
  wireShareButtons(view);
  if (location.hash) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) { requestAnimationFrame(() => target.scrollIntoView({ block: 'start' })); return; }
  }
  if (scroll) window.scrollTo(0, 0);
  const h1 = view.querySelector('h1');
  if (h1) {
    h1.setAttribute('tabindex', '-1');
    h1.focus({ preventScroll: true });
  }
}

// ---------------------------------------------------------------- search and link metadata
// Every route is served by the same index.html, so the description, canonical link and
// robots rule are set here once the route is known. Personal pages (saved attempts,
// results, the review list) and unknown paths are kept out of search results.
const DEFAULT_DESC = $('meta[name="description"]')?.getAttribute('content') || '';
const WINTER_PRIVATE = /^\/apsc\d{3}\/(review$|(midterm\/midterms|final\/finals)\/[a-z]\d\/(attempt|results)\/)/;
const PRIVATE = /^\/(calculus\/(review$|midterm2\/midterms\/m[1-5]\/(attempt|results)\/)|physics\/(review$|midterm2\/midterms\/pm[1-5]\/(attempt|results)\/|final\/(finals\/[a-e]|diagnostic)\/(attempt|results)\/))/;

function physicsDescription(path) {
  let m;
  const p = path.replace(/^\/physics\/midterm2/, '');
  if (path === '/physics') return 'APSC 111 Physics I at Queen\u2019s: five Midterm 2 practice papers with answer checking and worked solutions, a diagnostic and five cumulative practice finals, a study guide, formula-sheet notes and interactive physics labs. Free and unofficial.';
  if (path === '/physics/midterm1') return 'APSC 111 Midterm 1 prep: recipes, traps and worked F23\u2013F25 walkthroughs for projectiles, rotating wheels and belts, and forces on ramps, plus seven exam-style practice problems with solutions.';
  if (path === '/physics/midterm2') return 'APSC 111 Midterm 2 (Nov 17): five practice midterms with answer checking, practice problems, the annotated formula sheet and physics simulations.';
  if (p === '/midterms') return 'Five full-length APSC 111 Midterm 2 practice papers in the real format: 8 multiple choice and 4 long answers. Write them timed or untimed, get answers checked instantly, then mark them with worked solutions.';
  if ((m = /^\/midterms\/pm([1-5])$/.exec(p))) return `APSC 111 Midterm 2 Practice Midterm ${m[1]}: write it timed, untimed or on paper, get your answers checked, then mark it with the full solution key.`;
  if ((m = /^\/midterms\/pm([1-5])\/solutions$/.exec(p))) return `Worked solutions and the marking scheme for APSC 111 Practice Midterm ${m[1]}, with the principle, the equations and the trap for every question.`;
  if (p.startsWith('/midterms/')) return 'Retry a question from an APSC 111 practice midterm, with answer checking and the worked solution.';
  if (p === '/practice') return 'APSC 111 Midterm 2 practice problems checked as you go, with hints and full solutions: 63 problems on circular motion, work and energy, springs, power, momentum, collisions and centre of mass, plus the kinematics and forces inside them.';
  if (p.startsWith('/practice/')) return 'An APSC 111 practice problem with instant answer checking, a hint and a full solution.';
  if (p === '/formulas') return 'The APSC 111 formula sheet, annotated: when each equation applies, its sign conventions, and the traps that cost marks.';
  if (p.startsWith('/visualize')) return 'Interactive physics simulations for APSC 111: a vertical loop, an energy chain, a collision lab and the centre of mass.';
  if (path === '/physics/final') return 'APSC 111 final exam preparation: a diagnostic, five cumulative practice finals in the recent 10 + 6 format with worked solutions, a study guide, formula-sheet notes, Top 20 and rotation and equilibrium labs.';
  if (path.startsWith('/physics/final/diagnostic')) return 'A 40-minute diagnostic for the APSC 111 final, one question per topic, that points to what to repair first.';
  if (path.startsWith('/physics/final/finals')) return 'Five original APSC 111 practice finals (3 hours, 10 multiple choice + 6 long answers, 34 marks), each with at least two rotation questions and one equilibrium question.';
  if (path === '/physics/final/practice') return 'APSC 111 final exam practice problems checked as you go: 88 problems over 20 sections covering the whole course, from kinematics, forces, energy and momentum to rolling, torque, moment of inertia and static equilibrium.';
  if (path.startsWith('/physics/final/practice/')) return 'An APSC 111 final exam practice problem with instant answer checking, a hint and a worked solution.';
  if (path.startsWith('/physics/final/keys')) return 'Full worked solutions for the APSC 111 practice finals: the principle, the equations, numbers with units, and the marking scheme for every part.';
  if (path === '/physics/final/guide') return 'APSC 111 final exam study guide: recipes, traps and walkthroughs of past-paper questions for kinematics, forces, energy, momentum, rotation and equilibrium.';
  if (path === '/physics/final/formulas') return 'The APSC 111 formula sheet for the final, annotated with when each line applies, including rotation and equilibrium.';
  if (path === '/physics/final/top20') return 'The concepts that carry the APSC 111 final and the mistakes that cost the most marks, from three past finals.';
  if (path === '/physics/final/anatomy') return 'What the APSC 111 final looks like: the format, where the long-answer marks have gone across F21, F22 and the most recent paper.';
  if (path.startsWith('/physics/final/labs')) return 'Interactive labs for the APSC 111 final: a pivoted rod, a rolling race, velocities on a rolling wheel and a beam held by a cable, plus the Midterm 2 simulations.';
  return DEFAULT_DESC;
}

function kitDescription(path) {
  if (path === '/chem' || path === '/chem/midterm') return 'APSC 131 Chemistry at Queen\u2019s: a free study kit for the midterm material (Lectures 1\u201319) with 241 flashcards, worked past-exam questions, match and ordering games, a memorization guide and a topic map.';
  if (path === '/chem/midterm/plan') return 'APSC 131 midterm scope: the 14-topic list, a nine-day study plan, the exam format and which parts of the F23\u2013F25 papers still apply.';
  if (path === '/chem/midterm/topics') return 'The 13 APSC 131 midterm topics in lecture order: what you should be able to do for each and the wording that signals it on an exam.';
  if (path === '/chem/midterm/memorize') return 'APSC 131 memorization guide: rules that are not on the equation sheet, how each process simplifies the First Law, definitions, course data and notation traps.';
  if (path === '/chem/midterm/flashcards') return 'APSC 131 flashcards: 241 cards in 14 decks covering reactivity and First Law thermodynamics, with worked past-exam questions and practice problems.';
  if (path === '/chem/midterm/match') return 'APSC 131 Mix and Match: match 213 term pairs and put 53 procedures, rankings and scales in order, across Lectures 2\u201319.';
  if (path === '/chem/midterm/midterms') return 'Four full-length APSC 131 practice midterms in the real format (3 hours, five free-response questions, 100 points), each with a worked answer key, marks and diagrams.';
  if (/^\/chem\/midterm\/midterms\/\d\/key$/.test(path)) return 'Worked answer key for an APSC 131 practice midterm: setup, numbers, what each mark is for, and diagrams for mechanisms, P-V work and energy balances.';
  if (/^\/chem\/midterm\/midterms\/\d$/.test(path)) return 'An APSC 131 practice midterm: five 20-point free-response questions on reactivity and First Law thermodynamics, with a worked answer key.';
  if (path === '/chem/final' || path === '/chem/final/finals') return 'Five full-length APSC 131 practice finals in the real format (3 hours, six free-response questions, 100 points): three at exam level and two hard, each with a worked answer key.';
  if (/^\/chem\/final\/finals\/\d\/key$/.test(path)) return 'Worked answer key for an APSC 131 practice final: setup, numbers with units, what each mark is for, and diagrams for MO theory, energy balances and stress-strain curves.';
  if (/^\/chem\/final\/finals\/\d$/.test(path)) return 'An APSC 131 practice final: six free-response questions on reactivity, thermodynamics and engineering materials, worth 100 points, with a worked answer key.';
  if (path === '/chem/final/practice') return 'Sixty APSC 131 final practice questions in 12 topics, from bonding and energy balances to Gibbs energy, semiconductors and polymers, each with a full worked solution.';
  if (path === '/chem/final/drill') return 'APSC 131 final exam drill: 56 step-by-step problems covering Lectures 2\u201333, from reactivity and entropy to semiconductors, polymers and material selection, with instant feedback on every step.';
  if (path === '/chem/midterm/drill') return 'APSC 131 midterm step drill: 28 step-by-step problems on reactivity, mechanisms and First Law energy balances, with instant feedback and energy-term cross-outs.';
  if (path === '/chem/midterm/mechanisms') return 'Five APSC 131 electron-pushing mechanism drills with a full key: saponification, amide formation, borohydride reduction, hydration and ether synthesis.';
  if (path === '/rocks/midterm/midterms') return 'Five APSC 151 practice midterms: 150 multiple-choice questions with instant feedback and an explanation of every answer.';
  if (/^\/rocks\/midterm\/midterms\/\d$/.test(path)) return 'An APSC 151 practice midterm: 30 multiple-choice questions with instant feedback, explanations and a per-topic summary.';
  if (path === '/rocks' || path === '/rocks/final') return 'APSC 151 Earth Systems Engineering at Queen\u2019s: a free final exam kit for the whole course with seven mock finals in the real exam format (700 questions), four practice finals (190 questions), 704 flashcards, memory diagrams, 41 ordering and 44 matching drills, 42 worked calculations and the topics both past finals repeated.';
  if (path === '/rocks/final/mock') return 'Seven original APSC 151 mock finals in the Fall 2026 exam format: 100 multiple-choice questions each (93 conceptual, 7 calculations), marked out of 107, with an explanation for every answer.';
  if (path === '/rocks/final/practice') return 'Four original APSC 151 practice finals, including a full-length 100-question paper: 190 multiple-choice questions across the whole course, with instant feedback and an explanation of every answer.';
  if (path === '/rocks/final/topics') return 'APSC 151 final exam topics, lecture by lecture from minerals to intercultural competence: structural geology, tunnelling, petroleum, groundwater, energy, mining, tailings and risk, each with its engineering link.';
  if (path === '/rocks/final/memorize') return 'APSC 151 final exam memorization guide: diagrams with a self-test mode, reference notes for every lecture and a table of the topics both past finals asked about.';
  if (path === '/rocks/final/drills') return 'APSC 151 final exam drills: put 41 sequences in order and match 44 sets of pairs, from Bowen\u2019s series to risk analysis techniques.';
  if (path === '/rocks/final/calculations') return 'Worked APSC 151 final exam calculations: factor of safety, Q-system, hydraulic head and travel time, hydro turbines, ore grade, runout thickness, radiometric age and more.';
  if (path === '/rocks/final/flashcards') return 'APSC 151 final exam flashcards: 704 cards, one deck per lecture and lab plus past-final repeats.';
  if (path === '/rocks/midterm') return 'APSC 151 Earth Systems Engineering at Queen\u2019s: a free study kit for the midterm material with 428 flashcards, memory diagrams, ordering and matching drills and worked calculations.';
  if (path === '/rocks/midterm/topics') return 'APSC 151 lecture by lecture: minerals, plate tectonics, igneous, sedimentary and metamorphic rocks, glaciers, geophysics, resources, hazards and geotechnical engineering, each with its engineering link.';
  if (path === '/rocks/midterm/memorize') return 'APSC 151 memorization guide: Bowen\u2019s reaction series, the rock cycle, geologic time, Mohs hardness and metamorphic grade as diagrams with a self-test mode, plus reference tables and every formula.';
  if (path === '/rocks/midterm/drills') return 'APSC 151 drills: put 22 geological sequences in order and match 24 sets of pairs, from Bowen\u2019s series to dam failure modes.';
  if (path === '/rocks/midterm/calculations') return 'Worked APSC 151 calculations: factor of safety, shear strength, porosity and density, Young\u2019s modulus, UCS, aggregate supply, critical angle and locating a source.';
  if (path === '/rocks/midterm/flashcards') return 'APSC 151 flashcards: 428 cards, one deck per lecture and lab from minerals to georisk.';
  return DEFAULT_DESC;
}

function winterDescription(path) {
  const c = courseOf(path);
  const mid = c.exams.filter((e) => e.track === 'mid').length;
  const fin = c.exams.filter((e) => e.track === 'final').length;
  const n = c.counts.mid + c.counts.final;
  const tail = 'Free, unofficial and built from the published course description.';
  if (path.endsWith('/guide')) return `${c.code} ${c.long} study guide: ${c.counts.guide} sections in topic order, each with the idea, the method, a worked example and the usual trap. ${tail}`;
  if (path.endsWith('/formulas')) return `${c.code} ${c.long} formula and concept sheet: ${c.counts.formulas} searchable sections with the formulas, when each applies and the mistakes to avoid. ${tail}`;
  if (path.includes('/midterm/practice')) return `${c.code} practice problems for the first half of the course (${c.counts.mid} problems), with answer checking, hints and full worked solutions.`;
  if (path.includes('/final/practice')) return `${c.code} practice problems for the second half of the course (${c.counts.final} problems), with answer checking, hints and full worked solutions.`;
  if (path.includes('/midterm/midterms')) return `An original ${c.code} practice midterm on the first half of the course, with answer checking and a worked solution key. ${tail}`;
  if (path.includes('/final/finals')) return `An original, cumulative ${c.code} practice final with answer checking and a worked solution key. ${tail}`;
  return `${c.code} ${c.long} at Queen\u2019s: a study guide, a formula sheet, ${n} practice problems with answer checking, ${mid} practice midterm${mid === 1 ? '' : 's'} and ${fin} cumulative practice final${fin === 1 ? '' : 's'} with worked solutions. ${tail}`;
}

function routeDescription(path) {
  if (/^\/apsc\d{3}(\/|$)/.test(path) && courseOf(path).winter) return winterDescription(path);
  if (path === '/physics' || path.startsWith('/physics/')) return physicsDescription(path);
  if (/^\/(chem|rocks)(\/|$)/.test(path)) return kitDescription(path);
  let m;
  const p = path.replace(/^\/calculus\/midterm2/, '');
  if (path === '/' || path === '/calculus') return 'APSC 171 Calculus I at Queen\u2019s: Midterm 2 practice papers with answer checking and worked solutions, three cumulative practice finals, study guides, formula sheets and interactive labs. Free and unofficial.';
  if (path === '/calculus/midterm2') return 'APSC 171 Midterm 2 (Weeks 5\u20138): five practice midterms with answer checking, practice problems, a searchable formula sheet and calculus visualizations.';
  if (p === '/midterms') return 'Five full-length APSC 171 Midterm 2 practice papers in the real test\u2019s format. Write them timed or untimed, get final answers checked instantly, then mark them with worked solutions.';
  if ((m = /^\/midterms\/m([1-5])$/.exec(p))) return `APSC 171 Midterm 2 Practice Midterm ${m[1]}: write it timed, untimed or on paper, get your answers checked, then mark it with the full solution key.`;
  if ((m = /^\/midterms\/m([1-5])\/solutions$/.exec(p))) return `Worked solutions and the marking scheme for APSC 171 Midterm 2 Practice Midterm ${m[1]}, with a verification step and the common traps for every question.`;
  if ((m = /^\/midterms\/m([1-5])\/question\/(\d+)$/.exec(p))) return `Retry question ${m[2]} of APSC 171 Midterm 2 Practice Midterm ${m[1]}, with answer checking and the worked solution.`;
  if (p === '/practice') return 'Short APSC 171 calculus problems checked as you go, with hints and full solutions: implicit differentiation, related rates, optimization, Riemann sums, the FTC, substitution and integration by parts.';
  if (p === '/practice/drill') return 'Which integration technique? Pick the first move for 24 integrals (substitution, parts or algebra) and see why it works.';
  if (p.startsWith('/practice/')) return 'An APSC 171 Midterm 2 practice problem with instant answer checking, hints and a full solution.';
  if (p === '/formulas') return 'Searchable APSC 171 Midterm 2 formula sheet: differentiation and integration rules, step-by-step procedures and a table of common traps.';
  if (p.startsWith('/visualize')) return 'Interactive calculus visualizations for APSC 171: implicit differentiation on conics, Riemann sums, net change, optimization and related rates you can drag and explore.';
  if (path === '/calculus/final') return 'APSC 171 final exam preparation: a diagnostic, three cumulative practice finals in the real 11-question format with solution keys, a study guide, formula sheet, Top-20 list and interactive labs.';
  if (path === '/calculus/final/diagnostic') return 'A 60-minute, 16-question diagnostic for the APSC 171 final with an answer key and a weakness map that points to what to repair first.';
  if (path.startsWith('/calculus/final/finals')) return 'Three original APSC 171 practice finals (3 hours, 11 questions, 80 marks) in the question order every final since 2022 has used, with timers and printable PDFs.';
  if (path.startsWith('/calculus/final/keys')) return 'Full solution keys for the APSC 171 practice finals: working for every part, a marking scheme, a verification step and the trap each question sets.';
  if (path === '/calculus/final/guide') return 'APSC 171 final exam study guide: one section per week of the course with the idea, the procedure, a worked example from a past final and the common trap.';
  if (path === '/calculus/final/formulas') return 'Two-page APSC 171 final exam formula sheet with method-selection boxes: derivatives, integrals, Riemann sums, area, volume, work, partial fractions, complex numbers and the spring-mass equation.';
  if (path === '/calculus/final/top20') return 'The 20 concepts that carry the APSC 171 final and the mistakes that cost the most marks, each with a cue, the error and a self-test.';
  if (path === '/calculus/final/anatomy') return 'What the APSC 171 final looks like, from the 2013\u20132024 ExamBank papers: the 11-question template, marks per question, recycled questions and topics no longer examined.';
  if (path === '/calculus/final/practice') return 'APSC 171 final exam practice problems checked as you go: 112 problems over 14 sections covering Weeks 1\u201311, from vectors and parametric motion to partial fractions, volumes, work, complex numbers and spring\u2013mass equations.';
  if (path.startsWith('/calculus/final/practice/')) return 'An APSC 171 final exam practice problem with instant answer checking, a hint and a worked solution.';
  if (path.startsWith('/calculus/final/labs')) return 'Interactive labs for the APSC 171 final: motion and vector functions, implicit differentiation on conics, volumes about a shifted axis, the complex plane, the spring-mass equation, Riemann sums, net change, optimization and related rates.';
  return DEFAULT_DESC;
}

function headTag(selector, create) {
  let el = document.head.querySelector(selector);
  if (!el && create) { el = create(); document.head.appendChild(el); }
  return el;
}

function setMeta(known, res) {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const indexable = known && !PRIVATE.test(path) && !WINTER_PRIVATE.test(path);
  const desc = (res && res.description) || routeDescription(path);
  headTag('meta[name="description"]')?.setAttribute('content', desc);

  const canonical = headTag('link[rel="canonical"]', indexable && (() => { const l = document.createElement('link'); l.rel = 'canonical'; return l; }));
  if (indexable) canonical.href = SITE_URL + (path === '/' ? '/' : path);
  else canonical?.remove();

  const robots = headTag('meta[name="robots"]', !indexable && (() => { const m = document.createElement('meta'); m.name = 'robots'; return m; }));
  if (!indexable) robots.content = 'noindex';
  else robots?.remove();
}

// ---------------------------------------------------------------- links
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href]');
  if (!a || a.target || a.hasAttribute('download') || a.dataset.external !== undefined) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return; // files (pdf, json, svg…)
  if (url.pathname === location.pathname && url.search === location.search && url.hash) return; // in-page anchor
  e.preventDefault();
  navigate(url.pathname + url.search + url.hash);
});
window.addEventListener('popstate', () => renderRoute({ scroll: false }));

// ---------------------------------------------------------------- mobile menu
const menuBtn = $('#menu-button');
function closeMenu() {
  document.body.classList.remove('nav-open');
  if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
}
menuBtn?.addEventListener('click', () => {
  const open = !document.body.classList.contains('nav-open');
  document.body.classList.toggle('nav-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  if (open) $('#sidebar .nav a')?.focus();
});
$('#nav-scrim')?.addEventListener('click', closeMenu);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { closeMenu(); menuBtn?.focus(); } });

// ---------------------------------------------------------------- course chrome
// The coursebar tabs, the topbar brand and the sidebar are drawn for whichever course the
// URL belongs to. index.html ships the calculus sidebar for no-JS readers and search engines.
let chromeCourse = null;
function sidebarHTML(c) {
  if (c.winter) {
    const mids = c.exams.filter((e) => e.track === 'mid').length;
    const fins = c.exams.filter((e) => e.track === 'final').length;
    return `
      <a class="brand" href="${c.base}"><span class="brand-eyebrow">${c.code} · Winter term</span><span class="brand-name">${c.name}</span></a>
      <ul class="nav"><li><a href="${c.base}" data-nav="course">Course overview</a></li></ul>
      <div class="nav-group"><span class="gl">Whole course</span><span class="gs">By topic, from the course description</span></div>
      <ul class="nav">
        <li><a href="${c.base}/guide" data-nav="w-guide">Study guide</a></li>
        <li><a href="${c.base}/formulas" data-nav="w-formulas">Formula sheet</a></li>
      </ul>
      <div class="nav-group"><span class="gl"><i class="sw t2"></i>Midterm prep</span><span class="gs">First half · ${c.midScope}</span></div>
      <ul class="nav t2">
        <li><a href="${c.mid}/midterms" data-nav="midterms">Practice midterm${mids === 1 ? '' : 's'}</a></li>
        <li><a href="${c.mid}/practice" data-nav="practice">Practice problems</a></li>
      </ul>
      <div class="nav-group"><span class="gl"><i class="sw final"></i>Final exam prep</span><span class="gs">Whole course · cumulative</span></div>
      <ul class="nav final">
        <li><a href="${c.final}/finals" data-nav="finals">Practice final${fins === 1 ? '' : 's'}</a></li>
        <li><a href="${c.final}/practice" data-nav="final-practice">Practice problems</a></li>
      </ul>
      <div class="nav-group"><span class="gl">Both</span></div>
      <ul class="nav"><li><a href="${c.review}" data-nav="review">Review mistakes <span class="count" id="mistake-count"></span></a></li></ul>
      <div class="sidebar-foot">
        <span class="test-date">Unofficial</span>
        <span class="small">Built from the published course description. Test dates and formats come from your instructor.</span>
        <div class="sidebar-links">${FEEDBACK_ON ? '<a href="/feedback" data-nav="feedback">Send feedback</a>' : ''}<button type="button" class="link-btn" data-share>Share this site</button><a href="/support" data-nav="support">Support this site</a><a href="/support#about-me">About me</a></div>
      </div>`;
  }
  if (c.kit) {
    const chem = c.id === 'chem';
    const item = (path, key, label) => `<li><a href="${c.mid}/${path}" data-nav="kit-${key}">${label}</a></li>`;
    return `
      <a class="brand" href="${c.base}"><span class="brand-eyebrow">${c.code} · ${chem ? 'Chemistry' : 'Earth Systems'}</span><span class="brand-name">${c.name}</span></a>
      <ul class="nav"><li><a href="${c.base}" data-nav="course">Course overview</a></li></ul>
      <div class="nav-group"><span class="gl"><i class="sw t2"></i>Midterm kit</span><span class="gs">${chem ? 'Lectures 1–19 · written Thu Nov 5' : 'Weeks 1–7 · Labs 1–3 · written Tue Nov 3'}</span></div>
      <ul class="nav t2">
        ${chem
    ? item('midterms', 'midterms', 'Practice midterms') + item('plan', 'plan', 'Scope and plan') + item('topics', 'topics', 'Topics') + item('memorize', 'memorize', 'Memorize') + item('flashcards', 'flashcards', 'Flashcards') + item('match', 'match', 'Mix and Match') + item('drill', 'drill', 'Step drill') + item('mechanisms', 'mechanisms', 'Mechanism drills')
    : item('midterms', 'midterms', 'Practice midterms') + item('topics', 'topics', 'Topics to understand') + item('memorize', 'memorize', 'Memorization guide') + item('drills', 'drills', 'Drills') + item('calculations', 'calculations', 'Calculations') + item('flashcards', 'flashcards', 'Flashcards')}
      </ul>
      ${chem ? `<div class="nav-group"><span class="gl"><i class="sw final"></i>Final exam</span><span class="gs">Lectures 2–33 · cumulative</span></div>
      <ul class="nav final"><li><a href="/chem/final/finals" data-nav="kit-finals">Practice finals</a></li><li><a href="/chem/final/practice" data-nav="kit-practice">Practice questions</a></li><li><a href="/chem/final/drill" data-nav="kit-final-drill">Final drill</a></li></ul>` : `<div class="nav-group"><span class="gl"><i class="sw final"></i>Final exam kit</span><span class="gs">Whole course · L1–L34 · cumulative</span></div>
      <ul class="nav final">${[['mock', 'Mock finals'], ['practice', 'Practice finals'], ['topics', 'Topics to understand'], ['memorize', 'Memorization guide'], ['drills', 'Drills'], ['calculations', 'Calculations'], ['flashcards', 'Flashcards']].map(([p, l]) => `<li><a href="/rocks/final/${p}" data-nav="kitf-${p}">${l}</a></li>`).join('')}</ul>`}
      <div class="sidebar-foot">
        <span class="test-date">Midterm · ${chem ? 'Thu Nov 5, 6:00 PM' : 'Tue Nov 3, 7:00 PM'}</span>
        <span class="countdown" id="countdown"></span>
        <span class="test-date final-date" id="final-date">Final · <a href="${c.base}#date">set your date</a></span>
        <span class="countdown" id="final-countdown"></span>
        <div class="sidebar-links">${FEEDBACK_ON ? '<a href="/feedback" data-nav="feedback">Send feedback</a>' : ''}<button type="button" class="link-btn" data-share>Share this site</button><a href="/support" data-nav="support">Support this site</a><a href="/support#about-me">About me</a></div>
      </div>`;
  }
  if (c.id === 'physics') {
    return `
      <a class="brand" href="/physics"><span class="brand-eyebrow">APSC 111 · Physics I</span><span class="brand-name">Physics</span></a>
      <ul class="nav"><li><a href="/physics" data-nav="course">Course overview</a></li></ul>
      <div class="nav-group"><span class="gl"><i class="sw m1"></i>Midterm 1</span><span class="gs">Projectiles · rotation · forces · written Oct 22</span></div>
      <ul class="nav m1"><li><a href="/physics/midterm1" data-nav="midterm1">Midterm 1 prep</a></li></ul>
      <div class="nav-group"><span class="gl"><i class="sw t2"></i>Midterm 2</span><span class="gs">Circular motion · energy · momentum · Tue Nov 17</span></div>
      <ul class="nav t2">
        <li><a href="/physics/midterm2" data-nav="dashboard">Midterm 2 dashboard</a></li>
        <li><a href="/physics/midterm2/midterms" data-nav="midterms">Practice midterms</a></li>
        <li><a href="/physics/midterm2/practice" data-nav="practice">Practice problems</a></li>
        <li><a href="/physics/midterm2/formulas" data-nav="formulas">Formula sheet</a></li>
        <li><a href="/physics/midterm2/visualize" data-nav="visualize">Visualizations</a></li>
      </ul>
      <div class="nav-group"><span class="gl"><i class="sw final"></i>Final exam</span><span class="gs">Whole course · cumulative</span></div>
      <ul class="nav final">
        <li><a href="/physics/final" data-nav="final">Final dashboard</a></li>
        <li><a href="/physics/final/diagnostic" data-nav="diagnostic">Diagnostic</a></li>
        <li><a href="/physics/final/finals" data-nav="finals">Practice finals A–E</a></li>
        <li><a href="/physics/final/practice" data-nav="final-practice">Practice problems</a></li>
        <li><a href="/physics/final/keys" data-nav="keys">Answer keys</a></li>
        <li><a href="/physics/final/guide" data-nav="guide">Study guide</a></li>
        <li><a href="/physics/final/formulas" data-nav="final-formulas">Formula sheet</a></li>
        <li><a href="/physics/final/top20" data-nav="top20">Top 20 &amp; mistakes</a></li>
        <li><a href="/physics/final/anatomy" data-nav="anatomy">Exam anatomy</a></li>
        <li><a href="/physics/final/labs" data-nav="labs">Labs</a></li>
      </ul>
      <div class="nav-group"><span class="gl">Both</span></div>
      <ul class="nav"><li><a href="/physics/review" data-nav="review">Review mistakes <span class="count" id="mistake-count"></span></a></li></ul>
      <div class="sidebar-foot">
        <span class="test-date">Midterm 2 · Tue Nov 17, 6:30 PM</span>
        <span class="countdown" id="countdown"></span>
        <span class="test-date final-date" id="final-date">Final · <a href="/physics/final#date">set your date</a></span>
        <span class="countdown" id="final-countdown"></span>
        <div class="sidebar-links">${FEEDBACK_ON ? '<a href="/feedback" data-nav="feedback">Send feedback</a>' : ''}<button type="button" class="link-btn" data-share>Share this site</button><a href="/support" data-nav="support">Support this site</a><a href="/support#about-me">About me</a></div>
      </div>`;
  }
  return `
      <a class="brand" href="/calculus"><span class="brand-eyebrow">APSC 171 · Calculus I</span><span class="brand-name">Calculus</span></a>
      <ul class="nav"><li><a href="/calculus" data-nav="course">Course overview</a></li></ul>
      <div class="nav-group"><span class="gl"><i class="sw t2"></i>Midterm 2</span><span class="gs">Weeks 5–8 · Tue Nov 10</span></div>
      <ul class="nav t2">
        <li><a href="/calculus/midterm2" data-nav="dashboard">Midterm 2 dashboard</a></li>
        <li><a href="/calculus/midterm2/midterms" data-nav="midterms">Practice midterms</a></li>
        <li><a href="/calculus/midterm2/practice" data-nav="practice">Practice problems</a></li>
        <li><a href="/calculus/midterm2/formulas" data-nav="formulas">Formula sheet</a></li>
        <li><a href="/calculus/midterm2/visualize" data-nav="visualize">Visualizations</a></li>
      </ul>
      <div class="nav-group"><span class="gl"><i class="sw final"></i>Final exam</span><span class="gs">Weeks 1–11 · cumulative</span></div>
      <ul class="nav final">
        <li><a href="/calculus/final" data-nav="final">Final dashboard</a></li>
        <li><a href="/calculus/final/diagnostic" data-nav="diagnostic">Diagnostic</a></li>
        <li><a href="/calculus/final/finals" data-nav="finals">Practice finals A–C</a></li>
        <li><a href="/calculus/final/practice" data-nav="final-practice">Practice problems</a></li>
        <li><a href="/calculus/final/keys" data-nav="keys">Answer keys</a></li>
        <li><a href="/calculus/final/guide" data-nav="guide">Study guide</a></li>
        <li><a href="/calculus/final/formulas" data-nav="final-formulas">Formula sheet</a></li>
        <li><a href="/calculus/final/top20" data-nav="top20">Top 20 &amp; mistakes</a></li>
        <li><a href="/calculus/final/anatomy" data-nav="anatomy">Exam anatomy</a></li>
        <li><a href="/calculus/final/labs" data-nav="labs">Labs</a></li>
      </ul>
      <div class="nav-group"><span class="gl">Both</span></div>
      <ul class="nav"><li><a href="/calculus/review" data-nav="review">Review mistakes <span class="count" id="mistake-count"></span></a></li></ul>
      <div class="sidebar-foot">
        <span class="test-date">Midterm 2 · Tue Nov 10, 6:30 PM</span>
        <span class="countdown" id="countdown"></span>
        <span class="test-date final-date" id="final-date">Final · <a href="/calculus/final#date">set your date</a></span>
        <span class="countdown" id="final-countdown"></span>
        <div class="sidebar-links">${FEEDBACK_ON ? '<a href="/feedback" data-nav="feedback">Send feedback</a>' : ''}<button type="button" class="link-btn" data-share>Share this site</button><a href="/support" data-nav="support">Support this site</a><a href="/support#about-me">About me</a></div>
      </div>`;
}
// The winter-term tabs are added beside the fall ones, with a Fall / Winter switch that
// chooses which set is on show. Opening a course always shows its own term.
function setTerm(term) {
  $$('.course-tabs .ctab').forEach((a) => { a.hidden = (a.dataset.term || 'fall') !== term; });
  $$('.term-switch button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.term === term)));
}
function buildTerms() {
  const tabs = $('.course-tabs');
  if (!tabs || !WINTER_LIST.length || $('.term-switch')) return;
  const sw = document.createElement('div');
  sw.className = 'term-switch';
  sw.setAttribute('role', 'group');
  sw.setAttribute('aria-label', 'Term');
  sw.innerHTML = '<button type="button" data-term="fall" aria-pressed="true">Fall</button><button type="button" data-term="winter" aria-pressed="false">Winter</button>';
  tabs.before(sw);
  tabs.insertAdjacentHTML('beforeend', WINTER_LIST.map((c) => `<a class="ctab" href="${c.base}" data-course="${c.id}" data-term="winter" hidden><span class="dot"></span>${esc(c.tab)} <span class="code">${c.code}</span></a>`).join(''));
  sw.addEventListener('click', (e) => { const b = e.target.closest('button[data-term]'); if (b) { setTerm(b.dataset.term); tabs.scrollLeft = 0; } });
}
buildTerms();

function renderChrome(c) {
  const onCourse = /^\/(calculus|physics|chem|rocks)(\/|$)/.test(location.pathname) || !!c.winter;
  setTerm(c.winter ? 'winter' : 'fall');
  $$('.course-tabs .ctab').forEach((a) => {
    const active = onCourse && a.dataset.course === c.id;
    if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    // four tabs do not fit on a phone: keep the current one in view
    if (active && a.parentElement.scrollWidth > a.parentElement.clientWidth) a.parentElement.scrollLeft = a.offsetLeft - a.parentElement.offsetLeft - 12;
  });
  if (chromeCourse === c.id) return;
  chromeCourse = c.id;
  document.documentElement.dataset.course = c.id;
  const brand = $('.topbar-brand');
  if (brand) { brand.href = c.base; brand.querySelector('.brand-name').textContent = c.name; }
  const sb = $('#sidebar');
  if (sb) {
    sb.setAttribute('aria-label', c.name);
    sb.innerHTML = sidebarHTML(c);
    wireShareButtons(sb);
  }
  countdown();
  finalCountdown();
  initialMistakeCount();
}

// ---------------------------------------------------------------- sidebar status
function countdown() {
  const el = $('#countdown');
  if (!el) return;
  const c = courseOf(location.pathname);
  if (c.kit) { el.textContent = 'Written. The kit stays up for the final.'; return; }
  const test = c.id === 'physics' ? PTEST : TEST;
  const ms = test.at - Date.now();
  if (ms <= 0) { el.textContent = `${c.midLabel} has started. Good luck.`; return; }
  const d = Math.floor(ms / 864e5);
  const h = Math.floor((ms % 864e5) / 36e5);
  const m = Math.floor((ms % 36e5) / 6e4);
  el.textContent = d ? `${d} d ${h} h ${m} min to go` : `${h} h ${m} min to go`;
}
function finalCountdown() {
  const el = $('#final-countdown');
  const lab = $('#final-date');
  if (!el || !lab) return;
  const c = courseOf(location.pathname);
  const iso = c.kit ? store.kit(c.id).examDate : c.id === 'physics' ? store.get().pfinal?.examDate : store.get().final?.examDate;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) { el.textContent = ''; lab.innerHTML = `Final · <a href="${c.final}#date">set your date</a>`; return; }
  const [y, mo, d] = iso.split('-').map(Number);
  const when = new Date(y, mo - 1, d);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.round((when - today) / 864e5);
  lab.textContent = `Final · ${when.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' })}`;
  el.textContent = days > 0 ? `${days} day${days === 1 ? '' : 's'} to go` : days === 0 ? 'Today. Good luck.' : 'Done.';
}
countdown();
finalCountdown();
setInterval(countdown, 30 * 1000);
store.subscribe(finalCountdown);

export function refreshMistakeCount(n) {
  const el = $('#mistake-count');
  if (el) el.textContent = n ? String(n) : '';
}
function initialMistakeCount() {
  const c = courseOf(location.pathname);
  const mine = (m) => (c.winter ? String(m.id).startsWith(c.pid) : !isWinterId(m.id) && (c.id === 'physics') === String(m.id).startsWith('p-'));
  const n = store.mistakes().filter((m) => !m.resolved && (m.kind === 'exam' ? examCourse(m.exam) === c.id : mine(m))).length;
  refreshMistakeCount(n);
}
initialMistakeCount();
store.subscribe(initialMistakeCount);

wireShareButtons($('#sidebar'));

if (!store.storageWorks()) {
  setTimeout(() => toast('This browser is blocking storage, so progress will be lost when you close the tab.'), 800);
}

renderRoute();
