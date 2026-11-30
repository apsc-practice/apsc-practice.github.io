// Rocks kit drills: put a sequence in order by tapping the next item, and match pairs.
import { html, raw, render } from '../../lib/dom.js';
import { kitTabs, orderTap, matchPairs } from '../../components/kit.js';
import { loadKit } from './shared.js';

export default async function view({ el, route }) {
  const { TABS, EYEBROW, seqs, sets, label } = await loadKit(route.track);
  el.className = 'view wide kit kit-rocks';
  render(el, html`
    <header class="page-head"><span class="eyebrow">${EYEBROW}</span><h1 class="page-title">Drills</h1>
      <p class="page-lede">Two quick drills for the lists and pairings that have to be automatic: ${seqs.length} sequences to put in order and ${sets.length} sets of pairs to match. Restart each one until you get through with no misses.</p></header>
    ${raw(kitTabs(TABS, 'drills'))}
    <div class="kit-body">
      <h2 id="order">Put it in order</h2>
      <div class="kit-game" data-seq></div>
      <h2 id="match">Match the pairs</h2>
      <div class="kit-game" data-match></div>
    </div>`);
  orderTap(el.querySelector('[data-seq]'), { seqs });
  matchPairs(el.querySelector('[data-match]'), { sets, picker: 'select', round: 8, all: false });
  return { title: `Drills · ${label} · Rocks` };
}
