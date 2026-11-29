// Cloudflare Pages Function: POST /api/sign-up
// Adds an e-mail address to the "Author through the seasons" newsletter list.
// Replaces the old Azure Function (wesley-author-site.azurewebsites.net/api/sign-up).
//
// Environment variables (Pages project > Settings > Variables and Secrets):
//   TURNSTILE_SECRET_KEY  secret key of the Turnstile widget (encrypt)
//   SENDGRID_API_KEY      SendGrid API key with the "Marketing" scope (encrypt). The
//                         same SendGrid account the Azure Function used (SendGrid__Key).
//   SENDGRID_LIST_ID      optional: id of the newsletter list in SendGrid Marketing.
//                         Without it the address only lands in "All Contacts".

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const MAX_EMAIL = 254;
const MAX_BODY_BYTES = 8 * 1024;

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const SENDGRID_CONTACTS_URL = 'https://api.sendgrid.com/v3/marketing/contacts';

const json = (status, data) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

async function verifyTurnstile(token, secret, ip) {
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  try {
    const res = await fetch(SITEVERIFY_URL, { method: 'POST', body: form });
    const data = await res.json();
    return data.success === true;
  } catch {
    return false;
  }
}

/**
 * Adds (or updates) the address as a SendGrid Marketing contact, on the newsletter
 * list when SENDGRID_LIST_ID is set. SendGrid queues the import and answers 202;
 * an address that is already a contact is simply updated.
 */
export async function subscribe(email, env) {
  const body = { contacts: [{ email }] };
  if (env.SENDGRID_LIST_ID) body.list_ids = [env.SENDGRID_LIST_ID];
  const res = await fetch(SENDGRID_CONTACTS_URL, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${env.SENDGRID_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    console.error('SendGrid upsert failed', res.status, (await res.text()).slice(0, 500));
    return false;
  }
  return true;
}

export async function onRequestPost({ request, env }) {
  if (Number(request.headers.get('Content-Length')) > MAX_BODY_BYTES) {
    return json(413, { error: 'Request too large.' });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: 'Invalid request.' });
  }
  if (!body || typeof body !== 'object') return json(400, { error: 'Invalid request.' });

  // Honeypot: bots fill the hidden field. Pretend success.
  if (body.website) return json(200, { ok: true });

  const email = String(body.email ?? '').trim().toLowerCase();
  if (email.length > MAX_EMAIL || !EMAIL_RE.test(email)) {
    return json(400, { error: 'Please enter a valid e-mail address.' });
  }

  if (!env.TURNSTILE_SECRET_KEY) {
    console.error('TURNSTILE_SECRET_KEY not configured');
    return json(503, { error: 'The form is not configured.' });
  }
  const token = typeof body.turnstile === 'string' ? body.turnstile.slice(0, 2048) : '';
  if (!token || !(await verifyTurnstile(token, env.TURNSTILE_SECRET_KEY, request.headers.get('CF-Connecting-IP')))) {
    return json(400, { error: 'The spam check failed. Please try again.' });
  }

  if (!env.SENDGRID_API_KEY) {
    console.error('SENDGRID_API_KEY not configured');
    return json(503, { error: 'The newsletter is not configured.' });
  }

  try {
    if (!(await subscribe(email, env))) return json(502, { error: 'Signing up failed.' });
    return json(200, { ok: true });
  } catch (err) {
    console.error('Newsletter sign-up failed', err);
    return json(502, { error: 'Signing up failed.' });
  }
}
