import { Home, Search, Library, Plus, Heart } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function Sidebar() {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="w-64 bg-black h-full flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-white">Spotify Clone</h1>
      </div>

      <nav className="flex-1">
        <Link
          to="/"
          className={`flex items-center px-6 py-3 text-gray-400 hover:text-white transition ${
            isActive('/') ? 'text-white' : ''
          }`}
        >
          <Home size={24} className="mr-4" />
          <span className="font-semibold">Home</span>
        </Link>

        <Link
          to="/search"
          className={`flex items-center px-6 py-3 text-gray-400 hover:text-white transition ${
            isActive('/search') ? 'text-white' : ''
          }`}
        >
          <Search size={24} className="mr-4" />
          <span className="font-semibold">Search</span>
        </Link>

        <Link
          to="/library"
          className={`flex items-center px-6 py-3 text-gray-400 hover:text-white transition ${
            isActive('/library') ? 'text-white' : ''
          }`}
        >
          <Library size={24} className="mr-4" />
          <span className="font-semibold">Your Library</span>
        </Link>

        <div className="mt-6">
          <Link
            to="/playlist/new"
            className="flex items-center px-6 py-3 text-gray-400 hover:text-white transition"
          >
            <Plus size={24} className="mr-4" />
            <span className="font-semibold">Create Playlist</span>
          </Link>

          <Link
            to="/favorites"
            className={`flex items-center px-6 py-3 text-gray-400 hover:text-white transition ${
              isActive('/favorites') ? 'text-white' : ''
            }`}
          >
            <Heart size={24} className="mr-4" fill={isActive('/favorites') ? 'currentColor' : 'none'} />
            <span className="font-semibold">Liked Songs</span>
          </Link>
        </div>
      </nav>

      <div className="p-6 border-t border-gray-800">
        <Link to="/profile" className="text-gray-400 hover:text-white text-sm">
          Profile
        </Link>
      </div>
    </div>
  );
}
