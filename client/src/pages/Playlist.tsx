import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Play, Clock, Trash2 } from 'lucide-react';
import { Playlist as PlaylistType, Song } from '../types';
import api from '../api/axios';
import { usePlayerStore } from '../store/playerStore';

export default function Playlist() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [playlist, setPlaylist] = useState<PlaylistType | null>(null);
  const [loading, setLoading] = useState(true);
  const { setQueue } = usePlayerStore();

  useEffect(() => {
    if (id) {
      fetchPlaylist();
    }
  }, [id]);

  const fetchPlaylist = async () => {
    try {
      const response = await api.get(`/playlists/${id}`);
      setPlaylist(response.data);
    } catch (error) {
      console.error('Error fetching playlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlayAll = () => {
    if (playlist?.songs && playlist.songs.length > 0) {
      setQueue(playlist.songs, 0);
    }
  };

  const handlePlaySong = (index: number) => {
    if (playlist?.songs) {
      setQueue(playlist.songs, index);
    }
  };

  const handleRemoveSong = async (songId: number) => {
    try {
      await api.delete(`/playlists/${id}/songs/${songId}`);
      fetchPlaylist();
    } catch (error) {
      console.error('Error removing song:', error);
    }
  };

  const handleDeletePlaylist = async () => {
    if (window.confirm('Are you sure you want to delete this playlist?')) {
      try {
        await api.delete(`/playlists/${id}`);
        navigate('/library');
      } catch (error) {
        console.error('Error deleting playlist:', error);
      }
    }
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

  if (!playlist) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-400">Playlist not found</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      {/* Header */}
      <div className="bg-gradient-to-b from-blue-800 to-spotify-gray p-8 pb-6">
        <div className="flex items-end space-x-6">
          {playlist.cover_url ? (
            <img
              src={playlist.cover_url}
              alt={playlist.name}
              className="w-48 h-48 rounded shadow-2xl"
            />
          ) : (
            <div className="w-48 h-48 bg-gray-800 rounded shadow-2xl flex items-center justify-center">
              <span className="text-6xl">🎵</span>
            </div>
          )}
          <div className="flex-1">
            <p className="text-sm font-semibold uppercase">Playlist</p>
            <h1 className="text-5xl font-bold text-white mb-4">
              {playlist.name}
            </h1>
            {playlist.description && (
              <p className="text-gray-300 mb-2">{playlist.description}</p>
            )}
            <p className="text-sm text-gray-300">
              {playlist.songs?.length || 0} songs
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-spotify-gray p-6 flex items-center space-x-4">
        <button
          onClick={handlePlayAll}
          disabled={!playlist.songs || playlist.songs.length === 0}
          className="bg-spotify-green rounded-full p-4 hover:scale-105 transition disabled:opacity-50"
        >
          <Play size={28} fill="black" className="text-black" />
        </button>
        <button
          onClick={handleDeletePlaylist}
          className="text-gray-400 hover:text-white transition"
        >
          <Trash2 size={24} />
        </button>
      </div>

      {/* Songs List */}
      <div className="px-8 py-4">
        {playlist.songs && playlist.songs.length > 0 ? (
          <div>
            <div className="grid grid-cols-[16px_4fr_3fr_1fr_80px] gap-4 px-4 py-2 border-b border-gray-800 text-gray-400 text-sm">
              <div>#</div>
              <div>TITLE</div>
              <div>ARTIST</div>
              <div className="flex justify-end">
                <Clock size={16} />
              </div>
              <div></div>
            </div>
            {playlist.songs.map((song, index) => (
              <div
                key={song.id}
                className="grid grid-cols-[16px_4fr_3fr_1fr_80px] gap-4 px-4 py-3 hover:bg-gray-800 rounded group"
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
                <div className="flex items-center justify-end">
                  <button
                    onClick={() => handleRemoveSong(song.id)}
                    className="text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-400">This playlist is empty</p>
          </div>
        )}
      </div>
    </div>
  );
}
