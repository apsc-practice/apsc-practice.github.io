// APSC 151 kit: decks, cards and tabs shared by the rocks views.
import { PROBS, CARDS, SEQ, MATCH } from '../../data/rocks.js';
import { esc } from '../../lib/dom.js';

export const KIT = 'rocks';
export const BASE = '/rocks/midterm';
export const EYEBROW = 'APSC 151 · Midterm kit · Weeks 1–7 and Labs 1–3';
// Tuesday, November 3, 2026, 7:00–9:00 PM Eastern (EST, UTC−5)
export const MIDTERM_AT = Date.UTC(2026, 10, 4, 0, 0, 0);

// "L17 Prof. Practice" -> id "L17"; "Lab 2" -> id "Lab2"
const idOf = (name) => (/^Lab \d/.test(name) ? name.replace(' ', '') : name.split(' ')[0]);
export const decks = [...new Set(CARDS.map((c) => c[0]))].map((name) => ({ id: idOf(name), name, short: idOf(name).replace('Lab', 'Lab ') }));
const seen = {};
// card text is plain, with "(not in slides)" on the L11 cards shown as a flag
const flag = (t) => esc(t).replace(' (not in slides)', ' <span class="flag">not in slides</span>');
export const cards = CARDS.map((c) => {
  const d = idOf(c[0]);
  seen[d] = (seen[d] || 0) + 1;
  return { id: `${d}-${seen[d] - 1}`, deck: d, q: flag(c[1]), a: flag(c[2]) };
});
export const probs = PROBS;
export const seqs = SEQ;
export const sets = MATCH.map((m, i) => ({ id: `m${i}`, name: m[0], pairs: m[1] }));
export const PAIRS = MATCH.reduce((n, m) => n + m[1].length, 0);

export const TABS = [
  { key: 'midterms', label: 'Practice midterms', href: `${BASE}/midterms` },
  { key: 'topics', label: 'Topics to understand', href: `${BASE}/topics` },
  { key: 'memorize', label: 'Memorization guide', href: `${BASE}/memorize` },
  { key: 'drills', label: 'Drills', href: `${BASE}/drills` },
  { key: 'calculations', label: 'Calculations', href: `${BASE}/calculations` },
  { key: 'flashcards', label: 'Flashcards', href: `${BASE}/flashcards` },
];
