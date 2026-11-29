// Static catalogue data for APSC 111 Physics I: topics, the exam index (Midterm 2 papers,
// the diagnostic and the practice finals), the labs, the exam template and the plan.

export const TEST = {
  // Tuesday, November 17, 2026, 6:30 PM Eastern (UTC−5)
  at: Date.UTC(2026, 10, 17, 23, 30),
  label: 'Tuesday, November 17, 6:30 PM',
  short: 'Tue Nov 17, 6:30 PM',
  scope: 'circular motion, work–energy, momentum',
};

const M2 = '/physics/midterm2';
const FIN = '/physics/final';

export const TOPICS = {
  circ: { name: 'Circular motion with forces', lab: `${M2}/visualize/loop`, practice: true },
  energy: { name: 'Work and energy', lab: `${M2}/visualize/energy`, practice: true },
  spring: { name: 'Springs and pre-stretch', lab: `${M2}/visualize/energy`, practice: true },
  power: { name: 'Power', practice: true },
  impulse: { name: 'Impulse and momentum', lab: `${M2}/visualize/collision`, practice: true },
  coll: { name: 'Collisions', lab: `${M2}/visualize/collision`, practice: true },
  cm: { name: 'Centre of mass', lab: `${M2}/visualize/cm`, practice: true },
  kin: { name: 'Kinematics and projectiles', practice: true },
  forces: { name: 'Newton’s laws and friction', practice: true },
  rotk: { name: 'Rotational kinematics', lab: `${FIN}/labs/wheel`, final: true },
  inertia: { name: 'Moment of inertia and parallel axis', lab: `${FIN}/labs/rod`, final: true },
  torque: { name: 'Torque and τ = Iα', lab: `${FIN}/labs/rod`, final: true },
  rolling: { name: 'Rolling without slipping', lab: `${FIN}/labs/race`, final: true },
  rotE: { name: 'Rotational energy', lab: `${FIN}/labs/race`, final: true },
  equil: { name: 'Static equilibrium', lab: `${FIN}/labs/beam`, final: true },
};
export const TOPIC_ORDER = ['circ', 'energy', 'spring', 'power', 'impulse', 'coll', 'cm', 'kin', 'forces'];
export const FINAL_TOPIC_ORDER = ['kin', 'forces', 'circ', 'energy', 'spring', 'power', 'impulse', 'coll', 'cm', 'rotk', 'inertia', 'torque', 'rolling', 'rotE', 'equil'];
export const topicName = (k) => (TOPICS[k] ? TOPICS[k].name : k);

export const EXAMS = [
  { id: 'pm1', title: 'Practice Midterm 1', level: 'standard', basis: 'Real-exam level · F24 paper format', marks: 24, questions: 12, minutes: 120, pdf: null },
  { id: 'pm2', title: 'Practice Midterm 2', level: 'standard', basis: 'Real-exam level · F24 paper format', marks: 24, questions: 12, minutes: 120, pdf: null },
  { id: 'pm3', title: 'Practice Midterm 3', level: 'standard', basis: 'Real-exam level · F24 paper format', marks: 24, questions: 12, minutes: 120, pdf: null },
  { id: 'pm4', title: 'Practice Midterm 4', level: 'challenge', basis: 'Challenge set: more steps, same course material', marks: 24, questions: 12, minutes: 120, pdf: null },
  { id: 'pm5', title: 'Practice Midterm 5', level: 'challenge', basis: 'Challenge set: more steps, same course material', marks: 24, questions: 12, minutes: 120, pdf: null },
];
export const FINALS = [
  { id: 'pdiag', title: 'Diagnostic', short: 'Diagnostic', kind: 'diag', level: 'diagnostic', basis: 'One short question per topic cluster', marks: 15, questions: 15, minutes: 40, pdf: null, path: `${FIN}/diagnostic` },
  { id: 'pfa', title: 'Practice Final A', short: 'Final A', kind: 'final', level: 'standard', basis: 'Real-exam level · recent final format', marks: 34, questions: 16, minutes: 180, pdf: null, path: `${FIN}/finals/a`, key: `${FIN}/keys/a` },
  { id: 'pfb', title: 'Practice Final B', short: 'Final B', kind: 'final', level: 'standard', basis: 'Real-exam level · recent final format', marks: 34, questions: 16, minutes: 180, pdf: null, path: `${FIN}/finals/b`, key: `${FIN}/keys/b` },
  { id: 'pfc', title: 'Practice Final C', short: 'Final C', kind: 'final', level: 'standard', basis: 'Real-exam level · recent final format', marks: 34, questions: 16, minutes: 180, pdf: null, path: `${FIN}/finals/c`, key: `${FIN}/keys/c` },
  { id: 'pfd', title: 'Practice Final D', short: 'Final D', kind: 'final', level: 'challenge', basis: 'Challenge set: more principles per question', marks: 34, questions: 16, minutes: 180, pdf: null, path: `${FIN}/finals/d`, key: `${FIN}/keys/d` },
  { id: 'pfe', title: 'Practice Final E', short: 'Final E', kind: 'final', level: 'challenge', basis: 'Challenge set: more principles per question', marks: 34, questions: 16, minutes: 180, pdf: null, path: `${FIN}/finals/e`, key: `${FIN}/keys/e` },
];
export const examMeta = (id) => EXAMS.find((e) => e.id === id) || FINALS.find((e) => e.id === id) || null;
export const finalMeta = (letter) => FINALS.find((e) => e.id === `pf${letter}`) || null;

export const LABS = [
  { id: 'loop', path: `${M2}/visualize/loop`, title: 'Vertical loop: N around the circle', blurb: 'A block on the inside of a frictionless loop. Energy sets the speed at every angle, ΣF = mv²/R sets the normal force. Find the launch speed that just clears the top.' },
  { id: 'energy', path: `${M2}/visualize/energy`, title: 'Energy chain: spring → ramp → rough zone', blurb: 'The F24 L4 set-up with live energy bars: spring energy becomes kinetic, then gravitational, then heat. Change the compression and μ and predict the stopping distance first.' },
  { id: 'collision', path: `${M2}/visualize/collision`, title: '1-D collision lab', blurb: 'Set the masses and velocities, choose elastic, inelastic or totally inelastic, and watch momentum stay fixed while kinetic energy does not.' },
  { id: 'cm', path: `${M2}/visualize/cm`, title: 'Centre of mass', blurb: 'Three masses on a line. Move them and watch the centre of mass follow the heavy end.' },
];
export const FINAL_LABS = [
  { id: 'rod', title: 'Pivoted rod: I and torque', slot: 'rotation', blurb: 'Move the pivot along a rod released from horizontal. The parallel-axis theorem changes I, the lever arm changes the torque, and the angular acceleration peaks in between.', fresh: true },
  { id: 'race', title: 'Rolling race', slot: 'rolling', blurb: 'A sliding block, a solid sphere, a solid cylinder and a hoop down the same incline. Shape decides the order; mass and radius cancel.', fresh: true },
  { id: 'wheel', title: 'Velocity of points on a rolling wheel', slot: 'rolling', blurb: 'Translation plus rotation, point by point: 2v at the top, zero at the contact point, and the yo-yo string speeds in between.', fresh: true },
  { id: 'beam', title: 'Beam, cable and wall pin', slot: 'equilibrium', blurb: 'Walk a person out along a pinned beam held by a cable. Watch the tension and the pin’s horizontal force grow while its vertical force shrinks.', fresh: true },
  { id: 'loop', title: 'Vertical loop: N around the circle', slot: 'circular motion', blurb: 'A block on the inside of a frictionless loop. Energy sets the speed, ΣF = mv²/R sets the normal force.' },
  { id: 'energy', title: 'Energy chain: spring → ramp → rough zone', slot: 'energy', blurb: 'Spring energy becomes kinetic, then gravitational, then heat, with live bars.' },
  { id: 'collision', title: '1-D collision lab', slot: 'momentum', blurb: 'Elastic, inelastic and totally inelastic collisions with momentum and kinetic-energy bars.' },
  { id: 'cm', title: 'Centre of mass', slot: 'momentum', blurb: 'Three masses on a line; the centre of mass follows the heavy end.' },
];

// Where the long-answer marks went across the F21, F22 and most recent finals (20 long answers).
export const TEMPLATE = [
  ['Rotational dynamics', 5, 'Yo-yos pulled by strings (F21, F22), block + massive pulley + spring (F22), spool with two blocks by energy (F21), cylinder rolled by a string over its top, welded-disk pulley torque balance + belt kinematics (recent)'],
  ['Energy ↔ momentum chains', 5, 'Pellet → block → block → table edge (F21), spring + friction + elastic collision (F22, recent), ball dropped on a block on two springs (recent), asteroid 2-D inelastic collision (F22)'],
  ['Static equilibrium', 4, 'Beam held by a cable with friction at the wall (F22, recent), disk against a wall with a hanging mass (F21), torque to hold a two-disk pulley (recent)'],
  ['Forces / Newton’s laws', 3, 'Cart with two hanging blocks accelerating together (F22), stacked blocks on a ramp pulled by a motor (recent), angled push with spring and friction (F21)'],
  ['Kinematics / projectiles', 2, 'Glider descending onto an accelerating truck (F22), rocket with a powered phase then free flight (recent)'],
  ['Circular motion with forces', 1, 'Sphere on two wires around a rotating shaft (F21); the rest of this topic appears in the multiple choice'],
];
export const TEMPLATE_PAPERS = ['F21', 'F22', 'Recent'];

export const PLAN = [
  { from: '2026-11-08', to: '2026-11-17', label: 'Now → Nov 17', phase: 'Phase 0', text: '<b>Midterm 2 first.</b> Stay in the Midterm 2 section until the 17th. The final-prep work below starts on Nov 18.', links: [[`${M2}`, 'Midterm 2 dashboard']] },
  { from: '2026-11-18', to: '2026-11-21', label: 'Nov 18–21', phase: 'Phase 1 · Diagnose', text: 'Write the <b>Diagnostic</b> (40 min, timed) and mark it. Any topic under 70% is your first repair target: open its lab and study-guide section the same day. Set your exam date too.', links: [[`${FIN}/diagnostic`, 'Open the diagnostic']] },
  { from: '2026-11-22', to: '2026-11-29', label: 'Nov 22–29', phase: 'Phase 2 · Rotation + equilibrium', text: 'The two topics that only appear on the final carry about 40% of the long-answer marks. Work through study-guide sections 8 and 9 (rotation, equilibrium) with the rod, race, wheel and beam labs, then write <b>Final A</b> under full exam conditions (3 h) and mark it the same evening.', links: [[`${FIN}/guide#rotation`, 'Rotation in the guide'], [`${FIN}/finals/a`, 'Open Final A']] },
  { from: '2026-11-30', to: '2026-12-06', label: 'Nov 30 – Dec 6', phase: 'Phase 3 · Finals B and C', text: 'Redo every Final A question under 70% from a blank page. Write <b>Final B</b>, then <b>Final C</b>, each timed. Keep the review list empty between papers.', links: [[`${FIN}/finals/b`, 'Open Final B'], [`${FIN}/finals/c`, 'Open Final C']] },
  { from: '2026-12-07', to: '2026-12-31', label: 'Dec 7 → exam', phase: 'Phase 4 · Challenge + Top 20', text: 'Write <b>Finals D and E</b> (harder) as dress rehearsals three to five days before the exam. Then spend the last days only on the Top-20 list, the formula-sheet notes and the questions you lost marks on. Nothing new in the final 48 hours.', links: [[`${FIN}/finals/d`, 'Open Final D'], [`${FIN}/top20`, 'Top 20'], [`${FIN}/formulas`, 'Formula sheet']] },
];
