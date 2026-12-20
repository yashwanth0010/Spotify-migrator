import usePlaylistStore from '../store/usePlaylistStore.js';

// Single playlist row in the sidebar; highlights when selected
export default function PlaylistItem({ playlist }) {
  const { selectedPlaylist, selectPlaylist } = usePlaylistStore();
  const isSelected = selectedPlaylist?.id === playlist.id;
  const imageUrl = playlist.images?.[0]?.url;
  const trackCount = playlist.tracks?.total ?? 0;

  return (
    <button
      onClick={() => selectPlaylist(playlist)}
      className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-white/10 transition-colors text-left ${
        isSelected ? 'bg-white/10' : ''
      }`}
    >
      {/* Playlist cover or placeholder */}
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={playlist.name}
          className="w-12 h-12 rounded object-cover flex-shrink-0 shadow"
        />
      ) : (
        <div className="w-12 h-12 rounded bg-spotify-gray flex items-center justify-center flex-shrink-0">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-6 h-6 text-spotify-lightgray"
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
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-medium truncate ${
            isSelected ? 'text-spotify-green' : 'text-white'
          }`}
        >
          {playlist.name}
        </p>
        <p className="text-xs text-spotify-lightgray">
          {trackCount} {trackCount === 1 ? 'song' : 'songs'}
        </p>
      </div>
    </button>
  );
}
