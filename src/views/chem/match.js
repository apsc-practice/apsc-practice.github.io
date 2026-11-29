// Chem kit games: match pairs, and put-in-order.
import { html, raw, render, $$ } from '../../lib/dom.js';
import { kitTabs, matchPairs, orderPlace } from '../../components/kit.js';
import { TABS, EYEBROW, sets, seqs } from './shared.js';

export default async function view({ el, query }) {
  el.className = 'view wide kit kit-chem';
  const startOrder = query.get('game') === 'order';
  render(el, html`
    <header class="page-head"><span class="eyebrow">${EYEBROW}</span><h1 class="page-title">Mix and Match</h1>
      <p class="page-lede">Two games covering L2 to L19. Match pairs deals six terms and six matches per round; a wrong pick flashes red and counts as a miss. Put in order gives you the steps of a process, mechanism or ranking, shuffled, to rebuild in sequence.</p></header>
    ${raw(kitTabs(TABS, 'match'))}
    <div class="seg" role="group" aria-label="Game" style="margin-bottom:16px">
      <button type="button" data-game="pairs" aria-pressed="${startOrder ? 'false' : 'true'}">Match pairs</button><button type="button" data-game="order" aria-pressed="${startOrder ? 'true' : 'false'}">Put in order</button>
    </div>
    <div class="kit-game" data-pane="pairs" ${startOrder ? raw('hidden') : ''}></div>
    <div class="kit-game" data-pane="order" ${startOrder ? '' : raw('hidden')}></div>`);
  matchPairs(el.querySelector('[data-pane="pairs"]'), { sets, swatch: true });
  orderPlace(el.querySelector('[data-pane="order"]'), { seqs, sets });
  $$('[data-game]', el).forEach((b) => b.addEventListener('click', () => {
    $$('[data-game]', el).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    $$('[data-pane]', el).forEach((p) => { p.hidden = p.dataset.pane !== b.dataset.game; });
  }));
  return { title: 'Mix and Match · Chemistry' };
}
