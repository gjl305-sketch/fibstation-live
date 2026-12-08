import crypto from 'crypto';
import type { Express, Request, Response } from 'express';
import {
  getAuthProvider,
  listAuthProviders,
  type AuthUserProfile,
} from './providers/authProvider.ts';

// Session + OAuth transaction cookies are signed (HMAC-SHA256) JSON payloads.
// No session store or extra dependency is needed at this scale: the cookie
// itself carries the signed-in profile, and the server verifies the
// signature on every request.

export interface SessionUser extends AuthUserProfile {
  provider: string;
}

const SESSION_COOKIE = 'fib_session';
const TX_COOKIE = 'fib_oauth_tx';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const TX_TTL_MS = 10 * 60 * 1000; // 10 minutes to complete the OAuth round trip

let ephemeralSecret: string | null = null;
function sessionSecret(): string {
  const fromEnv = (process.env.SESSION_SECRET || '').trim();
  if (fromEnv) return fromEnv;
  if (!ephemeralSecret) {
    ephemeralSecret = crypto.randomBytes(32).toString('hex');
    console.warn(
      '[auth] SESSION_SECRET is not set — using an ephemeral secret. ' +
        'Sessions will not survive a server restart. Set SESSION_SECRET in the environment for production.'
    );
  }
  return ephemeralSecret;
}

function sign(payload: object): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', sessionSecret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verify<T>(token: string | undefined): T | null {
  if (!token) return null;
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac('sha256', sessionSecret()).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const name = part.slice(0, eq).trim();
    try {
      out[name] = decodeURIComponent(part.slice(eq + 1).trim());
    } catch {
      out[name] = part.slice(eq + 1).trim();
    }
  }
  return out;
}

function isSecureRequest(req: Request): boolean {
  if (req.secure) return true;
  const appUrl = (process.env.APP_URL || '').trim();
  return appUrl.startsWith('https://');
}

function setCookie(req: Request, res: Response, name: string, value: string, maxAgeMs: number) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(maxAgeMs / 1000)}`,
  ];
  if (isSecureRequest(req)) parts.push('Secure');
  res.append('Set-Cookie', parts.join('; '));
}

function clearCookie(req: Request, res: Response, name: string) {
  setCookie(req, res, name, '', 0);
}

interface SessionPayload extends SessionUser {
  exp: number;
}

interface TxPayload {
  provider: string;
  state: string;
  codeVerifier: string;
  returnTo: string;
  exp: number;
}

/** Returns the signed-in user for a request, or null when signed out. */
export function getSessionUser(req: Request): SessionUser | null {
  const cookies = parseCookies(req);
  const payload = verify<SessionPayload>(cookies[SESSION_COOKIE]);
  if (!payload || typeof payload.exp !== 'number' || Date.now() > payload.exp) return null;
  return {
    provider: payload.provider,
    id: payload.id,
    email: payload.email,
    name: payload.name,
    picture: payload.picture,
  };
}

function baseUrl(req: Request): string {
  const appUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (appUrl) return appUrl;
  return `${req.protocol}://${req.get('host')}`;
}

function sanitizeReturnTo(raw: unknown): string {
  if (typeof raw !== 'string') return '/';
  // Only same-site absolute paths — never protocol-relative or full URLs.
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/';
  return raw;
}

function pkcePair(): { verifier: string; challenge: string } {
  const verifier = crypto.randomBytes(32).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
}

export function registerAuthRoutes(app: Express) {
  // Which sign-on providers exist and whether each is configured.
  app.get('/api/auth/providers', (_req, res) => {
    res.json({ providers: listAuthProviders() });
  });

  // Step 1: bounce the browser to the provider's consent screen.
  app.get('/auth/:provider/login', (req, res) => {
    let provider;
    try {
      provider = getAuthProvider(String(req.params.provider));
    } catch {
      res.status(404).json({ error: `Unknown auth provider: ${req.params.provider}` });
      return;
    }
    if (!provider.configured) {
      res.status(503).json({
        error: `${provider.name} sign-on is not configured. Set the provider credentials in the server environment (see docs/google-sign-on.md).`,
      });
      return;
    }
    const { verifier, challenge } = pkcePair();
    const tx: TxPayload = {
      provider: provider.id,
      state: crypto.randomBytes(24).toString('base64url'),
      codeVerifier: verifier,
      returnTo: sanitizeReturnTo(req.query.next),
      exp: Date.now() + TX_TTL_MS,
    };
    setCookie(req, res, TX_COOKIE, sign(tx), TX_TTL_MS);
    const redirectUri = `${baseUrl(req)}/auth/${provider.id}/callback`;
    res.redirect(
      provider.authorizeUrl({ redirectUri, state: tx.state, codeChallenge: challenge })
    );
  });

  // Step 2: the provider redirects back here with a code.
  app.get('/auth/:provider/callback', async (req, res) => {
    const fail = (reason: string) => {
      clearCookie(req, res, TX_COOKIE);
      res.redirect(`/?auth_error=${encodeURIComponent(reason)}`);
    };
    let provider;
    try {
      provider = getAuthProvider(String(req.params.provider));
    } catch {
      res.status(404).json({ error: `Unknown auth provider: ${req.params.provider}` });
      return;
    }
    if (typeof req.query.error === 'string') {
      fail(req.query.error);
      return;
    }
    const cookies = parseCookies(req);
    const tx = verify<TxPayload>(cookies[TX_COOKIE]);
    if (!tx || tx.provider !== provider.id || Date.now() > tx.exp) {
      fail('session_expired');
      return;
    }
    if (typeof req.query.state !== 'string' || req.query.state !== tx.state) {
      fail('state_mismatch');
      return;
    }
    if (typeof req.query.code !== 'string' || !req.query.code) {
      fail('missing_code');
      return;
    }
    try {
      const redirectUri = `${baseUrl(req)}/auth/${provider.id}/callback`;
      const { accessToken } = await provider.exchangeCode({
        code: req.query.code,
        redirectUri,
        codeVerifier: tx.codeVerifier,
      });
      const profile = await provider.fetchProfile(accessToken);
      const session: SessionPayload = {
        ...profile,
        provider: provider.id,
        exp: Date.now() + SESSION_TTL_MS,
      };
      clearCookie(req, res, TX_COOKIE);
      setCookie(req, res, SESSION_COOKIE, sign(session), SESSION_TTL_MS);
      res.redirect(tx.returnTo);
    } catch (err) {
      console.error('[auth] callback failed:', err instanceof Error ? err.message : err);
      fail('exchange_failed');
    }
  });

  // Current session, for the client.
  app.get('/api/auth/me', (req, res) => {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ user: null });
      return;
    }
    res.json({ user });
  });

  app.post('/api/auth/logout', (req, res) => {
    clearCookie(req, res, SESSION_COOKIE);
    res.json({ ok: true });
  });
}
