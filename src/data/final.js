// Static data for the Final exam track: topics, papers and their mark splits, the
// 2022–2024 question template from the ExamBank finals, the documents, and the plan.

export const FINAL_TOPICS = {
  vec: { name: 'Vector functions', slot: 'Q1', lab: '/calculus/final/labs/motion', guide: '§2' },
  motion: { name: 'Motion, inverse trig & linearization', slot: 'Q2', lab: '/calculus/final/labs/motion', guide: '§3–4' },
  implicit: { name: 'Implicit tangents', slot: 'Q3a', lab: '/calculus/final/labs/implicit', guide: '§5', t2: true },
  rates: { name: 'Related rates', slot: 'Q3b', lab: '/calculus/final/labs/related-rates', guide: '§5', t2: true },
  optim: { name: 'Optimization', slot: 'Q4', lab: '/calculus/final/labs/optimization', guide: '§5', t2: true },
  riemann: { name: 'Riemann sums & TRAP', slot: 'Q5–6', lab: '/calculus/final/labs/riemann', guide: '§6', t2: true },
  net: { name: 'FTC & net change', slot: 'Q5', lab: '/calculus/final/labs/net-change', guide: '§6', t2: true },
  sub: { name: 'Substitution & table forms', slot: 'Q7', lab: '/calculus/final/labs/drill', guide: '§7', t2: true },
  parts: { name: 'Integration by parts', slot: 'Q7', lab: '/calculus/final/labs/drill', guide: '§7', t2: true },
  pf: { name: 'Partial fractions', slot: 'Q7', lab: '/calculus/final/labs/drill', guide: '§7' },
  area: { name: 'Area by slicing', slot: 'Q8a', lab: null, guide: '§8', t2: true },
  volume: { name: 'Volumes of revolution', slot: 'Q8b', lab: '/calculus/final/labs/volumes', guide: '§8' },
  work: { name: 'Work: chains & tanks', slot: 'Q9', lab: null, guide: '§8' },
  complex: { name: 'Complex numbers', slot: 'Q10', lab: '/calculus/final/labs/complex', guide: '§9' },
  spring: { name: 'Spring–mass DE', slot: 'Q11', lab: '/calculus/final/labs/spring', guide: '§10' },
};
export const FINAL_TOPIC_ORDER = Object.keys(FINAL_TOPICS);

// How the Midterm 2 store topics map onto the final's topics (for the shared meters).
export const T2_TO_FINAL = { implicit: 'implicit', rates: 'rates', optim: 'optim', riemann: 'riemann', props: 'net', net: 'net', sub: 'sub', parts: 'parts', slice: 'area' };

const Q = (id, marks, split, title) => ({ id, marks, split, title });
export const PAPERS = [
  { id: 'diag', title: 'Diagnostic assessment', short: 'Diagnostic', kind: 'diag', level: 'diagnostic', minutes: 60, marks: 44, questions: 16,
    basis: 'One short question per skill cluster, tagged with the week it comes from', path: '/calculus/final/diagnostic', pdf: '/assets/pdf/final/APSC171_Final_Diagnostic_Assessment.pdf',
    qs: [Q('D1', 3, [['motion', 3]], 'v(t) and speed'), Q('D2', 2, [['vec', 2]], 'Eliminate the parameter: ellipse'), Q('D3', 1, [['motion', 1]], 'arccos(cos 7π/6)'), Q('D4', 3, [['implicit', 3]], 'Implicit tangent line'),
      Q('D5', 3, [['rates', 3]], 'Sliding ladder'), Q('D6', 3, [['optim', 3]], 'Fence against a barn'), Q('D7', 3, [['riemann', 3]], 'LEFT/RIGHT(3) vs exact'), Q('D8', 2, [['net', 2]], 'FTC evaluation'),
      Q('D9', 4, [['sub', 2], ['parts', 2]], 'Substitution + parts'), Q('D10', 3, [['pf', 3]], 'Partial fractions'), Q('D11', 3, [['area', 1], ['volume', 2]], 'Area and volume'), Q('D12', 3, [['work', 3]], 'Spring and chain work'),
      Q('D13', 3, [['complex', 3]], 'Complex forms'), Q('D14', 4, [['spring', 4]], 'Spring DE + critical c'), Q('D15', 2, [['vec', 2]], 'Design circular motion'), Q('D16', 2, [['motion', 2]], 'Linearization')] },
  { id: 'a', title: 'Practice Final A', short: 'Final A', kind: 'final', level: 'standard', minutes: 180, marks: 80, questions: 11,
    basis: 'Diagnostic · real-exam level, marks spread to expose weaknesses', path: '/calculus/final/finals/a', key: '/calculus/final/keys/a',
    pdf: '/assets/pdf/final/APSC171_Practice_Final_A_EXAM.pdf', keyPdf: '/assets/pdf/final/APSC171_Practice_Final_A_SOLUTIONS.pdf',
    qs: [Q('Q1', 7, [['vec', 7]], 'Collision of two paths'), Q('Q2', 8, [['motion', 8]], 'Ball thrown from a wall'), Q('Q3', 7, [['implicit', 3], ['rates', 4]], 'Implicit tangent + kite'), Q('Q4', 6, [['optim', 6]], 'Open-top bin'),
      Q('Q5', 7, [['riemann', 5], ['net', 2]], 'Tank flow-rate table'), Q('Q6', 7, [['riemann', 7]], 'Quarter circle + TRAP(3)'), Q('Q7', 8, [['parts', 4], ['pf', 4]], 'x cos x + partial fractions'), Q('Q8', 10, [['area', 6], ['volume', 4]], 'Area + volume'),
      Q('Q9', 7, [['work', 7]], 'Chain + half-disk trough'), Q('Q10', 7, [['complex', 7]], 'Complex numbers'), Q('Q11', 6, [['spring', 6]], 'Undamped spring')] },
  { id: 'b', title: 'Practice Final B', short: 'Final B', kind: 'final', level: 'challenge', minutes: 180, marks: 80, questions: 11,
    basis: 'Application · less familiar scenarios, more combined steps', path: '/calculus/final/finals/b', key: '/calculus/final/keys/b',
    pdf: '/assets/pdf/final/APSC171_Practice_Final_B_EXAM.pdf', keyPdf: '/assets/pdf/final/APSC171_Practice_Final_B_SOLUTIONS.pdf',
    qs: [Q('Q1', 7, [['vec', 7]], 'Exponential path + collision'), Q('Q2', 8, [['motion', 8]], 'Ball down a hill'), Q('Q3', 7, [['implicit', 3], ['rates', 4]], 'Folium tangent + lighthouse'), Q('Q4', 7, [['optim', 7]], 'Norman window'),
      Q('Q5', 6, [['riemann', 6]], 'Car speed table'), Q('Q6', 7, [['riemann', 7]], 'Quarter circle + TRAP(4)'), Q('Q7', 9, [['parts', 4], ['pf', 5]], 'ln x / x² + partial fractions'), Q('Q8', 10, [['area', 4], ['volume', 6]], 'Area + volume about y = −2'),
      Q('Q9', 7, [['work', 7]], 'Bucket & rope + cone'), Q('Q10', 6, [['complex', 6]], 'Complex numbers'), Q('Q11', 6, [['spring', 6]], 'Damped spring, derive + solve')] },
  { id: 'c', title: 'Practice Final C', short: 'Final C', kind: 'final', level: 'standard', minutes: 180, marks: 80, questions: 11,
    basis: 'Readiness · matched to the 2024 paper', path: '/calculus/final/finals/c', key: '/calculus/final/keys/c',
    pdf: '/assets/pdf/final/APSC171_Practice_Final_C_EXAM.pdf', keyPdf: '/assets/pdf/final/APSC171_Practice_Final_C_SOLUTIONS.pdf',
    qs: [Q('Q1', 7, [['vec', 7]], 'Collision of two paths'), Q('Q2', 8, [['motion', 8]], 'Projectile off a cliff'), Q('Q3', 7, [['implicit', 3], ['rates', 4]], 'Implicit tangent + shadow'), Q('Q4', 6, [['optim', 6]], 'Shipping crate cost'),
      Q('Q5', 7, [['riemann', 6], ['net', 1]], 'Workshop power table'), Q('Q6', 7, [['riemann', 7]], 'Quarter circle + TRAP(5)'), Q('Q7', 8, [['parts', 4], ['pf', 4]], 'x e^{2x} + partial fractions'), Q('Q8', 10, [['area', 6], ['volume', 4]], 'Area + volume about the y-axis'),
      Q('Q9', 7, [['work', 7]], 'Chain density + rectangular tank'), Q('Q10', 7, [['complex', 7]], 'Complex numbers'), Q('Q11', 6, [['spring', 6]], 'Damped spring + critical c')] },
];
export const paper = (id) => PAPERS.find((p) => p.id === id) || null;

// Documents shown as page images. n = pages shown, pdf = pages in the printable file.
const P = '/assets/final/pages/';
const examDoc = (id, pp) => ({
  id, title: pp.title, sub: `3 hours · 11 questions · 80 marks · ${pp.basis}`, n: 12, pdf: 14, w: 1275, h: 1650, src: `${P}f${pp.id}-exam-`,
  labels: ['cover and instructions'].concat(pp.qs.map((q) => `${q.id} ${q.title}`)),
  jump: [['Cover and instructions', 1]].concat(pp.qs.map((q, i) => [`${q.id} · ${q.title}`, i + 2])),
});
const keyDoc = (id, pp, n, labels, pages) => ({
  id, title: `${pp.title} solution key`, sub: `80 marks · ${n} pages · marking scheme and verification for every part`, n, pdf: n, w: 1275, h: 1650, src: `${P}f${pp.id}-key-`,
  labels, jump: pp.qs.map((q, i) => [`${q.id} · ${q.title}`, pages[i]]).concat([['Answer summary', n]]),
});
export const DOCS = {
  'fa-exam': examDoc('fa-exam', PAPERS[1]), 'fb-exam': examDoc('fb-exam', PAPERS[2]), 'fc-exam': examDoc('fc-exam', PAPERS[3]),
  'fa-key': keyDoc('fa-key', PAPERS[1], 6, ['Q1–Q2', 'Q2–Q3', 'Q3–Q6', 'Q6–Q8', 'Q8–Q10', 'Q10–Q11 + answer summary'], [1, 1, 2, 3, 3, 3, 4, 4, 5, 5, 6]),
  'fb-key': keyDoc('fb-key', PAPERS[2], 5, ['Q1–Q3', 'Q3–Q6', 'Q6–Q8', 'Q8–Q10', 'Q11 + answer summary'], [1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 5]),
  'fc-key': keyDoc('fc-key', PAPERS[3], 4, ['Q1–Q4', 'Q5–Q8', 'Q9–Q11', 'answer summary'], [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3]),
  diag: { id: 'diag', title: 'Diagnostic assessment', sub: '16 questions · 44 marks · 60 minutes', n: 3, pdf: 3, w: 1275, h: 1650, src: `${P}diag-`, labels: ['questions D1–D16', 'answer key and weakness map', 'weakness map, continued'], jump: [['Questions D1–D16', 1], ['Answer key', 2], ['Weakness map', 2]] },
  guide: { id: 'guide', title: 'Study guide', sub: '7 pages · 11 sections', n: 7, pdf: 7, w: 1275, h: 1650, src: `${P}guide-`,
    labels: ['contents · §1 derivatives and vectors', '§2 vector functions · §3 motion', '§4 inverse trig · §5 implicit, related rates, optimization', '§6 Riemann sums, FTC · §7 techniques', '§7 parts, verify · §8 area, volumes', '§8 work · §9 complex · §10 spring DE', '§10 continued · §11 exam technique'],
    jump: [['Contents', 1], ['§1 Derivatives and vectors (Wk 1)', 1], ['§2 Vector-valued functions (Wk 2)', 2], ['§3 Velocity, acceleration, motion design (Wk 3)', 2], ['§4 Inverse trig and linearization (Wk 4)', 3], ['§5 Implicit, related rates, optimization (Wk 5)', 3], ['§6 Riemann sums and the definite integral (Wk 6–7)', 4], ['§7 Integration techniques (Wk 8–9)', 4], ['§8 Areas, volumes and work (Wk 8–9)', 5], ['§9 Complex numbers (Wk 10–11)', 6], ['§10 Spring/mass differential equations (Wk 10–11)', 6], ['§11 Exam technique for this paper', 7]] },
  sheet: { id: 'sheet', title: 'Formula sheet', sub: '2 pages · no aids are allowed in the exam, so the goal is to rewrite this from memory', n: 2, pdf: 2, w: 1700, h: 2200, src: `${P}sheet-`, labels: ['derivatives, vectors, motion, inverse trig, implicit, optimization, Riemann sums', 'integration techniques, area, volume, work, partial fractions, complex, spring DE'], jump: [] },
  top20: { id: 'top20', title: 'Top 20 concepts and mistakes', sub: '4 pages', n: 4, pdf: 4, w: 1275, h: 1650, src: `${P}top20-`, labels: ['concepts 1–6: set-up, vectors, motion, inverse trig, implicit', 'concepts 7–12: related rates, optimization, Riemann sums, FTC, net change', 'concepts 13–18: technique choice, parts, partial fractions, area, volumes', 'concepts 19–20: work, spring DE · complex numbers · procedural slips'], jump: [['Concepts 1–6', 1], ['Concepts 7–12', 2], ['Concepts 13–18', 3], ['Concepts 19–20 and procedural slips', 4]] },
  coverage: { id: 'coverage', title: 'Coverage analysis and prep plan', sub: '4 pages', n: 4, pdf: 4, w: 1275, h: 1650, src: `${P}coverage-`, labels: ['format evidence and the 2021–2024 template', 'learning-objective checklist, Weeks 1–4', 'learning-objective checklist, Weeks 5–11', 'mark shares and the preparation plan'], jump: [['Format evidence and template', 1], ['Learning objectives, Weeks 1–4', 2], ['Learning objectives, Weeks 5–11', 3], ['Mark shares and prep plan', 4]] },
};
export const DOC_PDF = {
  'fa-exam': PAPERS[1].pdf, 'fb-exam': PAPERS[2].pdf, 'fc-exam': PAPERS[3].pdf, 'fa-key': PAPERS[1].keyPdf, 'fb-key': PAPERS[2].keyPdf, 'fc-key': PAPERS[3].keyPdf,
  diag: PAPERS[0].pdf, guide: '/assets/pdf/final/APSC171_Final_Study_Guide.pdf', sheet: '/assets/pdf/final/APSC171_Final_Formula_Sheet.pdf',
  top20: '/assets/pdf/final/APSC171_Final_Top20_Concepts_and_Mistakes.pdf', coverage: '/assets/pdf/final/APSC171_Final_Coverage_Analysis.pdf',
};

// Question-slot template of the real final (marks per slot, 2022 / 2023 / 2024).
export const TEMPLATE = [
  ['Q1', 'Vector-valued functions', 'domain · eliminate the parameter · sketch with direction · collision vs intersection (2023: parametric + implicit tangent lines here)', [7, 6, 7], false],
  ['Q2', 'Motion & inverse trig', 'v → r by antidifferentiation · landing time · gravity vector / which planet · exact arcsin(sin ·) · tangent line through a point (2023: inverse trig + PV = nRT related rates)', [9, 6, 9], false],
  ['Q3', 'Implicit tangent + related rates', 'PV = C · ambulance · lighthouse (2023: the vector function; 2024: plane on a vertical circle, design r(t))', [6, 6, 7], true],
  ['Q4', 'Optimization', 'answer boxes · “show it is a max/min with a derivative test” (2024: tan(arccos 5x), arcsin(sin ·) and an implicit tangent here)', [7, 7, 7], true],
  ['Q5', 'Numerical integration from data', 'LEFT / RIGHT / MID / TRAP from a table or graph · net change · when is the amount largest (2024: optimization here, no table question)', [6, 7, 5], true],
  ['Q6', 'Sketch + TRAP + exact by geometry', 'quarter-circle function · TRAP(4) to 2 d.p. · over/under · exact area from a circle and a rectangle (2022: area set-up + circular-motion design)', [7, 7, 7], true],
  ['Q7', 'Partial fractions + parts', 'often a repeated linear factor · t ln t, t sin t, (12x+4)eˣ · “verify by differentiating”', [7, 8, 8], false],
  ['Q8', 'Area + volume', 'vertical AND horizontal slices · volume about y = 2, y = −1, the x- or y-axis · set up only', [6, 8, 10], false],
  ['Q9', 'Work', 'hanging chain or cable · pump a tank (cone, cylinder on its side, triangular trough) with symbolic ρ, g · set up only', [7, 6, 7], false],
  ['Q10', 'Complex numbers', 'Cartesian product → re^{iθ} → multiply → back to a + bi · conjugate and z·z̄', [7, 7, 7], false],
  ['Q11', 'Spring–mass DE', 'derive from Newton · assume e^{λt} · two all-real solutions · compare with lab period · IVP · critical damping', [6, 6, 6], false],
];
export const TEMPLATE_YEARS = ['2022', '2023', '2024'];
export const TEMPLATE_TOTALS = [75, 74, 80];

export const PLAN = [
  { from: '2026-11-07', to: '2026-11-10', label: 'Now → Nov 10', phase: 'Phase 0', text: '<b>Midterm 2 first.</b> Stay in the Midterm 2 section (Weeks 5–8) until the test. The final-prep work below starts on Nov 11.', links: [['/calculus/midterm2', 'Midterm 2 dashboard']] },
  { from: '2026-11-11', to: '2026-11-13', label: 'Nov 11–13', phase: 'Phase 1 · Diagnose', text: 'Write the <b>Diagnostic</b> (60 min, timed), mark it, enter the 16 marks. Any cluster under 70% is your first repair target: open its lab and study-guide section the same day. Set your exam date too.', links: [['/calculus/final/diagnostic', 'Open the diagnostic'], ['/calculus/final#tracker', 'Enter marks']] },
  { from: '2026-11-14', to: '2026-11-22', label: 'Nov 14–22', phase: 'Phase 2 · Repair + Final A', text: 'Three repair sessions on the weakest clusters (Week 1–4 material usually needs the most dusting off: vector functions, inverse-trig compositions, motion design). Then write <b>Final A</b> under full exam conditions (3 h) and mark it the same evening.', links: [['/calculus/final/finals/a', 'Open Final A'], ['/calculus/final/guide', 'Study guide']] },
  { from: '2026-11-23', to: '2026-11-30', label: 'Nov 23–30', phase: 'Phase 3 · Deepen + Final B', text: 'Redo every Final A question under 70% from a blank page. Run the technique drill to 24+/29. Write <b>Final B</b> (harder scenarios, same format); 65–75% here is a strong result.', links: [['/calculus/final/finals/b', 'Open Final B'], ['/calculus/final/labs/drill', 'Technique drill']] },
  { from: '2026-12-01', to: '2026-12-31', label: 'Dec 1 → exam', phase: 'Phase 4 · Week 12 + Final C', text: 'Rewrite the formula sheet from memory, twice. Write <b>Final C</b> three to five days before the exam as a full dress rehearsal, then spend the last days only on the Top-20 list and the questions you lost marks on. Nothing new in the final 48 hours.', links: [['/calculus/final/finals/c', 'Open Final C'], ['/calculus/final/formulas', 'Formula sheet'], ['/calculus/final/top20', 'Top 20']] },
];

export const FINAL_LABS = [
  { id: 'motion', title: 'Motion & vector functions', slot: 'Q1–Q2', blurb: 'Projectiles from the practice finals, circular-motion design and a domain-limited path, with the velocity and acceleration vectors drawn as t runs.', fresh: true },
  { id: 'implicit', title: 'Implicit differentiation: conics', slot: 'Q3a', blurb: 'Drag a point along a circle, ellipse, hyperbola, the recycled rotated parabola or the folium; the tangent follows dy/dx = −Fₓ/F_y and the differentiation is shown term by term.', fresh: true },
  { id: 'volumes', title: 'Volumes about a shifted axis', slot: 'Q8b', blurb: 'Slide the axis of rotation and watch the outer and inner radius of the washer at a sample slice; the integral updates with you.', fresh: true },
  { id: 'complex', title: 'Complex plane', slot: 'Q10', blurb: 'Drag z₁ and z₂: polar form, the product both ways, the conjugate, and a warning when arctan(b/a) would put the angle in the wrong quadrant.', fresh: true },
  { id: 'spring', title: 'Spring–mass equation', slot: 'Q11', blurb: 'Change m, c and k. See underdamped, overdamped and critical damping, with the all-real solutions written out and the period marked.', fresh: true },
  { id: 'drill', title: 'Which technique? drill', slot: 'Q7', blurb: 'The 24 Midterm 2 integrals plus five partial-fractions cards. Pick the first move; the feedback names the cue.', fresh: true },
  { id: 'riemann', title: 'Riemann sums', slot: 'Q5–Q6', blurb: 'LEFT, RIGHT, MID and TRAP on five functions, with the over/under guarantees from monotonicity and concavity.' },
  { id: 'net-change', title: 'Net change and accumulation', slot: 'Q5', blurb: 'Drag a rate graph and watch the accumulated amount, its maximum and minimum, and the total increase and decrease.' },
  { id: 'optimization', title: 'Optimization', slot: 'Q4', blurb: 'An open-top box and a closed can: move the design variable and watch the tangent line flatten at the optimum.' },
  { id: 'related-rates', title: 'Related rates: the sliding ladder', slot: 'Q3b', blurb: 'The top of a 5 m ladder falls at a constant speed. See how unevenly the bottom moves.' },
];
