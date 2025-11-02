import { useEffect, useState } from 'react';
import { Song } from '../types';
import api from '../api/axios';
import SongCard from '../components/SongCard';
import { usePlayerStore } from '../store/playerStore';

export default function Home() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const { setQueue } = usePlayerStore();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [songsRes, recentRes] = await Promise.all([
          api.get('/songs'),
          api.get('/songs/user/recently-played').catch(() => ({ data: [] }))
        ]);

        setSongs(songsRes.data);
        setRecentlyPlayed(recentRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handlePlaySong = (song: Song, index: number, songList: Song[]) => {
    setQueue(songList, index);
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
      <h1 className="text-4xl font-bold text-white mb-8">Good evening</h1>

      {recentlyPlayed.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">Recently Played</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {recentlyPlayed.slice(0, 5).map((song, index) => (
              <SongCard
                key={song.id}
                song={song}
                onPlay={() => handlePlaySong(song, index, recentlyPlayed)}
              />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-2xl font-bold text-white mb-4">Popular Songs</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {songs.slice(0, 10).map((song, index) => (
            <SongCard
              key={song.id}
              song={song}
              onPlay={() => handlePlaySong(song, index, songs)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
