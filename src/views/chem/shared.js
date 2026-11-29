// APSC 131 kit: decks, cards and tabs shared by the chem views.
import { DECKS, RAW, SETS, SEQS } from '../../data/chem.js';
import { tile } from '../../components/kit.js';

export const KIT = 'chem';
export const BASE = '/chem/midterm';
export const EYEBROW = 'APSC 131 · Midterm kit · Lectures 1–19';
// Thursday, November 5, 2026 at 6:00 PM, Kingston time (EST)
export const MIDTERM_AT = Date.parse('2026-11-05T18:00:00-05:00');
// Reaction ΔG (L5) and kinetics (L6) were not on the instructor's Fall 2026 topic list.
export const OFFLIST = new Set(['Gx', 'Kn']);

export const decks = DECKS.map((d) => ({ ...d, badge: OFFLIST.has(d.id) ? 'not listed' : '' }));
export const LISTED = decks.filter((d) => !d.badge).map((d) => d.id);
export const cards = DECKS.flatMap((d) => (RAW[d.id] || []).map((c, i) => ({ id: `${d.id}-${i}`, deck: d.id, ref: c[0], q: c[1], a: c[2] })));
export const sets = SETS.map((s) => ({ ...s, badge: OFFLIST.has(s.id) ? 'not listed' : '' }));
export const seqs = SEQS;
export const PAIRS = SETS.reduce((n, s) => n + s.pairs.length, 0);
export const tileOf = (d, small) => tile(d.lec, d.id, { u: d.u, small });

export const TABS = [
  { key: 'midterms', label: 'Practice midterms', href: `${BASE}/midterms` },
  { key: 'plan', label: 'Scope and plan', href: `${BASE}/plan` },
  { key: 'topics', label: 'Topics', href: `${BASE}/topics` },
  { key: 'memorize', label: 'Memorize', href: `${BASE}/memorize` },
  { key: 'flashcards', label: 'Flashcards', href: `${BASE}/flashcards` },
  { key: 'match', label: 'Mix and Match', href: `${BASE}/match` },
  { key: 'drill', label: 'Step drill', href: `${BASE}/drill` },
  { key: 'mechanisms', label: 'Mechanism drills', href: `${BASE}/mechanisms` },
];

// Final exam kit (Lectures 2–33): papers, worked practice questions and the step drills.
export const FINAL = '/chem/final';
export const FINAL_EYEBROW = 'APSC 131 · Final exam · Lectures 2–33';
export const FINAL_TABS = [
  { key: 'finals', label: 'Practice finals', href: `${FINAL}/finals` },
  { key: 'practice', label: 'Practice questions', href: `${FINAL}/practice` },
  { key: 'final-drill', label: 'Final drill', href: `${FINAL}/drill` },
  { key: 'drill', label: 'Midterm step drill', href: `${BASE}/drill` },
];
