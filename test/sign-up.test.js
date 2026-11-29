import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/sign-up.js';

const ENV = { TURNSTILE_SECRET_KEY: 'secret', SENDGRID_API_KEY: 'sg-key', SENDGRID_LIST_ID: 'list-1' };
const realFetch = globalThis.fetch;
let calls;
let turnstileOk;
let sendgridStatus;

beforeEach(() => {
  calls = [];
  turnstileOk = true;
  sendgridStatus = 202;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url).includes('turnstile')) return Response.json({ success: turnstileOk });
    return new Response('{}', { status: sendgridStatus });
  };
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

const post = (body, env = ENV) =>
  onRequestPost({
    request: new Request('https://wesleyejoseph.com/api/sign-up', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    env,
  });

test('adds a valid address to the SendGrid list', async () => {
  const res = await post({ email: ' Reader@Example.com ', turnstile: 'token' });
  assert.equal(res.status, 200);
  const sendgrid = calls.find((c) => c.url.includes('sendgrid'));
  assert.equal(sendgrid.init.method, 'PUT');
  assert.equal(sendgrid.init.headers.Authorization, 'Bearer sg-key');
  assert.deepEqual(JSON.parse(sendgrid.init.body), { contacts: [{ email: 'reader@example.com' }], list_ids: ['list-1'] });
});

test('leaves out list_ids when no list is configured', async () => {
  const res = await post({ email: 'reader@example.com', turnstile: 'token' }, { ...ENV, SENDGRID_LIST_ID: '' });
  assert.equal(res.status, 200);
  const sendgrid = calls.find((c) => c.url.includes('sendgrid'));
  assert.deepEqual(JSON.parse(sendgrid.init.body), { contacts: [{ email: 'reader@example.com' }] });
});

test('rejects an invalid address without calling anything', async () => {
  const res = await post({ email: 'not-an-address', turnstile: 'token' });
  assert.equal(res.status, 400);
  assert.equal(calls.length, 0);
});

test('rejects a request that fails the spam check', async () => {
  turnstileOk = false;
  const res = await post({ email: 'reader@example.com', turnstile: 'token' });
  assert.equal(res.status, 400);
  assert.ok(!calls.some((c) => c.url.includes('sendgrid')));
});

test('rejects a request without a Turnstile token', async () => {
  const res = await post({ email: 'reader@example.com' });
  assert.equal(res.status, 400);
  assert.equal(calls.length, 0);
});

test('pretends success for the honeypot without calling anything', async () => {
  const res = await post({ email: 'bot@example.com', turnstile: 'token', website: 'spam' });
  assert.equal(res.status, 200);
  assert.equal(calls.length, 0);
});

test('reports 502 when SendGrid refuses', async () => {
  sendgridStatus = 401;
  const res = await post({ email: 'reader@example.com', turnstile: 'token' });
  assert.equal(res.status, 502);
});

test('reports 503 when SendGrid is not configured', async () => {
  const res = await post({ email: 'reader@example.com', turnstile: 'token' }, { TURNSTILE_SECRET_KEY: 'secret' });
  assert.equal(res.status, 503);
});

test('rejects a body that is not JSON', async () => {
  const res = await post('nope');
  assert.equal(res.status, 400);
});
