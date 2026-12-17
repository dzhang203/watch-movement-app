import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

const origin = 'https://watchmove.example';
const env = {
  SITE_PASSWORD: 'correct horse battery staple',
  SESSION_SECRET: 'a local testing secret distinct from production',
  ASSETS: { fetch: async () => new Response('asset') }
};
const send = (path, options, configuration = env) => worker.fetch(new Request(origin + path, options), configuration);
const form = (password, caller = origin) => ({
  method: 'POST',
  headers: { Origin: caller, 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ password })
});

test('only the login page and its styling are accessible anonymously', async () => {
  assert.match(await (await send('/')).text(), /Shared password/);
  for (const path of ['/index.html', '/app.js', '/data.js', '/diagram.js', '/api/data']) {
    assert.equal((await send(path)).status, 401, path);
  }
  assert.equal((await send('/styles.css')).status, 200);
  assert.equal((await send('/', {}, {})).status, 503);
});

test('valid credentials mint a signed cookie; tampered cookies and wrong passwords fail', async () => {
  assert.equal((await send('/login', form('wrong'))).status, 401);
  assert.equal((await send('/login', form(env.SITE_PASSWORD, 'https://outside.example'))).status, 403);
  const login = await send('/login', form(env.SITE_PASSWORD));
  assert.equal(login.status, 303);
  const session = login.headers.get('set-cookie');
  for (const flag of ['Path=/', 'Secure', 'HttpOnly', 'SameSite=Strict']) assert.ok(session.includes(flag));
  const cookie = session.split(';')[0];
  assert.equal(await (await send('/app.js', { headers: { Cookie: cookie } })).text(), 'asset');
  assert.equal((await send('/app.js', { headers: { Cookie: cookie + 'a' } })).status, 401);
  const changed = { ...env, SESSION_SECRET: `${env.SESSION_SECRET} changed` };
  assert.equal((await send('/app.js', { headers: { Cookie: cookie } }, changed)).status, 401);
  const logout = await send('/logout', { method: 'POST', headers: { Origin: origin, Cookie: cookie } });
  assert.equal(logout.status, 303);
  assert.match(logout.headers.get('set-cookie'), /Max-Age=0/);
});

test('rejects an expired session and oversized login form', async () => {
  const secret = new TextEncoder().encode(env.SESSION_SECRET);
  const key = await crypto.subtle.importKey('raw', secret, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const payload = `${Math.floor(Date.now() / 1000) - 1}.${crypto.randomUUID()}`;
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  const cookie = `__Host-watchmove=${payload}.${Buffer.from(signature).toString('hex')}`;
  assert.equal((await send('/app.js', { headers: { Cookie: cookie } })).status, 401);
  assert.equal((await send('/login', form('x'.repeat(4200)))).status, 413);
});
