// Shared pieces for the APSC 111 Physics tracks: scope pills, the final sub-tab row,
// topic aggregation from the exam engine's attempts, paper progress and the exam-date field.
import { $, html, raw, esc, pct } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { TOPICS, TOPIC_ORDER, FINAL_TOPIC_ORDER, EXAMS, FINALS } from '../data/physics-catalog.js';
import { meters } from './meters.js';

export const scopeMid = () => html`<span class="scope t2"><i></i>Midterm 2 · circular motion, energy, momentum</span>`;
export const scopeFinal = () => html`<span class="scope final"><i></i>Final exam · whole course · cumulative</span>`;

const TABS = [
  ['/physics/final', 'Overview'], ['/physics/final/diagnostic', 'Diagnostic'], ['/physics/final/finals', 'Practice finals'], ['/physics/final/practice', 'Practice problems'], ['/physics/final/keys', 'Answer keys'],
  ['/physics/final/guide', 'Study guide'], ['/physics/final/formulas', 'Formula sheet'], ['/physics/final/top20', 'Top 20 & mistakes'], ['/physics/final/anatomy', 'Exam anatomy'], ['/physics/final/labs', 'Labs'],
];
export const finalTabs = (current) => html`<nav class="final-tabs" aria-label="Final exam sections">${TABS.map(([href, label]) => html`<a href="${href}" ${href === current ? html`aria-current="page"` : ''}>${label}</a>`)}</nav>`;

// ---------------------------------------------------------------- progress
// Latest submitted attempt of an exam, summarised: {got, max, p, written, live}
export function examProgress(id) {
  const latest = store.latestSubmitted(id);
  const live = store.inProgress().find((a) => a.exam === id) || null;
  if (latest && latest.summary) return { got: latest.summary.got, max: latest.summary.max, p: pct(latest.summary.got, latest.summary.max), written: true, live, attempt: latest };
  return { got: 0, max: 0, p: null, written: false, live, attempt: null };
}

// Topic marks from every physics attempt (midterms, diagnostic and finals share topic keys).
export function physicsTopicTotals(keys = FINAL_TOPIC_ORDER) {
  const all = store.topicTotals();
  const agg = {};
  keys.forEach((k) => { agg[k] = all[k] ? { ...all[k] } : { got: 0, max: 0 }; });
  return agg;
}
export function physicsMeters(agg, keys = FINAL_TOPIC_ORDER) {
  const rows = keys.map((k) => ({ key: k, label: TOPICS[k].name, got: agg[k].got, max: agg[k].max, href: TOPICS[k].lab || undefined }));
  return raw(meters(rows));
}
export { TOPIC_ORDER, FINAL_TOPIC_ORDER, EXAMS, FINALS };

// ---------------------------------------------------------------- exam date
export function dateField(host) {
  const draw = () => {
    const iso = store.get().pfinal?.examDate || '';
    host.innerHTML = `<label class="date-field"><span>Your final exam date</span><input type="date" value="${esc(iso)}" aria-label="Final exam date"></label>${iso ? ' <button type="button" class="btn small quiet" data-clear-date>Clear</button>' : ''}`;
    $('input', host).addEventListener('change', (e) => { store.setPhysicsFinalDate(e.target.value); draw(); host.dispatchEvent(new CustomEvent('date-changed', { bubbles: true })); });
    $('[data-clear-date]', host)?.addEventListener('click', () => { store.setPhysicsFinalDate(''); draw(); host.dispatchEvent(new CustomEvent('date-changed', { bubbles: true })); });
  };
  draw();
}
export function examDateInfo() {
  const iso = store.get().pfinal?.examDate || '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const when = new Date(y, m - 1, d);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.round((when - today) / 864e5);
  return { iso, when, days, label: when.toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' }), short: when.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' }) };
}
