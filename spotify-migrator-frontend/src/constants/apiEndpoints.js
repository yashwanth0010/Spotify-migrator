// Backend API paths — used with the pre-configured axios instance (baseURL = VITE_API_URL)
export const API_PATHS = {
  AUTH_ME: '/auth/me',
  AUTH_LOGIN: '/auth/login',
  AUTH_LOGOUT: '/auth/logout',
  PLAYLISTS: '/api/playlists',
  PLAYLIST_ITEMS: (id) => `/api/playlists/${id}/items`,
};
