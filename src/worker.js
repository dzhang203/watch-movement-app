const lifetime = 7 * 24 * 60 * 60;
const encoder = new TextEncoder();
const cookieName = '__Host-watchmove';
const security = {
  'Cache-Control': 'private, no-store',
  'Content-Security-Policy': "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'Referrer-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
};

function response(body, status = 200, headers = {}) {
  return new Response(body, { status, headers: { ...security, ...headers } });
}

function redirect(cookie) {
  return response(null, 303, { Location: '/', ...(cookie && { 'Set-Cookie': cookie }) });
}

function sessionCookie(value, age) {
  return `${cookieName}=${value}; Path=/; Max-Age=${age}; Secure; HttpOnly; SameSite=Strict`;
}

function loginPage(error = '', status = 200) {
  return response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sign in · Movement Atlas</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/styles.css"></head><body class="login"><main class="login-card"><div class="wordmark"><span class="brand-icon" aria-hidden="true">✳</span> Movement Atlas</div><h1>Sign in</h1><p>Enter the shared password to open the movement collection.</p><form method="post" action="/login"><label for="password">Shared password</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="512"><button>Open the atlas</button>${error ? `<p role="alert">${error}</p>` : ''}</form></main></body></html>`, status, { 'Content-Type': 'text/html; charset=utf-8' });
}

async function sessionKey(secret) {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

async function makeSession(secret) {
  const payload = `${Math.floor(Date.now() / 1000) + lifetime}.${crypto.randomUUID()}`;
  const signature = await crypto.subtle.sign('HMAC', await sessionKey(secret), encoder.encode(payload));
  return `${payload}.${Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, '0')).join('')}`;
}

async function hasSession(request, secret) {
  const cookie = request.headers.get('Cookie')?.split(';').map(value => value.trim()).find(value => value.startsWith(`${cookieName}=`));
  const value = cookie?.slice(cookieName.length + 1);
  const match = /^(\d{10,12}\.[a-f\d-]{36})\.([a-f\d]{64})$/.exec(value ?? '');
  if (!match || Number(match[1].split('.')[0]) <= Date.now() / 1000) return false;
  const signature = Uint8Array.from(match[2].match(/../g), byte => parseInt(byte, 16));
  return crypto.subtle.verify('HMAC', await sessionKey(secret), signature, encoder.encode(match[1]));
}

async function matchesPassword(candidate, password) {
  if (typeof candidate !== 'string' || candidate.length > 512) return false;
  const key = await sessionKey(password);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(password));
  return crypto.subtle.verify('HMAC', key, signature, encoder.encode(candidate));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    if (pathname === '/styles.css' && ['GET', 'HEAD'].includes(request.method)) {
      const asset = await env.ASSETS.fetch(request);
      const headers = new Headers(asset.headers);
      for (const [name, value] of Object.entries(security)) headers.set(name, value);
      return new Response(asset.body, { status: asset.status, headers });
    }

    if (!env.SITE_PASSWORD || !env.SESSION_SECRET || env.SESSION_SECRET.length < 32) {
      return response('Site setup is incomplete.', 503);
    }

    if (pathname === '/login' || pathname === '/logout') {
      if (request.method !== 'POST') return response('Method not allowed.', 405, { Allow: 'POST' });
      if (request.headers.get('Origin') !== url.origin) return response('Forbidden.', 403);
      if (pathname === '/logout') return redirect(sessionCookie('', 0));
      if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) {
        return response('Unsupported form.', 415);
      }
      const reader = request.body?.getReader();
      if (!reader) return response('Missing form.', 400);
      let body = '';
      let size = 0;
      const decoder = new TextDecoder();
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > 4096) {
            await reader.cancel();
            return response('Form is too large.', 413);
          }
          body += decoder.decode(value, { stream: true });
        }
      } finally {
        reader.releaseLock();
      }
      const candidate = new URLSearchParams(body + decoder.decode()).get('password');
      if (!await matchesPassword(candidate, env.SITE_PASSWORD)) return loginPage('Incorrect password.', 401);
      return redirect(sessionCookie(await makeSession(env.SESSION_SECRET), lifetime));
    }

    if (!await hasSession(request, env.SESSION_SECRET)) {
      if (pathname === '/' && request.method === 'GET') return loginPage();
      return response('Sign in required.', 401);
    }
    if (!['GET', 'HEAD'].includes(request.method)) return response('Method not allowed.', 405, { Allow: 'GET, HEAD' });
    const asset = await env.ASSETS.fetch(request);
    const headers = new Headers(asset.headers);
    for (const [name, value] of Object.entries(security)) headers.set(name, value);
    return new Response(asset.body, { status: asset.status, statusText: asset.statusText, headers });
  }
};
