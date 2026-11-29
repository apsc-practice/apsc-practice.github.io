// "Which technique?" drill: 24 integrals, pick the first move.
import { $, $$, html, raw, render } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { METHODS as T2_METHODS, CARDS as T2_CARDS, FINAL_METHODS, FINAL_CARDS } from '../data/drill.js';
import { tex } from '../lib/katex.js';

export default async function drill({ el, final = false, bare = false }) {
  const CARDS = final ? FINAL_CARDS : T2_CARDS;
  const METHODS = final ? FINAL_METHODS : T2_METHODS;
  const target = final ? 24 : 20;
  if (!bare) { el.className = 'view'; el.style.maxWidth = 'calc(50rem + 2 * var(--gutter))'; }
  let order = [];
  let i = 0;
  let right = 0;
  let answered = 0;
  let locked = false;
  const d = store.get().drill;

  const best = final ? d.bestFinal : d.best;
  render(el, html`
    ${bare ? '' : html`<nav class="breadcrumb" aria-label="Breadcrumb"><a href="/calculus/midterm2/practice">Practice problems</a><span aria-hidden="true">/</span><span>Technique drill</span></nav>
    <header class="page-head"><span class="eyebrow">Recognition practice</span><h1 class="page-title">Which technique?</h1>
      <p class="page-lede">Choosing the method is half of every integration question. For each integral, pick the move you would start with. The feedback names the cue to notice and gives the antiderivative: check it by differentiating in your head.</p></header>`}
    ${bare ? html`<p class="page-lede">Recognition is half of every integration question. Choose the method you would start with. The feedback explains the cue you should notice and gives the antiderivative, so check it by differentiating in your head. Partial-fractions cards are mixed in: the cue is a <i>factorable</i> denominator with no matching derivative upstairs.</p>` : ''}
    <div class="drill-meta" aria-live="polite"><span>Card <b id="idx"></b></span><span>Score <b id="score"></b></span>${d.rounds ? html`<span>Rounds played <b>${d.rounds}</b></span>` : ''}${best !== null && best !== undefined ? html`<span>Best <b>${best}/${CARDS.length}</b></span>` : ''}</div>
    <div class="question-sheet mt-s"><div class="drill-face" id="face"></div></div>
    <div class="drill-choices" id="choices" role="group" aria-label="Methods"></div>
    <div class="feedback" id="fb" aria-live="polite"></div>
    <div class="btn-row mt-m"><button class="btn" type="button" id="next" disabled>Next integral</button><button class="btn quiet" type="button" id="restart">Shuffle and restart</button></div>`);

  function shuffle() {
    order = CARDS.map((_, k) => k);
    for (let k = order.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [order[k], order[j]] = [order[j], order[k]];
    }
    i = 0; right = 0; answered = 0;
    card();
  }
  function card() {
    const C = CARDS[order[i]];
    locked = false;
    $('#idx', el).textContent = `${i + 1} / ${CARDS.length}`;
    $('#score', el).textContent = `${right} / ${answered}`;
    $('#face', el).innerHTML = tex(C.q, true);
    $('#choices', el).innerHTML = METHODS.map((m, k) => `<button type="button" data-i="${k}">${m}</button>`).join('');
    $('#fb', el).innerHTML = '';
    $('#next', el).disabled = true;
    $('#next', el).textContent = 'Next integral';
    $$('#choices button', el).forEach((b) => b.addEventListener('click', () => choose(Number(b.dataset.i), b)));
  }
  function choose(k, btn) {
    if (locked) return;
    locked = true;
    const C = CARDS[order[i]];
    answered++;
    const ok = k === C.m;
    if (ok) right++;
    $$('#choices button', el).forEach((b) => { b.disabled = true; if (Number(b.dataset.i) === C.m) b.classList.add('right'); });
    if (!ok) btn.classList.add('wrong');
    $('#score', el).textContent = `${right} / ${answered}`;
    $('#fb', el).innerHTML = `<div class="notice ${ok ? 'good' : 'warn'}"><p><strong>${ok ? 'Yes.' : `Best first move: ${METHODS[C.m]}.`}</strong> ${C.cue}</p><p>${tex(`${C.q}=${C.a}`)}</p></div>`;
    const nx = $('#next', el);
    nx.disabled = false;
    nx.textContent = i === CARDS.length - 1 ? 'See your result' : 'Next integral';
    nx.focus({ preventScroll: true });
  }
  $('#next', el).addEventListener('click', () => {
    if (i < CARDS.length - 1) { i++; card(); return; }
    store.recordDrill(right, CARDS.length);
    $('#face', el).innerHTML = `<p style="font:600 22px/1.4 var(--font-read);margin:0">You recognised ${right} of ${CARDS.length}.</p><p class="muted" style="font-size:15px;margin:6px 0 0">${right >= target ? 'Strong pattern recognition.' : `Shuffle and run it again tomorrow. Aim for ${target} or more.`}</p>`;
    $('#choices', el).innerHTML = '';
    $('#fb', el).innerHTML = '';
    $('#next', el).disabled = true;
  });
  $('#restart', el).addEventListener('click', shuffle);
  shuffle();
  return { title: 'Technique drill' };
}
