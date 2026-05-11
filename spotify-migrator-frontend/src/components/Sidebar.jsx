import PlaylistItem from './PlaylistItem.jsx';
import LoadingSpinner from './LoadingSpinner.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import { usePlaylists } from '../hooks/playlists/usePlaylists.js';

// Scrollable list of the user's playlists inside the sidebar
export default function Sidebar() {
  const { data: playlists = [], isLoading, error, refetch } = usePlaylists();

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <ErrorMessage
          message={error.response?.data?.error || 'Failed to load playlists.'}
          onRetry={refetch}
        />
      </div>
    );
  }

  if (playlists.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-spotify-lightgray text-sm text-center gap-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-10 h-10 opacity-40"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
          />
        </svg>
        <p>No playlists found</p>
      </div>
    );
  }

  return (
    <nav className="flex-1 overflow-y-auto py-2">
      {playlists.map((playlist) => (
        <PlaylistItem key={playlist.id} playlist={playlist} />
      ))}
    </nav>
  );
}
