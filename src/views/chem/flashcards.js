// Chem kit flashcards: 14 decks marked with their element tiles.
import { html, raw, render } from '../../lib/dom.js';
import { kitTabs, flashcards } from '../../components/kit.js';
import { KIT, TABS, EYEBROW, decks, cards, LISTED, tileOf } from './shared.js';

export default async function view({ el, query }) {
  el.className = 'view wide kit kit-chem';
  render(el, html`
    <header class="page-head"><span class="eyebrow">${EYEBROW}</span><h1 class="page-title">Flashcards</h1>
      <p class="page-lede">Every lecture from L2 to L17, the L18–19 First Law material, questions from the F23–F25 midterms with worked answers, and exam-style practice problems. Pick decks, flip, and mark each card “Got it” or “Review again”. Your marks are saved in this browser.</p></header>
    ${raw(kitTabs(TABS, 'flashcards'))}
    <div data-fc></div>`);
  const want = (query.get('deck') || '').split(',').filter((id) => decks.some((d) => d.id === id));
  const cleanup = flashcards(el.querySelector('[data-fc]'), { kitId: KIT, decks, cards, tileOf, listed: LISTED, start: { decks: want } });
  return { title: 'Flashcards · Chemistry', cleanup };
}
