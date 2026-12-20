import axios from 'axios';

// Single Axios instance used for all backend requests.
// withCredentials ensures the session cookie is sent on every request.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

// Redirect to the login page when the session has expired or was never created.
// Skip the redirect for /auth/me since that endpoint is used to check auth status
// on initial load — a 401 there is expected when the user isn't logged in.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCheck = error.config?.url?.includes('/auth/me');
    if (error.response?.status === 401 && !isAuthCheck) {
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export default api;
