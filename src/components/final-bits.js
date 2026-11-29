// Shared pieces for the Final exam track: scope pills, the sub-tab row, the score
// tracker, topic aggregation, the exam timer and the page-image document viewer.
import { $, $$, html, raw, render, esc, fmtMarks } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { FINAL_TOPICS, FINAL_TOPIC_ORDER, T2_TO_FINAL, PAPERS, DOCS, DOC_PDF } from '../data/final.js';
import { meters } from './meters.js';

export const scopeFinal = () => html`<span class="scope final"><i></i>Final exam · Weeks 1–11 · cumulative</span>`;
export const scopeT2 = () => html`<span class="scope t2"><i></i>Midterm 2 · Weeks 5–8</span>`;

const TABS = [
  ['/calculus/final', 'Overview'], ['/calculus/final/diagnostic', 'Diagnostic'], ['/calculus/final/finals', 'Practice finals'], ['/calculus/final/practice', 'Practice problems'], ['/calculus/final/keys', 'Answer keys'],
  ['/calculus/final/guide', 'Study guide'], ['/calculus/final/formulas', 'Formula sheet'], ['/calculus/final/top20', 'Top 20 & mistakes'], ['/calculus/final/anatomy', 'Exam anatomy'], ['/calculus/final/labs', 'Labs'],
];
export const finalTabs = (current) => html`<nav class="final-tabs" aria-label="Final exam sections">${TABS.map(([href, label]) => html`<a href="${href}" ${href === current ? html`aria-current="page"` : ''}>${label}</a>`)}</nav>`;

// ---------------------------------------------------------------- topic strength
// Final-track marks per topic from the typed-in paper scores, optionally merged with
// the Midterm 2 midterm totals (store.topicTotals) mapped onto the final's topic keys.
export function finalTopicTotals({ includeT2 = true } = {}) {
  const agg = {};
  FINAL_TOPIC_ORDER.forEach((k) => { agg[k] = { got: 0, max: 0 }; });
  const scores = store.get().final.scores || {};
  for (const p of PAPERS) {
    const s = scores[p.id] || {};
    for (const q of p.qs) {
      const v = s[q.id];
      if (v === undefined || v === '' || v === null) continue;
      const frac = Math.max(0, Math.min(1, Number(v) / q.marks));
      for (const [t, w] of q.split) { agg[t].got += frac * w; agg[t].max += w; }
    }
  }
  if (includeT2) {
    const t2 = store.topicTotals();
    for (const [k, v] of Object.entries(t2)) {
      const f = T2_TO_FINAL[k];
      if (!f || !agg[f]) continue;
      agg[f].got += v.got; agg[f].max += v.max;
    }
  }
  return agg;
}
export function finalMeters(agg, { withSlot = true } = {}) {
  const rows = FINAL_TOPIC_ORDER.map((k) => ({ key: k, label: withSlot ? `${FINAL_TOPICS[k].name} (${FINAL_TOPICS[k].slot})` : FINAL_TOPICS[k].name, got: agg[k].got, max: agg[k].max, href: FINAL_TOPICS[k].lab || undefined }));
  return raw(meters(rows));
}
export function paperProgress(p) {
  const s = store.get().final.scores?.[p.id] || {};
  let got = 0, done = 0, n = 0;
  for (const q of p.qs) { const v = s[q.id]; if (v !== undefined && v !== '' && v !== null) { got += Number(v); done += q.marks; n++; } }
  return { got, done, n, total: p.marks, complete: n === p.qs.length, started: n > 0 };
}

// ---------------------------------------------------------------- score tracker
export function tracker(host, { initial = 'diag' } = {}) {
  let cur = PAPERS.some((p) => p.id === initial) ? initial : 'diag';
  const draw = () => {
    const p = PAPERS.find((x) => x.id === cur);
    const s = store.get().final.scores?.[p.id] || {};
    let tot = 0, done = 0;
    const rows = p.qs.map((q) => {
      const v = s[q.id];
      if (v !== undefined && v !== '' && v !== null) { tot += Number(v); done += q.marks; }
      const tags = q.split.map((t) => FINAL_TOPICS[t[0]].name).join(' · ');
      return `<tr><td class="mono">${q.id}</td><td>${esc(q.title)}<span class="tags">${esc(tags)}</span></td><td class="num"><input type="number" inputmode="decimal" min="0" max="${q.marks}" step="0.5" data-q="${q.id}" data-max="${q.marks}" value="${v === undefined || v === null ? '' : v}" aria-label="${esc(p.title)} ${q.id} marks"></td><td class="num muted">/ ${q.marks}</td></tr>`;
    }).join('');
    const pct = done ? Math.round((100 * tot) / done) : null;
    host.innerHTML = `
      <div class="seg" role="group" aria-label="Choose a paper">${PAPERS.map((x) => `<button type="button" data-p="${x.id}" aria-pressed="${x.id === cur}" title="${esc(x.title)}">${esc(x.short)}</button>`).join('')}</div>
      <div class="table-wrap mt-s"><table class="score-table"><thead><tr><th>Q</th><th>${esc(p.title)}</th><th class="num">Marks</th><th class="num">Out of</th></tr></thead><tbody>${rows}</tbody>
      <tfoot><tr><td></td><td>Total <span class="muted small" style="font-weight:400">${done ? `(${pct}% of marked questions)` : '(nothing entered yet)'}</span></td><td class="num mono">${fmtMarks(tot)}</td><td class="num muted">/ ${p.marks}</td></tr></tfoot></table></div>
      <div class="btn-row mt-s"><button type="button" class="btn small secondary" data-clear>Clear this paper</button><a class="btn small quiet" href="${p.path}">Open ${esc(p.short)}</a>${p.key ? `<a class="btn small quiet" href="${p.key}">Solution key</a>` : ''}</div>`;
    $$('.seg button', host).forEach((b) => { b.onclick = () => { cur = b.dataset.p; draw(); }; });
    $$('input', host).forEach((inp) => {
      inp.addEventListener('change', () => {
        let val = inp.value === '' ? '' : Math.max(0, Math.min(Number(inp.dataset.max), Number(inp.value)));
        if (Number.isNaN(val)) val = '';
        store.setFinalScore(p.id, inp.dataset.q, val);
        const active = document.activeElement;
        draw();
        if (active && active.dataset && active.dataset.q) $(`input[data-q="${active.dataset.q}"]`, host)?.focus();
        host.dispatchEvent(new CustomEvent('scores-changed', { bubbles: true }));
      });
    });
    $('[data-clear]', host).onclick = () => { store.clearFinalScores(p.id); draw(); host.dispatchEvent(new CustomEvent('scores-changed', { bubbles: true })); };
  };
  draw();
  return { select(id) { if (PAPERS.some((p) => p.id === id)) { cur = id; draw(); } } };
}

// ---------------------------------------------------------------- exam date
export function dateField(host) {
  const draw = () => {
    const iso = store.get().final.examDate || '';
    host.innerHTML = `<label class="date-field"><span>Your final exam date</span><input type="date" value="${esc(iso)}" aria-label="Final exam date"></label>${iso ? ' <button type="button" class="btn small quiet" data-clear-date>Clear</button>' : ''}`;
    $('input', host).addEventListener('change', (e) => { store.setFinalDate(e.target.value); draw(); host.dispatchEvent(new CustomEvent('date-changed', { bubbles: true })); });
    $('[data-clear-date]', host)?.addEventListener('click', () => { store.setFinalDate(''); draw(); host.dispatchEvent(new CustomEvent('date-changed', { bubbles: true })); });
  };
  draw();
}
export function examDateInfo() {
  const iso = store.get().final.examDate || '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const when = new Date(y, m - 1, d);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.round((when - today) / 864e5);
  return { iso, when, days, label: when.toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' }), short: when.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' }) };
}

// ---------------------------------------------------------------- timer (survives a reload)
export function examTimer(el, { id, totalSeconds, label }) {
  const TOTAL = totalSeconds;
  let left = TOTAL, endAt = 0, iv = 0;
  const hrs = TOTAL / 3600;
  const base = `${label} · ${hrs >= 1 ? `${hrs} hour${hrs > 1 ? 's' : ''}` : `${TOTAL / 60} minutes`}, Casio 991 only`;
  el.className = 'timer';
  el.innerHTML = '<span class="clock" role="timer" aria-live="off"></span><span class="lab"></span><button class="btn small" type="button">Start</button><button class="btn small secondary" type="button">Reset</button>';
  const clock = el.querySelector('.clock'), lab = el.querySelector('.lab'), [bStart, bReset] = el.querySelectorAll('button');
  const save = () => store.setFinalTimer(id, { endAt, left });
  const draw = () => { const t = Math.max(0, Math.ceil(left)); clock.textContent = `${Math.floor(t / 3600)}:${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
  const finish = () => { clearInterval(iv); iv = 0; endAt = 0; left = 0; el.className = 'timer done'; lab.textContent = 'Time is up. Pens down, then mark your work with the key.'; bStart.textContent = 'Start'; bStart.disabled = true; save(); draw(); };
  const tick = () => {
    left = (endAt - Date.now()) / 1000;
    if (left <= 0) { finish(); return; }
    if (left <= 600 && !el.classList.contains('warn')) { el.classList.add('warn'); lab.textContent = '10 minutes left. Check units, +C, defined variables and your answer boxes.'; }
    draw();
  };
  const run = () => { clearInterval(iv); iv = setInterval(tick, 500); el.className = 'timer running'; bStart.textContent = 'Pause'; bStart.disabled = false; tick(); };
  bStart.onclick = () => {
    if (iv) { clearInterval(iv); iv = 0; left = Math.max(0, (endAt - Date.now()) / 1000); endAt = 0; el.className = 'timer'; bStart.textContent = 'Resume'; lab.textContent = `Paused. ${base}`; save(); draw(); return; }
    endAt = Date.now() + left * 1000; lab.textContent = base; save(); run();
  };
  bReset.onclick = () => { clearInterval(iv); iv = 0; left = TOTAL; endAt = 0; el.className = 'timer'; lab.textContent = base; bStart.textContent = 'Start'; bStart.disabled = false; store.setFinalTimer(id, null); draw(); };
  lab.textContent = base;
  const st = store.get().final.timers?.[id];
  if (st && st.endAt) { endAt = st.endAt; if (endAt > Date.now()) run(); else finish(); }
  else if (st && st.left > 0 && st.left < TOTAL) { left = st.left; bStart.textContent = 'Resume'; lab.textContent = `Paused. ${base}`; }
  draw();
  return () => clearInterval(iv);
}

// ---------------------------------------------------------------- document viewer
// Renders one document (page images) with a go-to menu, size toggle and PDF link.
export function docViewer(host, docId, { extraButtons = '' } = {}) {
  const D = DOCS[docId];
  const pdf = DOC_PDF[docId];
  const big = !!store.get().final.bigPages;
  document.body.classList.toggle('bigpages', big);
  const pages = [];
  for (let i = 1; i <= D.n; i++) {
    const cap = `page ${i} of ${D.pdf} · ${D.labels[i - 1]}`;
    pages.push(`<figure id="${esc(docId)}-p${i}"><img src="${D.src}${String(i).padStart(2, '0')}.webp" width="${D.w}" height="${D.h}" loading="${i <= 2 ? 'eager' : 'lazy'}" decoding="async" alt="${esc(D.title)}, ${esc(cap)}"><figcaption>${esc(cap)}</figcaption></figure>`);
  }
  host.innerHTML = `
    <div class="docbar">
      <div class="btn-row">${D.jump.length ? `<select aria-label="Go to a page"><option value="">Go to…</option>${D.jump.map((j) => `<option value="${j[1]}">${esc(j[0])} (p. ${j[1]})</option>`).join('')}</select>` : ''}
        <div class="seg" role="group" aria-label="Page size"><button type="button" data-z="0" aria-pressed="${!big}">Normal</button><button type="button" data-z="1" aria-pressed="${big}">Large</button></div></div>
      <div class="btn-row">${extraButtons}${pdf ? `<a class="btn small secondary" href="${pdf}">PDF</a>` : ''}</div>
    </div>
    <p class="docmeta">${esc(D.title)} · ${esc(D.sub)}</p>
    <div class="pages">${pages.join('')}</div>
    ${D.pdf > D.n ? `<p class="docmeta">End of ${esc(D.title)}. Pages ${D.n + 1}–${D.pdf} of the printable PDF are blank extra-work pages, so they are not shown here.</p>` : ''}`;
  $('select', host)?.addEventListener('change', (e) => {
    const v = e.target.value; if (!v) return;
    document.getElementById(`${docId}-p${v}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    e.target.value = '';
  });
  $$('.seg button', host).forEach((b) => { b.onclick = () => { const on = b.dataset.z === '1'; store.setFinalPref('bigPages', on); document.body.classList.toggle('bigpages', on); $$('.seg button', host).forEach((x) => x.setAttribute('aria-pressed', String((x.dataset.z === '1') === on))); }; });
}
export { render, html, raw };
