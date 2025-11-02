import { useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { Song } from '../types';
import api from '../api/axios';
import SongCard from '../components/SongCard';
import { usePlayerStore } from '../store/playerStore';

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const { setQueue } = usePlayerStore();

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const response = await api.get(`/songs/search/${searchQuery}`);
      setResults(response.data);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    handleSearch(value);
  };

  const handlePlaySong = (song: Song, index: number) => {
    setQueue(results, index);
  };

  return (
    <div className="p-8">
      <div className="max-w-2xl mb-8">
        <div className="relative">
          <SearchIcon
            className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={24}
          />
          <input
            type="text"
            placeholder="Search for songs or artists..."
            value={query}
            onChange={handleInputChange}
            className="w-full bg-white text-black rounded-full py-3 pl-14 pr-6 text-lg outline-none"
          />
        </div>
      </div>

      {loading && (
        <div className="text-center text-gray-400">Searching...</div>
      )}

      {!loading && results.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">
            Search Results ({results.length})
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {results.map((song, index) => (
              <SongCard
                key={song.id}
                song={song}
                onPlay={() => handlePlaySong(song, index)}
              />
            ))}
          </div>
        </div>
      )}

      {!loading && query && results.length === 0 && (
        <div className="text-center text-gray-400">
          No results found for "{query}"
        </div>
      )}
    </div>
  );
}
