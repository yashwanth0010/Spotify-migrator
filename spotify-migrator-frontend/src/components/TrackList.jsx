import { useEffect, useRef, useState } from 'react';
import usePlaylistStore from '../store/usePlaylistStore.js';
import { downloadPlaylistSongs } from '../api/download.js';
import TrackCard from './TrackCard.jsx';
import LoadingSpinner from './LoadingSpinner.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import DownloadOverlay from './DownloadOverlay.jsx';

// Playlist header banner + scrollable list of tracks
export default function TrackList() {
  const { selectedPlaylist, tracks, loadingTracks, trackError, selectPlaylist } =
    usePlaylistStore();

  const [selectedRows, setSelectedRows] = useState(new Set());
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(null);
  const [downloadError, setDownloadError] = useState('');
  const downloadRequest = useRef(null);
  const selectAllCheckbox = useRef(null);

  const allSelected = tracks.length > 0 && selectedRows.size === tracks.length;

  useEffect(() => {
    if (selectAllCheckbox.current) {
      selectAllCheckbox.current.indeterminate = selectedRows.size > 0 && !allSelected;
    }
  }, [selectedRows, allSelected]);

  useEffect(() => () => downloadRequest.current?.abort(), []);

  function toggleTrack(index) {
    setSelectedRows((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  function toggleAll() {
    setSelectedRows(allSelected ? new Set() : new Set(tracks.map((_, index) => index)));
  }

  async function handleDownload() {
    if (!selectedRows.size || downloadRequest.current) return;

    const titles = tracks.filter((_, index) => selectedRows.has(index)).map((track) => track.name);
    const controller = new AbortController();
    downloadRequest.current = controller;
    setDownloading(true);
    setDownloadError('');
    setProgress({ processed: 0, total: titles.length, failures: [] });

    try {
      await downloadPlaylistSongs(titles, { signal: controller.signal, onProgress: setProgress });
    } catch (error) {
      if (!controller.signal.aborted) {
        setDownloadError(error.response?.data?.error || error.message || 'Unable to download the selected songs.');
      }
    } finally {
      downloadRequest.current = null;
      if (!controller.signal.aborted) setDownloading(false);
    }
  }

  const coverImage = selectedPlaylist?.images?.[0]?.url;

  return (
    <div className="min-h-full">
      {downloading && <DownloadOverlay progress={progress} />}
      {/* Hero header with cover art and playlist metadata */}
      <div className="flex items-end gap-6 p-8 pb-6 bg-gradient-to-b from-white/10 to-transparent">
        {coverImage ? (
          <img
            src={coverImage}
            alt={selectedPlaylist.name}
            className="w-44 h-44 rounded-lg shadow-2xl object-cover flex-shrink-0"
          />
        ) : (
          <div className="w-44 h-44 rounded-lg bg-spotify-gray flex items-center justify-center flex-shrink-0 shadow-2xl">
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

        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-xs uppercase tracking-widest text-spotify-lightgray font-semibold">
            Playlist
          </span>
          <h1 className="text-4xl font-bold text-white leading-tight truncate">
            {selectedPlaylist.name}
          </h1>
          {selectedPlaylist.description && (
            <p
              className="text-spotify-lightgray text-sm mt-1"
              dangerouslySetInnerHTML={{ __html: selectedPlaylist.description }}
            />
          )}
          <p className="text-spotify-lightgray text-sm mt-1">
            {selectedPlaylist.tracks?.total ?? 0} songs
          </p>
        </div>
      </div>

      {/* Track content area */}
      <div className="px-6 pb-10">
        {loadingTracks && (
          <div className="flex justify-center py-16">
            <LoadingSpinner />
          </div>
        )}

        {trackError && !loadingTracks && (
          <div className="py-8">
            <ErrorMessage
              message={trackError}
              onRetry={() => selectPlaylist(selectedPlaylist)}
            />
          </div>
        )}

        {!loadingTracks && !trackError && tracks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-spotify-lightgray gap-2">
            <p className="text-lg font-medium">This playlist is empty</p>
            <p className="text-sm">Add songs on Spotify to see them here.</p>
          </div>
        )}

        {!loadingTracks && tracks.length > 0 && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4 px-4">
              <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
                <input
                  ref={selectAllCheckbox}
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  disabled={downloading}
                  className="w-4 h-4 accent-spotify-green cursor-pointer disabled:cursor-not-allowed"
                />
                Select all
                <span className="text-spotify-lightgray ml-2">{selectedRows.size} selected</span>
              </label>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!selectedRows.size || downloading}
                className="bg-spotify-green hover:bg-green-400 text-black font-bold rounded-full px-6 py-2 text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {downloading ? 'Downloading…' : 'Download MP3s'}
              </button>
            </div>

            {selectedRows.size > 1 && (
              <p className="px-4 mb-4 text-spotify-lightgray text-xs">
                If prompted, allow multiple downloads in your browser.
              </p>
            )}

            {progress && (
              <div className="px-4 mb-4 space-y-2 text-spotify-lightgray text-sm">
                <p role="status" aria-live="polite">
                  {downloading
                    ? `Processed ${progress.processed} of ${progress.total} songs…`
                    : `Prepared ${progress.processed - progress.failures.length} of ${progress.total} MP3 files for download.`}
                </p>
                {progress.failures.length > 0 && (
                  <details className="text-red-400">
                    <summary className="cursor-pointer">{progress.failures.length} songs failed</summary>
                    <ul className="mt-2 space-y-1 max-h-40 overflow-y-auto">
                      {progress.failures.map(({ index, title, message }) => (
                        <li key={index}>{title} — {message}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            )}
            {downloadError && <p role="alert" className="px-4 mb-4 text-red-400 text-sm">{downloadError}</p>}

            {/* Column header row */}
            <div className="grid grid-cols-[1.5rem_2.5rem_1fr_1fr_1fr_4rem] gap-3 px-4 py-2 border-b border-white/10 mb-1 text-spotify-lightgray text-xs uppercase tracking-wider">
              <span aria-hidden="true" />
              <span className="text-center">#</span>
              <span>Title</span>
              <span>Album</span>
              <span>Artist</span>
              <span className="text-right">Time</span>
            </div>

            <div>
              {tracks.map((track, index) => (
                <TrackCard
                  key={`${track.id}-${index}`}
                  track={track}
                  index={index + 1}
                  selected={selectedRows.has(index)}
                  onSelectionChange={() => toggleTrack(index)}
                  selectionDisabled={downloading}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
