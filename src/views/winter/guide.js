// Study guide for a winter-term course: one section per topic, with notebook-style
// figures and, where the course has one, an adjustable graph.
import { $, $$, html, raw, render, fetchJSON, loadingState, errorState } from '../../lib/dom.js';
import { courseOf } from '../../lib/course.js';
import { renderMath } from '../../lib/katex.js';
import { NOT_OFFICIAL } from '../../components/winter-bits.js';

const HALF = { mid: ['t2', 'First half'], final: ['final', 'Second half'] };
// A slight wobble on the strokes of each figure, so diagrams read as pencil on graph paper.
const HAND = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="nb-hand" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg>';

export default async function winterGuide({ el, navigate }) {
  el.className = 'view';
  el.style.maxWidth = 'calc(68rem + 2 * var(--gutter))';
  const C = courseOf();
  render(el, loadingState('Loading the study guide'));
  let data;
  try {
    data = await fetchJSON(C.guideUrl);
  } catch (err) {
    render(el, errorState(err));
    $('[data-action="retry"]', el)?.addEventListener('click', () => navigate(location.pathname, { replace: true }));
    return { title: 'Study guide' };
  }
  const pill = (h) => html`<span class="scope ${HALF[h][0]} mini">${HALF[h][1]}</span>`;
  render(el, html`
    ${raw(HAND)}
    <header class="page-head" style="margin-bottom:18px"><span class="eyebrow">${C.code} · Study guide</span><h1 class="page-title">${C.name}, topic by topic</h1>
      <p class="page-lede">${data.lede}</p></header>
    <p class="w-source">${NOT_OFFICIAL}</p>
    <nav class="toc pdoc-toc" aria-label="Sections"><ol>${data.sections.map((g) => html`<li><a href="#${g.id}">${g.title}</a>${pill(g.half)}</li>`)}</ol></nav>
    <div class="pdoc w-guide">
      ${data.sections.map((g) => html`<section class="pdoc-section" id="${g.id}"><h2><span class="num">${g.num}</span>${g.title}${pill(g.half)}</h2>${raw(g.html)}
        <p class="w-more"><a href="${g.half === 'mid' ? C.mid : C.final}/practice${g.topic ? `?topic=${g.topic}` : ''}">Practice problems for this section</a></p></section>`)}
    </div>`);
  renderMath(el);
  let stop = null;
  const hosts = $$('[data-widget]', el);
  if (hosts.length) {
    const { mountWidget } = await import('./widgets.js');
    const stops = hosts.map((h) => mountWidget(h, h.dataset.widget));
    stop = () => stops.forEach((fn) => fn && fn());
  }
  return { title: `${C.code} study guide`, cleanup: stop };
}
