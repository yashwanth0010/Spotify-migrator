import { useState } from 'react';
import ModalOverlay from './ModalOverlay.jsx';
import { EXPORT_FORMATS, downloadPlaylistDetails } from '../../utils/downloadUtils.js';

export default function DownloadDetailsModal({ playlist, onClose, onBack }) {
  const [format, setFormat] = useState('json');
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState(null);

  const handleDownload = async () => {
    setDownloading(true);
    setError(null);
    try {
      await downloadPlaylistDetails(playlist, format);
      onClose();
    } catch {
      setError('Download failed. Please try again.');
      setDownloading(false);
    }
  };

  return (
    <ModalOverlay onClose={onClose}>
      <div className="bg-spotify-gray rounded-xl p-6 w-80 flex flex-col gap-5 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-white font-bold text-base">Download Details</h3>
          <button
            onClick={onBack}
            className="text-spotify-lightgray hover:text-white text-xs transition-colors"
          >
            ← Back
          </button>
        </div>

        {/* Playlist name */}
        <p className="text-spotify-lightgray text-sm truncate -mt-2">{playlist.name}</p>

        {/* Format selector */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="format-select"
            className="text-spotify-lightgray text-xs font-semibold uppercase tracking-wider"
          >
            Select Format / Type
          </label>
          <select
            id="format-select"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="bg-spotify-dark border border-white/10 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-spotify-green cursor-pointer"
          >
            {EXPORT_FORMATS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="text-red-400 text-xs -mt-1">{error}</p>}

        {/* Download button */}
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="w-full bg-spotify-green hover:bg-green-400 disabled:bg-green-900 disabled:cursor-not-allowed text-black font-bold py-3 rounded-lg transition-colors text-sm"
        >
          {downloading ? 'Downloading…' : 'Download'}
        </button>
      </div>
    </ModalOverlay>
  );
}
