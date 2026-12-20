import { useEffect } from 'react';
import Sidebar from './Sidebar.jsx';
import TrackList from './TrackList.jsx';
import useAuthStore from '../store/useAuthStore.js';
import usePlaylistStore from '../store/usePlaylistStore.js';

// Root layout for authenticated users: fixed sidebar + scrollable track area
export default function Dashboard() {
  const { logout } = useAuthStore();
  const { fetchPlaylists, selectedPlaylist, reset } = usePlaylistStore();

  useEffect(() => {
    fetchPlaylists();
    return reset;
  }, [fetchPlaylists, reset]);

  function handleLogout() {
    reset();
    logout();
  }

  return (
    <div className="flex h-screen bg-spotify-dark overflow-hidden">
      {/* Left sidebar */}
      <aside className="w-72 min-w-[288px] bg-black flex flex-col h-full overflow-hidden border-r border-white/5">
        <div className="flex items-center justify-between px-6 py-5 flex-shrink-0">
          <div className="flex items-center gap-2">
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6 fill-spotify-green"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
            </svg>
            <span className="text-white font-bold text-sm tracking-wide">Your Library</span>
          </div>
          <button
            onClick={handleLogout}
            className="text-spotify-lightgray hover:text-white text-xs transition-colors py-1 px-2 rounded hover:bg-white/10"
          >
            Logout
          </button>
        </div>
        <Sidebar />
      </aside>

      {/* Main track view */}
      <main className="flex-1 overflow-y-auto bg-gradient-to-b from-spotify-gray/60 to-spotify-dark">
        {selectedPlaylist ? (
          <TrackList key={selectedPlaylist.id} />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-spotify-lightgray gap-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-16 h-16 opacity-30"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
              />
            </svg>
            <p className="text-lg font-medium">Select a playlist to see its tracks</p>
          </div>
        )}
      </main>
    </div>
  );
}
