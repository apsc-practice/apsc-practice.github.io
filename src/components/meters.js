// Horizontal strength meters (topic name, bar, percentage).
import { esc } from '../lib/dom.js';

// rows: [{ key, label, got, max, href? }]
export function meters(rows, { sort = true } = {}) {
  const list = rows.map((r) => ({ ...r, p: r.max > 0 ? r.got / r.max : null }));
  if (sort) list.sort((x, y) => (x.p ?? 2) - (y.p ?? 2));
  return `<div class="meter-list">${list.map((r) => {
    const cls = r.p === null ? 'none' : r.p < 0.6 ? 'low' : r.p < 0.75 ? 'mid' : '';
    const label = r.href ? `<a href="${esc(r.href)}">${esc(r.label)}</a>` : esc(r.label);
    const value = r.p === null ? '—' : `${Math.round(r.p * 100)}%`;
    const title = r.max ? `${esc(r.label)}: ${Math.round(r.got * 2) / 2} of ${r.max} marks` : `${esc(r.label)}: no marks yet`;
    return `<div class="meter ${cls}" title="${title}"><span>${label}</span>
      <div class="meter-track" role="meter" aria-label="${esc(r.label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${r.p === null ? 0 : Math.round(r.p * 100)}"><div class="meter-fill" style="width:${r.p === null ? 0 : (r.p * 100).toFixed(1)}%"></div></div>
      <span class="pct">${value}</span></div>`;
  }).join('')}</div>`;
}
