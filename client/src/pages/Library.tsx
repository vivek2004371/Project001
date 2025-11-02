import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Music2 } from 'lucide-react';
import { Playlist } from '../types';
import api from '../api/axios';

export default function Library() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const fetchPlaylists = async () => {
    try {
      const response = await api.get('/playlists');
      setPlaylists(response.data);
    } catch (error) {
      console.error('Error fetching playlists:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold text-white">Your Library</h1>
        <Link
          to="/playlist/new"
          className="bg-spotify-green text-black px-6 py-2 rounded-full font-semibold hover:scale-105 transition"
        >
          Create Playlist
        </Link>
      </div>

      {playlists.length === 0 ? (
        <div className="text-center py-20">
          <Music2 size={64} className="text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">
            Create your first playlist
          </h2>
          <p className="text-gray-400 mb-6">
            It's easy, we'll help you
          </p>
          <Link
            to="/playlist/new"
            className="inline-block bg-white text-black px-8 py-3 rounded-full font-semibold hover:scale-105 transition"
          >
            Create playlist
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {playlists.map((playlist) => (
            <Link
              key={playlist.id}
              to={`/playlist/${playlist.id}`}
              className="group bg-spotify-lightgray p-4 rounded-lg hover:bg-gray-700 transition"
            >
              {playlist.cover_url ? (
                <img
                  src={playlist.cover_url}
                  alt={playlist.name}
                  className="w-full aspect-square object-cover rounded-md mb-4"
                />
              ) : (
                <div className="w-full aspect-square bg-gray-800 rounded-md flex items-center justify-center mb-4">
                  <Music2 size={48} className="text-gray-600" />
                </div>
              )}
              <h3 className="text-white font-semibold truncate mb-2">
                {playlist.name}
              </h3>
              <p className="text-gray-400 text-sm truncate">
                {playlist.description || 'Playlist'}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
