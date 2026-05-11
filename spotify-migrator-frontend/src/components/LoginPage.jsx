import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore.js';
import { API_PATHS } from '../constants/apiEndpoints.js';

const ERROR_MESSAGES = {
  state_mismatch: 'Security check failed. Please try again.',
  token_exchange_failed: 'Login failed. Please try again.',
  access_denied: 'Access was denied. Please approve the Spotify permissions.',
};

// Full-screen Spotify-themed login page
export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const { authenticated } = useAuthStore();
  const navigate = useNavigate();
  const error = searchParams.get('error');
  const apiUrl = import.meta.env.VITE_API_URL;

  // If the user already has a session, skip the login page
  useEffect(() => {
    if (authenticated) navigate('/dashboard', { replace: true });
  }, [authenticated, navigate]);

  function handleLogin() {
    window.location.href = `${apiUrl}${API_PATHS.AUTH_LOGIN}`;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-spotify-dark">
      <div className="flex flex-col items-center gap-8 p-12 bg-spotify-gray rounded-2xl shadow-2xl max-w-md w-full mx-4">
        {/* Spotify logo mark */}
        <svg
          viewBox="0 0 24 24"
          className="w-20 h-20 fill-spotify-green"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Spotify"
        >
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
        </svg>

        <div className="text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Spotify Migrator</h1>
          <p className="text-spotify-lightgray text-sm">
            View and manage your Spotify playlists
          </p>
        </div>

        {error && (
          <div className="w-full bg-red-900/40 border border-red-500 text-red-300 text-sm px-4 py-3 rounded-lg text-center">
            {ERROR_MESSAGES[error] ?? `Error: ${error}`}
          </div>
        )}

        <button
          onClick={handleLogin}
          className="w-full bg-spotify-green hover:bg-green-400 active:scale-95 text-black font-bold py-4 px-8 rounded-full text-base transition-all duration-150"
        >
          Login with Spotify
        </button>

        <p className="text-spotify-lightgray text-xs text-center">
          By logging in, you grant read-only access to your playlists.
        </p>
      </div>
    </div>
  );
}
