// Winter-term courses (APSC 172, 174, 112, 132, 182, 142). Each one is described by an entry
// in the generated catalogue and served by the same shared views as the fall exam tracks:
// practice problems, the exam engine, the formula sheet and the review list.
//
// Ids are kept apart from the fall courses so saved progress never mixes: problem ids and
// topic keys start with "w172-", exam ids with "w172".
import { WINTER } from '../data/winter-catalog.js';

export const WINTER_COURSES = {};
export const WINTER_LIST = [];

for (const w of WINTER) {
  const id = `apsc${w.num}`;
  const base = `/${id}`;
  const TOPICS = Object.fromEntries(w.topics.map((t) => [t.key, { name: t.name, half: t.half }]));
  const C = {
    id, winter: true, num: w.num, pid: `w${w.num}-`, code: `APSC ${w.num}`, name: w.name, long: w.long, tab: w.tab, base,
    mid: `${base}/midterm`, midLabel: 'midterm', midScope: w.midScope, midNav: 'Midterm',
    final: `${base}/final`, finalScope: 'Whole course · cumulative', review: `${base}/review`,
    problemsUrl: `/data/winter/${w.num}/problems.json`, finalProblemsUrl: `/data/winter/${w.num}/final-problems.json`,
    formulasUrl: `/data/winter/${w.num}/formulas.json`, guideUrl: `/data/winter/${w.num}/guide.json`,
    aids: 'The aids allowed on the real tests are set by your instructor.',
    drill: false, practiceLede: null,
    shareText: `Free ${`APSC ${w.num}`} practice: a study guide, a formula sheet, practice problems with answer checking, and a practice midterm and final with worked solutions.`,
    describe: w.describe, source: w.source, note: w.note, widget: w.widget,
    topics: w.topics, exams: w.exams, counts: w.counts,
  };
  // The catalogue shape the shared views expect from cat().
  C.cat = {
    TOPICS, TOPIC_ORDER: w.topics.filter((t) => t.half === 'mid').map((t) => t.key),
    topicName: (k) => (TOPICS[k] ? TOPICS[k].name : k),
    EXAMS: w.exams.filter((e) => e.track === 'mid'), FINALS: w.exams.filter((e) => e.track === 'final'),
    examMeta: (x) => w.exams.find((e) => e.id === x) || null,
  };
  WINTER_COURSES[id] = C;
  WINTER_LIST.push(C);
}

export const isWinterId = (id) => /^w\d{3}/.test(String(id));
export function winterOf(path = location.pathname) {
  const m = /^\/(apsc\d{3})(\/|$)/.exec(path);
  return (m && WINTER_COURSES[m[1]]) || null;
}
// The course that owns an exam id such as "w172m1".
export function winterExam(id) {
  const m = /^w(\d{3})([a-z]\d)$/.exec(String(id));
  const C = m && WINTER_COURSES[`apsc${m[1]}`];
  const exam = C && C.exams.find((e) => e.id === id);
  return exam ? { C, exam } : null;
}
export function winterExamPaths(id) {
  const hit = winterExam(id);
  if (!hit) return null;
  const { C, exam } = hit;
  const mid = exam.track === 'mid';
  const list = mid ? `${C.mid}/midterms` : `${C.final}/finals`;
  return { course: C.id, kind: mid ? 'midterm' : 'final', list, listLabel: mid ? 'Practice midterm' : 'Practice final', base: `${list}/${exam.slug}`, noun: mid ? 'practice midterm' : 'practice final', review: C.review };
}
export function winterTopicName(k) {
  const m = /^w(\d{3})-/.exec(String(k));
  const C = m && WINTER_COURSES[`apsc${m[1]}`];
  return C ? C.cat.topicName(k) : null;
}
export function winterBank(C, path) {
  const fin = path.startsWith(C.final);
  const half = fin ? 'final' : 'mid';
  const names = C.topics.filter((t) => t.half === half).map((t) => t.name.toLowerCase());
  return {
    scope: half, url: fin ? C.finalProblemsUrl : C.problemsUrl, base: `${fin ? C.final : C.mid}/practice`, drill: false,
    title: fin ? 'Final exam practice problems' : 'Midterm practice problems',
    heading: fin ? 'The second half of the course, checked as you go' : 'The first half of the course, checked as you go',
    lede: (n, k) => `${n} original problems in ${k} sections: ${names.join(', ')}. ${fin ? 'These are the topics that come after the midterm material; the practice final also draws on the first half, so keep the midterm problems in rotation.' : 'These are the first-half topics the practice midterm draws on.'} Each section builds from a warm-up to test level. Type an answer and equivalent forms are accepted. Every problem has a hint and a full worked solution.`,
  };
}
