import { html, render } from '../lib/dom.js';
import { courseOf } from '../lib/course.js';

export default async function notFound({ el }) {
  el.className = 'view read';
  const C = courseOf();
  render(el, html`<span class="eyebrow">Error 404</span><h1 class="page-title">Page not found</h1>
    <p class="page-lede">There is no page at <span class="mono">${location.pathname}</span>. It may have moved.</p>
    <div class="btn-row mt-m"><a class="btn" href="${C.base}">Go to the course overview</a><a class="btn secondary" href="${C.mid}/midterms">Practice midterms</a></div>`);
  return { title: 'Page not found' };
}
