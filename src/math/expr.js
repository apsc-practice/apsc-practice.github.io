// Small, dependency-free parser for the answers students type.
//
//   parse('x tan x + ln|cos x| + C')  -> AST
//   evaluate(ast, { x: 0.3, C: 0 })   -> number
//   toTex(ast)                         -> LaTeX for the live preview
//
// Syntax: numbers, pi, e, single-letter variables, + - * / ^, ( ) [ ], |x|,
// implicit multiplication (2x, x sin x, 3(x+1)), functions with or without
// parentheses (sin x, ln(1+x^2)), sin^2 x, sin^-1 x, unicode − × · ÷ π √ ∛ ² ⁻¹ ½ θ,
// words (root, cube root, squared, cubed, to the power of, times, over) and
// scientific notation (6.67e-11).
// See tools/ANSWER_SPEC.md for the full contract.

export class ExprError extends Error {
  constructor(message, pos) {
    super(message);
    this.name = 'ExprError';
    this.pos = pos;
  }
}

const FUNCS = ['arcsin', 'arccos', 'arctan', 'asin', 'acos', 'atan', 'sqrt', 'cbrt', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'exp', 'abs', 'ln', 'log'];
const ALIAS = {
  asin: 'arcsin', acos: 'arccos', atan: 'arctan', log: 'ln',
  // friendlier spellings: "root 2", "cuberoot(8)", "cosec x", "cotan x"
  root: 'sqrt', sqroot: 'sqrt', cuberoot: 'cbrt', cosec: 'csc', cotan: 'cot',
};
const INVERSE = { sin: 'arcsin', cos: 'arccos', tan: 'arctan' };
const NAMES = [...new Set([...FUNCS, ...Object.keys(ALIAS), 'theta', 'pi'])].sort((a, b) => b.length - a.length);

const SUPER = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
const VULGAR = { '½': '(1/2)', '⅓': '(1/3)', '⅔': '(2/3)', '¼': '(1/4)', '¾': '(3/4)', '⅕': '(1/5)', '⅙': '(1/6)', '⅛': '(1/8)' };

function normalize(s) {
  return String(s)
    .replace(/[−–—]/g, '-')
    .replace(/[×·⋅∙]/g, '*')
    .replace(/÷/g, '/')
    .replace(/[∗✕✖]/g, '*')
    .replace(/[∕⁄]/g, '/')
    .replace(/π/g, 'pi')
    .replace(/∛/g, 'cbrt')
    .replace(/√/g, 'sqrt')
    // superscripts: x² -> x^2, x⁻¹ -> x^(-1), sin⁻¹x -> sin^(-1)x
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, (m) => {
      const d = [...m].map((c) => SUPER[c]).join('');
      return d.length === 1 ? `^${d}` : `^(${d})`;
    })
    .replace(/[½⅓⅔¼¾⅕⅙⅛]/g, (m) => VULGAR[m])
    // words: "square root of 3", "cube root x", "x squared", "e to the power of x", "2 times x"
    .replace(/(square|sq)\s*root(\s+of\b)?/gi, ' sqrt ')
    .replace(/cube\s*root(\s+of\b)?/gi, ' cbrt ')
    .replace(/\b(sqrt|root|cbrt)\s+of\b/gi, ' $1 ')
    .replace(/\s*\bsquared\b/gi, '^2')
    .replace(/\s*\bcubed\b/gi, '^3')
    // "e to the 2x" -> e^(2x): the exponent is the next run without spaces
    .replace(/\s*\bto\s+the(\s+power)?(\s+of)?\s+(-?[^\s+\-=]+)/gi, '^($3)')
    .replace(/\btimes\b/gi, '*')
    .replace(/\b(divided\s+by|over)\b/gi, '/')
    .replace(/\bplus\b/gi, '+')
    .replace(/\bminus\b/gi, '-')
    .replace(/\*\*/g, '^');
}

// Scientific notation: 6.67e-11, 3E8, 1.6e-19, 2e5. A lone-digit signed exponent
// on a whole number (2e-1, 3e+2) is left alone, since in calculus that is 2e - 1.
function sciMatch(rest) {
  const m = /^(\d+\.?\d*|\.\d+)([eE])([+-]?)(\d+)(?![\d.])/.exec(rest);
  if (!m) return null;
  const [all, mant, letter, sign, exp] = m;
  const clear = letter === 'E' || !sign || mant.includes('.') || exp.length >= 2;
  return clear ? { all, mant, neg: sign === '-', exp } : null;
}

export function tokenize(input) {
  const s = normalize(input);
  const out = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    const sci = sciMatch(s.slice(i));
    if (sci) {
      // emit (m*10^(±k)) so it evaluates and typesets as m × 10^k
      const at = (type, v) => out.push({ type, v, pos: i });
      at('lparen', '('); at('num', sci.mant); at('op', '*'); at('num', '10'); at('op', '^');
      if (sci.neg) { at('lparen', '('); at('op', '-'); at('num', sci.exp); at('rparen', ')'); } else at('num', sci.exp);
      at('rparen', ')');
      i += sci.all.length;
      continue;
    }
    const num = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (num) { out.push({ type: 'num', v: num[1], pos: i }); i += num[1].length; continue; }
    if (/[A-Za-zθ]/.test(c)) {
      let j = i;
      while (j < s.length && /[A-Za-zθ]/.test(s[j])) j++;
      const run = s.slice(i, j);
      let k = 0;
      while (k < run.length) {
        const rest = run.slice(k).toLowerCase();
        const hit = NAMES.find((n) => rest.startsWith(n));
        if (hit) {
          if (hit === 'pi') out.push({ type: 'const', v: 'pi', pos: i + k });
          else if (hit === 'theta') out.push({ type: 'var', v: 'θ', pos: i + k });
          else out.push({ type: 'func', v: ALIAS[hit] || hit, pos: i + k });
          k += hit.length;
        } else {
          const ch = run[k];
          out.push(ch === 'e' ? { type: 'const', v: 'e', pos: i + k } : { type: 'var', v: ch, pos: i + k });
          k++;
        }
      }
      i = j;
      continue;
    }
    if ('+-*/^'.includes(c)) { out.push({ type: 'op', v: c, pos: i }); i++; continue; }
    if (c === '(' || c === '[' || c === '{') { out.push({ type: 'lparen', v: c, pos: i }); i++; continue; }
    if (c === ')' || c === ']' || c === '}') { out.push({ type: 'rparen', v: c, pos: i }); i++; continue; }
    if (c === '|') { out.push({ type: 'bar', v: c, pos: i }); i++; continue; }
    if (c === ',') throw new ExprError('Commas are not allowed here. Use a period for decimals, e.g. 2.5', i);
    if (c === '=') throw new ExprError('Enter just the expression, without "="', i);
    throw new ExprError(`"${c}" is not something I can read`, i);
  }
  return out;
}

class Parser {
  constructor(tokens) {
    this.t = tokens;
    this.i = 0;
    this.absDepth = 0;
  }
  peek(k = 0) { return this.t[this.i + k]; }
  next() { return this.t[this.i++]; }
  isOp(tk, v) { return tk && tk.type === 'op' && tk.v === v; }
  fail(msg, tk) { throw new ExprError(msg, tk ? tk.pos : undefined); }

  parse() {
    if (!this.t.length) this.fail('Nothing entered');
    const node = this.expression();
    const tk = this.peek();
    if (tk) {
      if (tk.type === 'rparen') this.fail('There is a ")" with no matching "("', tk);
      if (tk.type === 'bar') this.fail('There is an extra "|"', tk);
      this.fail(`Unexpected "${tk.v}"`, tk);
    }
    return node;
  }

  expression() {
    let node = this.term();
    for (;;) {
      const tk = this.peek();
      if (this.isOp(tk, '+') || this.isOp(tk, '-')) {
        this.next();
        const rhs = this.term();
        node = { type: tk.v === '+' ? 'add' : 'sub', a: node, b: rhs };
      } else return node;
    }
  }

  startsFactor(tk) {
    if (!tk) return false;
    if (tk.type === 'num' || tk.type === 'var' || tk.type === 'const' || tk.type === 'func' || tk.type === 'lparen') return true;
    if (tk.type === 'bar') return this.absDepth === 0;
    return false;
  }

  term() {
    let node = this.unary();
    for (;;) {
      const tk = this.peek();
      if (this.isOp(tk, '*') || this.isOp(tk, '/')) {
        this.next();
        const rhs = this.unary();
        node = { type: tk.v === '*' ? 'mul' : 'div', a: node, b: rhs };
      } else if (this.startsFactor(tk)) {
        node = { type: 'mul', a: node, b: this.power(), implicit: true };
      } else return node;
    }
  }

  unary() {
    const tk = this.peek();
    if (this.isOp(tk, '-')) { this.next(); return { type: 'neg', a: this.unary() }; }
    if (this.isOp(tk, '+')) { this.next(); return this.unary(); }
    return this.power();
  }

  power() {
    const base = this.primary();
    if (this.isOp(this.peek(), '^')) {
      const hat = this.next();
      if (!this.peek()) this.fail('An exponent is missing after "^"', hat);
      return { type: 'pow', a: base, b: this.unary() };
    }
    return base;
  }

  primary() {
    const tk = this.next();
    if (!tk) this.fail('The expression ends too early');
    switch (tk.type) {
      case 'num': return { type: 'num', v: parseFloat(tk.v), raw: tk.v };
      case 'const': return { type: 'const', name: tk.v };
      case 'var': return { type: 'var', name: tk.v };
      case 'lparen': {
        const saved = this.absDepth;
        this.absDepth = 0;
        const e = this.expression();
        this.absDepth = saved;
        const close = this.next();
        if (!close || close.type !== 'rparen') this.fail('A closing ")" is missing', tk);
        return e;
      }
      case 'bar': {
        this.absDepth++;
        const e = this.expression();
        this.absDepth--;
        const close = this.next();
        if (!close || close.type !== 'bar') this.fail('A closing "|" is missing', tk);
        return { type: 'call', fn: 'abs', a: e };
      }
      case 'func': return this.call(tk);
      case 'op': this.fail(tk.v === '^' ? '"^" needs something to raise' : `"${tk.v}" is missing something before it`, tk);
      // falls through (fail throws)
      case 'rparen': this.fail('There is a ")" with no matching "("', tk);
      // falls through
      default: this.fail(`Unexpected "${tk.v}"`, tk);
    }
    return null;
  }

  call(tk) {
    let fn = tk.v;
    let power = null;
    if (this.isOp(this.peek(), '^')) {
      // sin^2 x  or  sin^-1 x
      this.next();
      let sign = 1;
      if (this.isOp(this.peek(), '-')) { this.next(); sign = -1; }
      let n = this.next();
      let wrapped = false;
      if (n && n.type === 'lparen') {
        wrapped = true;
        if (this.isOp(this.peek(), '-')) { this.next(); sign = -sign; }
        n = this.next();
      }
      if (!n || n.type !== 'num') this.fail(`Write powers of ${fn} like ${fn}^2(x)`, tk);
      if (wrapped) {
        const close = this.next();
        if (!close || close.type !== 'rparen') this.fail('A closing ")" is missing', tk);
      }
      const val = sign * parseFloat(n.v);
      if (val === -1) {
        if (!INVERSE[fn]) this.fail(`${fn}^-1 is not supported; write it out`, tk);
        fn = INVERSE[fn];
      } else power = { type: 'num', v: val, raw: String(val) };
    }
    let arg;
    if (this.peek() && this.peek().type === 'lparen') {
      const open = this.next();
      const saved = this.absDepth;
      this.absDepth = 0;
      arg = this.expression();
      this.absDepth = saved;
      const close = this.next();
      if (!close || close.type !== 'rparen') this.fail('A closing ")" is missing', open);
    } else {
      if (!this.peek()) this.fail(`${fn} needs an argument, e.g. ${fn}(x)`, tk);
      arg = this.implicitArg();
    }
    let node = { type: 'call', fn, a: arg };
    if (power) node = { type: 'pow', a: node, b: power };
    return node;
  }

  // sin 2x, ln x^2, sin x cos x  ->  argument stops at the next function name
  implicitArg() {
    let node;
    if (this.isOp(this.peek(), '-')) { this.next(); node = { type: 'neg', a: this.power() }; }
    else node = this.power();
    for (;;) {
      const tk = this.peek();
      if (tk && (tk.type === 'num' || tk.type === 'var' || tk.type === 'const')) {
        node = { type: 'mul', a: node, b: this.power(), implicit: true };
      } else return node;
    }
  }
}

export function parse(input) {
  return new Parser(tokenize(input)).parse();
}

const FN = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  sec: (x) => 1 / Math.cos(x), csc: (x) => 1 / Math.sin(x), cot: (x) => Math.cos(x) / Math.sin(x),
  arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan,
  ln: Math.log, exp: Math.exp, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs,
};

export function evaluate(node, env = {}) {
  switch (node.type) {
    case 'num': return node.v;
    case 'const': return node.name === 'pi' ? Math.PI : Math.E;
    case 'var': {
      if (!(node.name in env)) throw new ExprError(`"${node.name}" has no value here`);
      return env[node.name];
    }
    case 'add': return evaluate(node.a, env) + evaluate(node.b, env);
    case 'sub': return evaluate(node.a, env) - evaluate(node.b, env);
    case 'mul': return evaluate(node.a, env) * evaluate(node.b, env);
    case 'div': return evaluate(node.a, env) / evaluate(node.b, env);
    case 'neg': return -evaluate(node.a, env);
    case 'pow': {
      const a = evaluate(node.a, env);
      const b = evaluate(node.b, env);
      if (node.a.type === 'const' && node.a.name === 'e') return Math.exp(b);
      return Math.pow(a, b);
    }
    case 'call': return FN[node.fn](evaluate(node.a, env));
    default: throw new ExprError('Unknown expression');
  }
}

export function variables(node, acc = new Set()) {
  if (node.type === 'var') acc.add(node.name);
  for (const k of ['a', 'b']) if (node[k]) variables(node[k], acc);
  return acc;
}

// ---------------------------------------------------------------- TeX preview
const PREC = { add: 1, sub: 1, neg: 1.5, mul: 2, div: 2, pow: 3 };
const TEXFN = { sin: '\\sin', cos: '\\cos', tan: '\\tan', sec: '\\sec', csc: '\\csc', cot: '\\cot', arcsin: '\\arcsin', arccos: '\\arccos', arctan: '\\arctan', ln: '\\ln' };
const isAtom = (n) => n.type === 'num' || n.type === 'var' || n.type === 'const';
const paren = (s) => `\\left(${s}\\right)`;

export function toTex(node, parent = 0) {
  const p = PREC[node.type] ?? 4;
  let s;
  switch (node.type) {
    case 'num': s = node.raw ?? String(node.v); break;
    case 'const': s = node.name === 'pi' ? '\\pi' : 'e'; break;
    case 'var': s = node.name === 'θ' ? '\\theta' : node.name; break;
    case 'add': s = `${toTex(node.a, 1)} + ${toTex(node.b, 1)}`; break;
    case 'sub': s = `${toTex(node.a, 1)} - ${toTex(node.b, 1.6)}`; break;
    case 'neg': s = `-${toTex(node.a, 2)}`; break;
    case 'mul': {
      const left = node.a.type === 'neg' ? toTex(node.a, 1.5) : toTex(node.a, 2);
      const right = toTex(node.b, 2.1);
      const needDot = /[\d.]$/.test(left) && /^[\d.]/.test(right);
      s = needDot ? `${left} \\cdot ${right}` : `${left}\\,${right}`;
      break;
    }
    case 'div': s = `\\frac{${toTex(node.a)}}{${toTex(node.b)}}`; break;
    case 'pow': {
      if (node.a.type === 'const' && node.a.name === 'e') { s = `e^{${toTex(node.b)}}`; break; }
      if (node.a.type === 'call' && TEXFN[node.a.fn] && node.b.type === 'num' && node.b.v > 0) {
        const arg = isAtom(node.a.a) ? ` ${toTex(node.a.a)}` : paren(toTex(node.a.a));
        s = `${TEXFN[node.a.fn]}^{${toTex(node.b)}}${arg}`;
        break;
      }
      s = `${toTex(node.a, 3.5)}^{${toTex(node.b)}}`;
      break;
    }
    case 'call': {
      const inner = toTex(node.a);
      if (node.fn === 'sqrt') s = `\\sqrt{${inner}}`;
      else if (node.fn === 'cbrt') s = `\\sqrt[3]{${inner}}`;
      else if (node.fn === 'abs') s = `\\left|${inner}\\right|`;
      else if (node.fn === 'exp') s = `e^{${inner}}`;
      else s = TEXFN[node.fn] + (isAtom(node.a) ? ` ${inner}` : paren(inner));
      break;
    }
    default: s = '?';
  }
  return p < parent ? paren(s) : s;
}

// A typed decimal (graded to 3 significant figures): 2.5, -0.333, 6.67e-11, 3.00*10^8
export const isPlainDecimal = (s) => {
  const t = normalize(s).trim().replace(/^[+-]\s*/, '');
  if (/^(\d+\.?\d*|\.\d+)$/.test(t)) return true;
  const m = sciMatch(t);
  if (m && m.all === t) return true;
  return /^(\d+\.?\d*|\.\d+)\s*\*\s*10\s*\^\s*(\(\s*[+-]?\d+\s*\)|[+-]?\d+)$/.test(t);
};
