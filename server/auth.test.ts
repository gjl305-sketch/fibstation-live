import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { test } from 'node:test';
import express from 'express';
import { registerAuthRoutes } from './auth.ts';

test('production OAuth requires stable configuration and keeps navigation local', async () => {
  const settings = ['NODE_ENV', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'SESSION_SECRET', 'APP_URL'];
  const previous = settings.map((name) => [name, process.env[name]] as const);
  const app = express();
  registerAuthRoutes(app);
  const server = app.listen(0, '127.0.0.1');

  try {
    await once(server, 'listening');
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const root = 'http://127.0.0.1:' + address.port;
    const get = (path: string) => fetch(root + path, { redirect: 'manual' });
    const login = (next: string) => get('/auth/google/login?next=' + encodeURIComponent(next));

    process.env.NODE_ENV = 'production';
    process.env.GOOGLE_CLIENT_ID = 'test-client';
    process.env.GOOGLE_CLIENT_SECRET = 'test-only';
    process.env.APP_URL = 'https://live.example.invalid';
    delete process.env.SESSION_SECRET;

    const disabled = await get('/api/auth/providers');
    assert.equal((await disabled.json()).providers[0].configured, false);
    const noKey = await login('/');
    assert.equal(noKey.status, 503);
    assert.equal(noKey.headers.get('set-cookie'), null);
    assert.equal((await get('/api/auth/me')).status, 401);
    const noKeyCallback = await get('/auth/google/callback');
    assert.equal(noKeyCallback.headers.get('location'), '/?auth_error=not_configured');

    process.env.SESSION_SECRET = randomBytes(32).toString('hex');
    delete process.env.APP_URL;
    assert.equal((await login('/')).status, 503);
    process.env.APP_URL = 'http://live.example.invalid';
    assert.equal((await login('/')).status, 503);
    process.env.APP_URL = 'https://live.example.invalid';

    const enabled = await get('/api/auth/providers');
    assert.equal((await enabled.json()).providers[0].configured, true);
    const sameOriginPath = '/rooms?tab=active#latest';
    for (const [target, expected] of [
      [sameOriginPath, sameOriginPath],
      ['/rooms/filter/../watch?sort=new#latest', '/rooms/watch?sort=new#latest'],
      ['https://elsewhere.example.invalid/', '/'],
    ]) {
      const response = await login(target);
      assert.equal(response.status, 302);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      const consent = new URL(response.headers.get('location')!);
      assert.equal(consent.origin, 'https://accounts.google.com');
      assert.equal(consent.searchParams.get('redirect_uri'), process.env.APP_URL + '/auth/google/callback');
      assert.equal(consent.searchParams.get('code_challenge_method'), 'S256');

      const cookie = response.headers.get('set-cookie');
      assert.ok(cookie);
      assert.ok(cookie.startsWith('fib_oauth_tx='));
      assert.match(cookie, /;\s*Secure\b/);
      assert.match(cookie, /;\s*HttpOnly\b/);
      assert.match(cookie, /;\s*SameSite=Lax\b/);
      const pair = cookie.split(';', 1)[0];
      const payload = pair.slice('fib_oauth_tx='.length).split('.', 1)[0];
      const tx = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      assert.equal(tx.returnTo, expected);
      assert.equal(consent.searchParams.get('state'), tx.state);
      assert.equal(consent.searchParams.get('code_challenge'),
        createHash('sha256').update(tx.codeVerifier).digest('base64url'));
    }
  } finally {
    for (const [name, value] of previous) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
    await new Promise<void>((resolve, reject) => {
      server.closeAllConnections();
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
