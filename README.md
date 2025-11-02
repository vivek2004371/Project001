# Spotify-Like Music Streaming App

A full-stack music streaming application inspired by Spotify, built with modern web technologies.

## Features

- **User Authentication**: Secure registration and login with JWT tokens
- **Music Player**: Full-featured audio player with play/pause, skip, volume control, and progress bar
- **Search**: Search for songs and artists in real-time
- **Playlists**: Create, manage, and organize your playlists
- **Favorites**: Like songs and access them quickly from your favorites
- **Recently Played**: Track your listening history
- **Responsive Design**: Beautiful Spotify-inspired UI built with Tailwind CSS

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite (build tool)
- React Router (navigation)
- Zustand (state management)
- Axios (HTTP client)
- Tailwind CSS (styling)
- Lucide React (icons)

### Backend
- Node.js + Express with TypeScript
- PostgreSQL (database)
- JSON Web Tokens (authentication)
- Bcrypt (password hashing)
- Express Validator (input validation)

## Project Structure

```
spotify-like-music-app/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── api/           # API configuration
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── store/         # Zustand state management
│   │   ├── types/         # TypeScript types
│   │   ├── App.tsx        # Main app component
│   │   └── main.tsx       # Entry point
│   └── package.json
│
├── server/                # Backend Express application
│   ├── src/
│   │   ├── db/           # Database configuration and schema
│   │   ├── middleware/   # Express middleware
│   │   ├── routes/       # API routes
│   │   └── index.ts      # Server entry point
│   └── package.json
│
└── package.json          # Root package.json

```

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd spotify-like-music-app
```

### 2. Install dependencies

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
cd ..
```

### 3. Set up the database

Create a PostgreSQL database:

```bash
createdb spotify_clone
```

Run the schema to create tables:

```bash
psql spotify_clone < server/src/db/schema.sql
```

### 4. Configure environment variables

Create a `.env` file in the `server` directory:

```bash
cd server
cp .env.example .env
```

Edit the `.env` file with your configuration:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/spotify_clone
JWT_SECRET=your_secure_random_secret_key_here
NODE_ENV=development
```

**Important**: Generate a strong JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Running the Application

### Development Mode

From the root directory, run both frontend and backend concurrently:

```bash
npm run dev
```

Or run them separately:

```bash
# Terminal 1 - Backend (from root)
npm run dev:server

# Terminal 2 - Frontend (from root)
npm run dev:client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Production Build

```bash
# Build both client and server
npm run build

# Start the server
cd server
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Songs
- `GET /api/songs` - Get all songs
- `GET /api/songs/:id` - Get song by ID
- `GET /api/songs/search/:query` - Search songs
- `POST /api/songs/:id/play` - Increment play count (requires auth)
- `GET /api/songs/user/recently-played` - Get recently played songs (requires auth)

### Playlists
- `GET /api/playlists` - Get user's playlists (requires auth)
- `GET /api/playlists/:id` - Get playlist with songs (requires auth)
- `POST /api/playlists` - Create playlist (requires auth)
- `PUT /api/playlists/:id` - Update playlist (requires auth)
- `DELETE /api/playlists/:id` - Delete playlist (requires auth)
- `POST /api/playlists/:id/songs` - Add song to playlist (requires auth)
- `DELETE /api/playlists/:id/songs/:songId` - Remove song from playlist (requires auth)

### Favorites
- `GET /api/favorites` - Get favorite songs (requires auth)
- `POST /api/favorites/:songId` - Add song to favorites (requires auth)
- `DELETE /api/favorites/:songId` - Remove song from favorites (requires auth)
- `GET /api/favorites/check/:songId` - Check if song is favorited (requires auth)

## Database Schema

The application uses PostgreSQL with the following main tables:

- **users** - User accounts and authentication
- **artists** - Music artists
- **albums** - Music albums
- **songs** - Individual songs/tracks
- **playlists** - User-created playlists
- **playlist_songs** - Many-to-many relationship between playlists and songs
- **user_favorites** - User's favorite songs
- **recently_played** - User's listening history

## Adding Sample Data

To add sample music data, you'll need to:

1. Insert artist records into the `artists` table
2. Insert album records into the `albums` table
3. Insert song records with audio URLs into the `songs` table

**Note**: Audio files need to be hosted somewhere accessible (e.g., AWS S3, cloud storage, or a CDN). Update the `audio_url` field accordingly.

Example SQL:

```sql
-- Insert sample artist
INSERT INTO artists (name, bio, image_url) VALUES
('Sample Artist', 'A great musician', 'https://example.com/artist.jpg');

-- Insert sample album
INSERT INTO albums (title, artist_id, cover_url, release_year) VALUES
('Sample Album', 1, 'https://example.com/album.jpg', 2024);

-- Insert sample song
INSERT INTO songs (title, artist_id, album_id, duration, audio_url, cover_url) VALUES
('Sample Song', 1, 1, 180, 'https://example.com/song.mp3', 'https://example.com/cover.jpg');
```

## Features to Implement

- [ ] Upload music files
- [ ] Artist profiles
- [ ] Album pages
- [ ] Queue management
- [ ] Shuffle and repeat modes
- [ ] Share playlists
- [ ] Follow artists
- [ ] Recommendations
- [ ] Audio visualization
- [ ] Lyrics display
- [ ] Mobile app

## Security Notes

- Passwords are hashed using bcrypt
- JWT tokens are used for authentication
- Input validation is performed on all API endpoints
- SQL injection protection via parameterized queries
- CORS is enabled for cross-origin requests

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License

## Acknowledgments

- UI design inspired by Spotify
- Icons from Lucide React
- Built with modern web technologies

---

**Happy Listening!** 🎵
