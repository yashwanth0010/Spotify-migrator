export const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';
export const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize';
export const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';

export const SPOTIFY_SCOPES = [
  'playlist-read-private',
  'playlist-read-collaborative',
  'user-read-private',
  'user-read-email',
].join(' ');

export const SPOTIFY_PATHS = {
  ME: '/me',
  USER_PLAYLISTS: '/me/playlists',
  PLAYLIST_ITEMS: (id) => `/playlists/${id}/items`,
};
