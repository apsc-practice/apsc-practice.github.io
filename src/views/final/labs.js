// Final exam labs: index plus the lab pages (four new labs, the drill, and the four
// Midterm 2 labs reused in place).
import { $, html, render } from '../../lib/dom.js';
import { FINAL_LABS } from '../../data/final.js';
import { renderMath } from '../../lib/katex.js';
import { scopeFinal, finalTabs } from '../../components/final-bits.js';

const LOADERS = {
  motion: () => import('../labs/motion.js'),
  implicit: () => import('../labs/conics.js'),
  volumes: () => import('../labs/volumes.js'),
  complex: () => import('../labs/complex.js'),
  spring: () => import('../labs/spring.js'),
  riemann: () => import('../labs/riemann.js'),
  'net-change': () => import('../labs/net-change.js'),
  optimization: () => import('../labs/optimization.js'),
  'related-rates': () => import('../labs/related-rates.js'),
};

export default async function finalLabs({ el, params }) {
  el.className = 'view track-final';
  el.style.maxWidth = 'calc(64rem + 2 * var(--gutter))';
  const base = '/calculus/final/labs';
  const tabs = (current) => html`<nav class="lab-tabs" aria-label="Labs">${FINAL_LABS.map((l) => html`<a href="${base}/${l.id}" ${l.id === current ? html`aria-current="page"` : ''}>${l.title}</a>`)}</nav>`;

  if (!params.lab) {
    render(el, html`
      ${scopeFinal()}
      <header class="page-head"><h1 class="page-title">Labs</h1>
        <p class="page-lede">Ten interactive models, one for each part of the final where a picture beats a paragraph. Change one thing at a time and predict the result before you look. The last four are the Midterm 2 labs, kept here because those questions are on the final too.</p></header>
      ${finalTabs(base)}
      <div class="lab-index">${FINAL_LABS.map((l) => html`<a href="${base}/${l.id}"><div><h3>${l.title} <span class="scope ${l.fresh ? 'final' : 't2'} mini">${l.fresh ? l.slot : `Midterm 2 · ${l.slot}`}</span></h3><p>${l.blurb}</p></div><span class="btn secondary small">Open</span></a>`)}</div>`);
    return { title: 'Final exam labs' };
  }
  const lab = FINAL_LABS.find((l) => l.id === params.lab);
  render(el, html`
    ${scopeFinal()}
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/calculus/final">Final exam</a><span aria-hidden="true">/</span><a href="${base}">Labs</a><span aria-hidden="true">/</span><span>${lab.title}</span></nav>
    <header class="page-head" style="margin-bottom:18px"><h1 class="page-title">${lab.title}</h1></header>
    ${tabs(lab.id)}
    <div id="lab"></div>`);
  const host = $('#lab', el);
  let dispose = null;
  if (lab.id === 'drill') {
    const mod = await import('../drill.js');
    const res = await mod.default({ el: host, final: true, bare: true });
    dispose = res && res.cleanup;
  } else {
    const mod = await LOADERS[lab.id]();
    dispose = mod.default(host);
  }
  renderMath(host);
  return { title: lab.title, cleanup: dispose };
}
