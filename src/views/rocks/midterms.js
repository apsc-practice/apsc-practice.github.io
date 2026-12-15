// Rocks practice tests: five 30-question practice midterms (midterm kit) and three 30-question
// practice finals (final kit), with instant feedback, an explanation for every answer, a question
// grid and a per-topic summary. The final kit's tests load on first use.
import { html, raw, render, esc, $, $$ } from '../../lib/dom.js';
import * as store from '../../lib/store.js';
import { kitTabs, shuffle } from '../../components/kit.js';
import { KIT, BASE, TABS, EYEBROW, FINAL_BASE, FINAL_TABS, FINAL_EYEBROW } from './shared.js';
import { TESTS as MID_TESTS } from '../../data/rocks-midterms.js';

const L = 'ABCDE';
// One config per kit. Final-kit progress is stored under fpractice so it never collides with the midterms.
let K = null, TESTS = MID_TESTS;
async function setup(track) {
  if (track === 'mock') {
    const { TESTS: T } = await import('../../data/rocks-mock-finals.js');
    TESTS = T;
    K = { key: 'mock', base: FINAL_BASE, seg: 'mock', tabs: FINAL_TABS, eyebrow: FINAL_EYEBROW, noun: 'mock final', Noun: 'Mock Final', title: 'Mock finals', start: 'Mock Final', memorize: `${FINAL_BASE}/memorize`,
      lede: 'Seven original 100-question papers in the Fall 2026 final\'s format: 93 conceptual questions worth 1 mark each, then 7 calculations worth 2 marks each, for 107 marks. The calculations use only formulas from the exam\'s formula sheet. Questions are written for this site, not copied from past exams. Pick an answer and you see right away whether it was correct and why. Your progress saves in this browser.' };
    return;
  }
  if (track === 'final') {
    const { TESTS: T } = await import('../../data/rocks-final-practice.js');
    TESTS = T;
    K = { key: 'fpractice', base: FINAL_BASE, seg: 'practice', tabs: FINAL_TABS, eyebrow: FINAL_EYEBROW, noun: 'final', Noun: 'Final', title: 'Practice finals', start: 'Practice Final', memorize: `${FINAL_BASE}/memorize`,
      lede: 'Three original 30-question tests and a full-length 100-question paper, covering the whole course, L1–L34, with the calculation types the final keeps asking. For the real exam\'s exact format (93 conceptual + 7 calculations, out of 107), use the Mock finals tab. They are written for this site, not copied from past exams. Pick an answer and you see right away whether it was correct and why. Your progress saves in this browser.' };
  } else {
    TESTS = MID_TESTS;
    K = { key: 'mpractice', base: BASE, seg: 'midterms', tabs: TABS, eyebrow: EYEBROW, noun: 'midterm', Noun: 'Midterm', title: 'Practice midterms', start: 'Practice Midterm', memorize: `${BASE}/memorize`,
      lede: 'Five 30-question multiple-choice tests covering the midterm material, written for this site. Pick an answer and you see right away whether it was correct, with an explanation of the right answer and why the others don\'t work. Your progress saves in this browser.' };
  }
}
// Weighted tests follow the real exam's marking: calculations are worth 2 marks, everything else 1.
const wt = (t, it) => (t.weighted && /calc/i.test(it[0]) ? 2 : 1);
const marks = (t, ans) => Object.entries(ans).reduce((m, [k, v]) => m + (t.items[+k][3] === v ? wt(t, t.items[+k]) : 0), 0);
const maxMarks = (t, keys) => (keys || t.items.map((x, i) => i)).reduce((m, k) => m + wt(t, t.items[+k]), 0);
const saved = (i) => store.kit(KIT)[K.key]?.[i] || null;
const fresh = (i) => ({ ans: {}, order: TESTS[i].items.map((x, k) => k) });
function progress(i) {
  const s = saved(i), t = TESTS[i];
  const n = s ? Object.keys(s.ans).length : 0;
  const c = s ? Object.entries(s.ans).filter(([k, v]) => t.items[+k][3] === v).length : 0;
  return { n, c, total: t.items.length, m: s ? marks(t, s.ans) : 0, mn: s ? maxMarks(t, Object.keys(s.ans)) : 0, M: maxMarks(t) };
}
const fmt = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');

function listView(el) {
  render(el, html`
    <header class="page-head"><span class="eyebrow">${K.eyebrow}</span><h1 class="page-title">${K.title}</h1>
      <p class="page-lede">${K.lede}</p></header>
    ${raw(kitTabs(K.tabs, K.seg))}
    <div class="table-wrap"><table class="data-table">
      <thead><tr><th>Test</th><th>Progress</th><th class="num">Score so far</th><th></th></tr></thead>
      <tbody>${TESTS.map((t, i) => {
    const p = progress(i);
    const done = p.n === p.total;
    return html`<tr><td><a class="row-title" href="${K.base}/${K.seg}/${i + 1}">${t.title}</a><span class="sub">${p.total} questions · ${t.items.filter((it) => /calc/i.test(it[0])).length} calculations${t.weighted ? ` · ${p.M} marks` : ''}</span></td>
        <td><span class="pm-bar small" aria-hidden="true"><span class="g" style="width:${(100 * p.c) / p.total}%"></span><span class="r" style="width:${(100 * (p.n - p.c)) / p.total}%"></span></span><span class="sub">${p.n ? `${p.n} of ${p.total} answered` : 'not started'}</span></td>
        <td class="num">${p.n ? (t.weighted ? `${p.m} / ${p.mn} marks · ${Math.round((100 * p.m) / p.mn)}%` : `${p.c} / ${p.n} · ${Math.round((100 * p.c) / p.n)}%`) : '—'}</td>
        <td class="actions"><a class="btn small ${p.n && !done ? '' : 'secondary'}" href="${K.base}/${K.seg}/${i + 1}">${done ? 'Review' : p.n ? 'Continue' : 'Start'}</a></td></tr>`;
  })}</tbody></table></div>
    <p class="muted small" style="margin-top:18px">Each test mixes every lecture and lab. Questions tagged “calc” need your Casio 991. There is no penalty for guessing on the real exam, so answer everything.</p>`);
  return { title: `Practice ${K.noun}s · Rocks` };
}

export default async function view({ el, params, route }) {
  el.className = 'view wide kit kit-rocks';
  await setup(route && route.track);
  if (!params.n) return listView(el);
  const ti = Number(params.n) - 1;
  const t = TESTS[ti];
  let st = saved(ti) ? JSON.parse(JSON.stringify(saved(ti))) : fresh(ti);
  let qi = st.order.findIndex((k) => st.ans[k] === undefined);
  if (qi < 0) qi = 0;
  const save = () => store.update((s) => { s.kits[KIT][K.key] = { ...(s.kits[KIT][K.key] || {}), [ti]: st }; });
  const correct = () => Object.entries(st.ans).filter(([k, v]) => t.items[+k][3] === v).length;

  render(el, html`
    <header class="page-head"><span class="eyebrow">${K.eyebrow}</span><h1 class="page-title">${t.title}</h1>
      <div class="pm-meta" data-meta></div></header>
    ${raw(kitTabs(K.tabs, K.seg))}
    <nav class="pm-tests" aria-label="Tests">${TESTS.map((x, i) => html`<a href="${K.base}/${K.seg}/${i + 1}" ${i === ti ? raw('aria-current="page"') : ''}>Test ${i + 1}</a>`)}<a href="${K.base}/${K.seg}">All tests</a></nav>
    <div class="pm-bar" aria-hidden="true"><span class="g" data-g></span><span class="r" data-r></span></div>
    <div class="pm-card" data-card></div>
    <div class="pm-grid" data-grid aria-label="Jump to question"></div>
    <div class="pm-summary" data-summary hidden></div>
    <div class="krow" style="margin-top:16px"><button class="btn small secondary" type="button" data-reset>Reset this test</button><button class="btn small secondary" type="button" data-shuffle>Reshuffle unanswered</button><span class="kkeys">Keys: A–E to answer · ← → to move</span></div>`);
  const q = (sel) => el.querySelector(sel);

  function head() {
    const n = Object.keys(st.ans).length, c = correct();
    q('[data-meta]').innerHTML = `<span>${t.items.length} questions</span><span>${n} answered</span><span>${c} correct</span>${t.weighted ? `<span>${marks(t, st.ans)} of ${maxMarks(t)} marks</span>` : ''}${n ? `<span>${Math.round((100 * c) / n)}% so far</span>` : ''}`;
    q('[data-g]').style.width = `${(100 * c) / t.items.length}%`;
    q('[data-r]').style.width = `${(100 * (n - c)) / t.items.length}%`;
  }
  function question() {
    const idx = st.order[qi], it = t.items[idx], chosen = st.ans[idx];
    let h = `<div class="pm-top"><span class="pm-num">Question ${qi + 1} of ${t.items.length}</span><span class="tag${/calc/i.test(it[0]) ? ' challenge' : ''}">${esc(it[0])}</span></div>
      <p class="pm-q">${esc(it[1])}</p><div class="pm-opts" role="group" aria-label="Answers">`;
    it[2].forEach((o, k) => {
      let cls = 'pm-opt';
      if (chosen !== undefined) cls += k === it[3] ? ' correct' : k === chosen ? ' wrong' : ' dim';
      h += `<button type="button" class="${cls}" data-k="${k}" ${chosen !== undefined ? 'disabled' : ''}><span class="k">${L[k]}</span><span>${esc(o)}</span></button>`;
    });
    h += '</div>';
    if (chosen !== undefined) {
      const ok = chosen === it[3];
      h += `<div class="pm-verdict ${ok ? 'ok' : 'no'}" tabindex="-1">${ok ? 'Correct.' : `Not quite. The answer is ${L[it[3]]}.`}</div><div class="pm-exp">${fmt(it[4])}</div>`;
    }
    h += `<div class="pm-nav"><button type="button" class="btn secondary" data-go="-1" ${qi === 0 ? 'disabled' : ''}>← Previous</button><span class="kkeys">${chosen === undefined ? 'Pick one answer.' : ''}</span><button type="button" class="btn" data-go="1" ${qi === t.items.length - 1 ? 'disabled' : ''}>Next →</button></div>`;
    q('[data-card]').innerHTML = h;
  }
  function grid() {
    q('[data-grid]').innerHTML = st.order.map((idx, p) => {
      const a = st.ans[idx];
      const c = (a === undefined ? '' : a === t.items[idx][3] ? 'ok' : 'no') + (p === qi ? ' cur' : '');
      return `<button type="button" class="${c}" data-p="${p}" aria-label="Question ${p + 1}${a === undefined ? '' : c.includes('ok') ? ', correct' : ', incorrect'}">${p + 1}</button>`;
    }).join('');
  }
  function summary() {
    const n = Object.keys(st.ans).length, s = q('[data-summary]');
    if (n < t.items.length) { s.hidden = true; return; }
    const c = correct(), m = marks(t, st.ans), M = maxMarks(t), pct = Math.round((100 * (t.weighted ? m / M : c / n)));
    const calcRight = t.items.filter((it, i) => /calc/i.test(it[0]) && st.ans[i] === it[3]).length, calcN = t.items.filter((it) => /calc/i.test(it[0])).length;
    const by = {};
    t.items.forEach((it, i) => { const tag = it[0].replace(/ ·.*/, ''); by[tag] = by[tag] || [0, 0]; by[tag][1]++; if (st.ans[i] === it[3]) by[tag][0]++; });
    const rows = Object.entries(by).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
    const weak = rows.filter((r) => r[1][0] < r[1][1]).slice(0, 3).map((r) => r[0]);
    s.hidden = false;
    s.innerHTML = `<h2>Test complete</h2><div class="big">${t.weighted ? `${m} / ${M}` : `${pct}%`}</div>
      ${t.weighted ? `<p><b>${pct}%</b> on the exam's marking: ${c - calcRight} of ${n - calcN} conceptual (1 mark each) and ${calcRight} of ${calcN} calculations (2 marks each).</p>` : ''}
      <p>${c} of ${n} correct. ${pct >= 85 ? 'That is a strong result. Review the ones you missed, then try the next test.' : pct >= 70 ? 'Solid. Go back through the red questions in the grid and re-read each explanation.' : 'Work through the red questions one at a time and look up each topic in the <a href="${K.memorize}">memorization guide</a> before the next test.'}</p>
      <div class="pm-topics">${rows.map((r) => `<div><span>${esc(r[0])}</span><span class="${r[1][0] === r[1][1] ? 's' : r[1][0] / r[1][1] < 0.6 ? 'w' : ''}">${r[1][0]}/${r[1][1]}</span></div>`).join('')}</div>
      ${weak.length ? `<p>Review first: <b>${weak.map(esc).join(', ')}</b>.</p>` : ''}
      ${ti < TESTS.length - 1 ? `<div class="btn-row"><a class="btn" href="${K.base}/${K.seg}/${ti + 2}">Start ${K.start} ${ti + 2} →</a></div>` : ''}`;
  }
  const all = () => { head(); question(); grid(); summary(); };
  function answer(k) {
    const idx = st.order[qi];
    if (st.ans[idx] !== undefined) return;
    st.ans[idx] = k; save(); all();
    q('.pm-verdict')?.focus({ preventScroll: true });
  }
  function go(d) {
    const n = t.items.length;
    qi = Math.max(0, Math.min(n - 1, qi + d));
    question(); grid();
    const top = q('[data-card]').getBoundingClientRect().top + window.scrollY - 130;
    if (Math.abs(window.scrollY - top) > 200) window.scrollTo({ top, behavior: 'smooth' });
  }
  let armed = null;
  el.addEventListener('click', (e) => {
    const opt = e.target.closest('.pm-opt');
    if (opt) { answer(+opt.dataset.k); return; }
    const g = e.target.closest('[data-go]');
    if (g) { go(+g.dataset.go); return; }
    const p = e.target.closest('[data-p]');
    if (p) { qi = +p.dataset.p; question(); grid(); return; }
    if (e.target.closest('[data-shuffle]')) {
      const done = st.order.filter((k) => st.ans[k] !== undefined);
      st.order = done.concat(shuffle(st.order.filter((k) => st.ans[k] === undefined)));
      save(); qi = done.length < st.order.length ? done.length : 0; all();
      return;
    }
    const r = e.target.closest('[data-reset]');
    if (r) {
      if (!armed) { r.textContent = 'Click again to clear this test'; armed = setTimeout(() => { armed = null; r.textContent = 'Reset this test'; }, 3000); return; }
      clearTimeout(armed); armed = null; r.textContent = 'Reset this test';
      st = fresh(ti); save(); qi = 0; all();
    }
  });
  const onKey = (e) => {
    if (e.target.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.length === 1 ? L.indexOf(e.key.toUpperCase()) : -1;
    if (k >= 0) { const b = q(`.pm-opt[data-k="${k}"]`); if (b && !b.disabled) answer(k); }
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
  };
  document.addEventListener('keydown', onKey);
  all();
  return { title: `${t.title} · Rocks`, cleanup: () => { document.removeEventListener('keydown', onKey); clearTimeout(armed); } };
}
