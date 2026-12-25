// Shared pieces for the winter-term courses: the scope labels above each page, the exam
// progress summary and the hand-drawn figure filter the study guides use.
import { html, pct } from '../lib/dom.js';
import * as store from '../lib/store.js';

export const scopeMid = () => html`<span class="scope t2"><i></i>Midterm prep · first half of the course</span>`;
export const scopeFinal = () => html`<span class="scope final"><i></i>Final exam prep · whole course · cumulative</span>`;
// The fall final tracks have a row of sub-tabs here; the winter courses use the sidebar only.
export const finalTabs = () => '';

// Latest submitted attempt of a paper, summarised.
export function examProgress(id) {
  const latest = store.latestSubmitted(id);
  const live = store.inProgress().find((a) => a.exam === id) || null;
  if (latest && latest.summary) return { got: latest.summary.got, max: latest.summary.max, p: pct(latest.summary.got, latest.summary.max), written: true, live };
  return { got: 0, max: 0, p: null, written: false, live };
}

export const NOT_OFFICIAL = 'Built from the published course description. It is not official Queen\u2019s material, and it does not know this term\u2019s test dates, formats or weightings: those come from your instructor and the course outline.';
