// Small DOM and formatting helpers shared by every view.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

// Tagged template that escapes interpolated values unless they are marked raw().
const RAW = Symbol('raw');
export const raw = (s) => ({ [RAW]: true, s: String(s ?? '') });
export function html(strings, ...vals) {
  let out = strings[0];
  vals.forEach((v, i) => {
    if (Array.isArray(v)) out += v.map((x) => (x && x[RAW] ? x.s : esc(x))).join('');
    else if (v && v[RAW]) out += v.s;
    else if (v === false || v === null || v === undefined) out += '';
    else out += esc(v);
    out += strings[i + 1];
  });
  return raw(out);
}
export const render = (el, tpl) => { el.innerHTML = tpl && tpl[RAW] ? tpl.s : String(tpl ?? ''); return el; };

export function debounce(fn, ms) {
  let t;
  const d = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  d.flush = (...a) => { clearTimeout(t); fn(...a); };
  return d;
}

// ---------------------------------------------------------------- data loading
const jsonCache = new Map();
export async function fetchJSON(url) {
  if (jsonCache.has(url)) return jsonCache.get(url);
  const p = fetch(url, { headers: { Accept: 'application/json' } }).then((r) => {
    if (!r.ok) throw new Error(`${url} returned ${r.status}`);
    return r.json();
  });
  jsonCache.set(url, p);
  try {
    return await p;
  } catch (e) {
    jsonCache.delete(url);
    throw e;
  }
}

export const loadingState = (what = 'Loading') => html`<div class="loading" role="status">${what}…</div>`;
export function errorState(err, retryLabel = 'Try again') {
  return html`<div class="notice bad" role="alert"><p><strong>This page could not load.</strong> ${err && err.message ? err.message : ''}</p>
    <p>Check your connection, then <button class="btn small secondary" type="button" data-action="retry">${retryLabel}</button></p></div>`;
}

// ---------------------------------------------------------------- formatting
export const fmtNum = (x, d = 1) => (Number.isFinite(x) ? Number(x).toFixed(d).replace(/\.0+$/, (m) => (d ? m : '')) : '—');
export const fmtMarks = (x) => (x === null || x === undefined || !Number.isFinite(x) ? '—' : (Math.round(x * 2) / 2).toString());
export const pct = (got, max) => (max > 0 ? Math.round((100 * got) / max) : null);
export function fmtDuration(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
}
export function fmtClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
const DATE_FMT = new Intl.DateTimeFormat('en-CA', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
export const fmtDate = (t) => (t ? DATE_FMT.format(new Date(t)) : '');

// ---------------------------------------------------------------- toast
let toastTimer;
export function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    ta.remove();
    return ok;
  }
}

// ---------------------------------------------------------------- icons (16px, stroke)
const svg = (d, extra = '') => `<svg class="icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
export const ICON = {
  check: svg('<path d="m3.2 8.4 3 3 6.6-6.8"/>'),
  cross: svg('<path d="m4 4 8 8M12 4l-8 8"/>'),
  dash: svg('<path d="M4 8h8"/>'),
  alert: svg('<path d="M8 2.5 14 13H2Z"/><path d="M8 6.6v3M8 11.6v.1"/>'),
  flag: svg('<path d="M3.5 14V2.5M3.5 3h8l-1.6 3 1.6 3h-8"/>'),
  clock: svg('<circle cx="8" cy="8" r="6"/><path d="M8 4.6V8l2.3 1.5"/>'),
  download: svg('<path d="M8 2.5v8M4.8 7.4 8 10.6l3.2-3.2M3 13.5h10"/>'),
  copy: svg('<rect x="5.5" y="5.5" width="8" height="8" rx="1.2"/><path d="M10.5 5.5V3.7c0-.7-.5-1.2-1.2-1.2H3.7c-.7 0-1.2.5-1.2 1.2v5.6c0 .7.5 1.2 1.2 1.2h1.8"/>'),
  menu: svg('<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/>'),
  close: svg('<path d="m4 4 8 8M12 4l-8 8"/>'),
  arrowRight: svg('<path d="M3 8h10M9 4l4 4-4 4"/>'),
  arrowLeft: svg('<path d="M13 8H3M7 4 3 8l4 4"/>'),
  circle: svg('<circle cx="8" cy="8" r="5.5"/>'),
  pause: svg('<path d="M6 4v8M10 4v8"/>'),
  play: svg('<path d="M5 3.5v9l7-4.5Z"/>'),
  share: svg('<path d="M8 2.5v8M5.2 5.2 8 2.5l2.8 2.7"/><path d="M5.6 7.5H4.2c-.6 0-1.2.5-1.2 1.2v3.6c0 .7.6 1.2 1.2 1.2h7.6c.6 0 1.2-.5 1.2-1.2V8.7c0-.7-.6-1.2-1.2-1.2h-1.4"/>'),
};

export const statusLabel = {
  correct: 'Correct',
  'missing-c': 'Missing + C',
  incorrect: 'Not correct',
  invalid: 'Could not read',
  blank: 'Not answered',
  self: 'Mark it yourself',
};
export const statusIcon = { correct: ICON.check, 'missing-c': ICON.alert, incorrect: ICON.cross, invalid: ICON.alert, blank: ICON.dash, self: ICON.circle };
export const statusBadge = (st, text) => raw(`<span class="status ${esc(st)}">${statusIcon[st] || ''}<span>${esc(text ?? statusLabel[st] ?? st)}</span></span>`);
