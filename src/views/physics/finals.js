// Physics practice finals A–E (and their answer keys) as a list page; each paper opens in
// the exam engine under /physics/final/finals/[a-e].
import { html, render, fmtDate } from '../../lib/dom.js';
import { FINALS } from '../../data/physics-catalog.js';
import { scopeFinal, finalTabs, examProgress } from '../../components/physics-bits.js';

export default async function physicsFinals({ el, route }) {
  el.className = 'view track-final';
  el.style.maxWidth = 'calc(68rem + 2 * var(--gutter))';
  const keys = route.doc === 'keys';
  const papers = FINALS.filter((p) => p.kind === 'final');
  const prog = Object.fromEntries(papers.map((p) => [p.id, examProgress(p.id)]));
  const next = papers.find((p) => !prog[p.id].written);
  render(el, html`
    ${scopeFinal()}
    <header class="page-head" style="margin-bottom:18px"><h1 class="page-title">${keys ? 'Answer keys' : 'Practice finals A to E'}</h1>
      <p class="page-lede">${keys
        ? 'Full working for every part: the principle named first, the equations, numbers with units, a verification step, the marking scheme and the trap each question sets. Open a key after you have written the paper; the same solutions appear question by question on your results page.'
        : 'Five original 3-hour papers in the recent format: 10 multiple choice (1 mark each) and 6 long answers (4 marks each), 34 marks. Each has at least two rotation questions and one equilibrium question, like the F21, F22 and most recent papers. A, B and C are at exam level; D and E are harder but use only course material. Write timed with the formula sheet open; final answers are checked automatically and you mark each part’s working against the scheme afterwards.'}</p></header>
    ${finalTabs(keys ? '/physics/final/keys' : '/physics/final/finals')}
    <div class="mid-group">
      <div class="mid-group-head"><h3 class="mid-group-title">Exam level</h3><span class="muted small">A–C · real paper difficulty</span></div>
      <ul class="mid-list">${papers.filter((p) => p.level === 'standard').map((p) => item(p, prog[p.id], keys, next && next.id === p.id))}</ul>
    </div>
    <div class="mid-group" style="margin-top:22px">
      <div class="mid-group-head"><h3 class="mid-group-title challenge">Harder</h3><span class="muted small">D–E · more principles per question, same course material</span></div>
      <ul class="mid-list">${papers.filter((p) => p.level === 'challenge').map((p) => item(p, prog[p.id], keys, next && next.id === p.id))}</ul>
    </div>
    <p class="small muted" style="margin-top:16px">${keys ? 'Keys show every answer. If you have not written a paper yet, start it from the Practice finals tab instead.' : 'Pace: 25 minutes for the multiple choice, 20 minutes per long answer, 20 minutes spare. Recognisable questions first.'}</p>`);
  return { title: keys ? 'Answer keys' : 'Practice finals' };
}

function item(p, pr, keys, isNext) {
  const letter = p.id[2].toUpperCase();
  let status;
  if (pr.written) status = html`<div class="mid-score"><span class="mono">${pr.got}/${pr.max}</span><span class="pct">${pr.p}%</span></div><div class="mid-bar" aria-hidden="true"><span style="width:${pr.p}%"></span></div><div class="mid-note">Marked ${fmtDate(pr.attempt.submittedAt)}</div>`;
  else if (pr.live) status = html`<div class="mid-state live">In progress</div>`;
  else status = html`<div class="mid-state">Not started</div>`;
  return html`<li class="mid-item${isNext && !keys ? ' next' : ''}">
    <div class="mid-main">
      <div class="mid-title-row"><a class="mid-title" href="${keys ? p.key : p.path}">${p.title}${keys ? ' — solutions' : ''}</a>${isNext && !keys ? html`<span class="tag next">Next up</span>` : ''}${p.level === 'challenge' ? html`<span class="tag challenge">Harder</span>` : ''}</div>
      <div class="mid-meta"><span>${p.basis}</span><span>${p.questions} questions</span><span>${p.marks} marks</span><span>3 hours</span></div>
      <div class="mid-links">${keys ? html`<a href="${p.path}">Back to the paper</a>` : html`<a href="${p.key}">Solution key</a>`}${pr.attempt ? html`<a href="${p.path}/results/${pr.attempt.id}">Last results</a>` : ''}</div>
    </div>
    <div class="mid-status">${status}</div>
    <div class="mid-action">${keys ? html`<a class="btn small secondary" href="${p.key}">Open key ${letter}</a>` : pr.live ? html`<a class="btn small" href="${p.path}/attempt/${pr.live.id}">Continue</a>` : html`<a class="btn small ${isNext ? '' : 'secondary'}" href="${p.path}">${pr.written ? 'Retake' : 'Start'}</a>`}</div>
  </li>`;
}
