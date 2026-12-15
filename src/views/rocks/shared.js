// APSC 151 kits: decks, cards and tabs shared by the rocks views.
// The midterm kit (Weeks 1–7) lives under /rocks/midterm; the final exam kit (whole course)
// under /rocks/final, and /rocks opens the final kit now that the midterm is written.
import { PROBS, CARDS, SEQ, MATCH } from '../../data/rocks.js';
import { esc } from '../../lib/dom.js';

export const KIT = 'rocks';
export const BASE = '/rocks/midterm';
export const FINAL_BASE = '/rocks/final';
export const EYEBROW = 'APSC 151 · Midterm kit · Weeks 1–7 and Labs 1–3';
export const FINAL_EYEBROW = 'APSC 151 · Final exam kit · the whole course';
// Tuesday, November 3, 2026, 7:00–9:00 PM Eastern (EST, UTC−5)
export const MIDTERM_AT = Date.UTC(2026, 10, 4, 0, 0, 0);

// "L17 Prof. Practice" -> id "L17"; "Lab 2" -> id "Lab2"; "Past-final repeats" -> "Repeats"
const idOf = (name) => (/^Lab \d/.test(name) ? name.replace(' ', '') : name === 'Past-final repeats' ? 'Repeats' : name.split(' ')[0]);
// card text is plain, with "(not in slides)" shown as a flag
const flag = (t) => esc(t).replace(' (not in slides)', ' <span class="flag">not in slides</span>');

// Card ids are "<deck>-<n>" for the midterm kit and "f<deck>-<n>" for the final kit, so both
// kits keep their marks side by side in the one rocks store (backups include both).
function build({ PROBS: P, CARDS: C, SEQ: S, MATCH: M }, prefix) {
  const decks = [...new Set(C.map((c) => c[0]))].map((name) => ({ id: idOf(name), name, short: idOf(name).replace('Lab', 'Lab ') }));
  const seen = {};
  const cards = C.map((c) => {
    const d = idOf(c[0]);
    seen[d] = (seen[d] || 0) + 1;
    return { id: `${prefix}${d}-${seen[d] - 1}`, deck: d, q: flag(c[1]), a: flag(c[2]) };
  });
  const sets = M.map((m, i) => ({ id: `m${i}`, name: m[0], pairs: m[1] }));
  return { decks, cards, probs: P, seqs: S, sets, PAIRS: M.reduce((n, m) => n + m[1].length, 0) };
}

const MID = build({ PROBS, CARDS, SEQ, MATCH }, '');
export const { decks, cards, probs, seqs, sets, PAIRS } = MID;

export const TABS = [
  { key: 'midterms', label: 'Practice midterms', href: `${BASE}/midterms` },
  { key: 'topics', label: 'Topics to understand', href: `${BASE}/topics` },
  { key: 'memorize', label: 'Memorization guide', href: `${BASE}/memorize` },
  { key: 'drills', label: 'Drills', href: `${BASE}/drills` },
  { key: 'calculations', label: 'Calculations', href: `${BASE}/calculations` },
  { key: 'flashcards', label: 'Flashcards', href: `${BASE}/flashcards` },
];
export const FINAL_TABS = [
  { key: 'mock', label: 'Mock finals', href: `${FINAL_BASE}/mock` },
  { key: 'practice', label: 'Practice finals', href: `${FINAL_BASE}/practice` },
  { key: 'topics', label: 'Topics to understand', href: `${FINAL_BASE}/topics` },
  { key: 'memorize', label: 'Memorization guide', href: `${FINAL_BASE}/memorize` },
  { key: 'drills', label: 'Drills', href: `${FINAL_BASE}/drills` },
  { key: 'calculations', label: 'Calculations', href: `${FINAL_BASE}/calculations` },
  { key: 'flashcards', label: 'Flashcards', href: `${FINAL_BASE}/flashcards` },
];

// Everything a kit page needs for one track. The final kit's data is loaded on first use.
let FIN = null;
export async function loadKit(track) {
  if (track === 'final') {
    if (!FIN) FIN = build(await import('../../data/rocks-final.js'), 'f');
    return { track, ...FIN, BASE: FINAL_BASE, EYEBROW: FINAL_EYEBROW, TABS: FINAL_TABS, label: 'Final kit', content: () => import('../../data/rocks-final-content.js') };
  }
  return { track: 'midterm', ...MID, BASE, EYEBROW, TABS, label: 'Midterm kit', content: () => import('../../data/rocks-content.js') };
}
