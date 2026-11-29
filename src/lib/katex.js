// KaTeX rendering helpers (self-hosted KaTeX in /assets/vendor/katex).
import { katex, renderMathInElement } from '/assets/vendor/katex/katex.bundle.min.mjs';

const OPTS = { throwOnError: false, strict: 'ignore', output: 'htmlAndMathml' };

// Render pandoc's <span class="math inline|display"> spans and any \( \) / \[ \] text.
export function renderMath(root) {
  if (!root) return;
  for (const el of root.querySelectorAll('span.math:not([data-k])')) {
    const tex = el.textContent;
    try {
      katex.render(tex, el, { ...OPTS, displayMode: el.classList.contains('display') });
    } catch (e) {
      el.textContent = tex;
    }
    el.setAttribute('data-k', '');
  }
  renderMathInElement(root, {
    ...OPTS,
    delimiters: [
      { left: '\\[', right: '\\]', display: true },
      { left: '\\(', right: '\\)', display: false },
    ],
    ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option', 'input'],
    ignoredClasses: ['katex', 'no-math'],
  });
  keepPunctuation(root);
}

// keep punctuation that follows inline maths on the same line ("t = 8." not "t = 8 / .")
function keepPunctuation(root) {
  const units = new Set();
  for (const k of root.querySelectorAll('.katex')) {
    if (k.closest('.katex-display')) continue;
    const p = k.parentElement;
    units.add(p && p.matches('span.math.inline') ? p : k);
  }
  for (const u of units) {
    const next = u.nextSibling;
    if (!next || next.nodeType !== 3 || u.parentElement?.classList.contains('nobr')) continue;
    const m = /^[.,;:!?)\]]+/.exec(next.nodeValue);
    if (!m) continue;
    const wrap = document.createElement('span');
    wrap.className = 'nobr';
    u.parentNode.insertBefore(wrap, u);
    wrap.appendChild(u);
    wrap.appendChild(document.createTextNode(m[0]));
    next.nodeValue = next.nodeValue.slice(m[0].length);
  }
}

export function tex(src, display = false) {
  try {
    return katex.renderToString(String(src), { ...OPTS, displayMode: display });
  } catch (e) {
    return String(src);
  }
}
