import { create } from 'zustand';

// Holds only UI selection state.
// Server data (playlists, tracks) is managed by TanStack Query hooks.
const usePlaylistStore = create((set) => ({
  selectedPlaylist: null,
  setSelectedPlaylist: (playlist) => set({ selectedPlaylist: playlist }),
  clearSelectedPlaylist: () => set({ selectedPlaylist: null }),
}));

export default usePlaylistStore;
