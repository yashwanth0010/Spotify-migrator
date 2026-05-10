import axios from 'axios';
import crypto from 'crypto';

const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize';
const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
const SCOPES = [
  'playlist-read-private',
  'playlist-read-collaborative',
  'user-read-private',
  'user-read-email',
].join(' ');

// Generates a CSRF state token, stores it in the session, and redirects to Spotify
export function login(req, res) {
  const state = crypto.randomBytes(16).toString('hex');
  req.session.oauthState = state;

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: process.env.CLIENT_ID,
    scope: SCOPES,
    redirect_uri: process.env.REDIRECT_URI,
    state,
  });

  res.redirect(`${SPOTIFY_AUTH_URL}?${params.toString()}`);
}

// Validates the state param, exchanges the authorization code for tokens, and stores them in session
export async function callback(req, res) {
  const { code, state, error } = req.query;

  if (error) {
    return res.redirect(
      `${process.env.FRONTEND_URL}?error=${encodeURIComponent(error)}`
    );
  }

  if (!state || state !== req.session.oauthState) {
    return res.redirect(`${process.env.FRONTEND_URL}?error=state_mismatch`);
  }

  delete req.session.oauthState;

  try {
    const credentials = Buffer.from(
      `${process.env.CLIENT_ID}:${process.env.CLIENT_SECRET}`
    ).toString('base64');

    const tokenResponse = await axios.post(
      SPOTIFY_TOKEN_URL,
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: process.env.REDIRECT_URI,
      }).toString(),
      {
        headers: {
          Authorization: `Basic ${credentials}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    const { access_token, refresh_token, expires_in } = tokenResponse.data;

    req.session.accessToken = access_token;
    req.session.refreshToken = refresh_token;
    req.session.tokenExpiresAt = Date.now() + expires_in * 1000;

    res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
  } catch (err) {
    console.error('[auth] Token exchange failed:', err.response?.data || err.message);
    res.redirect(`${process.env.FRONTEND_URL}?error=token_exchange_failed`);
  }
}

// Destroys the server-side session
export function logout(req, res) {
  req.session.destroy(() => {
    res.json({ success: true });
  });
}

// Returns the authentication state of the current session without exposing the token
export function getMe(req, res) {
  if (!req.session.accessToken) {
    return res.status(401).json({ authenticated: false });
  }
  res.json({ authenticated: true });
}
