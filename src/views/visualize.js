// Visualizations: index of the four labs, and the lab pages themselves.
import { html, render } from '../lib/dom.js';
import { cat, courseOf } from '../lib/course.js';
import { renderMath } from '../lib/katex.js';

export const LOADERS = {
  implicit: () => import('./labs/conics.js'),
  riemann: () => import('./labs/riemann.js'),
  'net-change': () => import('./labs/net-change.js'),
  optimization: () => import('./labs/optimization.js'),
  'related-rates': () => import('./labs/related-rates.js'),
  loop: () => import('./labs/physics/loop.js'),
  energy: () => import('./labs/physics/energy.js'),
  collision: () => import('./labs/physics/collision.js'),
  cm: () => import('./labs/physics/cm.js'),
  rod: () => import('./labs/physics/rod.js'),
  race: () => import('./labs/physics/race.js'),
  wheel: () => import('./labs/physics/wheel.js'),
  beam: () => import('./labs/physics/beam.js'),
};

export default async function visualize({ el, params }) {
  el.className = 'view';
  el.style.maxWidth = 'calc(60rem + 2 * var(--gutter))';
  const C = courseOf();
  const { LABS } = cat();
  const tabs = (current) => html`<nav class="lab-tabs" aria-label="Visualizations">${LABS.map((l) => html`<a href="${l.path}" ${l.id === current ? html`aria-current="page"` : ''}>${l.title}</a>`)}</nav>`;

  if (!params.lab) {
    render(el, html`
      <header class="page-head"><span class="eyebrow">Visualizations</span><h1 class="page-title">${C.id === 'physics' ? 'See the physics move' : 'See the calculus move'}</h1>
        <p class="page-lede">${C.id === 'physics' ? 'Four exact simulations of the Midterm 2 ideas: a vertical loop, an energy chain, a collision lab and the centre of mass. Change one thing at a time and predict the result before you look.' : 'Five interactive models of the Weeks 5–8 ideas. Change one thing at a time and predict the result before you look.'}</p></header>
      <div class="lab-index">${LABS.map((l) => html`<a href="${l.path}"><div><h3>${l.title}</h3><p>${l.blurb}</p></div><span class="btn secondary small">Open</span></a>`)}</div>`);
    return { title: 'Visualizations' };
  }
  const lab = LABS.find((l) => l.id === params.lab);
  render(el, html`
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="${C.mid}/visualize">Visualizations</a><span aria-hidden="true">/</span><span>${lab.title}</span></nav>
    <header class="page-head" style="margin-bottom:18px"><h1 class="page-title">${lab.title}</h1></header>
    ${tabs(lab.id)}
    <div id="lab"></div>`);
  const mod = await LOADERS[lab.id]();
  const host = el.querySelector('#lab');
  const dispose = mod.default(host);
  renderMath(host);
  return { title: lab.title, cleanup: dispose };
}
