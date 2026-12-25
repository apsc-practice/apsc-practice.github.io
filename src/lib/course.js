// Which course the current URL belongs to, and the paths and catalogue that go with it.
// Every shared view (midterm lists, the exam engine, practice problems, formulas, review)
// asks here instead of importing the calculus catalogue directly, so the same code serves
// /calculus/... and /physics/... .
import * as calc from '../data/catalog.js';
import * as phys from '../data/physics-catalog.js';
import { WINTER_COURSES, winterOf, winterExam, winterExamPaths, winterTopicName, winterBank } from './winter.js';

export const COURSES = {
  calculus: {
    id: 'calculus', code: 'APSC 171', name: 'Calculus', long: 'Calculus I', base: '/calculus',
    mid: '/calculus/midterm2', midLabel: 'Midterm 2', midScope: 'Weeks 5–8', midNav: 'Midterm 2',
    final: '/calculus/final', finalScope: 'Weeks 1–11 · cumulative', review: '/calculus/review',
    problemsUrl: '/data/problems.json', formulasUrl: '/data/formulas.json',
    aids: 'No notes or aids other than a Casio 991 calculator.',
    topicsLine: 'implicit differentiation, related rates, optimization, Riemann sums, FTC, substitution, integration by parts, area',
    midtermsLede: 'Each test has the length, format and marks of a past APSC 171 Midterm 2 and only uses Weeks 5–8 methods. Write it timed with your Casio 991, or practise untimed and check each question as you go. Midterms 4 and 5 are deliberately harder than the real test.',
    midtermsTitle: 'Five full practice tests',
    practiceLede: null,
    drill: true,
    finalRowSub: 'Cumulative track: diagnostic, three practice finals, study guide, labs',
    shareText: 'Free APSC 171 practice: Midterm 2 papers with answer checking, cumulative practice finals, study guides, formula sheets and calculus labs.',
  },
  physics: {
    id: 'physics', code: 'APSC 111', name: 'Physics', long: 'Physics I', base: '/physics',
    mid: '/physics/midterm2', midLabel: 'Midterm 2', midScope: 'Circular motion · energy · momentum', midNav: 'Midterm 2',
    final: '/physics/final', finalScope: 'Whole course · cumulative', review: '/physics/review',
    problemsUrl: '/data/physics/problems.json', formulasUrl: '/data/physics/formulas.json', finalFormulasUrl: '/data/physics/formulas-final.json',
    aids: 'Closed book; the course formula sheet is provided and only a Casio 991 calculator is allowed.',
    topicsLine: 'circular motion with forces, work and energy, springs, power, momentum and impulse, collisions, centre of mass, plus Midterm 1 kinematics and forces carried inside the questions',
    midtermsLede: 'Each paper has the format and marks of the real APSC 111 Midterm 2 (8 multiple choice + 4 long answers, 2 hours) and mixes topics the way the F24 and F22 papers did. Write it timed with the formula sheet beside you, or practise untimed and check each question as you go. Midterms 4 and 5 are deliberately harder than the real test.',
    midtermsTitle: 'Five full practice midterms',
    practiceLede: 'Short APSC 111 problems for every Midterm 2 topic, plus the Midterm 1 kinematics and forces carried inside them, checked as you go with hints and full solutions. Each section builds from a warm-up to test level. Pick a topic, state the principle before the equation, and open the solution only after you have a number. Rotation and equilibrium are on the final-exam practice page.',
    drill: false,
    finalRowSub: 'Cumulative track: diagnostic, five practice finals, study guide, labs',
    shareText: 'Free APSC 111 practice: Midterm 2 papers with answer checking, cumulative practice finals, a study guide, formula sheet and physics labs.',
  },
  // Chem and Rocks are study kits (flashcards, drills, reference notes) rather than exam
  // tracks, so they only need the fields the page chrome and the share text use.
  chem: {
    id: 'chem', kit: true, code: 'APSC 131', name: 'Chemistry', long: 'Chemistry of Engineering Materials and Processes', base: '/chem',
    mid: '/chem/midterm', midLabel: 'Midterm', midScope: 'Lectures 1–19', final: '/chem', review: '/chem',
    shareText: 'Free APSC 131 study kit: flashcards with worked past-exam questions, match and ordering games, a memorization guide and a topic map for the midterm material.',
  },
  rocks: {
    id: 'rocks', kit: true, code: 'APSC 151', name: 'Rocks', long: 'Earth Systems Engineering', base: '/rocks',
    mid: '/rocks/midterm', midLabel: 'Midterm', midScope: 'Weeks 1–7 · Labs 1–3', final: '/rocks', review: '/rocks',
    shareText: 'Free APSC 151 study kit: a whole-course final exam kit with 704 flashcards, memory diagrams with a self-test mode, ordering and matching drills and worked calculations, plus the midterm kit with five practice midterms.',
  },
};

// The winter-term courses use the same shape (see lib/winter.js).
Object.assign(COURSES, WINTER_COURSES);

export function courseOf(path = location.pathname) {
  const w = winterOf(path);
  if (w) return w;
  for (const id of ['physics', 'chem', 'rocks']) if (path === `/${id}` || path.startsWith(`/${id}/`)) return COURSES[id];
  return COURSES.calculus;
}
export function cat(path = location.pathname) {
  const w = winterOf(path);
  if (w) return w.cat;
  return courseOf(path).id === 'physics' ? phys : calc;
}

// Paths for one exam, from its id. Calculus midterms are m1–m5; physics midterms pm1–pm5;
// physics practice finals pfa–pfe live under the final track; pdiag is the physics diagnostic.
export function examPaths(id) {
  const w = winterExamPaths(id);
  if (w) return w;
  if (/^m[1-5]$/.test(id)) return { course: 'calculus', kind: 'midterm', list: '/calculus/midterm2/midterms', listLabel: 'Practice midterms', base: `/calculus/midterm2/midterms/${id}`, noun: 'midterm', review: '/calculus/review' };
  if (/^pm[1-5]$/.test(id)) return { course: 'physics', kind: 'midterm', list: '/physics/midterm2/midterms', listLabel: 'Practice midterms', base: `/physics/midterm2/midterms/${id}`, noun: 'midterm', review: '/physics/review' };
  if (/^pf[a-e]$/.test(id)) return { course: 'physics', kind: 'final', list: '/physics/final/finals', listLabel: 'Practice finals', base: `/physics/final/finals/${id[2]}`, keys: `/physics/final/keys/${id[2]}`, noun: 'practice final', review: '/physics/review' };
  if (id === 'pdiag') return { course: 'physics', kind: 'diag', list: '/physics/final', listLabel: 'Final exam', base: '/physics/final/diagnostic', noun: 'diagnostic', review: '/physics/review' };
  return { course: 'calculus', kind: 'midterm', list: '/calculus/midterm2/midterms', listLabel: 'Practice midterms', base: `/calculus/midterm2/midterms/${id}`, noun: 'midterm', review: '/calculus/review' };
}
export const examCourse = (id) => examPaths(id).course;

export function examMeta(id) {
  return calc.examMeta(id) || phys.examMeta(id) || winterExam(id)?.exam || null;
}
export function topicName(k) {
  if (calc.TOPICS[k]) return calc.TOPICS[k].name;
  if (phys.TOPICS[k]) return phys.TOPICS[k].name;
  return winterTopicName(k) || k;
}

// Which practice-problem bank a page uses. Each course's Midterm 2 track has its own bank;
// the calculus final track has a cumulative bank whose section names live in the file
// itself (bank.topics), because several of its keys (implicit, optim, riemann) also exist
// in the Midterm 2 catalogue with narrower meanings.
export const CALC_FINAL_BANK = {
  scope: 'final', url: '/data/final-problems.json', base: '/calculus/final/practice', drill: false,
  title: 'Final exam practice problems',
  lede: (n, k) => `${n} problems across ${k} sections, one for every part of the Weeks 1–11 course, each with a warm-up, three standard problems and four at test level. Type an answer and equivalent forms are accepted. Every problem has a hint about how to recognise the method and a worked solution with a check.`,
};
// The physics final track has its own cumulative bank too (AT 1–6, rotation and equilibrium
// included). Section names and the "AT n notes" line come from the file.
export const PHYS_FINAL_BANK = {
  scope: 'final', url: '/data/physics/final-problems.json', base: '/physics/final/practice', drill: false,
  title: 'Final exam practice problems',
  lede: (n, k) => `${n} problems across ${k} sections, one for every topic in the AT 1–6 course notes, rotation and equilibrium included. Each section starts with a warm-up and a standard problem and builds to test level. Answers are checked to 3 significant figures, so keep units in mind and do not round early. Every problem has a hint about which principle applies and a worked solution with a check.`,
};
// The final-track bank for a course (null if it has none).
export const finalBankOf = (C) => (C.winter ? winterBank(C, C.final) : C.id === 'physics' ? PHYS_FINAL_BANK : CALC_FINAL_BANK);
export function practiceBank(path = location.pathname) {
  const C = courseOf(path);
  if (C.winter) return winterBank(C, path);
  if (C.id === 'calculus' && path.startsWith('/calculus/final')) return CALC_FINAL_BANK;
  if (C.id === 'physics' && path.startsWith('/physics/final')) return PHYS_FINAL_BANK;
  return {
    scope: 'mid', url: C.problemsUrl, base: `${C.mid}/practice`, drill: C.drill, title: 'Practice problems',
    lede: (n) => C.practiceLede || `${n} problems across the nine Midterm 2 topics, from warm-ups to test level. Type an answer, and equivalent forms are accepted. Each problem has a hint about how to recognise the technique, and a worked solution.`,
  };
}
// Section order and names for a bank: from the file when it lists them, else the catalogue.
export function bankTopics(bank, path = location.pathname) {
  if (bank && Array.isArray(bank.topics) && bank.topics.length) {
    const names = Object.fromEntries(bank.topics.map((t) => [t.key, t.name]));
    return { order: bank.topics.map((t) => t.key), name: (k) => names[k] || k, weeks: Object.fromEntries(bank.topics.map((t) => [t.key, t.weeks || t.notes])) };
  }
  const { TOPIC_ORDER, topicName: tn } = cat(path);
  return { order: TOPIC_ORDER, name: tn, weeks: {} };
}
