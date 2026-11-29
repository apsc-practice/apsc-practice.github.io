// Chem (APSC 131) step drills: the final drill (L2–L33, 56 problems) and the midterm drill
// (L2–L19, 28 problems). Same engine as the standalone drills; progress lives in the shared
// store under kits.chem.drills so backups include it.
import { html, raw, render, ICON } from '../../lib/dom.js';
import * as store from '../../lib/store.js';
import { kitTabs } from '../../components/kit.js';
import { mountDrill } from '../../components/stepdrill.js';
import { TABS, EYEBROW } from './shared.js';

const PAGES = {
  final: {
    title: 'Final drill', eyebrow: 'APSC 131 · Final exam · Lectures 2–33',
    lede: 'Every lecture as a step-by-step problem: reactivity, thermodynamics through entropy and Gibbs energy, and every Unit 3 material. Pick an answer and the next step opens; a wrong pick tells you why it’s wrong. Final-style problems are modelled on the F22–F24 papers.',
  },
  midterm: {
    title: 'Step drill', eyebrow: EYEBROW,
    lede: 'Units 1 and 2 as step-by-step problems: reactivity, mechanisms and First Law thermodynamics. Pick an answer and the next step opens; a wrong pick tells you why. Cross out energy-balance terms the way you would on the paper.',
  },
};
export const FINAL_TABS = [
  { key: 'final-drill', label: 'Final drill', href: '/chem/final/drill' },
  { key: 'drill', label: 'Midterm step drill', href: '/chem/midterm/drill' },
];

export default async function drill({ el, route }) {
  const which = route.page === 'final' ? 'final' : 'midterm';
  const P = PAGES[which];
  el.className = 'view wide kit kit-chem';
  const data = await import('../../data/chem-drill.js');
  render(el, html`
    <header class="page-head"><span class="eyebrow">${P.eyebrow}</span><h1 class="page-title">${P.title}</h1><p class="page-lede">${P.lede}</p></header>
    ${raw(which === 'final' ? kitTabs(FINAL_TABS, 'final-drill') : kitTabs(TABS, 'drill'))}
    <div class="drill-host"></div>
    <div class="share-row" style="margin-top:28px"><span>Progress is saved in this browser.</span><button class="btn small secondary" type="button" data-share>${raw(ICON.share)}Share with your study group</button></div>`);
  const host = el.querySelector('.drill-host');
  const getAll = () => { const k = store.kit('chem'); return (k && k.drills) || {}; };
  const stop = mountDrill(host, {
    problems: which === 'final' ? data.FINAL : data.MIDTERM,
    units: which === 'final' ? data.UNITS : data.UNITS_MID,
    sheet: which === 'final' ? data.SHEET_FINAL : data.SHEET_MID,
    seed: which === 'final' ? '' : 'm',
    url: 'query',
    load: () => getAll()[which] || null,
    save: (s) => store.update((st) => { st.kits.chem.drills = { ...(st.kits.chem.drills || {}), [which]: s }; }),
  });
  return { title: `${P.title} · Chemistry`, cleanup: stop };
}
