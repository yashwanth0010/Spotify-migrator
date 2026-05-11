import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../api/queryKeys.js';
import { getPlaylists } from '../../api/services/playlistService.js';
import { useAuth } from '../auth/useAuth.js';

// Fetches all playlists for the authenticated user.
// Only fires after the auth check confirms the session is valid.
export function usePlaylists() {
  const { data: auth } = useAuth();

  return useQuery({
    queryKey: QUERY_KEYS.PLAYLISTS,
    queryFn: getPlaylists,
    enabled: !!auth?.authenticated,
    staleTime: 2 * 60 * 1000,
  });
}
