// Physics final labs: index plus the lab pages (four rotation/equilibrium labs and the
// four Midterm 2 simulations reused in place).
import { $, html, render } from '../../lib/dom.js';
import { FINAL_LABS } from '../../data/physics-catalog.js';
import { renderMath } from '../../lib/katex.js';
import { scopeFinal, finalTabs } from '../../components/physics-bits.js';
import { LOADERS } from '../visualize.js';

export default async function physicsLabs({ el, params }) {
  el.className = 'view track-final';
  el.style.maxWidth = 'calc(64rem + 2 * var(--gutter))';
  const base = '/physics/final/labs';
  const tabs = (current) => html`<nav class="lab-tabs" aria-label="Labs">${FINAL_LABS.map((l) => html`<a href="${base}/${l.id}" ${l.id === current ? html`aria-current="page"` : ''}>${l.title}</a>`)}</nav>`;

  if (!params.lab) {
    render(el, html`
      ${scopeFinal()}
      <header class="page-head"><h1 class="page-title">Labs</h1>
        <p class="page-lede">Eight exact models, one for each part of the final where a picture beats a paragraph. Change one thing at a time and predict the result before you look. The last four are the Midterm 2 simulations, kept here because those questions are on the final too.</p></header>
      ${finalTabs(base)}
      <div class="lab-index">${FINAL_LABS.map((l) => html`<a href="${base}/${l.id}"><div><h3>${l.title} <span class="scope ${l.fresh ? 'final' : 't2'} mini">${l.fresh ? l.slot : `Midterm 2 · ${l.slot}`}</span></h3><p>${l.blurb}</p></div><span class="btn secondary small">Open</span></a>`)}</div>`);
    return { title: 'Final exam labs' };
  }
  const lab = FINAL_LABS.find((l) => l.id === params.lab);
  render(el, html`
    ${scopeFinal()}
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/physics/final">Final exam</a><span aria-hidden="true">/</span><a href="${base}">Labs</a><span aria-hidden="true">/</span><span>${lab.title}</span></nav>
    <header class="page-head" style="margin-bottom:18px"><h1 class="page-title">${lab.title}</h1></header>
    ${tabs(lab.id)}
    <div id="lab"></div>`);
  const host = $('#lab', el);
  const mod = await LOADERS[lab.id]();
  const dispose = mod.default(host);
  renderMath(host);
  return { title: lab.title, cleanup: dispose };
}
