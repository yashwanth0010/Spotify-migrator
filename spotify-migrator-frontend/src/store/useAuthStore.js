import { create } from 'zustand';
import api from '../api/axios.js';
import { API_PATHS } from '../constants/apiEndpoints.js';

// Global authentication state — shared across all components via Zustand
const useAuthStore = create((set) => ({
  authenticated: false,
  loading: true,

  // Asks the backend whether the current browser session has a valid token
  checkAuth: async () => {
    try {
      const res = await api.get(API_PATHS.AUTH_ME);
      set({ authenticated: res.data.authenticated, loading: false });
    } catch {
      set({ authenticated: false, loading: false });
    }
  },

  // Calls the backend logout endpoint and clears local state
  logout: async () => {
    try {
      await api.get(API_PATHS.AUTH_LOGOUT);
    } finally {
      set({ authenticated: false });
    }
  },
}));

export default useAuthStore;
