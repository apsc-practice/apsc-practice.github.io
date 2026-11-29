// Static catalogue data: topics, the exam index, the labs and the test date.

export const TEST = {
  // Tuesday, November 10, 2026, 6:30 PM Eastern (UTC−5)
  at: Date.UTC(2026, 10, 10, 23, 30),
  label: 'Tuesday, November 10, 6:30 PM',
  short: 'Tue Nov 10, 6:30 PM',
  scope: 'Weeks 5–8',
};

export const TOPICS = {
  implicit: { name: 'Implicit differentiation', practice: true, lab: '/calculus/midterm2/visualize/implicit' },
  rates: { name: 'Related rates', lab: '/calculus/midterm2/visualize/related-rates' },
  optim: { name: 'Optimization', lab: '/calculus/midterm2/visualize/optimization' },
  riemann: { name: 'Riemann sums', lab: '/calculus/midterm2/visualize/riemann' },
  props: { name: 'Signed area and integral properties', lab: '/calculus/midterm2/visualize/net-change' },
  net: { name: 'FTC and net change', lab: '/calculus/midterm2/visualize/net-change' },
  sub: { name: 'Substitution and table forms', lab: '/calculus/midterm2/practice/drill' },
  parts: { name: 'Integration by parts', lab: '/calculus/midterm2/practice/drill' },
  slice: { name: 'Area between curves' },
};
export const TOPIC_ORDER = ['props', 'net', 'sub', 'parts', 'riemann', 'optim', 'rates', 'implicit', 'slice'];
export const topicName = (k) => (TOPICS[k] ? TOPICS[k].name : k);

export const EXAMS = [
  { id: 'm1', title: 'Practice Midterm 1', level: 'standard', basis: 'Layout of the 2023 Midterm 2', marks: 60, questions: 8, pdf: '/assets/pdf/APSC171_Test2_Practice_Midterm_1.pdf' },
  { id: 'm2', title: 'Practice Midterm 2', level: 'standard', basis: 'Layout of the 2024 Midterm 2', marks: 60, questions: 9, pdf: '/assets/pdf/APSC171_Test2_Practice_Midterm_2.pdf' },
  { id: 'm3', title: 'Practice Midterm 3', level: 'standard', basis: 'Layout of the 2025 Midterm 2', marks: 55, questions: 8, pdf: '/assets/pdf/APSC171_Test2_Practice_Midterm_3.pdf' },
  { id: 'm4', title: 'Practice Midterm 4', level: 'challenge', basis: 'Challenge set: harder than the real test', marks: 60, questions: 9, pdf: '/assets/pdf/APSC171_Test2_Practice_Midterm_4_Challenge.pdf' },
  { id: 'm5', title: 'Practice Midterm 5', level: 'challenge', basis: 'Challenge set: harder than the real test', marks: 60, questions: 9, pdf: '/assets/pdf/APSC171_Test2_Practice_Midterm_5_Challenge.pdf' },
];
export const examMeta = (id) => EXAMS.find((e) => e.id === id) || null;

export const LABS = [
  { id: 'implicit', path: '/calculus/midterm2/visualize/implicit', title: 'Implicit differentiation: conics', blurb: 'Drag a point along a circle, ellipse, hyperbola, rotated parabola or folium and watch the tangent follow dy/dx = −Fₓ/F_y, with the term-by-term differentiation shown.' },
  { id: 'riemann', path: '/calculus/midterm2/visualize/riemann', title: 'Riemann sums', blurb: 'LEFT, RIGHT, MID and TRAP on five functions, with the over/under guarantees from monotonicity and concavity.' },
  { id: 'net-change', path: '/calculus/midterm2/visualize/net-change', title: 'Net change and accumulation', blurb: 'Drag a rate graph and watch the accumulated amount, its maximum and minimum, and the total increase and decrease.' },
  { id: 'optimization', path: '/calculus/midterm2/visualize/optimization', title: 'Optimization', blurb: 'An open-top box and a closed can: move the design variable and watch the tangent line flatten at the optimum.' },
  { id: 'related-rates', path: '/calculus/midterm2/visualize/related-rates', title: 'Related rates: the sliding ladder', blurb: 'The top of a 5 m ladder falls at a constant speed. See how unevenly the bottom moves.' },
];
