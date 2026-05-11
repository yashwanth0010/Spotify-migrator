import api from '../axios.js';
import { API_PATHS } from '../../constants/apiEndpoints.js';

// Returns the full array of the authenticated user's playlists
export const getPlaylists = async () => {
  const res = await api.get(API_PATHS.PLAYLISTS);
  return res.data.playlists;
};

// Returns the full array of tracks for the given playlist ID
export const getPlaylistTracks = async (playlistId) => {
  const res = await api.get(API_PATHS.PLAYLIST_ITEMS(playlistId));
  return res.data.tracks;
};
