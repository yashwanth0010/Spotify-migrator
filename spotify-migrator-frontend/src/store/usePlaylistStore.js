import { create } from 'zustand';
import api from '../api/axios.js';
import { API_PATHS } from '../constants/apiEndpoints.js';

// Holds the playlist list, the selected playlist, and its tracks
const usePlaylistStore = create((set, get) => ({
  playlists: [],
  selectedPlaylist: null,
  tracks: [],
  loadingPlaylists: false,
  loadingTracks: false,
  playlistError: null,
  trackError: null,

  // Loads all playlists for the authenticated user from the backend
  fetchPlaylists: async () => {
    set({ loadingPlaylists: true, playlistError: null });
    try {
      const res = await api.get(API_PATHS.PLAYLISTS);
      set({ playlists: res.data.playlists, loadingPlaylists: false });
    } catch (err) {
      set({
        playlistError: err.response?.data?.error || 'Failed to load playlists.',
        loadingPlaylists: false,
      });
    }
  },

  // Selects a playlist and fetches its tracks; skips if already selected
  selectPlaylist: async (playlist) => {
    if (get().selectedPlaylist?.id === playlist.id) return;
    set({ selectedPlaylist: playlist, loadingTracks: true, trackError: null, tracks: [] });
    try {
      const res = await api.get(API_PATHS.PLAYLIST_ITEMS(playlist.id));
      set({ tracks: res.data.tracks, loadingTracks: false });
    } catch (err) {
      set({
        trackError: err.response?.data?.error || 'Failed to load tracks.',
        loadingTracks: false,
      });
    }
  },
}));

export default usePlaylistStore;
