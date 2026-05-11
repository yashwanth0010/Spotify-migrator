import api from '../axios.js';
import { API_PATHS } from '../../constants/apiEndpoints.js';

// Returns { authenticated: boolean } from the current session cookie
export const getMe = async () => {
  const res = await api.get(API_PATHS.AUTH_ME);
  return res.data;
};

// Destroys the server session; the backend clears the cookie
export const logout = async () => {
  await api.get(API_PATHS.AUTH_LOGOUT);
};
