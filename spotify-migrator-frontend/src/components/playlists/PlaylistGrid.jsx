import { useState } from 'react';
import { usePlaylists } from '../../hooks/playlists/usePlaylists.js';
import PlaylistCard from './PlaylistCard.jsx';
import PlaylistActionModal from '../modals/PlaylistActionModal.jsx';

// Grid of all user playlists; clicking a card opens the action modal
export default function PlaylistGrid() {
  const { data: playlists = [] } = usePlaylists();
  const [activePlaylist, setActivePlaylist] = useState(null);

  return (
    <>
      <div className="p-8">
        <h2 className="text-white text-2xl font-bold mb-6">Your Playlists</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {playlists.map((playlist) => (
            <PlaylistCard
              key={playlist.id}
              playlist={playlist}
              onSelect={setActivePlaylist}
            />
          ))}
        </div>
      </div>

      {activePlaylist && (
        <PlaylistActionModal
          playlist={activePlaylist}
          onClose={() => setActivePlaylist(null)}
        />
      )}
    </>
  );
}
