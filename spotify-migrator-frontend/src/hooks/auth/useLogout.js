import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../api/queryKeys.js';
import { logout as logoutService } from '../../api/services/authService.js';

// Logs the user out: calls the backend, then wipes all cached server state
// and navigates to the login page.
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutService,
    onSettled: () => {
      queryClient.setQueryData(QUERY_KEYS.AUTH, { authenticated: false });
      queryClient.removeQueries({ queryKey: QUERY_KEYS.PLAYLISTS });
      queryClient.removeQueries({ queryKey: ['tracks'] });
      window.location.href = '/';
    },
  });
}
