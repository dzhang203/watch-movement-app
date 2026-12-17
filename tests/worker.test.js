import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

const origin = 'https://watchmove.example';
const env = { ASSETS: { fetch: async request => new Response(new URL(request.url).pathname) } };

test('visitors can load the atlas and its assets without a session', async () => {
  for (const path of ['/', '/styles.css', '/app.js', '/diagram.js', '/data.js']) {
    const response = await worker.fetch(new Request(origin + path), env);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), path);
    assert.equal(response.headers.has('Set-Cookie'), false);
  }
});

test('retired login and logout forms cannot create sessions', async () => {
  for (const path of ['/login', '/logout']) {
    const response = await worker.fetch(new Request(origin + path, { method: 'POST' }), env);
    assert.equal(response.status, 405);
    assert.equal(response.headers.has('Set-Cookie'), false);
  }
});
