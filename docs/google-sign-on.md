# Google Sign-On (OAuth 2.0)

Fib Station Live sign-on is provider-agnostic: identity providers live in
`server/providers/authProvider.ts`, the OAuth routes in `server/auth.ts` are
provider-neutral, and the client renders one button per *configured*
provider. Google is the first provider. Facebook can be added later by
implementing the same `AuthProvider` interface — no route or client changes
needed.

## How the flow works

1. The user clicks **Sign in with Google** (top-right of the app).
2. The browser goes to `GET /auth/google/login`, which sets a short-lived
   signed transaction cookie (CSRF `state` + PKCE verifier) and redirects to
   Google's consent screen.
3. Google redirects back to `GET /auth/google/callback` with a code.
4. The server validates `state`, exchanges the code for a token
   (server-side, using the client secret), fetches the user's profile, and
   sets a signed, httpOnly session cookie (`fib_session`, 7 days).
5. The client reads `GET /api/auth/me` to show the avatar/name and a
   **Sign out** button (`POST /api/auth/logout` clears the cookie).

No credentials live in the repo. The server reads them from environment
variables only (see `.env.example`):

| Variable | What it is |
| --- | --- |
| `GOOGLE_CLIENT_ID` | OAuth client ID from Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | OAuth client secret (server-side only, never share it in chat) |
| `SESSION_SECRET` | Long random string used to sign session cookies |
| `APP_URL` | Public base URL of the app — the OAuth callback is `{APP_URL}/auth/google/callback` |

If the Google variables are missing, the login route returns `503` and the
app shows "Sign-on not configured" instead of a button.

## Owner setup: create the Google OAuth client (one time, ~5 minutes)

You do this yourself in your own Google Cloud Console — the client secret
must never be pasted into chat or committed to the repo.

1. Go to <https://console.cloud.google.com/> and sign in with the Google
   account that should own the app.
2. Create a project (top bar → project picker → **New Project**), e.g.
   `fib-station-live`, and select it.
3. Go to **APIs & Services → OAuth consent screen**.
   - User type: **External**, then **Create**.
   - App name: `Fib Station Live`. Support email: your email.
   - Developer contact email: your email. Save through the remaining steps
     (Scopes can stay default; Test users can be skipped once published).
   - If the consent screen is left in "Testing" status, only listed test
     users can sign in — click **Publish app** when you're ready for anyone.
4. Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
   - Application type: **Web application**.
   - Name: `Fib Station Live Web`.
   - **Authorized redirect URIs** — add each of these exactly:
     - `http://localhost:3000/auth/google/callback` (local development)
     - `{APP_URL}/auth/google/callback` using the real deployed URL,
       e.g. `https://your-app-url.example/auth/google/callback`
   - Click **Create**.
5. Google shows a **Client ID** and **Client secret**. Put them in the
   server's environment (your local `.env` file for development, or the
   hosting provider's secrets/env settings for production):

   ```bash
   GOOGLE_CLIENT_ID="...apps.googleusercontent.com"
   GOOGLE_CLIENT_SECRET="..."
   SESSION_SECRET="<any long random string>"
   APP_URL="http://localhost:3000"   # or the deployed URL
   ```

6. Restart the server. The sign-in button appears automatically once the
   variables are present.

## Testing the flow end to end

1. Set the env vars above, then start the app: `bun run dev`
   (or `npm run dev`).
2. Open <http://localhost:3000>. Top-right should show
   **Sign in with Google**. (If it says "Sign-on not configured", the env
   vars didn't reach the server process.)
3. Click it → you land on Google's consent screen → pick an account →
   you're returned to the app, now showing your avatar and name.
4. Verify the session endpoint directly:
   `curl -b cookies.txt http://localhost:3000/api/auth/me` after signing in,
   or just reload the page — you should stay signed in.
5. Click **Sign out** → the chip returns to the sign-in button and
   `/api/auth/me` returns `401`.

Failure redirects land on `/?auth_error=<reason>` — common reasons:
`access_denied` (user cancelled on Google's screen), `state_mismatch` or
`session_expired` (transaction cookie missing/expired — sign-in took more
than 10 minutes or cookies are blocked), `exchange_failed` (usually a
redirect-URI mismatch in the Console or a wrong client secret).

## Adding Facebook later

Implement `AuthProvider` in `server/providers/authProvider.ts` with
`id: 'facebook'` (authorize `https://www.facebook.com/v21.0/dialog/oauth`,
token `https://graph.facebook.com/v21.0/oauth/access_token`, profile
`https://graph.facebook.com/me?fields=id,name,email,picture`), reading
`FACEBOOK_CLIENT_ID` / `FACEBOOK_CLIENT_SECRET`, and add it to the
`PROVIDERS` array. Routes, session handling, and the client button all pick
it up unchanged.
