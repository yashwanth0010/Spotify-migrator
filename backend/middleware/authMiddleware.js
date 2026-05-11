import axios from 'axios';

const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';

// Uses the stored refresh token to obtain a new access token from Spotify
async function refreshAccessToken(req) {
  const credentials = Buffer.from(
    `${process.env.CLIENT_ID}:${process.env.CLIENT_SECRET}`
  ).toString('base64');

  const response = await axios.post(
    SPOTIFY_TOKEN_URL,
    new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: req.session.refreshToken,
    }).toString(),
    {
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    }
  );

  const { access_token, expires_in, refresh_token } = response.data;
  //console.log('[auth] Refreshed access token:', access_token);
  req.session.accessToken = access_token;
  req.session.tokenExpiresAt = Date.now() + expires_in * 1000;
  // Spotify may or may not rotate the refresh token
  if (refresh_token) req.session.refreshToken = refresh_token;
}

// Ensures the request has a valid, non-expired access token before proceeding
export async function requireAuth(req, res, next) {
  if (!req.session.accessToken) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  // Refresh proactively if the token expires within the next 60 seconds
  if (Date.now() >= req.session.tokenExpiresAt - 60_000) {
    try {
      await refreshAccessToken(req);
    } catch (err) {
      console.error('[auth] Token refresh failed:', err.message);
      req.session.destroy(() => {});
      return res.status(401).json({ error: 'Session expired. Please log in again.' });
    }
  }

  next();
}
