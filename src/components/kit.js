// Shared pieces for the Chem (APSC 131) and Rocks (APSC 151) study kits: element tiles,
// flashcards, match pairs, the two put-in-order games and the exam countdown.
// Each kit keeps its own look (tiles for chem, strata colours for rocks) on the site's
// components; marks live in the shared store so backups include them.
import { $, $$, esc } from '../lib/dom.js';
import * as store from '../lib/store.js';

export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const unitClass = (u) => (u === 2 ? ' u2' : u === 3 ? ' ux' : '');

// Periodic-table tile: small number top-left, symbol in the middle.
export function tile(z, sym, { u = 1, small = false, big = false } = {}) {
  return `<span class="tile${small ? ' sm' : ''}${big ? ' lg' : ''}${unitClass(u)}" aria-hidden="true"><span class="z">${esc(z)}</span><span class="s">${esc(sym)}</span></span>`;
}

// ---------------------------------------------------------------- countdown
// Counts down to the midterm; once that has passed, to the final date the student set.
// render({ phase: 'midterm' | 'final' | 'none' | 'done', d, h, m, s }) is called each second.
export function kitCountdown(kitId, midtermAt, render) {
  const pad = (n) => String(n).padStart(2, '0');
  function target() {
    if (Date.now() < midtermAt) return { phase: 'midterm', at: midtermAt };
    const iso = store.kit(kitId).examDate;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return { phase: 'none' };
    const [y, mo, d] = iso.split('-').map(Number);
    const at = new Date(y, mo - 1, d, 9, 0, 0).getTime();
    return at > Date.now() ? { phase: 'final', at, date: new Date(y, mo - 1, d) } : { phase: 'done', date: new Date(y, mo - 1, d) };
  }
  function tick() {
    const t = target();
    if (!t.at) { render({ ...t, d: '--', h: '--', m: '--', s: '--' }); return; }
    const sec = Math.max(0, Math.floor((t.at - Date.now()) / 1000));
    render({ ...t, d: pad(Math.floor(sec / 86400)), h: pad(Math.floor((sec % 86400) / 3600)), m: pad(Math.floor((sec % 3600) / 60)), s: pad(sec % 60) });
  }
  tick();
  const id = setInterval(tick, 1000);
  const off = store.subscribe(tick);
  return () => { clearInterval(id); off(); };
}
// The "set your final date" control under a countdown.
export function dateControl(kitId) {
  const iso = store.kit(kitId).examDate || '';
  return `<label class="kit-date" id="date"><span>Final exam date</span><input class="text-input" type="date" value="${esc(iso)}" data-kit-date="${esc(kitId)}" aria-label="Your final exam date"></label>`;
}
export function wireDate(root) {
  $$('[data-kit-date]', root).forEach((inp) => inp.addEventListener('change', () => store.setKitPref(inp.dataset.kitDate, 'examDate', inp.value)));
}

// ---------------------------------------------------------------- deck progress
export function deckStats(kitId, decks, cards) {
  const marks = store.kit(kitId).marks;
  return decks.map((d) => {
    const mine = cards.filter((c) => c.deck === d.id);
    return { ...d, total: mine.length, known: mine.filter((c) => marks[c.id] === 'k').length, review: mine.filter((c) => marks[c.id] === 'r').length };
  });
}
export function deckProgressHTML(stats, href, tileOf) {
  return `<div class="deck-grid${tileOf ? '' : ' plain'}">${stats.map((d) => `<a class="deck-row" href="${esc(href(d))}">
    ${tileOf ? tileOf(d) : ''}<span class="deck-name">${esc(d.name)}${d.badge ? ` <span class="kbadge">${esc(d.badge)}</span>` : ''}</span>
    <span class="deck-bar" role="meter" aria-label="${esc(d.name)}" aria-valuemin="0" aria-valuemax="${d.total}" aria-valuenow="${d.known}"><i style="width:${d.total ? (100 * d.known) / d.total : 0}%"></i></span>
    <span class="deck-num">${d.known}/${d.total}${d.review ? ` · <b>${d.review}</b> to review` : ''}</span></a>`).join('')}</div>`;
}

// ---------------------------------------------------------------- flashcards
// decks: [{ id, name, lec?, u?, badge? }]   cards: [{ id, deck, ref?, q, a }] (q and a are HTML)
// opts: kitId, tileOf(deck, small) -> html, listed (deck ids for the "Topic list only" chip),
//       start: { decks: [ids], shuffle }
export function flashcards(el, { kitId, decks, cards, tileOf = null, listed = null, start = {} }) {
  const DK = Object.fromEntries(decks.map((d) => [d.id, d]));
  const byId = Object.fromEntries(cards.map((c) => [c.id, c]));
  const marks = () => store.kit(kitId).marks;
  const st = { decks: new Set(start.decks || []), status: 'all', shuffle: !!start.shuffle, mode: 'cards', order: [], pos: 0, flipped: false };
  const count = (id) => cards.filter((c) => c.deck === id).length;
  const sw = (d) => (tileOf ? `<span class="sw">${esc(d.id)}</span>` : '');

  el.innerHTML = `
    <div class="fc-tools">
      <div class="kchips" data-chips aria-label="Decks">
        <button type="button" class="kchip all" data-deck="ALL">All decks <span class="n">${cards.length}</span></button>
        ${listed ? '<button type="button" class="kchip all" data-deck="LIST">Topic list only</button>' : ''}
        ${decks.map((d) => `<button type="button" class="kchip${unitClass(d.u)}" data-deck="${esc(d.id)}">${sw(d)}${esc(d.name)} <span class="n">${count(d.id)}</span>${d.badge ? ` <span class="kbadge">${esc(d.badge)}</span>` : ''}</button>`).join('')}
      </div>
      <div class="krow">
        <div class="seg" role="group" aria-label="Which cards">
          <button type="button" data-status="all">All</button><button type="button" data-status="new">Not yet known</button><button type="button" data-status="rev">Review list</button>
        </div>
        <button type="button" class="btn small secondary" data-act="shuffle">Shuffle</button>
        <div class="seg" role="group" aria-label="View"><button type="button" data-mode="cards">Cards</button><button type="button" data-mode="list">List</button></div>
        <button type="button" class="btn small quiet" data-act="reset">Reset marks</button>
      </div>
      <div class="kprogress"><span data-prog></span><span class="kbar"><i data-bar></i></span></div>
    </div>
    <div data-area="cards">
      <div class="fc-stage">
        <div class="fc" tabindex="0" role="button" aria-label="Flashcard. Press Space to flip.">
          <div class="face front"><div class="face-top"><span data-tile></span><div class="fc-meta" data-meta></div><span class="side">Question</span></div><div class="fq" data-q></div><div class="fc-hint">Click or press Space to see the answer</div></div>
          <div class="face back"><div class="face-top"><span data-tile></span><div class="fc-meta" data-meta></div><span class="side">Answer</span></div><div class="fa" data-a></div></div>
        </div>
      </div>
      <div class="fc-controls">
        <div class="grp"><button type="button" class="btn secondary" data-act="prev">← Prev</button><button type="button" class="btn" data-act="flip">Flip</button><button type="button" class="btn secondary" data-act="next">Next →</button></div>
        <div class="grp"><span data-status-dot></span><button type="button" class="btn again" data-act="again">Review again</button><button type="button" class="btn got" data-act="got">Got it</button></div>
      </div>
      <div class="krow between"><span class="kkeys" data-counter></span><span class="kkeys">Keys: Space flip · ← → move · 1 review again · 2 got it</span></div>
    </div>
    <div class="fc-list" data-area="list" hidden></div>
    <div class="kempty" data-area="empty" hidden>No cards match. Choose another deck or switch to All.</div>`;

  const q = (sel) => el.querySelector(sel);
  const fc = q('.fc');
  const dot = (m) => (m === 'k' ? '<span class="status-dot k">known</span>' : m === 'r' ? '<span class="status-dot r">review</span>' : '');
  const filtered = () => cards.filter((c) => (st.decks.size === 0 || st.decks.has(c.deck))
    && (st.status === 'all' || (st.status === 'new' && marks()[c.id] !== 'k') || (st.status === 'rev' && marks()[c.id] === 'r')));
  function rebuild(keepId) {
    const list = filtered().map((c) => c.id);
    st.order = st.shuffle ? shuffle(list) : list;
    const k = keepId ? st.order.indexOf(keepId) : -1;
    st.pos = k >= 0 ? k : 0;
    st.flipped = false;
    render();
  }
  const current = () => byId[st.order[st.pos]];
  const press = (node, on) => node.setAttribute('aria-pressed', on ? 'true' : 'false');
  function render() {
    $$('[data-deck]', el).forEach((b) => {
      const id = b.dataset.deck;
      press(b, id === 'ALL' ? st.decks.size === 0 : id === 'LIST' ? listed && st.decks.size === listed.length && listed.every((x) => st.decks.has(x)) : st.decks.has(id));
    });
    $$('[data-status]', el).forEach((b) => press(b, st.status === b.dataset.status));
    $$('[data-mode]', el).forEach((b) => press(b, st.mode === b.dataset.mode));
    press(q('[data-act="shuffle"]'), st.shuffle);
    const pool = cards.filter((c) => st.decks.size === 0 || st.decks.has(c.deck));
    const known = pool.filter((c) => marks()[c.id] === 'k').length;
    const rev = pool.filter((c) => marks()[c.id] === 'r').length;
    q('[data-prog]').textContent = `${known} of ${pool.length} known · ${rev} to review`;
    q('[data-bar]').style.width = `${pool.length ? (100 * known) / pool.length : 0}%`;
    const empty = st.order.length === 0;
    q('[data-area="empty"]').hidden = !empty;
    q('[data-area="cards"]').hidden = empty || st.mode !== 'cards';
    q('[data-area="list"]').hidden = empty || st.mode !== 'list';
    if (empty) return;
    if (st.mode === 'list') {
      q('[data-area="list"]').innerHTML = st.order.map((id) => {
        const c = byId[id];
        return `<article class="li">${tileOf ? tileOf(DK[c.deck], true) : `<span class="li-deck">${esc(DK[c.deck].short || DK[c.deck].name)}</span>`}<div class="q">${c.q}${c.ref ? `<span class="kkeys"> · ${esc(c.ref)}</span>` : ''} ${dot(marks()[c.id])}</div><div class="a">${c.a}</div></article>`;
      }).join('');
      return;
    }
    const c = current();
    const d = DK[c.deck];
    $$('[data-tile]', el).forEach((n) => { n.innerHTML = tileOf ? tileOf(d, true) : ''; });
    $$('[data-meta]', el).forEach((n) => { n.innerHTML = esc(d.name) + (c.ref ? `<br>${esc(c.ref)}` : ''); });
    q('[data-q]').innerHTML = c.q;
    q('[data-a]').innerHTML = c.a;
    fc.classList.toggle('flipped', st.flipped);
    q('[data-counter]').textContent = `Card ${st.pos + 1} of ${st.order.length}`;
    q('[data-status-dot]').innerHTML = dot(marks()[c.id]);
  }
  function go(delta) {
    if (!st.order.length) return;
    st.pos = (st.pos + delta + st.order.length) % st.order.length;
    st.flipped = false;
    render();
  }
  function flip() { st.flipped = !st.flipped; fc.classList.toggle('flipped', st.flipped); }
  function mark(v) {
    const c = current();
    if (!c) return;
    store.setKitMark(kitId, c.id, v);
    // the card may drop out of the current status filter
    if ((st.status === 'new' && v === 'k') || (st.status === 'rev' && v !== 'r')) {
      const nextId = st.order[st.pos + 1] || st.order[0];
      rebuild(nextId === c.id ? null : nextId);
    } else go(1);
  }
  let armed = null;
  el.addEventListener('click', (e) => {
    const deck = e.target.closest('[data-deck]');
    if (deck) {
      const id = deck.dataset.deck;
      if (id === 'ALL') st.decks.clear();
      else if (id === 'LIST') st.decks = new Set(listed);
      else if (st.decks.has(id)) st.decks.delete(id); else st.decks.add(id);
      rebuild();
      return;
    }
    const s = e.target.closest('[data-status]');
    if (s) { st.status = s.dataset.status; rebuild(); return; }
    const m = e.target.closest('[data-mode]');
    if (m) { st.mode = m.dataset.mode; render(); return; }
    if (e.target.closest('.fc')) { flip(); return; }
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'shuffle') { st.shuffle = !st.shuffle; rebuild(); }
    else if (act === 'prev') go(-1);
    else if (act === 'next') go(1);
    else if (act === 'flip') flip();
    else if (act === 'again') mark('r');
    else if (act === 'got') mark('k');
    else if (act === 'reset') {
      const b = q('[data-act="reset"]');
      if (!armed) { b.textContent = 'Click again to clear all marks'; armed = setTimeout(() => { armed = null; b.textContent = 'Reset marks'; }, 3500); return; }
      clearTimeout(armed); armed = null; b.textContent = 'Reset marks';
      store.clearKitMarks(kitId);
      rebuild();
    }
  });
  const onKey = (e) => {
    if (st.mode !== 'cards' || !st.order.length || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
    if (e.key === ' ' || e.key === 'Enter') { if ((tag === 'button' || tag === 'a') && e.target !== fc) return; e.preventDefault(); flip(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === '1') mark('r');
    else if (e.key === '2') mark('k');
  };
  document.addEventListener('keydown', onKey);
  rebuild();
  return () => { document.removeEventListener('keydown', onKey); clearTimeout(armed); };
}

// ---------------------------------------------------------------- match pairs
// sets: [{ id, name, lec?, u?, badge?, pairs: [[term, match], ...] }]
// picker: 'chips' (chem) or 'select' (rocks: a dropdown plus "Random set"); round: pairs dealt at once
export function matchPairs(el, { sets, picker = 'chips', round = 6, all = true, swatch = false }) {
  const SD = Object.fromEntries(sets.map((s) => [s.id, s]));
  const lecLabel = (s) => (s.lec && /\d/.test(s.lec) ? `L${s.lec}` : s.lec || '');
  const ms = { set: sets[0].id, deck: [], pos: 0, round: [], sel: null, done: 0, misses: 0, cleared: 0, totalMisses: 0, t0: 0, busy: false };
  const pairsOf = (s) => s.pairs.map((p, i) => ({ id: `${s.id}-${i}`, s: s.id, t: p[0], d: p[1] }));
  const setPairs = (id) => (id === 'ALL' ? sets.flatMap(pairsOf) : pairsOf(SD[id]));

  el.innerHTML = `
    ${picker === 'select'
    ? `<div class="krow"><label class="kkeys" for="mm-sel">Set</label><select class="select" id="mm-sel">${all ? '<option value="ALL">All sets, shuffled</option>' : ''}${sets.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select>
        <button type="button" class="btn small secondary" data-mm="restart">Reshuffle</button><button type="button" class="btn small secondary" data-mm="random">Random set</button></div>`
    : '<div class="kchips" data-mm-chips aria-label="Match sets"></div>'}
    <div class="mm-status"><span class="mm-title" data-mm-title></span><span class="kprogress"><span data-mm-prog></span><span class="kbar"><i data-mm-bar></i></span></span></div>
    <p class="kkeys">Tap an item on one side, then its partner on the other.</p>
    <div class="mm-board"><div class="mm-col"><div class="mm-col-head">Term</div><div class="mm-col" data-mm-left></div></div><div class="mm-col"><div class="mm-col-head">Match</div><div class="mm-col" data-mm-right></div></div></div>
    <div class="mm-done" data-mm-done hidden><p data-mm-summary></p><div class="krow"><button type="button" class="btn" data-mm="next">Next round</button>${picker === 'select' ? '' : '<button type="button" class="btn secondary" data-mm="restart">Restart this set</button>'}</div></div>
    <p class="kkeys" data-mm-live aria-live="polite"></p>`;
  const q = (sel) => el.querySelector(sel);

  function chips() {
    if (picker === 'select') { q('#mm-sel').value = ms.set; return; }
    q('[data-mm-chips]').innerHTML = (all ? `<button type="button" class="kchip all" data-set="ALL" aria-pressed="${ms.set === 'ALL'}">All topics, shuffled</button>` : '')
      + sets.map((s) => `<button type="button" class="kchip${unitClass(s.u)}" data-set="${esc(s.id)}" aria-pressed="${ms.set === s.id}">${swatch ? `<span class="sw">${esc(s.id)}</span>` : ''}${esc(s.name)}${lecLabel(s) && /\d/.test(s.lec) ? ` <span class="n">${esc(lecLabel(s))}</span>` : ''}${s.badge ? ` <span class="kbadge">${esc(s.badge)}</span>` : ''}</button>`).join('');
  }
  function startSet(id) {
    ms.set = id; ms.deck = shuffle(setPairs(id)); ms.pos = 0; ms.cleared = 0; ms.totalMisses = 0;
    chips(); nextRound();
  }
  function nextRound() {
    if (ms.pos >= ms.deck.length) { ms.deck = shuffle(ms.deck); ms.pos = 0; ms.cleared = 0; ms.totalMisses = 0; }
    const rnd = [], later = [], ts = new Set(), ds = new Set();
    while (ms.pos < ms.deck.length && rnd.length < round) {
      const p = ms.deck[ms.pos++];
      if (ts.has(p.t) || ds.has(p.d)) { later.push(p); continue; }
      ts.add(p.t); ds.add(p.d); rnd.push(p);
    }
    ms.deck.splice(ms.pos, 0, ...later);
    Object.assign(ms, { round: rnd, sel: null, done: 0, misses: 0, t0: Date.now(), busy: false });
    const tag = (p) => (ms.set === 'ALL' && SD[p.s].lec ? `<span class="mm-tag">${esc(lecLabel(SD[p.s]))}</span>` : '');
    q('[data-mm-left]').innerHTML = shuffle(rnd.slice()).map((p) => `<button type="button" class="mm-item term" data-side="t" data-id="${p.id}" aria-pressed="false">${tag(p)}<span>${esc(p.t)}</span></button>`).join('');
    q('[data-mm-right]').innerHTML = shuffle(rnd.slice()).map((p) => `<button type="button" class="mm-item" data-side="d" data-id="${p.id}" aria-pressed="false"><span>${esc(p.d)}</span></button>`).join('');
    q('[data-mm-done]').hidden = true;
    q('[data-mm-live]').textContent = '';
    status();
  }
  function status() {
    const s = ms.set === 'ALL' ? { name: picker === 'select' ? 'All sets, shuffled' : 'All topics, shuffled', lec: '' } : SD[ms.set];
    q('[data-mm-title]').textContent = s.name + (s.lec && /\d/.test(s.lec) ? ` · L${s.lec}` : '');
    const total = ms.deck.length;
    q('[data-mm-prog]').textContent = `${ms.cleared} of ${total} pairs matched · ${ms.totalMisses} ${ms.totalMisses === 1 ? 'miss' : 'misses'}`;
    q('[data-mm-bar]').style.width = `${total ? (100 * ms.cleared) / total : 0}%`;
  }
  function finishRound() {
    const secs = Math.round((Date.now() - ms.t0) / 1000);
    const time = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    const last = ms.pos >= ms.deck.length;
    q('[data-mm-summary]').textContent = `${last ? 'Set complete. ' : 'Round cleared. '}${ms.round.length} pairs, ${ms.misses} ${ms.misses === 1 ? 'miss' : 'misses'}, ${time}.${last ? ` Total misses for the set: ${ms.totalMisses}.` : ''}`;
    q('[data-mm="next"]').textContent = last ? 'Play the set again' : 'Next round';
    q('[data-mm-done]').hidden = false;
  }
  el.addEventListener('change', (e) => { if (e.target.id === 'mm-sel') startSet(e.target.value); });
  el.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-set]');
    if (chip) { startSet(chip.dataset.set); return; }
    const act = e.target.closest('[data-mm]')?.dataset.mm;
    if (act === 'next') { nextRound(); return; }
    if (act === 'restart') { startSet(ms.set); return; }
    if (act === 'random') { let r; do { r = sets[Math.floor(Math.random() * sets.length)].id; } while (sets.length > 1 && r === ms.set); startSet(r); return; }
    const b = e.target.closest('button.mm-item');
    if (!b || b.disabled || ms.busy) return;
    const side = b.dataset.side, id = b.dataset.id;
    if (ms.sel && ms.sel.el === b) { b.setAttribute('aria-pressed', 'false'); ms.sel = null; return; }
    if (!ms.sel || ms.sel.side === side) {
      if (ms.sel) ms.sel.el.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-pressed', 'true'); ms.sel = { side, id, el: b }; return;
    }
    const a = ms.sel.el; ms.sel = null;
    a.setAttribute('aria-pressed', 'false');
    if (a.dataset.id === id) {
      [a, b].forEach((x) => { x.classList.add('ok'); x.disabled = true; });
      ms.done++; ms.cleared++;
      q('[data-mm-live]').textContent = 'Matched.';
      status();
      if (ms.done === ms.round.length) finishRound();
    } else {
      ms.misses++; ms.totalMisses++; ms.busy = true;
      [a, b].forEach((x) => x.classList.add('bad'));
      q('[data-mm-live]').textContent = 'Not a match.';
      status();
      setTimeout(() => { [a, b].forEach((x) => x.classList.remove('bad')); ms.busy = false; }, 650);
    }
  });
  startSet(sets[0].id);
}

// ---------------------------------------------------------------- put in order: place every piece, then check (chem)
// seqs: [{ s: set id, title, hint, steps, key?, note? }]   sets: [{ id, name, lec, u, badge? }]
export function orderPlace(el, { seqs, sets }) {
  const SD = Object.fromEntries(sets.map((s) => [s.id, s]));
  const seqSets = sets.filter((s) => seqs.some((x) => x.s === s.id));
  const so = { set: seqSets[0].id, deck: [], pos: 0, seq: null, order: [], pool: [], checked: false, done: 0, right: 0, total: 0, last: null };
  const deckOf = (id) => (id === 'ALL' ? seqs.slice() : seqs.filter((x) => x.s === id));
  el.innerHTML = `
    <div class="kchips" data-so-chips aria-label="Sequence sets"></div>
    <div class="mm-status"><span class="mm-title" data-so-title></span><span class="kprogress"><span data-so-prog></span><span class="kbar"><i data-so-bar></i></span></span></div>
    <p class="so-hint" data-so-hint></p>
    <div class="so-board"><div class="mm-col"><div class="mm-col-head">Your order</div><ol class="so-answer" data-so-answer></ol></div><div class="mm-col so-poolcol"><div class="mm-col-head">Pieces</div><div class="mm-col" data-so-pool></div></div></div>
    <div class="krow"><button type="button" class="btn" data-so="check" disabled>Check order</button><button type="button" class="btn secondary" data-so="clear">Clear</button></div>
    <details class="so-key" data-so-key hidden><summary>Answer key for this ranking</summary><ol data-so-key-list></ol></details>
    <div class="mm-done" data-so-result hidden><p data-so-score></p><ol class="so-correct" data-so-correct></ol><p class="so-note" data-so-note></p>
      <div class="krow"><button type="button" class="btn" data-so="next">Next sequence</button><button type="button" class="btn secondary" data-so="retry">Try again</button></div></div>`;
  const q = (sel) => el.querySelector(sel);
  function chips() {
    q('[data-so-chips]').innerHTML = `<button type="button" class="kchip all" data-soset="ALL" aria-pressed="${so.set === 'ALL'}">All topics, shuffled</button>`
      + seqSets.map((s) => `<button type="button" class="kchip${unitClass(s.u)}" data-soset="${esc(s.id)}" aria-pressed="${so.set === s.id}"><span class="sw">${esc(s.id)}</span>${esc(s.name)} <span class="n">${seqs.filter((x) => x.s === s.id).length}</span>${s.badge ? ` <span class="kbadge">${esc(s.badge)}</span>` : ''}</button>`).join('');
  }
  function start(id) { Object.assign(so, { set: id, deck: shuffle(deckOf(id)), pos: 0, done: 0, right: 0, total: 0 }); chips(); next(); }
  function next() {
    if (so.pos >= so.deck.length) Object.assign(so, { deck: shuffle(so.deck), pos: 0, done: 0, right: 0, total: 0 });
    so.seq = so.deck[so.pos++];
    so.order = []; so.checked = false;
    const pool = so.seq.steps.map((_, i) => i);
    do { shuffle(pool); } while (pool.length > 2 && pool.every((v, i) => v === i));
    so.pool = pool;
    const s = SD[so.seq.s];
    q('[data-so-title]').textContent = so.seq.title;
    q('[data-so-hint]').innerHTML = `Order: <b>${esc(so.seq.hint)}</b>${so.set === 'ALL' ? ` · ${esc(s.name)}${/\d/.test(s.lec) ? ` (L${esc(s.lec)})` : ''}` : ''}`;
    q('[data-so-result]').hidden = true;
    const keyBox = q('[data-so-key]');
    if (so.seq.key) {
      q('[data-so-key-list]').innerHTML = so.seq.steps.map((t, i) => `<li>${esc(t)} <span class="v">· ${esc(so.seq.key[i])}</span></li>`).join('');
      keyBox.open = false; keyBox.hidden = false;
    } else keyBox.hidden = true;
    render();
  }
  function render() {
    const n = so.seq.steps.length;
    q('[data-so-answer]').innerHTML = Array.from({ length: n }, (_, k) => {
      const i = so.order[k];
      return `<li>${i === undefined ? '<div class="so-slot" aria-hidden="true"></div>' : `<button type="button" class="mm-item" data-placed="${i}" aria-label="Remove from position ${k + 1}"><span>${esc(so.seq.steps[i])}</span></button>`}</li>`;
    }).join('');
    q('[data-so-pool]').innerHTML = so.pool.filter((i) => !so.order.includes(i)).map((i) => `<button type="button" class="mm-item" data-piece="${i}"><span>${esc(so.seq.steps[i])}</span></button>`).join('');
    q('[data-so="check"]').disabled = so.order.length !== n || so.checked;
    const total = so.deck.length;
    q('[data-so-prog]').textContent = `${so.done} of ${total} sequences · ${so.right} of ${so.total} positions right`;
    q('[data-so-bar]').style.width = `${total ? (100 * so.done) / total : 0}%`;
  }
  el.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-soset]');
    if (chip) { start(chip.dataset.soset); return; }
    const piece = e.target.closest('[data-piece]');
    if (piece && !so.checked) { so.order.push(Number(piece.dataset.piece)); render(); return; }
    const placed = e.target.closest('[data-placed]');
    if (placed && !so.checked) { so.order = so.order.filter((i) => i !== Number(placed.dataset.placed)); render(); return; }
    const act = e.target.closest('[data-so]')?.dataset.so;
    if (act === 'clear' && !so.checked) { so.order = []; render(); }
    else if (act === 'next') next();
    else if (act === 'retry' && so.checked) { so.pos--; so.done--; so.right -= so.last.right; so.total -= so.last.n; next(); }
    else if (act === 'check' && !so.checked) {
      so.checked = true;
      const n = so.seq.steps.length;
      const right = so.order.filter((i, k) => i === k).length;
      so.done++; so.right += right; so.total += n; so.last = { right, n };
      render();
      $$('[data-placed]', el).forEach((b, k) => { b.classList.add(Number(b.dataset.placed) === k ? 'ok' : 'bad'); b.disabled = true; });
      q('[data-so-score]').textContent = `${right === n ? `All ${n} in the right place.` : `${right} of ${n} in the right place.`} Correct order:`;
      q('[data-so-correct]').innerHTML = so.seq.steps.map((t, i) => `<li>${esc(t)}${so.seq.key ? ` <span class="v">· ${esc(so.seq.key[i])}</span>` : ''}</li>`).join('');
      q('[data-so-note]').textContent = so.seq.note || '';
      q('[data-so-note]').hidden = !so.seq.note;
      q('[data-so-result]').hidden = false;
    }
  });
  start(seqSets[0].id);
}

// ---------------------------------------------------------------- put in order: tap the next item (rocks)
// seqs: [[title, [items in order]], ...]
export function orderTap(el, { seqs }) {
  el.innerHTML = `
    <div class="krow"><label class="kkeys" for="seq-sel">Sequence</label><select class="select" id="seq-sel">${seqs.map((s, i) => `<option value="${i}">${esc(s[0])}</option>`).join('')}</select>
      <button type="button" class="btn small secondary" data-seq="restart">Restart</button><button type="button" class="btn small secondary" data-seq="random">Random sequence</button></div>
    <p class="kkeys" data-seq-prompt></p>
    <div class="seq-answer" data-seq-answer aria-live="polite"></div>
    <div class="seq-pool" data-seq-pool></div>
    <p class="kmsg" data-seq-msg></p>`;
  const q = (sel) => el.querySelector(sel);
  const sel = q('#seq-sel');
  let next = 0, miss = 0;
  function start() {
    const s = seqs[+sel.value][1];
    next = 0; miss = 0;
    q('[data-seq-answer]').innerHTML = '';
    q('[data-seq-msg]').textContent = ''; q('[data-seq-msg]').className = 'kmsg';
    let order = shuffle(s.slice());
    if (order.join() === s.join()) order = order.reverse();
    q('[data-seq-pool]').innerHTML = order.map((t) => `<button type="button" class="pick">${esc(t)}</button>`).join('');
    q('[data-seq-prompt]').textContent = `Tap the items in order: ${seqs[+sel.value][0]}.`;
  }
  sel.addEventListener('change', start);
  el.addEventListener('click', (e) => {
    const act = e.target.closest('[data-seq]')?.dataset.seq;
    if (act === 'restart') { start(); return; }
    if (act === 'random') { let r; do { r = Math.floor(Math.random() * seqs.length); } while (seqs.length > 1 && r === +sel.value); sel.value = r; start(); return; }
    const b = e.target.closest('.pick');
    if (!b) return;
    const s = seqs[+sel.value][1];
    const msg = q('[data-seq-msg]');
    if (b.textContent === s[next]) {
      const sp = document.createElement('span'); sp.textContent = b.textContent; q('[data-seq-answer]').appendChild(sp); b.remove(); next++;
      msg.textContent = '';
      if (next === s.length) { msg.className = 'kmsg ok'; msg.textContent = miss ? `Done, with ${miss} wrong tap${miss > 1 ? 's' : ''}. Restart until you get zero.` : 'Perfect run. Try a random sequence.'; }
    } else {
      miss++; b.classList.add('wrong');
      msg.className = 'kmsg'; msg.textContent = `Not next. Position ${next + 1} comes before that one.`;
      setTimeout(() => b.classList.remove('wrong'), 450);
    }
  });
  start();
}

// Sub-navigation shown at the top of every kit page.
export function kitTabs(tabs, current) {
  return `<nav class="final-tabs kit-tabs" aria-label="Kit sections">${tabs.map((t) => `<a href="${esc(t.href)}"${t.key === current ? ' aria-current="page"' : ''}>${esc(t.label)}</a>`).join('')}</nav>`;
}
export { $ };
