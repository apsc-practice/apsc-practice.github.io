// Progress store. Everything a student does is kept in this browser's
// localStorage under one versioned key; nothing is sent anywhere.

import { debounce } from './dom.js';

const KEY = 'apsc171-studylab-v1';
const VERSION = 1;
export const EXAM_MS = 120 * 60 * 1000;

const fresh = () => ({
  version: VERSION,
  attempts: {},
  problems: {},
  drill: { rounds: 0, answered: 0, right: 0, best: null, bestFinal: null },
  resolved: {},
  final: { examDate: '', scores: {}, timers: {}, docs: {}, bigPages: false },
  pfinal: { examDate: '' },
  // Chem and Rocks study kits: flashcard marks ('k' known, 'r' review again) and prefs
  kits: { chem: { marks: {}, examDate: '' }, rocks: { marks: {}, examDate: '', cover: false, mpractice: {}, fpractice: {}, mock: {} } },
  createdAt: Date.now(),
});

let ok = true;
let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const s = JSON.parse(raw);
    if (!s || s.version !== VERSION) return fresh();
    const merged = { ...fresh(), ...s };
    merged.final = { ...fresh().final, ...(s.final || {}) };
    merged.pfinal = { ...fresh().pfinal, ...(s.pfinal || {}) };
    merged.drill = { ...fresh().drill, ...(s.drill || {}) };
    const k = s.kits || {};
    merged.kits = { chem: { ...fresh().kits.chem, ...(k.chem || {}) }, rocks: { ...fresh().kits.rocks, ...(k.rocks || {}) } };
    return merged;
  } catch (e) {
    ok = false;
    return fresh();
  }
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    ok = true;
  } catch (e) {
    ok = false;
  }
  listeners.forEach((fn) => fn(state));
}
const persistSoon = debounce(persist, 350);

export const get = () => state;
export const storageWorks = () => ok;
export function update(mutator, { now = false } = {}) {
  mutator(state);
  if (now) persistSoon.flush();
  else persistSoon();
}
export function flush() { persistSoon.flush(); }
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
window.addEventListener('pagehide', () => persistSoon.flush());

// ---------------------------------------------------------------- backup
export function exportData() {
  return JSON.stringify({ app: 'apsc171-studylab', exportedAt: new Date().toISOString(), data: state }, null, 1);
}
export function importData(text) {
  const parsed = JSON.parse(text);
  const data = parsed && parsed.app === 'apsc171-studylab' ? parsed.data : null;
  if (!data || data.version !== VERSION || typeof data.attempts !== 'object') throw new Error('This file is not a Study Lab backup.');
  state = { ...fresh(), ...data };
  state.final = { ...fresh().final, ...(data.final || {}) };
  state.pfinal = { ...fresh().pfinal, ...(data.pfinal || {}) };
  state.drill = { ...fresh().drill, ...(data.drill || {}) };
  const k = data.kits || {};
  state.kits = { chem: { ...fresh().kits.chem, ...(k.chem || {}) }, rocks: { ...fresh().kits.rocks, ...(k.rocks || {}) } };
  persist();
}
export function resetAll() {
  state = fresh();
  persist();
}

// ---------------------------------------------------------------- attempts
export function newAttempt(exam, mode, minutes = 120) {
  const id = `${exam}-${Date.now().toString(36)}`;
  const a = {
    id, exam, mode,
    status: mode === 'paper' ? 'submitted' : 'in-progress',
    startedAt: Date.now(),
    answers: {}, flags: {}, checks: {}, marks: {}, current: 1,
  };
  if (mode === 'timed') {
    a.durationMs = minutes * 60 * 1000;
    a.elapsedMs = 0;
    a.runningSince = Date.now();
  }
  if (mode === 'paper') a.submittedAt = Date.now();
  update((s) => { s.attempts[id] = a; }, { now: true });
  return a;
}

export const attempt = (id) => state.attempts[id] || null;
export const attemptsFor = (exam) => Object.values(state.attempts).filter((a) => a.exam === exam).sort((x, y) => y.startedAt - x.startedAt);
export const inProgress = () => Object.values(state.attempts).filter((a) => a.status === 'in-progress').sort((x, y) => y.startedAt - x.startedAt);
export function latestSubmitted(exam) {
  return attemptsFor(exam).filter((a) => a.status === 'submitted').sort((x, y) => (y.submittedAt || 0) - (x.submittedAt || 0))[0] || null;
}
export function deleteAttempt(id) {
  update((s) => { delete s.attempts[id]; }, { now: true });
}

// timer: elapsed time accumulates while running; pausing stores it.
export function remainingMs(a, now = Date.now()) {
  if (a.mode !== 'timed') return null;
  const run = a.runningSince ? now - a.runningSince : 0;
  return a.durationMs - a.elapsedMs - run;
}
export function pauseTimer(a) {
  if (!a.runningSince) return;
  update(() => { a.elapsedMs += Date.now() - a.runningSince; a.runningSince = null; }, { now: true });
}
export function resumeTimer(a) {
  if (a.runningSince) return;
  update(() => { a.runningSince = Date.now(); }, { now: true });
}

// marks: an explicit mark beats the suggestion from the answer check
export function partMark(a, q, p, suggestion) {
  const m = a.marks?.[q]?.[p];
  if (typeof m === 'number') return m;
  return typeof suggestion === 'number' ? suggestion : null;
}

// Summaries are computed by the results view (which has the exam data) and cached on the attempt.
export function saveSummary(a, summary) {
  update(() => { a.summary = summary; });
}

// ---------------------------------------------------------------- problems
export function recordProblem(id, { status, inputs, sawSolution }) {
  update((s) => {
    const p = s.problems[id] || { tries: 0, solved: false, sawSolution: false };
    if (status) {
      p.tries += 1;
      p.lastStatus = status;
      p.lastInputs = inputs;
      if (status === 'correct') {
        if (!p.solved) p.solvedAt = Date.now();
        p.solved = true;
        if (p.tries === 1 && !p.sawSolution) p.firstTry = true;
      }
    }
    if (sawSolution) p.sawSolution = true;
    p.at = Date.now();
    s.problems[id] = p;
  });
}

// ---------------------------------------------------------------- drill
export function recordDrill(right, total) {
  update((s) => {
    s.drill.rounds += 1;
    s.drill.answered += total;
    s.drill.right += right;
    if (total === 24 && (s.drill.best === null || right > s.drill.best)) s.drill.best = right;
    if (total === 29 && (s.drill.bestFinal === null || s.drill.bestFinal === undefined || right > s.drill.bestFinal)) s.drill.bestFinal = right;
  });
}

// ---------------------------------------------------------------- mistakes
export function resolve(key, on = true) {
  update((s) => { if (on) s.resolved[key] = Date.now(); else delete s.resolved[key]; });
}

export function mistakes(problemIndex = {}) {
  const out = [];
  const exams = new Set(Object.values(state.attempts).map((a) => a.exam));
  for (const exam of exams) {
    const a = latestSubmitted(exam);
    if (!a || !a.summary) continue;
    for (const l of a.summary.lost || []) {
      const key = `${exam}:${l.q}:${l.p}`;
      out.push({ key, kind: 'exam', exam, attempt: a.id, ...l, at: a.submittedAt, resolved: !!state.resolved[key] });
    }
  }
  for (const [id, p] of Object.entries(state.problems)) {
    if (!p.tries || p.solved) continue;
    const key = `prob:${id}`;
    const meta = problemIndex[id] || {};
    out.push({ key, kind: 'problem', id, title: meta.title || id, topic: meta.topic, status: p.lastStatus, at: p.at, resolved: !!state.resolved[key] });
  }
  return out.sort((x, y) => (y.at || 0) - (x.at || 0));
}

// ---------------------------------------------------------------- topic strength
export function topicTotals() {
  const t = {};
  const exams = new Set(Object.values(state.attempts).map((a) => a.exam));
  for (const exam of exams) {
    const a = latestSubmitted(exam);
    if (!a || !a.summary) continue;
    for (const [topic, [got, max]] of Object.entries(a.summary.topics || {})) {
      t[topic] = t[topic] || { got: 0, max: 0 };
      t[topic].got += got;
      t[topic].max += max;
    }
  }
  return t;
}

// ---------------------------------------------------------------- final exam track
// scores: { paperId: { Q1: 5, Q2: '' ... } }  (marks the student typed in after marking on paper)
export function setFinalScore(paper, q, value) {
  update((s) => { s.final.scores[paper] = s.final.scores[paper] || {}; s.final.scores[paper][q] = value; }, { now: true });
}
export function clearFinalScores(paper) {
  update((s) => { s.final.scores[paper] = {}; }, { now: true });
}
export function setFinalDate(iso) {
  update((s) => { s.final.examDate = iso || ''; }, { now: true });
}
export function setPhysicsFinalDate(iso) {
  update((s) => { s.pfinal.examDate = iso || ''; }, { now: true });
}
export function setFinalPref(key, value) {
  update((s) => { s.final[key] = value; }, { now: true });
}
export function setFinalTimer(id, value) {
  update((s) => { if (value) s.final.timers[id] = value; else delete s.final.timers[id]; }, { now: true });
}

// ---------------------------------------------------------------- study kits (Chem, Rocks)
export const kit = (id) => state.kits[id];
export function setKitMark(id, card, value) {
  update((s) => { if (value) s.kits[id].marks[card] = value; else delete s.kits[id].marks[card]; });
}
export function clearKitMarks(id) {
  update((s) => { s.kits[id].marks = {}; }, { now: true });
}
export function setKitPref(id, key, value) {
  update((s) => { s.kits[id][key] = value; });
}
