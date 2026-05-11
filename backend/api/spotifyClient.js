import axios from 'axios';
import { SPOTIFY_API_BASE } from '../constants/spotifyUrls.js';

// Attaches a response interceptor that retries on HTTP 429 with exponential
// backoff, respecting the Retry-After header when present.
function attachRateLimitInterceptor(client) {
  client.interceptors.response.use(
    (res) => res,
    async (err) => {
      const config = err.config;
      if (!config) return Promise.reject(err);

      config._retries = (config._retries ?? 0) + 1;

      if (err.response?.status === 429 && config._retries <= 3) {
        const waitSec = parseInt(err.response.headers?.['retry-after'] ?? '1', 10);
        const delayMs = Math.max(waitSec * 1000, 1000 * 2 ** config._retries);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        return client(config);
      }

      return Promise.reject(err);
    }
  );
}

// Returns a ready-to-use Spotify API client bound to the given access token.
// All requests share the same retry-on-429 interceptor.
export function createSpotifyClient(accessToken) {
  const client = axios.create({
    baseURL: SPOTIFY_API_BASE,
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  attachRateLimitInterceptor(client);

  return client;
}
