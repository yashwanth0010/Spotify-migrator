import axios from 'axios';
import { SPOTIFY_API_BASE, SPOTIFY_PATHS } from '../constants/spotifyUrls.js';

function createSpotifyClient(accessToken) {
  return axios.create({
    baseURL: SPOTIFY_API_BASE,
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function getSpotifyMe(req, res, next) {
  try {
    const client = createSpotifyClient(req.session.accessToken);
    const response = await client.get(SPOTIFY_PATHS.ME);
    res.json(response.data);
  } catch (err) {
    const status = err.response?.status || 500;
    const spotifyError = err.response?.data || { message: err.message };
    res.status(status).json({ spotifyError, tokenPreview: req.session.accessToken?.slice(0, 20) });
  }
}

// Fetches every page of the user's playlists and returns them in a single array
export async function getPlaylists(req, res, next) {
  try {
    const client = createSpotifyClient(req.session.accessToken);
    const playlists = [];
    let nextUrl = `${SPOTIFY_PATHS.USER_PLAYLISTS}?limit=50`;

    while (nextUrl) {
      const response = await client.get(nextUrl);
      playlists.push(...response.data.items);
      nextUrl = response.data.next
        ? response.data.next.replace(SPOTIFY_API_BASE, '')
        : null;
    }

    res.json({ playlists });
  } catch (err) {
    if (err.response?.status === 429) {
      return res.status(429).json({ error: 'Rate limit exceeded. Please wait and try again.' });
    }
    next(err);
  }
}

// Fetches every page of tracks for the given playlist ID and filters out null/local tracks.
// The /playlists/{id}/items endpoint wraps each entry under an "item" key (not "track").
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
      const response = await client.get(nextUrl);
      // The items endpoint nests track data under "item", not "track".
      // Filter out local files and null/removed tracks that have no id.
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
    if (err.response?.status === 404) {
      return res.status(404).json({ error: 'Playlist not found' });
    }
    if (err.response?.status === 429) {
      return res.status(429).json({ error: 'Rate limit exceeded. Please wait and try again.' });
    }
    if (err.response?.status === 403) {
      return res.status(403).json({ error: 'Forbidden', spotifyError: err.response.data });
    }
    next(err);
  }
}
