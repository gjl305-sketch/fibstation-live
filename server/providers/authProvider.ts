// Provider-agnostic OAuth 2.0 sign-on registry.
//
// Mirrors the market/AI provider pattern in this directory: each identity
// provider implements AuthProvider, is registered in PROVIDERS below, and is
// selected by id. Adding Facebook (or any other OAuth provider) later means
// adding one entry here — the routes in ../auth.ts are provider-neutral.
//
// Credentials are read from environment variables only. Nothing secret is
// ever committed to the repo; see .env.example and docs/google-sign-on.md.

export interface AuthUserProfile {
  /** The provider's stable subject id (Google: `sub`). */
  id: string;
  email: string | null;
  name: string | null;
  picture: string | null;
}

export interface AuthProviderInfo {
  id: string;
  name: string;
  description: string;
  configured: boolean;
}

export interface AuthProvider {
  id: string;
  name: string;
  description: string;
  /** True when the env vars this provider needs are present. */
  readonly configured: boolean;
  /** Builds the provider consent-screen URL for the login redirect. */
  authorizeUrl(params: {
    redirectUri: string;
    state: string;
    codeChallenge: string;
  }): string;
  /** Exchanges an authorization code for an access token (server-side). */
  exchangeCode(params: {
    code: string;
    redirectUri: string;
    codeVerifier: string;
  }): Promise<{ accessToken: string }>;
  /** Fetches the signed-in user's profile with the access token. */
  fetchProfile(accessToken: string): Promise<AuthUserProfile>;
}

function env(name: string): string {
  return (process.env[name] || '').trim();
}

const googleAuthProvider: AuthProvider = {
  id: 'google',
  name: 'Google',
  description: 'Sign in with a Google account (OAuth 2.0 + PKCE).',

  get configured() {
    return Boolean(env('GOOGLE_CLIENT_ID') && env('GOOGLE_CLIENT_SECRET'));
  },

  authorizeUrl({ redirectUri, state, codeChallenge }) {
    const params = new URLSearchParams({
      client_id: env('GOOGLE_CLIENT_ID'),
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
      access_type: 'online',
      prompt: 'select_account',
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  },

  async exchangeCode({ code, redirectUri, codeVerifier }) {
    const body = new URLSearchParams({
      code,
      client_id: env('GOOGLE_CLIENT_ID'),
      client_secret: env('GOOGLE_CLIENT_SECRET'),
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
      code_verifier: codeVerifier,
    });
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`Google token exchange failed (${res.status}): ${detail.slice(0, 200)}`);
    }
    const data = (await res.json()) as { access_token?: string };
    if (!data.access_token) {
      throw new Error('Google token exchange returned no access token.');
    }
    return { accessToken: data.access_token };
  },

  async fetchProfile(accessToken) {
    const res = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      throw new Error(`Google userinfo failed (${res.status})`);
    }
    const data = (await res.json()) as {
      sub: string;
      email?: string;
      name?: string;
      picture?: string;
    };
    return {
      id: data.sub,
      email: data.email ?? null,
      name: data.name ?? null,
      picture: data.picture ?? null,
    };
  },
};

// To add Facebook later: implement AuthProvider with id 'facebook'
// (authorize: https://www.facebook.com/v21.0/dialog/oauth,
// token: https://graph.facebook.com/v21.0/oauth/access_token,
// profile: https://graph.facebook.com/me?fields=id,name,email,picture)
// reading FACEBOOK_CLIENT_ID / FACEBOOK_CLIENT_SECRET, then add it here.
const PROVIDERS: AuthProvider[] = [googleAuthProvider];

export function getAuthProvider(id?: string): AuthProvider {
  const wanted = (id || 'google').toLowerCase();
  const provider = PROVIDERS.find((p) => p.id === wanted);
  if (!provider) {
    throw new Error(`Unknown auth provider: ${wanted}`);
  }
  return provider;
}

export function listAuthProviders(): AuthProviderInfo[] {
  return PROVIDERS.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    configured: p.configured,
  }));
}
