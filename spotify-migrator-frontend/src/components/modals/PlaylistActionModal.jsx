import { useState } from 'react';
import ModalOverlay from './ModalOverlay.jsx';
import DownloadDetailsModal from './DownloadDetailsModal.jsx';

const DisabledAction = ({ label }) => (
  <div className="flex flex-col items-center gap-1">
    <button
      disabled
      className="w-full bg-white/5 border border-white/10 text-white/30 font-semibold py-3 px-4 rounded-lg cursor-not-allowed text-sm"
    >
      {label}
    </button>
    <span className="text-spotify-lightgray/50 text-xs">Feature in progress</span>
  </div>
);

export default function PlaylistActionModal({ playlist, onClose }) {
  const [showDownload, setShowDownload] = useState(false);

  if (showDownload) {
    return (
      <DownloadDetailsModal
        playlist={playlist}
        onClose={onClose}
        onBack={() => setShowDownload(false)}
      />
    );
  }

  const coverUrl = playlist.images?.[0]?.url;

  return (
    <ModalOverlay onClose={onClose}>
      <div className="bg-spotify-gray rounded-xl p-6 w-80 flex flex-col gap-4 shadow-2xl">
        {/* Playlist info header */}
        <div className="flex items-center gap-3 pb-3 border-b border-white/10">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={playlist.name}
              className="w-12 h-12 rounded-md object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-md bg-spotify-dark flex-shrink-0" />
          )}
          <div className="min-w-0">
            <p className="text-white font-semibold text-sm truncate">{playlist.name}</p>
            <p className="text-spotify-lightgray text-xs">
              {playlist.tracks?.total ?? playlist.items?.total ?? 0} songs
            </p>
          </div>
        </div>

        {/* Button 1 — Download Details (enabled) */}
        <button
          onClick={() => setShowDownload(true)}
          className="w-full bg-spotify-green hover:bg-green-400 active:bg-green-600 text-black font-bold py-3 px-4 rounded-lg transition-colors text-sm"
        >
          Download Details
        </button>

        {/* Button 2 — Download All Songs (disabled) */}
        <DisabledAction label="Download All Songs" />

        {/* Button 3 — Migrate to Other Cloud (disabled) */}
        <DisabledAction label="Migrate to Other Cloud" />
      </div>
    </ModalOverlay>
  );
}
