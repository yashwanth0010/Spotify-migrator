import axios from 'axios';

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

// Creates a pre-configured Axios instance authenticated with the session access token
function createSpotifyClient(accessToken) {
  return axios.create({
    baseURL: SPOTIFY_API_BASE,
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

// Fetches every page of the user's playlists and returns them in a single array
export async function getPlaylists(req, res, next) {
  try {
    const client = createSpotifyClient(req.session.accessToken);
    const playlists = [];
    let nextUrl = '/me/playlists?limit=50';

    while (nextUrl) {
      const response = await client.get(nextUrl);
      playlists.push(...response.data.items);
      // Strip the base URL so we only pass the path to the next request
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

// Fetches every page of tracks for the given playlist ID and filters out null/local tracks
export async function getPlaylistTracks(req, res, next) {
  const { id } = req.params;

  if (!id || typeof id !== 'string' || id.length < 5) {
    return res.status(400).json({ error: 'Invalid playlist ID' });
  }

  try {
    const client = createSpotifyClient(req.session.accessToken);
    const tracks = [];
    // Request only the fields we actually display to keep payload small
    let nextUrl =
      `/playlists/${id}/tracks?limit=100` +
      `&fields=next,items(track(id,name,duration_ms,artists(name),album(name,images)))`;

    while (nextUrl) {
      const response = await client.get(nextUrl);
      // Filter out null tracks (e.g. removed songs) and local files that have no id
      const valid = response.data.items.filter(
        (item) => item.track && item.track.id
      );
      tracks.push(...valid.map((item) => item.track));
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
    next(err);
  }
}
