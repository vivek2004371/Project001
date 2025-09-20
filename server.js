const path = require('path');
const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ----- Database Setup -----
const db = new Database(path.join(__dirname, 'data.sqlite'));
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS tracks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    artist TEXT NOT NULL,
    duration TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS favorites (
    user_id TEXT NOT NULL,
    track_id TEXT NOT NULL,
    PRIMARY KEY (user_id, track_id),
    FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE
  );
`);

const seedTracks = [
  { id: 't1', title: 'Neon Skyline', artist: 'Aurelia', duration: '3:24' },
  { id: 't2', title: 'Quantum Drift', artist: 'Echo Relay', duration: '4:01' },
  { id: 't3', title: 'Hologram Hearts', artist: 'Velvet Phase', duration: '2:58' },
  { id: 't4', title: 'Subspace Bloom', artist: 'Orion Vale', duration: '3:42' },
  { id: 't5', title: 'Stellar Pulse', artist: 'Nova Odys', duration: '4:16' },
  { id: 't6', title: 'Chrome Aurora', artist: 'Kynth', duration: '3:05' },
];
const existingCount = db.prepare('SELECT COUNT(*) AS c FROM tracks').get().c;
if (existingCount === 0) {
  const insert = db.prepare('INSERT INTO tracks (id, title, artist, duration) VALUES (@id, @title, @artist, @duration)');
  const tx = db.transaction((rows) => rows.forEach((r) => insert.run(r)));
  tx(seedTracks);
  console.log(`Seeded ${seedTracks.length} tracks.`);
}

// ----- API Routes -----
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/tracks', (_req, res) => {
  const rows = db.prepare('SELECT id, title, artist, duration FROM tracks ORDER BY title').all();
  res.json({ tracks: rows });
});

app.get('/api/favorites', (req, res) => {
  const userId = String(req.query.userId || '').trim();
  if (!userId) return res.status(400).json({ error: 'userId required' });
  const rows = db.prepare('SELECT track_id FROM favorites WHERE user_id = ?').all(userId);
  res.json({ favorites: rows.map(r => r.track_id) });
});

app.post('/api/favorites', (req, res) => {
  const { userId, trackId, favorite } = req.body || {};
  if (!userId || !trackId || typeof favorite !== 'boolean') {
    return res.status(400).json({ error: 'userId, trackId, favorite required' });
  }
  const track = db.prepare('SELECT 1 FROM tracks WHERE id = ?').get(trackId);
  if (!track) return res.status(404).json({ error: 'Track not found' });

  if (favorite) {
    db.prepare('INSERT OR IGNORE INTO favorites (user_id, track_id) VALUES (?, ?)').run(userId, trackId);
  } else {
    db.prepare('DELETE FROM favorites WHERE user_id = ? AND track_id = ?').run(userId, trackId);
  }
  const rows = db.prepare('SELECT track_id FROM favorites WHERE user_id = ?').all(userId);
  res.json({ favorites: rows.map(r => r.track_id) });
});

// ----- Static Files -----
app.use(express.static(__dirname));

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

