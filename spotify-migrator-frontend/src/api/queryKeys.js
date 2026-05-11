// Centralised TanStack Query key factory.
// Every useQuery / useMutation in the project must reference keys from here
// so that invalidation and cache lookups stay consistent.
export const QUERY_KEYS = {
  AUTH: ['auth'],
  PLAYLISTS: ['playlists'],
  TRACKS: (playlistId) => ['tracks', playlistId],
};
