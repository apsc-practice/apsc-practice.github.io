// Chem kit reading pages: scope and plan, topics, memorization guide.
import { html, raw, render } from '../../lib/dom.js';
import { kitTabs } from '../../components/kit.js';
import { TABS, EYEBROW } from './shared.js';

const PAGES = {
  plan: {
    title: 'Scope and plan', key: 'PLAN_HTML',
    lede: 'What the Fall 2026 midterm covered, a nine-day plan built around that list, the exam format, and which parts of the past papers still apply.',
  },
  topics: {
    title: 'What you need to understand', key: 'TOPICS_HTML', tab: 'Topics',
    lede: 'Thirteen topics in lecture order, each marked against the topic list. Each lists what you should be able to do and the wording that tells you an exam question is about it. “Study these cards” opens that deck.',
  },
  memorize: {
    title: 'Memorization guide', key: 'MEMORIZE_HTML',
    lede: 'Page 3 of the equation sheet gives most thermo equations, so the real memorization load is the Unit 1 rules and the Unit 2 relationships the sheet leaves out. Start with the first two tables.',
  },
};

export default async function page({ el, route }) {
  const which = route.page;
  const P = PAGES[which];
  el.className = 'view wide kit kit-chem';
  const content = await import('../../data/chem-content.js');
  // the topics and memorize sections open with their own heading and lede; the page head replaces it
  const body = which === 'plan' ? content[P.key] : content[P.key].replace(/^\s*<div class="sec-head">[\s\S]*?<\/div>/, '');
  render(el, html`
    <header class="page-head"><span class="eyebrow">${EYEBROW}</span><h1 class="page-title">${P.title}</h1><p class="page-lede">${P.lede}</p></header>
    ${raw(kitTabs(TABS, which))}
    <div class="kit-body">${raw(body)}</div>`);
  return { title: `${P.tab || P.title} · Chemistry` };
}
