import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../api/queryKeys.js';
import { getMe } from '../../api/services/authService.js';

// Checks whether the browser session is authenticated.
// staleTime: Infinity — the result is considered fresh until the 401 interceptor
// in api/axios.js detects an expired session and redirects to "/".
export function useAuth() {
  return useQuery({
    queryKey: QUERY_KEYS.AUTH,
    queryFn: getMe,
    retry: false,
    staleTime: Infinity,
  });
}
