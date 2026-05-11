import usePlaylistStore from '../store/usePlaylistStore.js';
import { usePlaylistTracks } from '../hooks/playlists/usePlaylistTracks.js';
import TrackCard from './TrackCard.jsx';
import LoadingSpinner from './LoadingSpinner.jsx';
import ErrorMessage from './ErrorMessage.jsx';

function stripHtml(html) {
  return html.replace(/<[^>]*>/g, '');
}

// Playlist header banner + scrollable list of tracks
export default function TrackList() {
  const { selectedPlaylist } = usePlaylistStore();
  const {
    data: tracks = [],
    isLoading,
    error,
    refetch,
  } = usePlaylistTracks(selectedPlaylist?.id);

  const coverImage = selectedPlaylist?.images?.[0]?.url;

  return (
    <div className="min-h-full">
      {/* Hero header with cover art and playlist metadata */}
      <div className="flex items-end gap-6 p-8 pb-6 bg-gradient-to-b from-white/10 to-transparent">
        {coverImage ? (
          <img
            src={coverImage}
            alt={selectedPlaylist.name}
            className="flex-shrink-0 object-cover rounded-lg shadow-2xl w-44 h-44"
          />
        ) : (
          <div className="flex items-center justify-center flex-shrink-0 rounded-lg shadow-2xl w-44 h-44 bg-spotify-gray">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-16 h-16 text-spotify-lightgray"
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
          </div>
        )}

        <div className="flex flex-col min-w-0 gap-1">
          <span className="text-xs font-semibold tracking-widest uppercase text-spotify-lightgray">
            Playlist
          </span>
          <h1 className="text-4xl font-bold leading-tight text-white truncate">
            {selectedPlaylist.name}
          </h1>
          {selectedPlaylist.description && (
            <p className="mt-1 text-sm text-spotify-lightgray">
              {stripHtml(selectedPlaylist.description)}
            </p>
          )}
          <p className="mt-1 text-sm text-spotify-lightgray">
            {selectedPlaylist.items?.total ?? 0} songs
          </p>
        </div>
      </div>

      {/* Track content area */}
      <div className="px-6 pb-10">
        {isLoading && (
          <div className="flex justify-center py-16">
            <LoadingSpinner />
          </div>
        )}

        {error && !isLoading && (
          <div className="py-8">
            <ErrorMessage
              message={error.response?.data?.error || 'Failed to load tracks.'}
              onRetry={refetch}
            />
          </div>
        )}

        {!isLoading && !error && tracks.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-spotify-lightgray">
            <p className="text-lg font-medium">This playlist is empty</p>
            <p className="text-sm">Add songs on Spotify to see them here.</p>
          </div>
        )}

        {!isLoading && tracks.length > 0 && (
          <>
            <div className="grid grid-cols-[2.5rem_1fr_1fr_1fr_4rem] gap-3 px-4 py-2 border-b border-white/10 mb-1 text-spotify-lightgray text-xs uppercase tracking-wider">
              <span className="text-center">#</span>
              <span>Title</span>
              <span>Album</span>
              <span>Artist</span>
              <span className="text-right">Time</span>
            </div>
            <div>
              {tracks.map((track, index) => (
                <TrackCard key={`${track.id}-${index}`} track={track} index={index + 1} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
