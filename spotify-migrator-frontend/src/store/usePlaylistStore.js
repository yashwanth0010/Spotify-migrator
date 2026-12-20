import { create } from 'zustand';
import api from '../api/axios.js';

let trackRequest;
let playlistRequest;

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
    playlistRequest?.abort();
    const controller = new AbortController();
    playlistRequest = controller;
    set({ loadingPlaylists: true, playlistError: null });
    try {
      const res = await api.get('/api/playlists', { signal: controller.signal });
      if (controller.signal.aborted) return;
      set({ playlists: res.data.playlists, loadingPlaylists: false });
    } catch (err) {
      if (controller.signal.aborted) return;
      set({
        playlistError: err.response?.data?.error || 'Failed to load playlists.',
        loadingPlaylists: false,
      });
    } finally {
      if (playlistRequest === controller) playlistRequest = null;
    }
  },

  // A new playlist selection cancels the previous track request.
  selectPlaylist: async (playlist) => {
    if (get().selectedPlaylist?.id === playlist.id && !get().trackError) return;
    trackRequest?.abort();
    const controller = new AbortController();
    trackRequest = controller;
    set({ selectedPlaylist: playlist, loadingTracks: true, trackError: null, tracks: [] });
    try {
      const res = await api.get(`/api/playlists/${playlist.id}/tracks`, { signal: controller.signal });
      if (controller.signal.aborted) return;
      set({ tracks: res.data.tracks, loadingTracks: false });
    } catch (err) {
      if (controller.signal.aborted) return;
      set({
        trackError: err.response?.data?.error || 'Failed to load tracks.',
        loadingTracks: false,
      });
    } finally {
      if (trackRequest === controller) trackRequest = null;
    }
  },

  reset: () => {
    playlistRequest?.abort();
    trackRequest?.abort();
    playlistRequest = null;
    trackRequest = null;
    set({
      playlists: [],
      selectedPlaylist: null,
      tracks: [],
      loadingPlaylists: false,
      loadingTracks: false,
      playlistError: null,
      trackError: null,
    });
  },
}));

export default usePlaylistStore;
