// Overview page for a winter-term course: what the section is built from, the two prep
// tracks side by side, the topic list and the topic meters.
import { html, raw, render, ICON } from '../../lib/dom.js';
import * as store from '../../lib/store.js';
import { courseOf } from '../../lib/course.js';
import { examProgress, NOT_OFFICIAL } from '../../components/winter-bits.js';
import { meters } from '../../components/meters.js';

export default async function winterCourse({ el }) {
  el.className = 'view';
  el.style.maxWidth = 'calc(68rem + 2 * var(--gutter))';
  const C = courseOf();
  const s = store.get();
  const mids = C.exams.filter((e) => e.track === 'mid');
  const fins = C.exams.filter((e) => e.track === 'final');
  const solved = (half) => Object.entries(s.problems).filter(([id, p]) => p.solved && C.topics.some((t) => t.half === half && id.startsWith(`${t.key}-`))).length;
  const paperLine = (e) => {
    const p = examProgress(e.id);
    return p.live ? 'in progress' : p.written ? `${p.got} / ${p.max}` : 'not written';
  };
  const paperHref = (e) => `${e.track === 'mid' ? `${C.mid}/midterms` : `${C.final}/finals`}/${e.slug}`;
  const totals = store.topicTotals();
  const rows = (half) => C.topics.filter((t) => t.half === half).map((t) => ({ key: t.key, label: t.name, got: totals[t.key]?.got || 0, max: totals[t.key]?.max || 0 }));
  const topicList = (half) => C.topics.filter((t) => t.half === half).map((t) => html`<li>
      <div><b>${t.name}</b><span>${t.blurb}</span></div>
      <a href="${half === 'mid' ? C.mid : C.final}/practice?topic=${t.key}">Problems</a></li>`);

  render(el, html`
    <header class="page-head page-head-split" style="margin-bottom:22px">
      <div><span class="eyebrow">${C.code} · Winter term</span><h1 class="page-title">${C.name}</h1>
        <p class="page-lede" style="margin-bottom:0">${C.describe}</p></div>
      <button class="btn small secondary" type="button" data-share data-share-path="${C.base}" data-share-title="${C.code} ${C.long} · Study Lab" data-share-text="${C.shareText}">${raw(ICON.share)}Share with your study group</button>
    </header>
    <p class="w-source"><b>Where this comes from.</b> ${NOT_OFFICIAL} Source: <a href="${C.source.url}" target="_blank" rel="noopener">${C.source.label}</a>.${C.note ? ` ${C.note}` : ''} Every problem here is original.</p>
    <div class="split2">
      <section class="block t2 track-t2"><div class="band"></div><div class="in">
        <span class="scope t2"><i></i>Midterm prep · first half</span>
        <h2>Midterm prep</h2>
        <div class="when">${C.midScope}</div>
        <p>The first-half topics in the order the description lists them. Your instructor decides what the real midterm covers, so check the outline and skip what is not on it.</p>
        <ul>
          ${mids.map((e) => html`<li><a href="${paperHref(e)}">${e.title}</a><span class="mono">${paperLine(e)}</span></li>`)}
          <li><a href="${C.mid}/practice">Practice problems</a><span class="mono">${solved('mid')} of ${C.counts.mid} solved</span></li>
        </ul>
        <div class="btn-row"><a class="btn" href="${mids[0] ? paperHref(mids[0]) : `${C.mid}/midterms`}">Open the practice midterm</a><a class="btn secondary" href="${C.mid}/practice">Practice problems</a></div>
      </div></section>
      <section class="block final track-final"><div class="band"></div><div class="in">
        <span class="scope final"><i></i>Final exam prep · cumulative</span>
        <h2>Final exam prep</h2>
        <div class="when">Whole course</div>
        <p>The practice final draws on every topic. The practice problems on this side cover the second half; the first-half problems stay on the midterm side.</p>
        <ul>
          ${fins.map((e) => html`<li><a href="${paperHref(e)}">${e.title}</a><span class="mono">${paperLine(e)}</span></li>`)}
          <li><a href="${C.final}/practice">Practice problems</a><span class="mono">${solved('final')} of ${C.counts.final} solved</span></li>
        </ul>
        <div class="btn-row"><a class="btn" href="${fins[0] ? paperHref(fins[0]) : `${C.final}/finals`}">Open the practice final</a><a class="btn secondary" href="${C.final}/practice">Practice problems</a></div>
      </div></section>
    </div>
    <section class="section" style="margin-top:40px">
      <div class="section-head"><h2 class="section-title">Topics</h2><span class="small"><a href="${C.base}/guide">Study guide</a> · <a href="${C.base}/formulas">Formula sheet</a></span></div>
      <div class="dash-grid w-topics" style="gap:24px 56px">
        <div><span class="scope t2 mini" style="margin:0 0 6px">First half</span><ul>${topicList('mid')}</ul></div>
        <div><span class="scope final mini" style="margin:0 0 6px">Second half</span><ul>${topicList('final')}</ul></div>
      </div>
    </section>
    <section class="section" style="margin-top:40px">
      <div class="section-head"><h2 class="section-title">Topic strength</h2><span class="muted small">From your latest marked attempt at each paper</span></div>
      <div class="dash-grid" style="gap:24px 56px">
        <div class="track-t2">${raw(meters(rows('mid'), { sort: false }))}</div>
        <div class="track-final">${raw(meters(rows('final'), { sort: false }))}</div>
      </div>
    </section>`);
  return { title: C.name, fullTitle: `${C.code} ${C.long}: study guide, practice problems, practice midterm and final · First Year Engineering Study Lab` };
}
