// Feedback: links into the feedback page and submission through Netlify Forms.
//
// Netlify finds the form at deploy time in public/__forms.html (a hidden copy of the
// fields below) and stores each submission in the project's Forms tab. The field names
// here must match that file exactly, or Netlify silently drops the submission.
import { html, raw, ICON } from './dom.js';

// Feedback is switched off while the site has no form service (GitHub Pages can't receive
// form posts). Set this to true, and give sendFeedback a working endpoint, to bring back
// every "Send feedback" and "Report a mistake" link and the /feedback form.
export const FEEDBACK_ON = false;

export const FORM_NAME = 'feedback';
export const FIELDS = ['topic', 'page', 'message', 'email', 'bot-field'];
export const MAX_MESSAGE = 3000;

export const TOPICS = [
  ['mistake', 'A mistake in a question or solution'],
  ['bug', 'Something isn’t working'],
  ['idea', 'A suggestion'],
  ['other', 'Something else'],
];

export function feedbackHref({ topic, about, from } = {}) {
  const q = new URLSearchParams();
  if (topic) q.set('topic', topic);
  if (about) q.set('about', about);
  if (from) q.set('from', from);
  const s = q.toString();
  return `/feedback${s ? `?${s}` : ''}`;
}

// A small "report a mistake" link for question and solution pages.
export function reportLink(about, label = 'Report a mistake') {
  if (!FEEDBACK_ON) return '';
  const href = feedbackHref({ topic: 'mistake', about, from: location.pathname });
  return html`<a class="report-link" href="${href}">${raw(ICON.flag)}<span>${label}</span></a>`;
}

// Netlify accepts the post on any path of the site; "/" is the documented one. The
// skeleton page is a fallback in case a rewrite ever answers "/" first.
const ENDPOINTS = ['/', '/__forms.html'];

export async function sendFeedback(values) {
  const body = new URLSearchParams({ 'form-name': FORM_NAME });
  for (const f of FIELDS) body.set(f, values[f] ?? '');
  let last = null;
  for (const url of ENDPOINTS) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'text/html' },
      body: body.toString(),
    });
    if (res.ok) return true;
    last = res.status;
    if (res.status !== 404 && res.status !== 405) break;
  }
  throw new Error(`the server answered ${last}`);
}
