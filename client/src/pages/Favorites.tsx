import { useEffect, useState } from 'react';
import { Heart, Play, Clock } from 'lucide-react';
import { Song } from '../types';
import api from '../api/axios';
import { usePlayerStore } from '../store/playerStore';

export default function Favorites() {
  const [favorites, setFavorites] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const { setQueue } = usePlayerStore();

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const response = await api.get('/favorites');
      setFavorites(response.data);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlayAll = () => {
    if (favorites.length > 0) {
      setQueue(favorites, 0);
    }
  };

  const handlePlaySong = (index: number) => {
    setQueue(favorites, index);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      {/* Header */}
      <div className="bg-gradient-to-b from-purple-800 to-spotify-gray p-8 pb-6">
        <div className="flex items-end space-x-6">
          <div className="w-48 h-48 bg-gradient-to-br from-purple-600 to-blue-600 rounded shadow-2xl flex items-center justify-center">
            <Heart size={80} fill="white" className="text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold uppercase">Playlist</p>
            <h1 className="text-5xl font-bold text-white mb-4">
              Liked Songs
            </h1>
            <p className="text-sm text-gray-300">
              {favorites.length} songs
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-spotify-gray p-6">
        <button
          onClick={handlePlayAll}
          disabled={favorites.length === 0}
          className="bg-spotify-green rounded-full p-4 hover:scale-105 transition disabled:opacity-50"
        >
          <Play size={28} fill="black" className="text-black" />
        </button>
      </div>

      {/* Songs List */}
      <div className="px-8 py-4">
        {favorites.length > 0 ? (
          <div>
            <div className="grid grid-cols-[16px_4fr_3fr_1fr] gap-4 px-4 py-2 border-b border-gray-800 text-gray-400 text-sm">
              <div>#</div>
              <div>TITLE</div>
              <div>ARTIST</div>
              <div className="flex justify-end">
                <Clock size={16} />
              </div>
            </div>
            {favorites.map((song, index) => (
              <div
                key={song.id}
                className="grid grid-cols-[16px_4fr_3fr_1fr] gap-4 px-4 py-3 hover:bg-gray-800 rounded group"
              >
                <div className="flex items-center text-gray-400">
                  <span className="group-hover:hidden">{index + 1}</span>
                  <button
                    onClick={() => handlePlaySong(index)}
                    className="hidden group-hover:block"
                  >
                    <Play size={16} fill="white" />
                  </button>
                </div>
                <div className="flex items-center space-x-3">
                  {song.cover_url && (
                    <img
                      src={song.cover_url}
                      alt={song.title}
                      className="w-10 h-10 rounded"
                    />
                  )}
                  <div>
                    <p className="text-white">{song.title}</p>
                  </div>
                </div>
                <div className="flex items-center text-gray-400">
                  {song.artist_name || 'Unknown Artist'}
                </div>
                <div className="flex items-center justify-end text-gray-400">
                  {formatDuration(song.duration)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Heart size={64} className="text-gray-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">
              Songs you like will appear here
            </h2>
            <p className="text-gray-400">
              Save songs by tapping the heart icon
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
