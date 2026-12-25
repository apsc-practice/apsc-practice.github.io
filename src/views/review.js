// Review mistakes: lost marks on the latest attempt at each midterm, and
// practice problems not solved yet, grouped by topic.
import { $, $$, html, render, fetchJSON, statusBadge, fmtMarks } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { cat, courseOf, examMeta, examPaths, examCourse, finalBankOf, bankTopics } from '../lib/course.js';
import { problemsUrl } from './practice.js';

const STATUS_TEXT = { incorrect: 'Final answer not correct', 'missing-c': 'Missing + C', blank: 'Not answered', invalid: 'Could not be read', self: 'Marks lost (self-marked)', correct: 'Marks lost on the method' };

export default async function review({ el }) {
  el.className = 'view';
  el.style.maxWidth = 'calc(56rem + 2 * var(--gutter))';
  const C = courseOf();
  const { TOPICS, TOPIC_ORDER, topicName } = cat();
  let index = {};
  // Midterm 2 sections: from the bank file when it lists them (physics), else the catalogue.
  let midOrder = TOPIC_ORDER;
  const midNames = {};
  try {
    const bank = await fetchJSON(problemsUrl());
    for (const p of bank.problems) index[p.id] = { title: p.title, topic: p.topic, base: `${C.mid}/practice` };
    if (Array.isArray(bank.topics) && bank.topics.length) {
      const bt = bankTopics(bank);
      midOrder = bt.order;
      for (const k of bt.order) midNames[k] = bt.name(k);
    }
  } catch (e) {
    index = {};
  }
  // Final-bank problems are grouped under their own sections ("final:<key>").
  const FB = finalBankOf(C);
  const finalNames = {};
  try {
    const fb = await fetchJSON(FB.url);
    const { name } = bankTopics(fb);
    for (const p of fb.problems) {
      index[p.id] = { title: p.title, topic: `final:${p.topic}`, base: FB.base };
      finalNames[`final:${p.topic}`] = `${name(p.topic)} (final)`;
    }
  } catch (e) { /* the Midterm 2 list still works without it */ }
  const sectionName = (t) => finalNames[t] || midNames[t] || topicName(t);
  const sectionPractice = (t) => (finalNames[t] ? `${FB.base}?topic=${t.slice(6)}` : midOrder.includes(t) ? `${C.mid}/practice?topic=${t}` : `${C.mid}/practice`);
  let filter = 'all';
  let showCleared = false;

  const draw = () => {
    const all = store.mistakes(index).filter((m) => (m.kind === 'exam' ? examCourse(m.exam) === C.id : !!index[m.id]));
    const open = all.filter((m) => !m.resolved);
    const list = all.filter((m) => (showCleared || !m.resolved) && (filter === 'all' || m.kind === filter));
    const byTopic = {};
    for (const m of list) (byTopic[m.topic || 'other'] = byTopic[m.topic || 'other'] || []).push(m);
    // Known sections first; any other topic key (e.g. a final paper's rotation topics) still gets
    // its own section rather than being dropped.
    const known = [...midOrder, ...Object.keys(finalNames)];
    const order = [...known, ...Object.keys(byTopic).filter((t) => t !== 'other' && !known.includes(t)), 'other'].filter((t) => byTopic[t]);

    const item = (m) => {
      if (m.kind === 'exam') {
        const meta = examMeta(m.exam);
        return html`<tr><td><a class="row-title" href="${examPaths(m.exam).base}/question/${m.q}">${meta ? meta.title : m.exam}, Q${m.q}${m.p === 'whole' ? '' : ` ${m.label}`}</a><span class="sub">${m.title}</span></td>
          <td>${statusBadge(m.status === 'correct' ? 'warn' : m.status, STATUS_TEXT[m.status] || 'Marks lost')}<span class="sub">${fmtMarks(m.lost)} of ${m.marks} mark${m.marks === 1 ? '' : 's'} lost</span></td>
          <td class="actions"><a href="${examPaths(m.exam).base}/question/${m.q}">Retry</a> · <a href="${examPaths(m.exam).base}/results/${m.attempt}#q${m.q}">Solution</a> ·
            <button class="btn quiet small" type="button" data-resolve="${m.key}" data-on="${m.resolved ? '0' : '1'}">${m.resolved ? 'Restore' : 'Clear'}</button></td></tr>`;
      }
      const base = index[m.id]?.base || `${C.mid}/practice`;
      return html`<tr><td><a class="row-title" href="${base}/${m.id}">${m.title}</a><span class="sub">${finalNames[m.topic] ? 'Final exam practice problem' : 'Practice problem'}</span></td>
        <td>${statusBadge(m.status, STATUS_TEXT[m.status] || 'Not solved yet')}</td>
        <td class="actions"><a href="${base}/${m.id}">Retry</a> · <button class="btn quiet small" type="button" data-resolve="${m.key}" data-on="${m.resolved ? '0' : '1'}">${m.resolved ? 'Restore' : 'Clear'}</button></td></tr>`;
    };

    render(el, html`
      <header class="page-head"><span class="eyebrow">Review mistakes</span><h1 class="page-title">What to fix before ${C.winter ? 'the next test' : C.midLabel}</h1>
        <p class="page-lede">Every part where you lost marks on your latest attempt at each midterm, and every practice problem you have not solved yet. Retry each from a blank page. A correct retry clears it, or clear it yourself once you understand the mistake.</p></header>
      ${all.length ? html`
        <div class="cluster" style="justify-content:space-between;margin-bottom:26px">
          <div class="seg" role="group" aria-label="Source" id="src">
            <button type="button" data-f="all" aria-pressed="${filter === 'all'}">All (${open.length})</button>
            <button type="button" data-f="exam" aria-pressed="${filter === 'exam'}">${C.id === 'physics' || C.winter ? 'Papers' : 'Midterms'} (${open.filter((m) => m.kind === 'exam').length})</button>
            <button type="button" data-f="problem" aria-pressed="${filter === 'problem'}">Problems (${open.filter((m) => m.kind === 'problem').length})</button>
          </div>
          <label class="cluster small"><input type="checkbox" id="cleared" ${showCleared ? html`checked` : ''}> Show cleared items</label>
        </div>
        ${order.length ? order.map((t) => html`<section class="section" style="margin-top:30px">
          <div class="section-head"><h2 class="section-title">${t === 'other' ? 'Other' : sectionName(t)}</h2>
            <span class="small">${byTopic[t].length} item${byTopic[t].length === 1 ? '' : 's'}${TOPICS[t]?.lab ? html` · <a href="${TOPICS[t].lab}">Open the related tool</a>` : ''}${t === 'other' ? '' : html` · <a href="${sectionPractice(t)}">Practice problems</a>`}</span></div>
          <div class="table-wrap"><table class="data-table"><tbody>${byTopic[t].map(item)}</tbody></table></div></section>`)
        : html`<p class="empty"><strong>Nothing left to review here.</strong>Cleared items are hidden. Tick "Show cleared items" to see them again.</p>`}`
      : html`<div class="empty"><strong>No mistakes recorded yet.</strong>Submit a practice midterm and mark it, or try some practice problems. Anything you get wrong shows up here, grouped by topic.</div>
        <div class="btn-row"><a class="btn" href="${C.mid}/midterms">Practice midterms</a><a class="btn secondary" href="${C.mid}/practice">Practice problems</a></div>`}`);

    $$('#src button', el).forEach((b) => b.addEventListener('click', () => { filter = b.dataset.f; draw(); }));
    $('#cleared', el)?.addEventListener('change', (e) => { showCleared = e.target.checked; draw(); });
    $$('[data-resolve]', el).forEach((b) => b.addEventListener('click', () => {
      store.resolve(b.dataset.resolve, b.dataset.on === '1');
      store.flush();
      draw();
    }));
  };
  draw();
  return { title: 'Review mistakes' };
}
