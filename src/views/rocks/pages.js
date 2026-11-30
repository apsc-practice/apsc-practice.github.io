// Rocks kit reading pages: topics, the memorization guide (diagrams, self-test cover
// mode, reference notes) and the worked calculations.
import { html, raw, render, esc, $, $$ } from '../../lib/dom.js';
import * as store from '../../lib/store.js';
import { kitTabs } from '../../components/kit.js';
import { KIT, loadKit } from './shared.js';

function mohsHTML() {
  const M = ['Talc', 'Gypsum', 'Calcite', 'Fluorite', 'Apatite', 'Orthoclase', 'Quartz', 'Topaz', 'Corundum', 'Diamond'];
  const R = { 2: 'fingernail ≈ 2.5', 3: 'copper penny ≈ 3.5', 5: 'glass / steel knife ≈ 5.5', 6: 'steel file ≈ 6.5' };
  return M.map((m, i) => {
    const n = i + 1;
    return `<div class="mrow"><span class="num">${n}</span><div class="mtrack"><div class="mbar" style="width:${n * 6.5}%"></div><span class="h">${m}</span></div></div>${R[n] ? `<div class="mrow"><span></span><div class="mref">↑ ${R[n]}</div></div>` : ''}`;
  }).join('');
}

// Self-test mode: hide diagram labels and every table answer; tap one to reveal it.
function wireCover(el) {
  const btn = $('#coverBtn', el), again = $('#recoverBtn', el), stat = $('#coverStat', el);
  let on = false;
  const targets = () => $$('.tbl td:not(:first-child), .h', el);
  function update() {
    if (!on) { stat.textContent = 'Turn on self-test mode to hide diagram labels and table answers. Recall each one, then tap to check.'; return; }
    const left = $$('.cv', el).length;
    stat.textContent = left ? `${left} answers still covered. Say each one out loud before you tap it.` : 'All revealed. Cover everything again for another pass.';
  }
  function setCover(v) {
    targets().forEach((n) => {
      if (n.tagName === 'text') {
        if (v) { if (n.dataset.t === undefined) n.dataset.t = n.textContent; n.textContent = '?'; n.classList.add('cv'); } else { if (n.dataset.t !== undefined) n.textContent = n.dataset.t; n.classList.remove('cv'); }
      } else n.classList.toggle('cv', v);
    });
    update();
  }
  function toggle(save = true) {
    on = !on;
    btn.setAttribute('aria-pressed', String(on));
    btn.textContent = on ? 'Self-test mode is on: show answers' : 'Self-test mode: cover answers';
    again.hidden = !on;
    setCover(on);
    if (save) store.setKitPref(KIT, 'cover', on);
  }
  btn.addEventListener('click', () => toggle());
  again.addEventListener('click', () => setCover(true));
  el.addEventListener('click', (e) => {
    const n = e.target.closest('.cv');
    if (!n) return;
    if (n.tagName === 'text' && n.dataset.t !== undefined) n.textContent = n.dataset.t;
    n.classList.remove('cv');
    update();
  });
  update();
  if (store.kit(KIT).cover) toggle(false);
}

export default async function page({ el, route }) {
  const which = route.page;
  const { TABS, EYEBROW, probs, BASE, content: loadContent, label } = await loadKit(route.track);
  el.className = 'view wide kit kit-rocks';
  if (which === 'calculations') {
    render(el, html`
      <header class="page-head"><span class="eyebrow">${EYEBROW}</span><h1 class="page-title">Calculations</h1>
        <p class="page-lede">These are the calculation types the slides and labs actually used. Try each one on paper with your Casio 991 before you open the solution.</p></header>
      ${raw(kitTabs(TABS, which))}
      <div class="kit-body">${probs.map((p) => {
    const [tag, ...rest] = p[0].split(' · ');
    return html`<article class="prob"><span class="ptag">${tag}</span><h3>${rest.join(' · ') || tag}</h3><p>${p[1]}</p><details><summary>Show solution</summary><pre>${p[2]}</pre></details></article>`;
  })}</div>`);
    return { title: `Calculations · ${label} · Rocks` };
  }
  const content = await loadContent();
  if (which === 'topics') {
    render(el, html`
      <header class="page-head"><span class="eyebrow">${EYEBROW}</span><h1 class="page-title">Topics to understand</h1>
        <p class="page-lede">The story that links the lectures, then each lecture and lab: what to know and why an engineer cares.</p></header>
      ${raw(kitTabs(TABS, which))}
      <div class="kit-body">${raw(content.OVERVIEW_HTML)}</div>`);
    return { title: `Topics · ${label} · Rocks` };
  }
  render(el, html`
    <header class="page-head"><span class="eyebrow">${EYEBROW}</span><h1 class="page-title">Memorization guide</h1>
      <p class="page-lede">Work in this order: study a diagram, cover it and redraw it from memory, run the <a href="${BASE}/drills">drills</a>, then use the reference notes to check what you missed.</p></header>
    ${raw(kitTabs(TABS, which))}
    <div class="coverbar">
      <button class="btn small secondary" type="button" id="coverBtn" aria-pressed="false">Self-test mode: cover answers</button>
      <button class="btn small secondary" type="button" id="recoverBtn" hidden>Cover everything again</button>
      <span class="stat" id="coverStat" aria-live="polite"></span>
    </div>
    <div class="kit-body">
      <h2 id="m-tools">Memory diagrams</h2>
      ${raw(content.TOOLS_HTML.replace(/<p>Work in this order:[\s\S]*?<\/p>/, ''))}
      <h2 id="m-ref">Reference notes</h2>
      ${raw(content.REFERENCE_HTML)}
    </div>`);
  $('#mohs', el).innerHTML = mohsHTML();
  wireCover(el);
  return { title: `Memorization guide · ${label} · Rocks` };
}
export { esc };
