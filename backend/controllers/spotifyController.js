import axios from 'axios';
import { SPOTIFY_API_BASE, SPOTIFY_PATHS } from '../constants/spotifyUrls.js';

function createSpotifyClient(accessToken) {
  return axios.create({
    baseURL: SPOTIFY_API_BASE,
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

// Wraps client.get with exponential backoff that respects the Retry-After header on 429s.
async function spotifyGet(client, url, maxRetries = 3) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await client.get(url);
    } catch (err) {
      if (err.response?.status === 429 && attempt < maxRetries) {
        const retryAfterSec = parseInt(err.response.headers?.['retry-after'] ?? '1', 10);
        const delayMs = Math.max(retryAfterSec * 1000, 1000 * 2 ** attempt);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      throw err;
    }
  }
}

// Fetches every page of the user's playlists and returns them in a single array
export async function getPlaylists(req, res, next) {
  try {
    const client = createSpotifyClient(req.session.accessToken);
    const playlists = [];
    let nextUrl = `${SPOTIFY_PATHS.USER_PLAYLISTS}?limit=50`;

    while (nextUrl) {
      const response = await spotifyGet(client, nextUrl);
      playlists.push(...response.data.items);
      nextUrl = response.data.next
        ? response.data.next.replace(SPOTIFY_API_BASE, '')
        : null;
    }

    res.json({ playlists });
  } catch (err) {
    if (err.response?.status === 429) {
      return res.status(429).json({ error: 'Rate limit exceeded. Please try again later.' });
    }
    next(err);
  }
}

// Fetches every page of tracks for the given playlist ID and filters out null/local tracks.
// Per the OpenAPI schema, PlaylistTrackObject nests track data under "item" (not the deprecated "track").
export async function getPlaylistTracks(req, res, next) {
  const { id } = req.params;

  if (!id || typeof id !== 'string' || id.length < 5) {
    return res.status(400).json({ error: 'Invalid playlist ID' });
  }

  try {
    const client = createSpotifyClient(req.session.accessToken);
    const tracks = [];
    let nextUrl =
      `${SPOTIFY_PATHS.PLAYLIST_ITEMS(id)}?limit=50` +
      `&fields=next,items(is_local,item(id,name,duration_ms,artists(name),album(name,images)))`;

    while (nextUrl) {
      const response = await spotifyGet(client, nextUrl);
      const valid = response.data.items.filter(
        (entry) => !entry.is_local && entry.item && entry.item.id
      );
      tracks.push(...valid.map((entry) => entry.item));
      nextUrl = response.data.next
        ? response.data.next.replace(SPOTIFY_API_BASE, '')
        : null;
    }

    res.json({ tracks });
  } catch (err) {
    const status = err.response?.status;
    const message = err.response?.data?.error?.message;
    if (status === 404) return res.status(404).json({ error: 'Playlist not found' });
    if (status === 403) return res.status(403).json({ error: message || 'Forbidden' });
    if (status === 429) return res.status(429).json({ error: 'Rate limit exceeded. Please try again later.' });
    next(err);
  }
}
