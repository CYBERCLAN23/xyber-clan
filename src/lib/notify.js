import { EMAIL } from '../pages/flows/data';

/**
 * Sends a finished form straight to the team's inbox, automatically.
 *
 * Default: FormSubmit (https://formsubmit.co), which needs no account or key. The
 * first request from the live site sends a one-time "Activate Form" email to
 * EMAIL; once that link is clicked, every request arrives by email on its own.
 * Optional: with VITE_WEB3FORMS_KEY set, Web3Forms is used instead.
 * If sending fails (for example before activation), the flow shows the WhatsApp
 * and email buttons, and the request is always saved in the admin leads inbox.
 */
const WEB3_KEY = import.meta.env.VITE_WEB3FORMS_KEY || '';

export const canEmail = () => !!EMAIL || !!WEB3_KEY;

async function post(url, body) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const json = await res.json().catch(() => ({}));
    const ok = res.ok && json.success !== false && json.success !== 'false';
    return ok ? { ok: true } : { ok: false, error: json.message || `http-${res.status}` };
  } catch (e) {
    return { ok: false, error: e?.name === 'AbortError' ? 'timeout' : 'network' };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * emailForm({ subject, fromName, replyTo, rows: [{ label, value }] })
 * Never throws. Resolves to { ok: true } or { ok: false, error }.
 */
export async function emailForm({ subject, fromName, replyTo, rows = [] }) {
  const fields = {};
  rows.forEach(({ label, value }) => {
    const k = String(label || '').trim().replace(/^_+/, '').slice(0, 120);
    if (k && !(k in fields)) fields[k] = String(value || '—').slice(0, 3000);
  });
  const title = String(subject || 'New request').slice(0, 200);
  const name = String(fromName || 'XyberClan website').slice(0, 120);

  if (WEB3_KEY) {
    return post('https://api.web3forms.com/submit', {
      access_key: WEB3_KEY, subject: title, from_name: name, botcheck: false, ...(replyTo ? { replyto: replyTo } : {}), ...fields,
    });
  }
  if (!EMAIL) return { ok: false, error: 'no-address' };
  return post(`https://formsubmit.co/ajax/${encodeURIComponent(EMAIL)}`, {
    _subject: title, _template: 'table', _captcha: 'false', ...(replyTo ? { _replyto: replyTo } : {}), Name: name, ...fields,
  });
}
