// Rocks kit flashcards: one deck per lecture and lab.
import { html, raw, render } from '../../lib/dom.js';
import { kitTabs, flashcards } from '../../components/kit.js';
import { KIT, loadKit } from './shared.js';

export default async function view({ el, query, route }) {
  const { TABS, EYEBROW, decks, cards, label } = await loadKit(route.track);
  el.className = 'view wide kit kit-rocks';
  render(el, html`
    <header class="page-head"><span class="eyebrow">${EYEBROW}</span><h1 class="page-title">Flashcards</h1>
      <p class="page-lede">${cards.length} cards, one deck per lecture and lab. Pick decks, flip, and mark each card “Got it” or “Review again”, then switch to the review list to see only the ones you missed. Your marks are saved in this browser.</p></header>
    ${raw(kitTabs(TABS, 'flashcards'))}
    <div data-fc></div>`);
  const want = (query.get('deck') || '').split(',').filter((id) => decks.some((d) => d.id === id));
  const cleanup = flashcards(el.querySelector('[data-fc]'), { kitId: KIT, decks, cards, start: { decks: want, shuffle: !want.length } });
  return { title: `Flashcards · ${label} · Rocks`, cleanup };
}
