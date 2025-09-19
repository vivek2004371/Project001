# Neon Waves - Full-Stack Demo

Run locally:

```bash
npm install
npm run dev
# open http://localhost:3000
```

What’s included:

- Futuristic neon 3D background (three.js via ESM)
- Demo track list with favorites
- Node.js + Express backend
- SQLite (better-sqlite3) for tracks and favorites

API:

- GET `/api/health` → `{ ok: true }`
- GET `/api/tracks` → `{ tracks: Track[] }`
- GET `/api/favorites?userId=...` → `{ favorites: string[] }`
- POST `/api/favorites` `{ userId, trackId, favorite }` → `{ favorites }`

Notes:

- A random `userId` is generated and persisted in `localStorage`.
- No audio streaming included yet; add an `<audio>` element or a player library to extend.