import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../api/queryKeys.js';
import { getPlaylistTracks } from '../../api/services/playlistService.js';

// Fetches the tracks for a specific playlist.
// Only fires when a playlistId is provided; results are cached per playlist.
export function usePlaylistTracks(playlistId) {
  return useQuery({
    queryKey: QUERY_KEYS.TRACKS(playlistId),
    queryFn: () => getPlaylistTracks(playlistId),
    enabled: !!playlistId,
    staleTime: 5 * 60 * 1000,
  });
}
