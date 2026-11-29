// Sharing: the native share sheet where the browser has one, otherwise copy the link.
import { copyText, toast } from './dom.js';

// The public address. Shared links always point here, even from a preview deploy.
export const SITE_URL = 'https://engineering-course-practice.netlify.app';

const DEFAULT_TEXT = 'Free APSC 171 practice: Midterm 2 papers with answer checking, cumulative practice finals, study guides, formula sheets and calculus labs.';

export function absoluteUrl(path = '/') {
  return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

export async function share({ path = '/', title = 'First Year Engineering Study Lab', text = DEFAULT_TEXT } = {}) {
  const url = absoluteUrl(path);
  const data = { title, text, url };
  if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
    try {
      await navigator.share(data);
      return 'shared';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelled';
      // Some desktop browsers expose share() but refuse it; fall back to copying.
    }
  }
  const ok = await copyText(url);
  toast(ok ? 'Link copied. Paste it in your group chat.' : `Copy this link: ${url}`);
  return ok ? 'copied' : 'failed';
}

// Wire every [data-share] button inside root. data-share-path, data-share-title and
// data-share-text override the defaults.
export function wireShareButtons(root = document) {
  root.querySelectorAll('[data-share]').forEach((btn) => {
    if (btn.dataset.shareWired) return;
    btn.dataset.shareWired = '1';
    btn.addEventListener('click', () => share({
      path: btn.dataset.sharePath || '/',
      title: btn.dataset.shareTitle || undefined,
      text: btn.dataset.shareText || undefined,
    }));
  });
}
