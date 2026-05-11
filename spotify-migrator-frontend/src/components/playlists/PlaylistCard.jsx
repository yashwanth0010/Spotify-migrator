const MusicPlaceholder = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="w-10 h-10 text-spotify-lightgray opacity-40"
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
);

// Individual playlist card — clicking fires onSelect(playlist)
export default function PlaylistCard({ playlist, onSelect }) {
  const coverUrl = playlist.images?.[0]?.url;
  const songCount = playlist.tracks?.total ?? playlist.items?.total ?? 0;

  return (
    <button
      onClick={() => onSelect(playlist)}
      className="group w-full text-left bg-spotify-gray hover:bg-white/10 rounded-lg p-4 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-spotify-green"
    >
      <div className="aspect-square w-full mb-3 overflow-hidden rounded-md bg-black/30 flex items-center justify-center">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={playlist.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <MusicPlaceholder />
        )}
      </div>
      <p className="text-white font-semibold text-sm truncate leading-tight">{playlist.name}</p>
      <p className="text-spotify-lightgray text-xs mt-1">{songCount} songs</p>
    </button>
  );
}
