// Exam logic shared by the session, results and single-question views.
import { checkPart, suggestedMarks } from '../math/check.js';
import { partMark } from './store.js';

export const examUrl = (id) => `/data/exams/${id}.json`;
export const isAuto = (p) => !p.selfMark && Array.isArray(p.fields) && p.fields.length > 0;

export function answersFor(a, qn, pid) {
  return a.answers?.[qn]?.[pid] || [];
}

export function questionState(q, a) {
  const auto = q.parts.filter(isAuto);
  const filled = (p) => answersFor(a, q.n, p.id).some((v) => v !== undefined && String(v).trim() !== '');
  const noted = q.parts.some((p) => !isAuto(p) && (a.notes?.[q.n]?.[p.id] || '').trim());
  if (!auto.length) return noted ? 'answered' : 'empty';
  const n = auto.filter(filled).length;
  if (n === 0) return noted ? 'partial' : 'empty';
  return n === auto.length ? 'answered' : 'partial';
}

export function countAnswered(data, a) {
  let auto = 0;
  let answered = 0;
  let self = 0;
  for (const q of data.questions) {
    for (const p of q.parts) {
      if (!isAuto(p)) { self++; continue; }
      auto++;
      if (answersFor(a, q.n, p.id).some((v) => String(v ?? '').trim() !== '')) answered++;
    }
  }
  return { auto, answered, self };
}

// grade every auto-checkable part and store the outcome on the attempt
export function gradeAll(data, a) {
  const checks = {};
  for (const q of data.questions) {
    checks[q.n] = {};
    for (const p of q.parts) {
      checks[q.n][p.id] = isAuto(p) ? checkPart(p, answersFor(a, q.n, p.id)).status : 'self';
    }
  }
  return checks;
}

export function suggestion(a, q, p) {
  const st = a.checks?.[q.n]?.[p.id];
  return st ? suggestedMarks(st, p.marks) : null;
}

export function summarize(data, a) {
  let got = 0;
  let unmarked = 0;
  let autoTotal = 0;
  let autoCorrect = 0;
  const topics = {};
  const perQ = {};
  const lost = [];
  for (const q of data.questions) {
    perQ[q.n] = { got: 0, max: q.marks, unmarked: 0 };
    for (const p of q.parts) {
      const st = a.checks?.[q.n]?.[p.id];
      if (isAuto(p) && a.mode !== 'paper') {
        autoTotal++;
        if (st === 'correct') autoCorrect++;
      }
      const m = partMark(a, q.n, p.id, suggestion(a, q, p));
      if (m === null) {
        unmarked++;
        perQ[q.n].unmarked++;
        continue;
      }
      got += m;
      perQ[q.n].got += m;
      // a part left blank (and not marked by hand) scores 0 but is not a "mistake":
      // it stays out of the topic strengths and the review list
      const explicit = typeof a.marks?.[q.n]?.[p.id] === 'number';
      if (st === 'blank' && !explicit) continue;
      if (p.topic) {
        topics[p.topic] = topics[p.topic] || [0, 0];
        topics[p.topic][0] += m;
        topics[p.topic][1] += p.marks;
      }
      if (m < p.marks) {
        lost.push({ q: q.n, p: p.id, label: p.label, title: q.title, topic: p.topic, lost: p.marks - m, marks: p.marks, status: st || 'self' });
      }
    }
  }
  return { got, max: data.totalMarks, unmarked, autoTotal, autoCorrect, topics, perQ, lost, at: Date.now() };
}

export function modeLabel(mode) {
  return { timed: 'Timed exam', untimed: 'Untimed practice', paper: 'Paper attempt' }[mode] || mode;
}
