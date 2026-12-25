// Answer checking. Implements the contract in tools/ANSWER_SPEC.md.
//
//   checkField(field, input)  -> { status, message, value? }
//   checkPart(spec, inputs)   -> { status, fields: [...] }
//
// status is one of: 'correct', 'missing-c', 'incorrect', 'invalid', 'blank'.

import { parse, evaluate, variables, isPlainDecimal, ExprError } from './expr.js';

const CONSTANT_NAMES = ['C', 'c', 'K', 'k'];

// deterministic pseudo-random numbers so a given answer always grades the same way
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const finite = (v) => typeof v === 'number' && Number.isFinite(v);
const afterEquals = (s) => {
  const i = String(s).lastIndexOf('=');
  return i >= 0 ? String(s).slice(i + 1) : String(s);
};

function tryParse(input) {
  try {
    return { ast: parse(input) };
  } catch (e) {
    if (e instanceof ExprError) return { error: e.message };
    throw e;
  }
}

function safeEval(ast, env) {
  try {
    const v = evaluate(ast, env);
    return finite(v) ? v : NaN;
  } catch (e) {
    return NaN;
  }
}

const exactCache = new Map();
export function valueOf(expr) {
  if (typeof expr === 'number') return expr;
  if (exactCache.has(expr)) return exactCache.get(expr);
  const v = evaluate(parse(String(expr)), {});
  exactCache.set(expr, v);
  return v;
}

// Tolerance for a typed decimal: correct to 3 significant figures.
export function sigFigTol(v) {
  if (v === 0) return 5e-4;
  return 0.5 * Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 2);
}

function numbersMatch(user, expected, raw, tol) {
  // Round-off slack is measured against max(1, |expected|). For very small answers (a force of
  // 3e-15 N, a charge of 1.6e-19 C) that would accept anything near zero, so below 1e-6 the
  // slack is measured against the answer itself.
  const scale = expected !== 0 && Math.abs(expected) < 1e-6 ? Math.abs(expected) : Math.max(1, Math.abs(expected));
  if (isPlainDecimal(raw)) {
    const t = tol ?? sigFigTol(expected);
    return Math.abs(user - expected) <= t + 1e-12 * scale;
  }
  return Math.abs(user - expected) <= 1e-9 * scale;
}

const blank = (s) => s === undefined || s === null || String(s).trim() === '';

// Number fields forgive two habits: "3 x 10^5" for powers of ten, and typing the
// unit after the number ("12 m/s", "35°", "2.4 kN") when it matches the field's unit.
const UNIT_WORDS = {
  '°': ['°', 'deg', 'degs', 'degree', 'degrees'],
  rad: ['rads', 'radian', 'radians'],
  s: ['seconds', 'second'],
  min: ['mins', 'minute', 'minutes'],
  m: ['metres', 'meters', 'metre', 'meter'],
  rev: ['revs', 'revolution', 'revolutions'],
};
function stripUnit(s, unit) {
  if (!unit) return { s, unit: false };
  const u = String(unit).trim();
  const exact = new Set([u, u.replace(/²/g, '^2').replace(/³/g, '^3'), u.replace(/·/g, '*'), u.replace(/·/g, ''), u.replace(/·/g, ' ')]);
  exact.add(u.replace(/²/g, '^2').replace(/³/g, '^3').replace(/·/g, '*'));
  exact.add(u.replace(/²/g, '^2').replace(/³/g, '^3').replace(/·/g, ''));
  const words = UNIT_WORDS[u.split(' ')[0]] || [];
  const cands = [...[...exact].map((c) => [c, false]), ...words.map((c) => [c, true])].sort((a, b) => b[0].length - a[0].length);
  for (const [c, loose] of cands) {
    const end = loose ? s.toLowerCase().endsWith(c.toLowerCase()) : s.endsWith(c);
    if (!c || s.length <= c.length || !end) continue;
    const rest = s.slice(0, s.length - c.length).trimEnd();
    // only strip when what is left ends like a number: 12, 3.5, (..), |..|, pi, e
    if (/([\d).|]|pi|π|e)$/i.test(rest)) return { s: rest, unit: true };
  }
  return { s, unit: false };
}
export function cleanNumberInput(input, unit) {
  let s = afterEquals(input).trim();
  s = s.replace(/(\d)\s*[xX×]\s*10\s*(\^|\*\*)/g, '$1*10^');
  return stripUnit(s, unit);
}

// ---------------------------------------------------------------- kinds
function checkNumber(field, input) {
  const raw = cleanNumberInput(input, field.unit).s;
  const p = tryParse(raw);
  if (p.error) return { status: 'invalid', message: p.error };
  const vars = [...variables(p.ast)];
  if (vars.length) {
    const message = field.unit
      ? `Enter just the number. The unit (${field.unit}) is already filled in.`
      : `Enter a number. "${vars[0]}" is a variable.`;
    return { status: 'invalid', message };
  }
  const u = safeEval(p.ast, {});
  if (!finite(u)) return { status: 'invalid', message: 'That does not evaluate to a real number.' };
  const v = valueOf(field.value);
  const ok = numbersMatch(u, v, raw, field.tol);
  if (!ok && field.tol === 0 && isPlainDecimal(raw) && Math.abs(u - v) <= sigFigTol(v)) {
    return { status: 'incorrect', value: u, message: 'Right value, but this part needs the exact form (use pi, sqrt or fractions), not a decimal.' };
  }
  return { status: ok ? 'correct' : 'incorrect', value: u };
}

function checkRange(field, input) {
  const raw = cleanNumberInput(input, field.unit).s;
  const p = tryParse(raw);
  if (p.error) return { status: 'invalid', message: p.error };
  if (variables(p.ast).size) return { status: 'invalid', message: 'Enter a number.' };
  const u = safeEval(p.ast, {});
  if (!finite(u)) return { status: 'invalid', message: 'That does not evaluate to a real number.' };
  const ok = u >= valueOf(field.min) - 1e-12 && u <= valueOf(field.max) + 1e-12;
  return { status: ok ? 'correct' : 'incorrect', value: u };
}

function samplePoints(field, n, seed) {
  const r = rng(seed);
  const pts = [];
  if (field.curve) {
    const [lo, hi] = field.curve.t;
    const xa = parse(String(field.curve.x));
    const ya = parse(String(field.curve.y));
    for (let i = 0; i < n * 3 && pts.length < n; i++) {
      const t = lo + (hi - lo) * (0.05 + 0.9 * r());
      const x = safeEval(xa, { t });
      const y = safeEval(ya, { t });
      if (finite(x) && finite(y)) pts.push({ x, y });
    }
    return pts;
  }
  for (let i = 0; i < n; i++) {
    const env = {};
    for (const [name, [lo, hi]] of Object.entries(field.vars || {})) env[name] = lo + (hi - lo) * (0.03 + 0.94 * r());
    pts.push(env);
  }
  return pts;
}

function checkExpr(field, input) {
  const p = tryParse(afterEquals(input));
  if (p.error) return { status: 'invalid', message: p.error };
  const allowed = new Set(field.curve ? ['x', 'y'] : Object.keys(field.vars || {}));
  const extra = [...variables(p.ast)].filter((v) => !allowed.has(v));
  if (extra.length) {
    const names = [...allowed].join(' and ') || 'no variables';
    return { status: 'invalid', message: `Use only ${names} (found "${extra[0]}").` };
  }
  const target = parse(String(field.value));
  // typed decimals (e.g. a tangent line y = 2.012x - 1.789) are held to about 3 significant figures
  const decimals = /\d\.\d/.test(String(input));
  const pairs = [];
  for (const env of samplePoints(field, 16, 1234)) {
    const u = safeEval(p.ast, env);
    const v = safeEval(target, env);
    if (!finite(v)) continue;
    if (!finite(u)) return { status: 'incorrect' };
    pairs.push([u, v]);
  }
  if (pairs.length < 5) return { status: 'invalid', message: 'Could not evaluate this expression at enough points.' };
  const scale = Math.max(1, ...pairs.map(([, v]) => Math.abs(v)));
  const ok = pairs.every(([u, v]) => (decimals
    ? Math.abs(u - v) <= 5e-3 * Math.max(Math.abs(v), 0.1 * scale)
    : Math.abs(u - v) <= 1e-7 * Math.max(1, Math.abs(v))));
  return { status: ok ? 'correct' : 'incorrect' };
}

function checkAntiderivative(field, input) {
  const p = tryParse(afterEquals(input));
  if (p.error) return { status: 'invalid', message: p.error };
  const v = field.var || 'x';
  const vars = [...variables(p.ast)];
  const consts = vars.filter((n) => n !== v && CONSTANT_NAMES.includes(n));
  const others = vars.filter((n) => n !== v && !CONSTANT_NAMES.includes(n));
  if (others.length) return { status: 'invalid', message: `Use only ${v} and a constant C (found "${others[0]}").` };
  if (consts.length > 1) return { status: 'invalid', message: 'Use a single constant of integration, C.' };
  const cname = consts[0];
  const target = parse(String(field.value));
  const [lo, hi] = field.domain;
  const r = rng(777);
  const diffs = [];
  let scale = 1;
  for (let i = 0; i < 24 && diffs.length < 12; i++) {
    const x = lo + (hi - lo) * (0.03 + 0.94 * r());
    const env0 = { [v]: x };
    if (cname) env0[cname] = 0;
    const u = safeEval(p.ast, env0);
    const w = safeEval(target, { [v]: x });
    if (!finite(w)) continue;
    if (!finite(u)) return { status: 'incorrect' };
    if (cname) {
      const u1 = safeEval(p.ast, { [v]: x, [cname]: 1 });
      if (!finite(u1) || Math.abs(u1 - u) < 1e-9) return { status: 'invalid', message: 'Add the constant of integration as + C.' };
      diffs.push({ d: u - w, dc: u1 - u });
    } else diffs.push({ d: u - w, dc: null });
    scale = Math.max(scale, Math.abs(w));
  }
  if (diffs.length < 5) return { status: 'invalid', message: 'Could not evaluate this expression at enough points.' };
  if (cname) {
    const dcs = diffs.map((o) => o.dc);
    if (Math.max(...dcs) - Math.min(...dcs) > 1e-7 * Math.max(1, Math.abs(dcs[0]))) {
      return { status: 'invalid', message: 'The constant C should only be added on, as in F(x) + C.' };
    }
  }
  const ds = diffs.map((o) => o.d);
  const spread = Math.max(...ds) - Math.min(...ds);
  if (spread > 1e-7 * scale) return { status: 'incorrect' };
  if (cname) return { status: 'correct' };
  return field.requireC === false ? { status: 'correct' } : { status: 'missing-c', message: 'Correct antiderivative, but the + C is missing.' };
}

function checkChoice(field, input) {
  if (blank(input)) return { status: 'blank' };
  return { status: Number(input) === field.answer ? 'correct' : 'incorrect' };
}

export function parsePoints(input) {
  const s = String(input).trim();
  const groups = [];
  let depth = 0;
  let start = -1;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '[') {
      if (depth === 0) start = i + 1;
      depth++;
    } else if (c === ')' || c === ']') {
      depth--;
      if (depth === 0) groups.push(s.slice(start, i));
      if (depth < 0) throw new ExprError('Unbalanced parentheses');
    }
  }
  if (depth !== 0) throw new ExprError('A closing ")" is missing');
  if (!groups.length) throw new ExprError('Write points like (1, 2), (3, -4)');
  return groups.map((g) => {
    const bits = [];
    let d = 0;
    let last = 0;
    for (let i = 0; i < g.length; i++) {
      if ('([|'.includes(g[i]) && !(g[i] === '|' && d > 0)) d++;
      else if (')]'.includes(g[i])) d--;
      if (g[i] === ',' && d === 0) { bits.push(g.slice(last, i)); last = i + 1; }
    }
    bits.push(g.slice(last));
    if (bits.length !== 2) throw new ExprError('Each point needs two coordinates, like (1, 2)');
    return bits.map((b) => {
      const ast = parse(b);
      if (variables(ast).size) throw new ExprError('Point coordinates must be numbers');
      return { raw: b.trim(), v: evaluate(ast, {}) };
    });
  });
}

function checkPoints(field, input) {
  let pts;
  try {
    pts = parsePoints(input);
  } catch (e) {
    if (e instanceof ExprError) return { status: 'invalid', message: e.message };
    throw e;
  }
  const want = field.value.map(([a, b]) => [valueOf(a), valueOf(b)]);
  if (pts.length !== want.length) {
    return { status: 'incorrect', message: `You listed ${pts.length} point${pts.length === 1 ? '' : 's'}.` };
  }
  const used = new Set();
  for (const [px, py] of pts) {
    const k = want.findIndex(([wx, wy], i) => !used.has(i) && numbersMatch(px.v, wx, px.raw) && numbersMatch(py.v, wy, py.raw));
    if (k < 0) return { status: 'incorrect' };
    used.add(k);
  }
  return { status: 'correct' };
}

// Short text answers (what a program prints): runs of spaces and line breaks count as one space.
const normText = (s) => String(s).replace(/\s+/g, ' ').trim();
function checkText(field, input) {
  const u = normText(input);
  const ok = [field.value, ...(field.accept || [])].some((v) => normText(v) === u);
  return { status: ok ? 'correct' : 'incorrect' };
}

const KINDS = {
  number: checkNumber,
  range: checkRange,
  expr: checkExpr,
  antiderivative: checkAntiderivative,
  choice: checkChoice,
  points: checkPoints,
  text: checkText,
};

export function checkField(field, input) {
  if (field.kind !== 'choice' && blank(input)) return { status: 'blank' };
  const fn = KINDS[field.kind];
  if (!fn) throw new Error(`Unknown field kind: ${field.kind}`);
  return fn(field, input);
}

// Combine field results into one outcome for the part.
export function checkPart(spec, inputs = []) {
  if (spec.selfMark || !spec.fields || !spec.fields.length) return { status: 'self', fields: [] };
  const fields = spec.fields.map((f, i) => checkField(f, inputs[i]));
  const st = fields.map((f) => f.status);
  let status;
  if (st.every((s) => s === 'blank')) status = 'blank';
  else if (st.every((s) => s === 'correct')) status = 'correct';
  else if (st.every((s) => s === 'correct' || s === 'missing-c') && st.includes('missing-c')) status = 'missing-c';
  else if (st.includes('invalid') && !st.includes('incorrect')) status = 'invalid';
  else status = 'incorrect';
  return { status, fields };
}

// Mark suggested to the student after checking (they can change it).
export function suggestedMarks(status, marks) {
  if (status === 'correct') return marks;
  if (status === 'missing-c') return Math.max(0, marks - 0.5);
  if (status === 'incorrect' || status === 'blank' || status === 'invalid') return 0;
  return null;
}
