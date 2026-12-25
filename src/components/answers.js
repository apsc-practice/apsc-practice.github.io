// Answer entry: the input for each field kind, a live typeset preview of what
// the student typed, and the per-field result after checking.
import { esc, raw, html, debounce, statusBadge, ICON } from '../lib/dom.js';
import { parse, toTex, variables } from '../math/expr.js';
import { parsePoints, cleanNumberInput } from '../math/check.js';
import { tex, renderMath } from '../lib/katex.js';

let uid = 0;
const PLACEHOLDER = {
  number: 'number or exact value, e.g. 2 root 3',
  range: 'a number',
  expr: 'an expression in the variables',
  antiderivative: 'e.g. (1/3)sin(3x) + C',
  points: 'e.g. (0, 2), (3, -1.5)',
  text: 'exactly what is printed',
};

export const SYNTAX_HELP = html`<details class="syntax-help">
  <summary>How to type maths</summary>
  <table>
    <tr><td><code>x^2</code>, <code>x squared</code>, <code>e^(2x)</code></td><td>powers (use brackets for longer exponents)</td></tr>
    <tr><td><code>root 2</code>, <code>sqrt(x)</code>, <code>cube root 8</code></td><td>square and cube roots (<code>√</code> and <code>∛</code> work too)</td></tr>
    <tr><td><code>sin x</code>, <code>sin^2(x)</code>, <code>arctan(x)</code></td><td>trig and inverse trig (<code>tan^-1</code> also works)</td></tr>
    <tr><td><code>ln|x|</code>, <code>abs(x)</code></td><td>logarithms and absolute values</td></tr>
    <tr><td><code>pi</code>, <code>e</code></td><td>constants</td></tr>
    <tr><td><code>6.67e-11</code>, <code>3 x 10^8</code></td><td>scientific notation (in number boxes)</td></tr>
    <tr><td><code>12 m/s</code></td><td>typing the unit after a number is fine, as long as it matches the box</td></tr>
    <tr><td><code>2x</code>, <code>x sin x</code></td><td>multiplication can be implied</td></tr>
    <tr><td><code>+ C</code></td><td>needed on every indefinite integral</td></tr>
  </table>
  <p class="mt-s">Pasted symbols like <code>π</code>, <code>²</code>, <code>⁻¹</code> and <code>½</code> are understood, and the buttons under a selected box insert them for you. Check the typeset preview under the box: it shows how your answer was read. Decimal answers need at least 3 significant figures. <a href="/support#typing-answers">Full list of what you can type</a>.</p>
</details>`;

function fieldInput(field, name, value, disabled, aria = 'Answer') {
  const id = `f${++uid}`;
  const label = field.label ? html`<label class="field-label" for="${id}">${raw(field.label)}</label>` : '';
  if (field.kind === 'choice') {
    return html`<fieldset class="answer-field" data-kind="choice" style="border:0;padding:0;margin:10px 0 0">
      ${field.label ? html`<legend class="field-label">${raw(field.label)}</legend>` : ''}
      <div class="choice-group">${field.options.map((o, i) => html`<label><input type="radio" name="${name}" value="${i}" ${String(value) === String(i) ? raw('checked') : ''} ${disabled ? raw('disabled') : ''}> <span>${raw(o)}</span></label>`)}</div>
      <div class="field-result" aria-live="polite"></div>
    </fieldset>`;
  }
  const unit = field.unit ? html`<span class="unit">${raw(field.unit)}</span>` : '';
  return html`<div class="answer-field" data-kind="${field.kind}" data-unit="${field.unit || ''}">
    ${label}
    <div class="input-row"><input class="text-input" id="${id}" name="${name}" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false"
      placeholder="${field.unit && field.kind === 'number' ? 'a number, e.g. 9.81 or 6.67e-11' : PLACEHOLDER[field.kind] || ''}" value="${value ?? ''}" ${disabled ? raw('disabled') : ''} ${field.label ? '' : raw(`aria-label="${aria}"`)}>${unit}</div>
    ${disabled || field.kind === 'points' || field.kind === 'text' ? '' : keypad(field.kind)}
    <div class="preview" aria-live="off"></div>
    <div class="field-result" aria-live="polite"></div>
  </div>`;
}

// Tap-to-insert symbols, shown under the box while it is selected. "|" marks
// where the caret lands after inserting.
const KEYS = [
  ['√', 'sqrt(|)', 'square root'], ['∛', 'cbrt(|)', 'cube root'], ['x²', '^2', 'squared'], ['xⁿ', '^(|)', 'power'],
  ['π', 'pi', 'pi'], ['eˣ', 'e^(|)', 'e to a power'], ['ln', 'ln(|)', 'natural log'], ['|x|', '|(|)|', 'absolute value'],
  ['a/b', '(|)/()', 'fraction'], ['sin', 'sin(|)', 'sine'], ['cos', 'cos(|)', 'cosine'], ['tan', 'tan(|)', 'tangent'],
  ['( )', '(|)', 'brackets'],
];
const NUM_KEYS = [['×10ⁿ', '*10^(|)', 'times ten to a power']];
function keypad(kind) {
  const keys = kind === 'number' || kind === 'range' ? [...KEYS.slice(0, 9), ...NUM_KEYS, ...KEYS.slice(9)] : KEYS;
  return html`<div class="keys" role="toolbar" aria-label="Insert a symbol">${keys.map(([label, ins, name]) =>
    html`<button type="button" tabindex="-1" data-ins="${ins}" aria-label="${name}" title="${name}">${label}</button>`)}</div>`;
}

function insertAt(input, template) {
  const at = template.indexOf('|');
  const text = template.replace('|', '');
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? start;
  const picked = input.value.slice(start, end);
  // wrap a selection: select x+1, tap √ -> sqrt(x+1)
  const ins = picked && at >= 0 ? text.slice(0, at) + picked + text.slice(at) : text;
  input.value = input.value.slice(0, start) + ins + input.value.slice(end);
  const caret = start + (at >= 0 ? at + picked.length : ins.length);
  input.setSelectionRange(caret, caret);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

// One lettered part: label, prompt, inputs (or a notes box for self-marked parts)
export function partBlock(part, { values = [], note = '', disabled = false, showMarks = true, key = '' } = {}) {
  const fields = part.fields || [];
  const self = part.selfMark || !fields.length;
  const label = part.id === 'whole' ? 'Answer' : part.label;
  return html`<div class="answer-part" data-part="${part.id}" data-key="${key}">
    <div class="answer-part-head"><span class="plabel">${label}</span>
      <span class="answer-prompt">${raw(part.prompt || '')}</span>
      ${showMarks ? html`<span class="pmarks">${part.marks} mark${part.marks === 1 ? '' : 's'}</span>` : ''}</div>
    ${self
      ? html`<p class="self-note">Do this part on paper. It is marked with the marking scheme afterwards.</p>
        <label class="field-label" for="n-${key}-${part.id}">Notes (optional, not checked)</label>
        <textarea class="text-input" id="n-${key}-${part.id}" data-note rows="2" ${disabled ? raw('disabled') : ''}>${note}</textarea>`
      : fields.map((f, i) => fieldInput(f, `${key}-${part.id}-${i}`, values[i], disabled, part.id === 'whole' ? 'Answer' : `Answer for part ${part.label}`))}
    <div class="answer-reveal" hidden></div>
  </div>`;
}

// Common misreads worth flagging even though they parse: e^2x is e^2 times x,
// and 1/2x is (1/2) times x.
function hintFor(src) {
  const m = /\^(-?\d*\.?\d+)([a-zA-Zθ])/.exec(src);
  if (m) return `Only ${m[1]} is the power. If ${m[1]}${m[2]} is the whole exponent, write ^(${m[1]}${m[2]}).`;
  const d = /\/(\d*\.?\d+)([a-zA-Zθ])/.exec(src);
  if (d) return `Only ${d[1]} is in the denominator. If it should be ${d[1]}${d[2]}, write /(${d[1]}${d[2]}).`;
  return '';
}

function previewFor(kind, value, unit = '') {
  let v = String(value ?? '').trim();
  if (!v || kind === 'text') return { html: '' };
  try {
    if (kind === 'points') {
      const pts = parsePoints(v);
      return { html: tex(pts.map((p) => `\\left(${toTex(parse(p[0].raw))},\\ ${toTex(parse(p[1].raw))}\\right)`).join(',\\quad ')) };
    }
    let unitSeen = false;
    if (kind === 'number' || kind === 'range') {
      const c = cleanNumberInput(v, unit);
      v = c.s;
      unitSeen = c.unit;
    } else {
      const i = v.lastIndexOf('=');
      if (i >= 0) v = v.slice(i + 1);
    }
    const ast = parse(v);
    let hint = hintFor(v);
    if (kind === 'number' && variables(ast).size) {
      hint = unit ? `This box takes just a number in ${unit}. Other units are not converted.` : 'This box takes a number, not an expression with variables.';
    }
    return { html: tex(toTex(ast)) + (unitSeen ? ` <span class="preview-unit">${esc(unit)}</span>` : ''), hint };
  } catch (e) {
    return { error: e.message };
  }
}

function previewMarkup(r) {
  if (!r.html) return '';
  return `<span class="preview-label">Read as</span><span>${r.html}</span>${r.hint ? `<span class="preview-hint">${esc(r.hint)}</span>` : ''}`;
}

// Wire inputs inside root: live preview + onChange(partId, fieldIndex, value) / onNote(partId, text)
export function wireAnswers(root, { onChange, onNote } = {}) {
  const showPreview = (input) => {
    const box = input.closest('.answer-field');
    const pv = box.querySelector('.preview');
    const r = previewFor(box.dataset.kind, input.value, box.dataset.unit);
    pv.classList.toggle('error', !!r.error);
    if (r.error) pv.textContent = r.error;
    else pv.innerHTML = previewMarkup(r);
  };
  const lazyPreview = debounce(showPreview, 450);
  root.querySelectorAll('.answer-field input[type="text"]').forEach((input) => {
    if (input.value) showPreview(input);
    // the symbol keys stay open under the last box used (hiding them on blur
    // would shift the page while the student is clicking Check)
    input.addEventListener('focus', () => {
      root.querySelectorAll('.answer-field.keys-on').forEach((f) => f.classList.remove('keys-on'));
      input.closest('.answer-field').classList.add('keys-on');
    });
    input.addEventListener('input', () => {
      const pv = input.closest('.answer-field').querySelector('.preview');
      const box = input.closest('.answer-field');
      const r = previewFor(box.dataset.kind, input.value, box.dataset.unit);
      if (!r.error) { pv.classList.remove('error'); pv.innerHTML = previewMarkup(r); }
      else lazyPreview(input);
      clearResult(input.closest('.answer-field'));
      emit(input);
    });
  });
  root.querySelectorAll('.answer-field .keys button').forEach((btn) => {
    // keep focus (and the phone keyboard) on the input while tapping a key
    btn.addEventListener('pointerdown', (e) => e.preventDefault());
    btn.addEventListener('mousedown', (e) => e.preventDefault());
    btn.addEventListener('click', () => {
      const input = btn.closest('.answer-field').querySelector('input[type="text"]');
      if (!input || input.disabled) return;
      input.focus();
      insertAt(input, btn.dataset.ins);
    });
  });
  root.querySelectorAll('.answer-field input[type="radio"]').forEach((input) => {
    input.addEventListener('change', () => { clearResult(input.closest('.answer-field')); emit(input); });
  });
  root.querySelectorAll('textarea[data-note]').forEach((ta) => {
    ta.addEventListener('input', () => onNote && onNote(ta.closest('.answer-part').dataset.part, ta.value));
  });
  function emit(input) {
    const partEl = input.closest('.answer-part');
    const fields = [...partEl.querySelectorAll('.answer-field')];
    const idx = fields.indexOf(input.closest('.answer-field'));
    if (onChange) onChange(partEl.dataset.part, idx, input.value);
  }
}

function clearResult(fieldEl) {
  const r = fieldEl.querySelector('.field-result');
  if (r) r.innerHTML = '';
  fieldEl.closest('.answer-part')?.querySelector('.answer-reveal')?.setAttribute('hidden', '');
}

// read current values for a part element
export function readPart(partEl) {
  return [...partEl.querySelectorAll('.answer-field')].map((f) => {
    if (f.dataset.kind === 'choice') {
      const c = f.querySelector('input:checked');
      return c ? c.value : '';
    }
    return f.querySelector('input').value;
  });
}

const FIELD_MSG = { correct: 'Correct', 'missing-c': 'Missing + C', incorrect: 'Not correct', invalid: 'Could not read this', blank: 'No answer' };

// show results returned by checkPart under each field, plus the official answer
export function showResults(partEl, part, result, { reveal = true } = {}) {
  const fields = [...partEl.querySelectorAll('.answer-field')];
  result.fields.forEach((r, i) => {
    const box = fields[i]?.querySelector('.field-result');
    if (box) box.innerHTML = statusBadge(r.status, r.message || FIELD_MSG[r.status]).s;
  });
  const rev = partEl.querySelector('.answer-reveal');
  if (rev && reveal && part.answerTex && result.status !== 'correct' && result.status !== 'blank') {
    rev.innerHTML = `Answer: ${tex(part.answerTex)}`;
    rev.removeAttribute('hidden');
  }
}

export function answerTexHTML(part) {
  return part.answerTex ? tex(part.answerTex) : '';
}

// a student's typed answer, typeset when it parses
export function typedAnswerHTML(field, value) {
  if (value === undefined || value === null || String(value).trim() === '') return '<span class="muted">—</span>';
  if (field.kind === 'choice') return esc(field.options[Number(value)] ?? value);
  const p = previewFor(field.kind, value, field.unit);
  return p.html || esc(value);
}

export { renderMath, ICON };
