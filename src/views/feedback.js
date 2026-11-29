// Feedback page: a short form that sends a message to the site owner through Netlify Forms.
import { $, html, raw, render } from '../lib/dom.js';
import { TOPICS, MAX_MESSAGE, sendFeedback, FEEDBACK_ON } from '../lib/feedback.js';

const MIN_MESSAGE = 5;

export default async function feedback({ el, query }) {
  el.className = 'view read';
  if (!FEEDBACK_ON) {
    render(el, html`
      <header class="page-head">
        <span class="eyebrow">Feedback</span>
        <h1 class="page-title">Feedback is paused</h1>
        <p class="page-lede">The feedback form is switched off for now. Everything else on the site works as usual.</p>
      </header>
      <div class="btn-row"><a class="btn" href="/calculus">Go to Calculus</a><a class="btn secondary" href="/physics">Go to Physics</a></div>`);
    return { title: 'Feedback', description: 'The feedback form is paused.' };
  }
  const topicKey = query.get('topic');
  const about = (query.get('about') || '').slice(0, 160);
  const from = query.get('from') || '';
  const fromPath = /^\/[\w\-/]*$/.test(from) && from !== '/feedback' ? from : '';
  const pageValue = [about, fromPath ? `(${fromPath})` : ''].filter(Boolean).join(' ');

  const formHTML = () => html`
    <form class="fb-form panel panel-pad" id="fb-form" novalidate>
      <fieldset class="fb-field">
        <legend class="field-label">What is it about?</legend>
        <div class="choice-group">${TOPICS.map(([k, label]) => html`<label><input type="radio" name="topic" value="${label}" ${k === topicKey ? raw('checked') : ''}> <span>${label}</span></label>`)}</div>
      </fieldset>
      <div class="fb-field">
        <label class="field-label" for="fb-page">Which page or question? <span class="muted">(optional)</span></label>
        <input class="text-input" id="fb-page" name="page" type="text" maxlength="240" value="${pageValue}" placeholder="For example: Practice Midterm 3, question 4">
      </div>
      <div class="fb-field">
        <label class="field-label" for="fb-message">Your feedback</label>
        <textarea class="text-input" id="fb-message" name="message" rows="7" maxlength="${MAX_MESSAGE}" required aria-describedby="fb-message-help"></textarea>
        <div class="fb-help" id="fb-message-help"><span id="fb-error" class="fb-error" hidden></span><span class="fb-count" id="fb-count">0 / ${MAX_MESSAGE}</span></div>
      </div>
      <div class="fb-field">
        <label class="field-label" for="fb-email">Email <span class="muted">(optional, only if you want a reply)</span></label>
        <input class="text-input" id="fb-email" name="email" type="email" maxlength="200" autocomplete="email" aria-describedby="fb-email-error">
        <div class="fb-help"><span id="fb-email-error" class="fb-error" hidden></span></div>
      </div>
      <div class="fb-hp" aria-hidden="true"><label>Leave this empty <input type="text" name="bot-field" tabindex="-1" autocomplete="off"></label></div>
      <div class="btn-row"><button class="btn" type="submit" id="fb-send">Send feedback</button></div>
      <div id="fb-status" class="mt-s" role="status" aria-live="polite"></div>
    </form>
    <p class="muted small mt-m">Your message goes to the person who runs this site through Netlify, the site's host. It isn't shown publicly. Leave the email empty to stay anonymous, and please don't include anything private.</p>`;

  const sentHTML = () => html`
    <div class="fb-sent panel panel-pad" tabindex="-1" id="fb-sent">
      <h2 class="section-title">Thanks, your feedback was sent.</h2>
      <p>It went straight to the person who runs this site. If you left an email, you may get a reply.</p>
      <div class="btn-row mt-m"><button class="btn secondary" type="button" id="fb-again">Send more feedback</button>
        ${fromPath ? html`<a class="btn quiet" href="${fromPath}">Back to ${about || 'where you were'}</a>` : html`<a class="btn quiet" href="/calculus">Back to the course overview</a>`}</div>
    </div>`;

  const showForm = () => {
    render($('#fb-body', el), formHTML());
    wire();
  };

  function wire() {
    const form = $('#fb-form', el);
    const msg = $('#fb-message', el);
    const email = $('#fb-email', el);
    const count = $('#fb-count', el);
    const err = $('#fb-error', el);
    const emailErr = $('#fb-email-error', el);
    const send = $('#fb-send', el);
    const status = $('#fb-status', el);
    const setError = (input, box, text) => {
      box.textContent = text || '';
      box.hidden = !text;
      if (text) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    };
    msg.addEventListener('input', () => {
      count.textContent = `${msg.value.length} / ${MAX_MESSAGE}`;
      if (msg.value.trim().length >= MIN_MESSAGE) setError(msg, err, '');
    });
    email.addEventListener('input', () => { if (email.checkValidity()) setError(email, emailErr, ''); });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (send.disabled) return;
      const text = msg.value.trim();
      let ok = true;
      if (text.length < MIN_MESSAGE) { setError(msg, err, 'Write a few words first.'); ok = false; }
      if (email.value.trim() && !email.checkValidity()) { setError(email, emailErr, 'That email address doesn’t look right.'); ok = false; }
      if (!ok) { (text.length < MIN_MESSAGE ? msg : email).focus(); return; }

      const values = {
        topic: form.querySelector('input[name="topic"]:checked')?.value || '',
        page: $('#fb-page', el).value.trim(),
        message: text,
        email: email.value.trim(),
        'bot-field': form.querySelector('input[name="bot-field"]').value,
      };
      if (values['bot-field']) { render($('#fb-body', el), sentHTML()); return; } // a bot filled the trap: drop it quietly
      send.disabled = true;
      send.textContent = 'Sending…';
      render(status, '');
      try {
        await sendFeedback(values);
        render($('#fb-body', el), sentHTML());
        const done = $('#fb-sent', el);
        done.focus();
        $('#fb-again', el).addEventListener('click', showForm);
      } catch (error) {
        send.disabled = false;
        send.textContent = 'Send feedback';
        render(status, html`<div class="notice bad"><p><strong>Your feedback couldn’t be sent</strong> (${error.message || 'network error'}). Your message is still here. Check your connection and try again in a minute.</p></div>`);
      }
    });
  }

  render(el, html`
    <header class="page-head">
      <span class="eyebrow">Feedback</span>
      <h1 class="page-title">Tell me what to fix or add</h1>
      <p class="page-lede">Found a mistake in a question, something that doesn't work, or have an idea for the site? Send it here. Reports of mistakes in questions are especially useful.</p>
    </header>
    <div id="fb-body"></div>`);
  showForm();
  return { title: 'Feedback', description: 'Send feedback about the APSC 171 Study Lab: report a mistake in a question or solution, a problem with the site, or suggest something new.' };
}
