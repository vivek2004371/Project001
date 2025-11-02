# Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Client Side                          │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              React Frontend (Port 3000)                 │ │
│  │                                                          │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │ │
│  │  │   Pages      │  │  Components  │  │    Stores    │ │ │
│  │  │              │  │              │  │              │ │ │
│  │  │ - Home       │  │ - Sidebar    │  │ - Auth       │ │ │
│  │  │ - Search     │  │ - Player     │  │ - Player     │ │ │
│  │  │ - Library    │  │ - SongCard   │  │              │ │ │
│  │  │ - Playlist   │  │              │  │              │ │ │
│  │  │ - Favorites  │  │              │  │              │ │ │
│  │  │ - Login      │  │              │  │              │ │ │
│  │  │ - Register   │  │              │  │              │ │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘ │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/REST API
                              │ (Axios)
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         Server Side                          │
│  ┌────────────────────────────────────────────────────────┐ │
│  │            Express Backend (Port 5000)                  │ │
│  │                                                          │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │ │
│  │  │  Middleware  │  │    Routes    │  │   Database   │ │ │
│  │  │              │  │              │  │              │ │ │
│  │  │ - Auth       │  │ - /auth      │  │ - Pool       │ │ │
│  │  │ - CORS       │  │ - /songs     │  │ - Queries    │ │ │
│  │  │ - Validation │  │ - /playlists │  │              │ │ │
│  │  │              │  │ - /favorites │  │              │ │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘ │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ SQL
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    PostgreSQL Database                       │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  users   │  │ artists  │  │  albums  │  │  songs   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│                                                              │
│  ┌──────────┐  ┌──────────────┐  ┌──────────────────┐     │
│  │playlists │  │playlist_songs│  │  user_favorites  │     │
│  └──────────┘  └──────────────┘  └──────────────────┘     │
│                                                              │
│  ┌──────────────────┐                                       │
│  │ recently_played  │                                       │
│  └──────────────────┘                                       │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### Authentication Flow
```
1. User submits credentials
   ├─> POST /api/auth/login or /api/auth/register
   └─> Server validates and creates JWT token
       ├─> Token stored in localStorage
       └─> User redirected to home page

2. Subsequent requests
   ├─> Token sent in Authorization header
   └─> Server validates token via middleware
       ├─> Valid: Request proceeds
       └─> Invalid: 401 Unauthorized
```

### Music Playback Flow
```
1. User clicks play on a song
   ├─> Song added to player queue
   └─> Audio element loads song.audio_url

2. Playback starts
   ├─> POST /api/songs/:id/play (increment play count)
   ├─> Add to recently_played table
   └─> Audio plays through HTML5 audio element

3. Player controls
   ├─> Play/Pause: Toggle isPlaying state
   ├─> Next/Previous: Navigate queue
   ├─> Seek: Update audio currentTime
   └─> Volume: Update audio volume
```

### Playlist Management Flow
```
1. Create Playlist
   ├─> POST /api/playlists
   └─> Insert into playlists table

2. Add Song to Playlist
   ├─> POST /api/playlists/:id/songs
   └─> Insert into playlist_songs junction table

3. View Playlist
   ├─> GET /api/playlists/:id
   └─> JOIN playlists with songs via playlist_songs
```

## Technology Stack Details

### Frontend Technologies
- **React 18**: UI library with hooks
- **TypeScript**: Type-safe JavaScript
- **Vite**: Fast build tool and dev server
- **React Router v6**: Client-side routing
- **Zustand**: Lightweight state management
- **Axios**: HTTP client with interceptors
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library

### Backend Technologies
- **Node.js**: JavaScript runtime
- **Express 4**: Web application framework
- **TypeScript**: Type-safe JavaScript
- **pg**: PostgreSQL client
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **express-validator**: Request validation
- **cors**: Cross-origin resource sharing
- **dotenv**: Environment variable management

### Database
- **PostgreSQL**: Relational database
  - ACID compliance
  - Complex queries with JOINs
  - Full-text search capabilities
  - Indexes for performance

## Security Features

### Authentication
- Password hashing with bcrypt (10 rounds)
- JWT tokens with 7-day expiration
- Secure token storage in localStorage
- Protected routes requiring authentication

### API Security
- Input validation on all endpoints
- SQL injection prevention (parameterized queries)
- CORS configuration
- Error handling middleware
- Authorization checks for user-owned resources

### Best Practices
- Environment variables for sensitive data
- No passwords in code or version control
- HTTP-only considerations for production
- Rate limiting (recommended for production)
- SSL/TLS for production deployment

## State Management

### Client State (Zustand)

**Auth Store** (`authStore.ts`)
```typescript
{
  user: User | null,
  token: string | null,
  setAuth: (user, token) => void,
  logout: () => void
}
```

**Player Store** (`playerStore.ts`)
```typescript
{
  currentSong: Song | null,
  isPlaying: boolean,
  queue: Song[],
  currentIndex: number,
  volume: number,
  // ... actions
}
```

## API Endpoints Summary

### Public Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Protected Endpoints (Require Auth)
- **Songs**
  - `GET /api/songs` - List all songs
  - `GET /api/songs/:id` - Get song details
  - `GET /api/songs/search/:query` - Search songs
  - `POST /api/songs/:id/play` - Track play
  - `GET /api/songs/user/recently-played` - History

- **Playlists**
  - `GET /api/playlists` - User's playlists
  - `POST /api/playlists` - Create playlist
  - `GET /api/playlists/:id` - Playlist with songs
  - `PUT /api/playlists/:id` - Update playlist
  - `DELETE /api/playlists/:id` - Delete playlist
  - `POST /api/playlists/:id/songs` - Add song
  - `DELETE /api/playlists/:id/songs/:songId` - Remove song

- **Favorites**
  - `GET /api/favorites` - User's favorites
  - `POST /api/favorites/:songId` - Add favorite
  - `DELETE /api/favorites/:songId` - Remove favorite
  - `GET /api/favorites/check/:songId` - Check status

## Database Schema

### Entity Relationships
```
users (1) ─────< (N) playlists
                     │
                     │ (N)
                     │
                     ▼
                 playlist_songs (junction)
                     │
                     │ (N)
                     ▼
artists (1) ─────< (N) songs
    │                  │
    │                  │
    │ (1)              │ (N)
    │                  │
    ▼                  ▼
albums (1) ─────< (N) songs

users (1) ─────< (N) user_favorites ───< (N) songs
users (1) ─────< (N) recently_played ───< (N) songs
```

## Performance Considerations

### Database Optimization
- Indexes on foreign keys
- Indexes on frequently queried fields
- Connection pooling with pg
- Prepared statements for security and speed

### Frontend Optimization
- Code splitting with React Router
- Lazy loading of routes
- Memoization of expensive computations
- Efficient re-renders with Zustand

### Caching Strategy
- Token persistence in localStorage
- Browser caching for static assets
- Consider Redis for session storage (production)

## Deployment Architecture (Recommended)

```
┌─────────────┐
│   CDN/Edge  │  (Static Assets)
└──────┬──────┘
       │
┌──────▼──────┐
│  Frontend   │  (Vercel, Netlify, AWS S3 + CloudFront)
└──────┬──────┘
       │
┌──────▼──────┐
│  Backend    │  (Heroku, AWS EC2/ECS, DigitalOcean)
└──────┬──────┘
       │
┌──────▼──────┐
│  Database   │  (AWS RDS, Heroku Postgres, Supabase)
└─────────────┘

┌─────────────┐
│  File Store │  (AWS S3, Cloudflare R2, Backblaze B2)
└─────────────┘  (Audio files, images)
```

## Future Enhancements

1. **Performance**
   - Implement caching layer (Redis)
   - Add pagination for large datasets
   - Optimize database queries
   - Add lazy loading for images

2. **Features**
   - Real-time updates with WebSockets
   - Social features (follow users, share playlists)
   - Audio visualization
   - Lyrics integration
   - Recommendation engine

3. **Infrastructure**
   - Add monitoring (Datadog, New Relic)
   - Implement logging (Winston, Pino)
   - Add error tracking (Sentry)
   - Set up CI/CD pipeline
   - Add automated testing

4. **Security**
   - Rate limiting
   - API key management
   - Enhanced token refresh mechanism
   - Two-factor authentication
   - Security headers
