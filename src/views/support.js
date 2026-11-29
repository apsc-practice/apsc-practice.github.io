// Support (Interac e-Transfer tips), about, and progress backup/reset.
import { $, html, raw, render, copyText, toast, ICON } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { FEEDBACK_ON } from '../lib/feedback.js';
import { parse, toTex } from '../math/expr.js';
import { cleanNumberInput } from '../math/check.js';
import { tex } from '../lib/katex.js';

// Legend for the answer boxes. The "Read as" column is produced by the real
// parser, so it always matches what the checker does.
const LEGEND = [
  ['Powers', [
    ['x^2', 'x squared', 'x²'], ['x^3', 'x cubed', 'x³'], ['e^(2x)', 'e to the power of 2x'], ['x^-1', 'x⁻¹'], ['x^(1/3)'],
  ], 'Use brackets when the exponent is more than one number or letter: e^2x is read as e² · x.'],
  ['Roots', [
    ['sqrt(x)', 'root x', '√x'], ['2 root 3', 'square root of 3'], ['cbrt(8)', 'cube root 8', '∛8'],
  ]],
  ['Fractions and multiplication', [
    ['1/(2x)'], ['1/2 x', '½x'], ['2x', '2*x', '2 times x'], ['x sin x'], ['(x+1)/(x-1)', '(x+1) over (x-1)'],
  ], 'Only the next number goes underneath a slash: 1/2x is read as ½ · x, so write 1/(2x) when 2x is the whole denominator.'],
  ['Trig and logs', [
    ['sin x', 'sin(x)'], ['sin^2(x)', 'sin squared x'], ['arctan(x)', 'tan^-1(x)', 'tan⁻¹x'], ['sec x'], ['csc x', 'cosec x'], ['cot x', 'cotan x'], ['ln|x|', 'ln(abs(x))'], ['log(x)'],
  ], 'log means the natural log, the same as ln.'],
  ['Constants and numbers', [
    ['pi', 'π'], ['e'], ['6.67e-11', '6.67 x 10^-11'], ['3E8'], ['2e - 1'],
  ], 'In number boxes, 6.67 x 10^-11 works too (anywhere else, x is the variable). Scientific notation is graded to 3 significant figures, like any decimal. A whole number with a one-digit signed exponent (2e-1) is read as 2e − 1, so space it or use 10^ if you mean a power of ten.'],
  ['Integrals', [
    ['x^3/3 + C'], ['ln|x| + K'],
  ], 'Every indefinite integral needs + C (C, c, K or k). Answers that differ only by a constant are all marked correct.'],
];
const UNIT_EXAMPLES = [['12 m/s', 'm/s'], ['9.81 m/s^2', 'm/s²'], ['35 degrees', '°'], ['2.5 kg*m^2', 'kg·m²']];

function readAs(input, unit) {
  try {
    const src = unit ? cleanNumberInput(input, unit).s : input;
    return tex(toTex(parse(src))) + (unit ? ` <span class="muted small">${unit}</span>` : '');
  } catch (e) {
    return '<span class="muted">—</span>';
  }
}
const code = (t) => `<code>${t.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code>`;

function legendHTML() {
  const rows = LEGEND.map(([title, items, note]) => `
    <tr class="legend-group"><th colspan="2" scope="colgroup">${title}</th></tr>
    ${items.map((alts) => `<tr><td>${alts.map(code).join(' <span class="muted">or</span> ')}</td><td>${readAs(alts[0])}</td></tr>`).join('')}
    ${note ? `<tr class="legend-note"><td colspan="2">${note}</td></tr>` : ''}`).join('');
  const units = UNIT_EXAMPLES.map(([t, u]) => `<tr><td>${code(t)} <span class="muted small">in a ${u} box</span></td><td>${readAs(t, u)}</td></tr>`).join('');
  return `<div class="table-wrap"><table class="legend-table">
    <thead><tr><th scope="col">You type</th><th scope="col">Read as</th></tr></thead>
    <tbody>${rows}
      <tr class="legend-group"><th colspan="2" scope="colgroup">Units (Physics number boxes)</th></tr>${units}
      <tr class="legend-note"><td colspan="2">The unit is optional, but if you type one it has to match the box. Other units (12 km/h in an m/s box) are not converted.</td></tr>
    </tbody></table></div>`;
}

// assembled at runtime so the address is not sitting in the page as plain text
const TIP_USER = ['aidan', 'marsden'].join('.');
const TIP_DOMAIN = ['marsdencentre', 'com'].join('.');
export const tipAddress = () => `${TIP_USER}@${TIP_DOMAIN}`;

export default async function support({ el }) {
  el.className = 'view';
  el.style.maxWidth = 'calc(62rem + 2 * var(--gutter))';
  const addr = tipAddress();
  render(el, html`
    <header class="page-head"><span class="eyebrow">Support</span><h1 class="page-title">Support this site</h1>
      <p class="page-lede">The Study Lab is free to use and has no ads or sign-up. If it helped you prepare for Midterm 2, you can send a tip by Interac e-Transfer. Tips are optional and do not unlock anything.</p></header>

    <section class="section support-grid">
      <div class="panel etransfer">
        <h2 class="card-title">Tip by Interac e-Transfer</h2>
        <div><span class="field-label">Send it to</span>
          <div class="addr"><output id="addr">${addr}</output><button class="btn secondary small" type="button" id="copy">${raw(ICON.copy)}<span>Copy address</span></button></div></div>
        <ol class="steps">
          <li>Open your bank's app or online banking.</li>
          <li>Choose <em>Interac e-Transfer</em> and add a new recipient with this email address.</li>
          <li>Enter any amount and send. If your bank asks for a message, a short note is welcome.</li>
        </ol>
        <p class="muted small" style="margin:0">This site never handles payments or bank details. The transfer happens entirely in your own bank.</p>
      </div>
      <aside class="panel about-me" id="about-me" aria-labelledby="about-me-title">
        <div class="about-me-head"><span class="monogram" aria-hidden="true">AM</span>
          <div><h2 class="card-title" id="about-me-title">About me</h2><span class="muted small">Queen's Engineering · First year</span></div></div>
        <p>Hi, I'm Aidan, a first-year engineering student at Queen's. I started this site while studying for my own midterms, because I wanted practice tests that look like the real thing and check your answers as you go, not just a folder of PDFs.</p>
        <p>It began with Calculus, now covers Physics too, and I'm adding more first-year courses as the term goes on.</p>
        <p>If it saved you some time, I'm glad.${FEEDBACK_ON ? html` If you spot a mistake or have an idea, <a href="/feedback">send me feedback</a>.` : ''}</p>
      </aside>
    </section>

    <section class="section measure">
      <div class="section-head"><h2 class="section-title">About the site</h2></div>
      <div class="stack">
        <p>Each course section is built from that course's notes, problem sets and the format of its past papers. The Study Lab is an unofficial study resource. It is not affiliated with or endorsed by Queen's University, and it is not a source of official course information. Check dates and rules with your course.</p>
        <p>The midterm answer keys were checked with a computer algebra system and re-solved independently. The practice problem answers were checked with a computer algebra system. The answer checker accepts any form that differs only by a constant, so for ∫ tan x sec²x dx both <code class="mono">tan²x/2 + C</code> and <code class="mono">sec²x/2 + C</code> are marked correct (they differ by ½, since sec²x = 1 + tan²x). Marks for working are always yours to award, using the marking scheme.</p>
      </div>
    </section>

    <section class="section measure" id="typing-answers">
      <div class="section-head"><h2 class="section-title">Typing answers</h2></div>
      <div class="stack">
        <p>Answer boxes read maths the way you would say it or paste it. Anything in the same row means the same thing. Capitals don't matter, and spaces are optional unless a note says otherwise.</p>
        ${raw(legendHTML())}
        <p><b>Symbol buttons.</b> When you click into an answer box, a row of buttons (√, ∛, x², xⁿ, π, eˣ, ln, |x|, a/b, sin, cos, tan, brackets, and ×10ⁿ in number boxes) appears under it. A button inserts at the cursor. If you have text selected, it wraps it: select <code>x+1</code> and press √ to get <code>sqrt(x+1)</code>.</p>
        <p><b>Check the preview.</b> The “Read as” line under each box shows how your answer was understood before you press Check. It also flags the two most common misreads, <code>e^2x</code> and <code>1/2x</code>.</p>
      </div>
    </section>

    <section class="section measure" id="your-data">
      <div class="section-head"><h2 class="section-title">Your data</h2></div>
      <p>Your attempts, marks and practice results are saved only in this browser, on this device. Nothing is uploaded: the only thing that leaves your browser is feedback you choose to send. Clearing your browser's site data deletes your progress, so download a backup if you want to keep it or move to another device.</p>
      ${store.storageWorks() ? '' : html`<div class="notice warn"><p>This browser is blocking storage right now, so progress will not survive closing the tab.</p></div>`}
      <div class="btn-row mt-m">
        <button class="btn secondary" type="button" id="backup">${raw(ICON.download)}<span>Download a backup</span></button>
        <label class="btn secondary" for="restore-file" style="cursor:pointer">Restore from a backup</label>
        <input type="file" id="restore-file" accept="application/json,.json" class="visually-hidden">
        <button class="btn danger" type="button" id="reset">Reset all progress</button>
      </div>
      <p class="muted small mt-s" id="data-msg" aria-live="polite"></p>
    </section>`);

  $('#copy', el).addEventListener('click', async () => {
    const ok = await copyText(addr);
    toast(ok ? 'Address copied' : 'Copy failed. Select the address and copy it manually.');
  });
  $('#backup', el).addEventListener('click', () => {
    const blob = new Blob([store.exportData()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `apsc171-study-lab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $('#restore-file', el).addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      store.importData(await file.text());
      $('#data-msg', el).textContent = 'Backup restored.';
      toast('Backup restored');
    } catch (err) {
      $('#data-msg', el).textContent = `That file could not be restored: ${err.message}`;
    }
    e.target.value = '';
  });
  const reset = $('#reset', el);
  reset.addEventListener('click', () => {
    if (reset.dataset.armed !== '1') {
      reset.dataset.armed = '1';
      reset.textContent = 'Click again to delete everything';
      setTimeout(() => { if (reset.isConnected) { reset.dataset.armed = ''; reset.textContent = 'Reset all progress'; } }, 5000);
      return;
    }
    store.resetAll();
    reset.dataset.armed = '';
    reset.textContent = 'Reset all progress';
    $('#data-msg', el).textContent = 'All progress was deleted from this browser.';
  });
  return { title: 'Support this site' };
}
