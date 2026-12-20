import { useEffect, useRef, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore.js';
import { downloadSong, MAX_SONG_QUERY_LENGTH } from '../api/download.js';
import DownloadOverlay from './DownloadOverlay.jsx';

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
  const [query, setQuery] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const downloadRequest = useRef(null);

  // If the user already has a session, skip the login page
  useEffect(() => {
    if (authenticated) navigate('/dashboard', { replace: true });
  }, [authenticated, navigate]);

  useEffect(() => () => downloadRequest.current?.abort(), []);

  function handleLogin() {
    window.location.href = `${apiUrl}/auth/login`;
  }

  async function handleDownload(event) {
    event.preventDefault();
    if (!query.trim() || downloadRequest.current) return;

    const controller = new AbortController();
    downloadRequest.current = controller;
    setDownloading(true);
    setDownloadError('');
    try {
      await downloadSong(query, { signal: controller.signal });
    } catch (error) {
      if (!controller.signal.aborted) setDownloadError(error.message);
    } finally {
      downloadRequest.current = null;
      if (!controller.signal.aborted) setDownloading(false);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-spotify-dark py-8">
      {downloading && <DownloadOverlay />}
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

       <div className="relative group w-full">
        <button
          disabled
          onClick={handleLogin}
          className="w-full bg-spotify-green opacity-50 pointer-events-none text-black font-bold py-4 px-8 rounded-full text-base"
        >
          Login with Spotify
        </button>

        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-gray-800 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          Login not available now Because of licensing issues. Use Without Login Download feature.
        </span>
      </div>

        <p className="text-spotify-lightgray text-xs text-center">
          By logging in, you grant read-only access to your playlists.
        </p>

        <form onSubmit={handleDownload} className="w-full border-t border-white/10 pt-6 flex flex-col gap-3">
          <label htmlFor="song-query" className="text-white font-semibold text-sm">
            Download a song without signing in
          </label>
          <input
            id="song-query"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setDownloadError('');
            }}
            maxLength={MAX_SONG_QUERY_LENGTH}
            placeholder="Enter a song title"
            disabled={downloading}
            required
            className="w-full rounded-lg bg-spotify-dark border border-white/20 focus:border-spotify-green focus:outline-none px-4 py-3 text-sm text-white placeholder:text-spotify-lightgray disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!query.trim() || downloading}
            className="w-full rounded-full border border-spotify-green text-spotify-green hover:bg-spotify-green/10 font-bold py-3 px-4 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {downloading ? 'Downloading…' : 'Download MP3'}
          </button>
          {downloadError && <p role="alert" className="text-red-400 text-sm">{downloadError}</p>}
        </form>
      </div>
    </div>
  );
}
