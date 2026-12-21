/**
 * Sends a finished form straight to the team's inbox through Web3Forms
 * (https://web3forms.com). The access key only allows sending to the address it
 * was created for, so it is safe in the browser. Set it as VITE_WEB3FORMS_KEY.
 * Without a key, or when sending fails, the flow falls back to the WhatsApp and
 * email buttons, so a request is never lost.
 */
const ENDPOINT = 'https://api.web3forms.com/submit';
const KEY = import.meta.env.VITE_WEB3FORMS_KEY || '';

export const canEmail = () => !!KEY;

/**
 * emailForm({ subject, fromName, replyTo, rows: [{ label, value }] })
 * Never throws. Resolves to { ok: true } or { ok: false, error }.
 */
export async function emailForm({ subject, fromName, replyTo, rows = [] }) {
  if (!KEY) return { ok: false, error: 'no-key' };
  const body = {
    access_key: KEY,
    subject: String(subject || 'New request').slice(0, 200),
    from_name: String(fromName || 'XyberClan website').slice(0, 120),
    botcheck: false,
  };
  if (replyTo) body.replyto = replyTo;
  rows.forEach(({ label, value }) => {
    const k = String(label || '').trim().slice(0, 120);
    if (k && !(k in body)) body[k] = String(value || '—').slice(0, 3000);
  });
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    const json = await res.json().catch(() => ({}));
    return res.ok && json.success !== false ? { ok: true } : { ok: false, error: json.message || `http-${res.status}` };
  } catch (e) {
    return { ok: false, error: e?.name === 'AbortError' ? 'timeout' : 'network' };
  }
}
