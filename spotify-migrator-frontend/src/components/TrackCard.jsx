// Converts a track's duration from milliseconds to mm:ss format
function formatDuration(ms) {
  const totalSecs = Math.floor(ms / 1000);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Single track row showing index, cover thumbnail, title, album, artist, and duration
export default function TrackCard({ track, index, selected, onSelectionChange, selectionDisabled }) {
  // Prefer the smallest image (index 2) to keep the list snappy; fall back to largest
  const albumThumb =
    track.album?.images?.[2]?.url ?? track.album?.images?.[0]?.url ?? null;
  const artists = track.artists?.map((a) => a.name).join(', ') || 'Unknown Artist';
  const albumName = track.album?.name || 'Unknown Album';
  const duration = formatDuration(track.duration_ms);

  return (
    <div className="grid grid-cols-[1.5rem_2.5rem_1fr_1fr_1fr_4rem] gap-3 items-center px-4 py-2 rounded-md hover:bg-white/10 group transition-colors">
      <input
        type="checkbox"
        checked={selected}
        onChange={onSelectionChange}
        disabled={selectionDisabled}
        aria-label={`Select ${track.name}, track ${index}`}
        className="w-4 h-4 accent-spotify-green cursor-pointer disabled:cursor-not-allowed"
      />
      {/* Row number */}
      <span className="text-spotify-lightgray text-sm text-center select-none">
        {index}
      </span>

      {/* Cover + title */}
      <div className="flex items-center gap-3 min-w-0">
        {albumThumb ? (
          <img
            src={albumThumb}
            alt={albumName}
            className="w-10 h-10 rounded object-cover flex-shrink-0"
          />
        ) : (
          <div className="w-10 h-10 rounded bg-spotify-gray flex-shrink-0" />
        )}
        <span className="text-white text-sm font-medium truncate">{track.name}</span>
      </div>

      <span className="text-spotify-lightgray text-sm truncate">{albumName}</span>
      <span className="text-spotify-lightgray text-sm truncate">{artists}</span>
      <span className="text-spotify-lightgray text-sm text-right tabular-nums">{duration}</span>
    </div>
  );
}
