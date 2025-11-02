import { Play, Heart } from 'lucide-react';
import { Song } from '../types';
import { usePlayerStore } from '../store/playerStore';

interface SongCardProps {
  song: Song;
  onPlay?: () => void;
}

export default function SongCard({ song, onPlay }: SongCardProps) {
  const { setCurrentSong, setQueue } = usePlayerStore();

  const handlePlay = () => {
    if (onPlay) {
      onPlay();
    } else {
      setCurrentSong(song);
      setQueue([song], 0);
    }
  };

  return (
    <div className="group relative bg-spotify-lightgray p-4 rounded-lg hover:bg-gray-700 transition cursor-pointer">
      <div className="relative mb-4">
        {song.cover_url ? (
          <img
            src={song.cover_url}
            alt={song.title}
            className="w-full aspect-square object-cover rounded-md"
          />
        ) : (
          <div className="w-full aspect-square bg-gray-800 rounded-md flex items-center justify-center">
            <span className="text-4xl text-gray-600">🎵</span>
          </div>
        )}
        <button
          onClick={handlePlay}
          className="absolute bottom-2 right-2 bg-spotify-green rounded-full p-3 shadow-lg opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all"
        >
          <Play size={20} fill="black" className="text-black" />
        </button>
      </div>

      <h3 className="text-white font-semibold truncate mb-2">{song.title}</h3>
      <p className="text-gray-400 text-sm truncate">
        {song.artist_name || 'Unknown Artist'}
      </p>
    </div>
  );
}
